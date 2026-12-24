// FAMILY SQUABBLE's surveys: 2666 REAL questions with the REAL number of people who gave each answer (owner, Dec 24: "use this
// ProtoQA, main part"). From ProtoQA (Boratko, Li, O'Gorman, Das, Le, McCallum 2020, https://github.com/iesl/protoqa-data), license
// CC BY 4.0, CHANGED BY US: about a quarter of its 9,762 scraped questions kept, spelling, wording and capitals fixed, repeats and
// dated ones dropped, answers that are the same thing added together. Credit: docs/CREDITS.md + the About page's art/source list.
// One line = id~question~answer=people=other words|...;answer=people (most people first). t/d + number = the question's own number in the
// dataset's train / dev file. Words that mean the same everywhere are in squabbleWords.js; each question is opened up when it's dealt
// (rules.js survey()). A question's voice clip goes by its id (squabbleVoice.js): change the words = make the clip again.
const RAW=String.raw`
d103~Name something tourists see while visiting Italy.~leaning tower of pisa=41;sistine chapel=15;museums=14;rome=12;gondolas=10;architecture=8
d123~Name an accessory that some people want in a designer brand.~purse=51;watch=20;belt=8;sunglasses=6;scarf=5;jewelry=5
d143~Name something a teen wouldn't be able to go without for a day.~cell phone=50;tv=16;snacks/food=11;video games=8;computer=5;listening to music=3;a loan=3
d153~Name something that might be ruined if it had a scratch on it.~cd/record=44;furniture=16;glasses/eyeglasses=11;car=11;mirror=6;camera lens=5
d163~Name something a knight needs for a jousting match.~horse=52;sword=19;armor=16;lance=4;shield=3
d183~Name something you're better off spending a little more on so it lasts longer.~car=44;clothes=29;tv=15;house=7;haircut=3
d233~Name a character from The Lord of the Rings.~frodo=37;gandalf=16;gollum=13;legolas=12;aragorn=9;sam=7;gimli=3
d283~Name something you might buy at the airport while waiting for your flight to take off.~magazines=37;newspaper=13;soda=11;coffee=9;snacks=8;souvenir=8;book=7
d313~Name something that lives in the ocean that most people wouldn't eat.~squid=20;sharks=18;whales=16;jellyfish=15;octopus=13;eel=7;dolphins=6
d323~Name an animal that has rough skin.~snake=39;alligator/crocodile=24;elephant=16;turtle=7;lizard=6;frog/toad=5
d333~Name something people might put on cottage cheese.~peaches=21;pineapple=18;oranges=15;pepper=15;blueberry=12;salt=10;jelly=8
d353~Name a less than tasty food you'd only eat if you were camping.~beans=34;hot dog=26;fish=19;marshmallows=11;spam=3;beef jerky=3
d383~Name an activity you might do while on a Hawaiian honeymoon.~surf=41;swim=29;snorkel/scuba dive=10;hula dance=9;luau=6
d403~Name a job title someone might have in a big company.~ceo=39;president=29;vice president=16;supervisor=8;manager=3
d433~Name the most stressful job to have on a cruise ship.~captain=52;food server=18;cook=12;housekeeper=7;bartender=4;lifeguard=3;entertainer=3
d443~Name something people brag about.~kids=30;income=22;their job=14;bodies=12;their cars=9;sports ability=7
d453~Name an animal you could recognize just by its nose.~elephant=32;dog=21;pig=14;anteater=11;cat=7;horse=5;bear=2
d473~Name someone who knows a lot about you because it's their job.~doctor=41;parent=25;teacher=11;detective=8;irs auditor=7;psychiatrist=4
d503~Name something that people get removed from their body.~mole=37;tattoos=21;teeth=9;tonsils=9;warts=8;hair=6;appendix=5
d613~Name something a person might do after winning the lottery.~buy a house=31;quit job=28;scream=17;go shopping=10;celebrate=7;buy car=7
d743~Name something you have to go back to get if you leave home without it.~wallet=29;purse=19;mobile phone=18;keys=14;money=10;glasses=7
d773~Name something that moms say will cure any ailment.~chicken soup=26;sleep=24;her kiss=23;garlic=8;tea=7;honey=5
d823~Name something that might ruin a good date.~bad weather=31;bad breath=23;no money=16;being late=12;rudeness=10;an ex=8
d833~Name something people do to avoid traffic.~alternate route=46;public transit=23;leave early=19;walk=4;stay home=3;carpool=3
d843~Name an authority figure.~police officer=44;the president=20;parent=17;teacher=11;boss=7
d863~Name something a child can do to earn money.~lemonade stand=37;mow lawn=25;chores=21;paper route=11;babysitting=6
d943~Name something a woman might ask her husband to get rid of once they have kids.~motorcycle=31;dog=25;girly magazines=15;gun=11;sports car=10;smoking habit=4
d953~Name something some parents have that makes other parents jealous.~good kids=49;money=19;nanny=7;nice car=7;loving family=5;big house=5;patience=3
d963~Name something you think of when you think of Japan.~sushi=31;geisha=21;world war two=16;electronics=15;cars=10;godzilla=7
d1013~Name a brand of deodorant.~secret=45;degree=23;dove=14;old spice=11;sure=7
d1033~Name something you must be legally old enough to do.~drink=49;drive=20;gamble=16;get married=8;vote=7
d1073~Name a kind of target kids try to hit with snowballs.~other kids/people=33;cars=32;buses=13;windows=9;street signs=4;snowman=4
d1093~Name a food that stains your teeth.~coffee=52;smoking=29;tea=8;wine=6;blueberries=5
d1103~Name a baseball player known for hitting home runs.~babe ruth=35;hank aaron=21;barry bonds=16;willie mays=14;mickey mantle=9;ted williams=5
d1123~Name a game people might play in their living rooms.~monopoly=32;charades=23;twister=15;video games=12;card games=7;scrabble=5
d1143~Name something in your house that children are not allowed to touch.~stove=47;knives=11;guns=10;computer=9;fine china=8;television=8
d1153~Name something you climb.~trees=38;mountains=25;ladders=20;stairs=12;rocks=5
d1263~Tell me something a husband is afraid to admit to his spouse.~affairs=36;losing job=25;broke=18;admit they're wrong=14;they're scared=7
d1303~What would you hear on the radio that would make you turn the station?~commercial=34;news=26;bad songs=18;static=17;cursing=4
d1383~Without speaking, tell me a way people say "thank you."~nod=32;hug=22;shake hands=20;smile=15;flower=3
d1393~What might a man tell his girlfriend that he's waiting for before proposing marriage?~new job/promotion=38;own a house=23;parent's blessing=15;saved enough money=14;really in love=5;the right time=4
d1503~Instead of magazines, name something you wish your dentist's waiting room had.~tv=37;video games=20;toys=13;books=11;snacks=9;music=6
d1513~If you were stranded on a tropical island, name something you might have to eat.~coconuts=35;seafood=19;bananas=14;pineapples=12;bugs=7;berries=6
d1563~Name a food that you rinse off of a dish immediately or it becomes hard as a rock.~egg=31;cheese sauce=29;pasta=18;mashed potatoes=12;oatmeal/cereal=8
d1603~Name something that often has magical powers in fairy tales.~wand=34;witch=24;fairy godmother=18;wizard=12;fairy dust=4;broom=4
d1683~Name something people do with their dogs that they don't do with a pet goldfish.~walk=40;pet=31;play fetch=16;groom=5;bathe=3
d1693~Name a reason you might take your child out of a movie.~bad language=31;crying during movie=17;violence=16;sex scene=14;talking=7;got sick=7
d1733~Name something that can be romantic to ride on with a partner.~horse=44;carriage=25;motorcycle=10;boat=7;bicycle=4;ferris wheel=3
d1773~Name a place you'd get a dirty look for falling asleep.~place of worship=47;work=25;school=18;public transit=4;theater=3
d1803~Name something that might take place in a large tent.~circus=51;party=17;wedding=14;church=11;camping=7
d1843~Name something you might change when moving into a new house.~paint/wallpaper=34;carpet=23;contact information=17;locks=16;curtains=9
d1853~Name a gift that a new mom is bound to get duplicates of at a baby shower.~diapers=41;clothes=25;blankets=14;bottles=7;bibs=6;diaper bag=3
d1883~Name something teenagers stress out about.~school=38;acne/looks=23;dating=17;friends/clique=14;parents/rules=6
d1903~Name something you do more of when someone's taking a video of you.~smile=37;laugh=22;talk=16;hide=10;wave=5;pose/show off=5;act silly=3
d2033~Name something that scares people.~ghosts=38;spiders=22;snakes=11;the dark=10;clowns=8;monsters=6;death=5
d2053~Name something you don't mind asking a complete stranger for.~for directions=43;for the time=21;money/change=19;for a cigarette=8;for a light=2;jump-start car=2
d2123~Name an animal with four letters in its name.~lion=24;bear=22;fish=21;bird=18;frog=15
d2133~Name a time your face might turn red.~embarrassed=47;angry=17;sunburnt=12;nervous=9;cold=8;hot=5
d2163~Name something a really dumb bank robber might leave behind.~wallet with i.d.=44;fingerprints=23;stolen money=19;glove=4;surveillance pic=3;gun/weapon=3
d2203~Name something that kids don't take very good care of.~toys=34;clothes=21;teeth=12;pets=11;bedroom=10;bicycle=4
d2233~Name something you always lose on vacation.~money=44;accessories=21;clothes=9;luggage=8;wallet=7;keys=6;camera=5
d2243~Name a Hollywood tough guy.~sylvester stallone=28;arnold schwarzenegger=21;vin diesel=19;bruce willis=17;the rock=15
d2283~Name a section you might find in a bookstore.~fiction=41;romance=21;mystery=9;nonfiction=7;horror=6;drama=6;self help=5;history=5
d2303~Name something that might wash up on a beach.~sea shell=49;dead fish=15;whale=13;bottle=11;seaweed=7;drift wood=5
d2323~Name a part of the job that a flight attendant must get sick of.~flying/turbulence=44;serving food/drinks=19;passengers=15;smiling=9;on feet all day=6;being out of town=4
d2413~Name an occasion when you're forced to pose for a family photo.~christmas=49;family reunion=23;wedding=12;thanksgiving=6;birthday=4;anniversary=2
d2463~Name an athlete who has won a Heisman trophy.~oj simpson=36;bo jackson=28;barry sanders=19;tim tebow=11;reggie bush=6
d2543~Name something you might see on a house roof.~chimney=34;shingles=24;birds=16;satellite dish=13;leaf=8;snow=5
d2633~Tell me something in a teenager's room that they wouldn't want touched.~diary=34;music=25;computer=20;clothes=11;magazines=6;tv=3
d2643~Tell me something many wives encourage their husbands to do as they get older.~exercise=41;lose weight=24;eat healthier=9;go to the doctor=7;dye hair=6;retire=5
d2683~Tell me something you might skip doing if you're running late for work.~breakfast=50;brush hair=13;brush teeth=10;put on deodorant=6;shower=6;makeup=4;make the bed=3
d2703~What should a man dress as if he wants to get a lot of dates on Halloween?~hustler=31;dracula=30;prince=13;superman=12;firefighter=10
d2713~Where might a man take you on a first date that would keep him from getting a second date?~bar=33;strip club=28;fast food restaurant=17;zoo=12;sports game=5
d2733~What might someone use while cutting their own hair?~scissors=48;mirror=24;clippers=10;comb=7;bowl=3
d2823~Name something you need to bathe a baby.~bathtub=36;water=33;soap=18;baby oil=5;washer=3;shampoo=3
d2853~Fact or fiction, name a famous pirate.~long john silver=39;blackbeard=25;captain jack sparrow=20;captain hook=11;dread pirate roberts=5
d2893~If you walked into a public restroom, name a reason you might walk right back out.~smell=45;dirty=35;occupied=8;wrong one=4;toilet clogged=2
d2903~Name something you wouldn't want to do on a rope bridge.~jump=26;lose balance=22;run=17;swing it=13;drive=7;dance=6;look down=3
d2923~Name something you might find on top of a tall office building.~antenna=23;satellite dish=19;flag=19;helipad=13;lightning rod=8;roof=8;bird=5
d2943~Name a food someone might use more than one hand to eat.~pizza=18;chicken=17;hamburgers=17;ribs=13;corn on the cob=11;watermelon=9;sandwich=8
d2983~Name an instance in which you'd hear applause.~performance=31;sporting event=24;speech=14;graduation=11;wedding=8;sit com/tv=5;birthday party=3
d3053~Name something a small town may lack.~stores=45;people=19;entertainment=13;crime=7;traffic=7;money=6
d3113~Name a type of beverage you are allowed to drink while driving.~soda pop=39;coffee=26;water=19;tea=7;juice=3;milk=2;gatorade=2
d3143~Name something that might happen if you had bad luck on your honeymoon.~break up=38;bad weather=33;don't get along=7;miss flight=6;get sick=6;lose luggage=5
d3193~Name something a kindergarten teacher wears to work that a banker never would.~jeans=43;apron=34;tennis shoes=9;t shirt=5;colorful sweater=3
d3223~Name something a young man would not want to talk to a girlfriend's father about.~relationship=34;marriage=31;money=15;ex girlfriends=7;maternity=6
d3243~Name something that makes a startling sound.~car horn=43;gun shot=18;thunder=17;siren=12;alarm=7
d3293~Name something your house is full of after Christmas.~presents=34;wrapping paper=31;food=15;pine needles=6;boxes=5;people=4
d3413~Name a form of discipline that is no longer acceptable today.~spanking=28;whip=25;paddling=14;hit=14;beating=12;belt=7
d3443~Name a circus act that requires a net.~trapeze artist=40;tightrope=32;high wire=13;human cannonball=4;acrobat=3
d3463~Name something you squeeze.~toothpaste=44;lemons=27;oranges=16;ketchup bottle=8;pimples=5
d3533~Name something babies love to throw.~toys=35;food=32;bottle=24;tantrum=5;pacifier=2
d3623~Name a place people like to take a road trip to.~beaches=26;grand canyon=21;florida=18;las vegas=14;disneyland=12;california=9
d3643~Name a place you shouldn't flirt with someone.~courthouses=44;doctor's office=24;funeral=17;family reunion=10;prison=5
d3663~Name something a spy hides behind while on a stakeout.~tree/bushes=34;vehicle=27;building=23;telephone pole=6;sunglasses=4;camera=3
d3713~Name a type of lawn ornament.~lawn gnomes=40;lawn flamingo=25;bird bath=17;bird feeder=11;windmill=7
d3803~Name a place where a teenage girl might keep her diary.~under the bed=30;under mattress=28;under the pillow=15;dresser=8;drawer=7;desk=5;shoebox=2;night stand=2
d3893~Name something a parent tells their kid "I never did at your age."~smoke=48;drink=27;drugs=11;date=7;talk back=4;lie=3
d4033~Tell me something you avoid when you are sick.~other people=34;work/school=29;eating=25;alcohol=5;smoking=5
d4113~What traffic signs describe your life style?~stop=44;green light=17;yield/slow down=13;dead end=8;do not enter=7;curves ahead=6;caution=3
d4313~In movies name an occupation that's almost always played by men.~doctor=43;cop=24;lawyer=18;detective=5;cowboy=4;firefighter=3;president=3
d4353~Name something you'd find in a school lost-and-found box.~jacket=33;hat=22;gloves=16;lunch box=7;glasses=7;book=6;shoes=5
d4373~Name a snack that's served at any party.~chips and dip=36;crackers and cheese=18;popcorn=14;cake=14;nuts=11;vegetables=3
d4393~Name something people do before bed that makes it hard to sleep.~eat=46;drink coffee=32;watch tv=9;shower=6;exercise=5
d4413~Name something a kid would do after school to make an extra buck.~mow lawns=49;babysit=17;paper route=10;sell lemonade=8;wash cars=8;chores=5
d4473~Name something you wear that covers your ears.~earmuffs=50;hat=35;headphones=5;scarf=4;hood=3
d4563~Name a drink or food that can be eaten either hot or cold.~tea=32;pizza=29;coffee=17;milk=8;soup=4;cereal=3;chicken=3
d4583~Name a reason parents might want their kid to go to a particular college.~alma mater=43;better academics=19;reputation of school=16;the cost=12;close to home=9
d4613~Name something that left handed people need to use a special version of.~scissors=39;baseball glove=17;golf club=15;guitar=11;desk=7;computer mouse=6
d4653~Name something most people bring with them when they go to work.~lunch=52;briefcase=14;cell phone=12;coffee=8;purse=7;money=6
d4673~Name something people might be seen doing in their cars at a rest area along the freeway.~sleeping=38;eating/drinking=17;kissing=14;use phone=11;freshening up=8;reading map=4;smoking=3
d4793~Name something kids must be forced to do that adults love doing.~sleeping=43;eat supper=33;taking baths=13;clean=6;read=5
d4813~Name a way for a pirate to get his name out there.~steal=41;kill someone=23;find treasure=16;advertise=11;yell=9
d4863~Name a situation where you might be with a group of people, but are not allowed to talk to each other.~court=27;church=20;schools=17;test=12;library=10;movie theater=9;jail=5
d4953~Name a famous Matt or Matthew.~matt dillon=49;matt damon=27;matt leblanc=5;matthew perry=5;matthew broderick=5;matt lauer=4
d4963~Name something a woman never wants to see on her face when she looks in the mirror.~pimple=44;wrinkles=39;facial hair=7;food=2;bad make-up=2
d5023~Name a monthly bill that is usually less than a hundred dollars.~phone=43;cable=23;water=15;power=9;gas=3
d5093~Name something you're afraid to do by yourself.~travel=27;walk at night=17;flying=15;skydiving=14;sleep=10;drive=9;swim=8
d5143~Name something a father teaches his son about.~sports=38;women=33;manners=10;hunting=5;honesty=4;fishing=3;cars=2
d5183~Name a place where you try to fall asleep, but somebody usually talks your ear off.~at home=41;airplane/airport=32;train/subway=10;bus=7;hospital=6
d5193~Name something you are afraid to ask your partner to do.~make love=34;clean up=25;lend me money=16;get married=13;lose weight=12
d5203~Name something that when you get it means nothing, but when you don't you get angry.~money=31;toilet paper=24;food=18;love=12;your way=9;clean water=6
d5213~Name something that parents point out to their toddlers while on a walk.~birds=39;trees=30;dogs=12;flowers=8;airplane=6;vehicle=5
d5233~Name something you swear you're better at when no one's watching.~singing=35;dancing=19;working/typing=15;sports=14;video games=9;playing instrument=5
d5303~Name a common household pest.~roaches=33;flies=25;mice=15;ants=14;termites=13
d5373~Name something that you flip.~pancakes=35;coin=34;eggs=12;cards=7;lid=4
d5383~Other than family and friends, name a person you give a gift or tip to during the holidays.~coworker=50;mail carrier=28;teacher=11;newspaper delivery=6;hairdresser=3
d5413~To feel safer at night, name something you would go to sleep with.~weapon=47;teddy bear=23;bat=8;dog=8;night light=6;partner=3
d5423~Tell me something that is plugged into an outlet in a hotel room.~lamp=32;tv=29;hair dryer=13;phone=9;clock=8;coffee pot=4;microwave=3
d5503~What might an adult wear that has his name on it?~shirt/uniform=46;name tag=26;jewelry=11;jersey=5;belt=4;jacket=4
d5513~What words do kids usually use to describe something they like?~cool=51;awesome=18;yummy=14;good=9;nice=5
d5523~What body part is most important for a star to maintain?~face=46;stomach=34;legs=6;butt=5;hair=4
d5683~If your body aches, tell me what a possible cause might be.~sick=40;exercise/lifting=31;tired/slept wrong=11;arthritis/old age=6;stress=5;injury=4
d5713~Name something a puppy likes to chew on.~bone=48;shoes=39;furniture=4;toys=4;food=2;ball=2
d5723~Name a profession where you might be fired if you lost your voice.~singer=52;radio host=15;teacher=10;receptionist=8;telemarketer=5;actor=3
d5733~Name a food that doesn't need to be refrigerated.~bread=35;bananas=16;cookies=13;chips=10;potatoes=8;cereal=6;canned goods=6
d5743~Name something people try to recite lines from.~movies=31;poetry=22;play=19;religious scripture=14;songs=12
d5763~Name a body part that swells on a pregnant woman.~feet=35;belly=33;ankles=18;face=3;hands=3
d5773~Name the best place to pick up a new joke.~bar=38;internet=14;work=14;tv=9;comedy club=8;party=5;friends=4
d5793~Name a fruit that you rarely see made into juice.~banana=42;pear=14;kiwi=13;watermelon=12;plum=6;strawberry=5;peach=5
d5833~Name a toy parents have to put together.~bicycle=46;doll house=12;train set=11;race track=11;kite=10;jungle gym=8;play house=2
d5923~Name a topping you'd put on both a pizza and a taco.~cheese=44;beef/sausage=23;tomato=20;olives=6;onions=4
d5943~Name something you'd see a person do while jogging for exercise, but never if they were being chased.~wear headphones=38;rest=18;run in place=15;drink water=11;stretch=9;check pulse=5
d5963~Name something in the house that you might not use when people are trying to sleep.~vacuum=36;tv=32;stereo=14;blender=6;phone=5;lights=4
d5993~Name a movie featuring a horse.~black beauty=22;seabiscuit=20;black stallion=17;horse whisperer=12;dreamer=11;national velvet=9;my friend flicka=5
d6053~Name something you see in someone's yard as a holiday decoration.~lights=35;santa=28;snowman=17;reindeer=10;tree=7
d6073~Name something you need in order to go sledding.~sled=42;snow=24;hill=12;mittens=10;jacket=4;boots=4
d6083~Name a reason why you wouldn't have cake on your birthday.~on a diet=43;allergic=20;don't celebrate=15;too old=12;don't like cake=5;diabetic=3
d6253~Name something a school on a really tight budget might not have money for.~books=33;computers=22;sports/equipment=15;music=9;art=7;field trips=4;lunch=3
d6283~Name someplace a man goes where he sucks in his gut to look better.~beach=40;gym=25;bar/nightclub=25;party=5;restaurant=2
d6293~Name something you'd hate about living on a farm.~smell=35;chores=30;waking early=13;isolation=6;animals=5;bugs=3
d6383~Name a place that might be really dusty.~attic=45;basement=17;desert=14;an old house=14;underneath furniture=10
d6403~Name your favorite character on Modern Family.~jay pritchett=44;phil dunphy=23;gloria pritchett=15;manny delgado=8;claire dunphy=5;cameron tucker=5
d6413~Name a place that's fun to take a date, but not to take a baby.~movie theater=52;bar=24;restaurant=10;amusement park=5;beach=4;concert=4
d6423~Name something people don't want to be caught in.~traffic=28;rain=28;a lie=27;a scandal/affair=7;a trap=6
d6433~Name something people wear that is adjustable.~belt=43;bra=27;hat=12;suspenders=6;overalls=5
d6483~Name an animal that lives in the desert.~camels=36;snakes=25;lizards=13;coyote=11;scorpions=9;armadillo=6
d6503~Name a sign that your date is not really into you.~on the phone=35;yawning=26;not talking=18;attention elsewhere=13;texting=8
d6513~Name something you might wear a pair of.~shoes=42;socks=31;pants=9;gloves=7;earrings=6;eye glasses=5
d6543~Name something people have a personal code for.~atm=37;computer=36;alarm=9;lovers=7;phone=5
d6593~Name something you want to know about a movie before you go see it.~rating=37;cast/stars=28;good review=15;plot/story=12;length of movie=3;who directed=2;violent=2
d6623~Name something a gardener does.~plant=42;mow lawn=22;weed=15;water plants=10;trim trees=7;dig=4
d6633~Name something you would like to catch.~a fish=43;baseball=22;mate=12;money=11;bouquet=7;a break=5
d6663~Name something a parent might grill their daughter's date about.~age=36;sex=20;job=18;curfew=13;school=7;plans=6
d6673~Name something you squeeze to get more out of it.~toothpaste=39;orange=20;lemon=17;ketchup=14;mustard=3
d6713~Name something in life that brings out your competitive streak.~sports=40;work=26;dating=15;school=8;becoming a parent=5
d6763~Name the toughest part about owning an elephant as a pet.~cleaning up=33;feeding=31;too big=16;no room=11;bathing=9
d6783~Name a song that has a dance to go with it.~macarena=41;electric slide=15;twist=13;chicken dance=9;hokey pokey=8;ymca=7;chacha slide=6
d6813~Name a job that might require annual physicals.~police officer=25;athlete=25;firefighters=15;pilot=14;truck driver=10;the military=9
d6863~Tell me something you would never borrow from your close friend.~money=42;underwear=38;toothbrush=8;mate=5;car=4
d6893~Tell me something you think of when you think of Ireland.~leprechauns=33;alcohol=21;four leaf clover=14;shamrocks=12;green=11;st. patrick's day=9
d6923~What might somebody do while driving that would make you think they're probably arrogant?~speed=37;cut you off=37;honk=10;talk on phone=7;tailgate=3;apply make up=3
d6933~What does a model need in order to be successful?~good looks=49;height=24;agent=8;stylish clothes=6;strut=3;confidence=3
d6943~What might you do before bed if you don't want anything to wake you up in the morning?~turn off alarm=30;put in ear plugs=16;close bedroom door=14;turn off phone=14;take a sleep aid=12;close shades=7
d7013~When you're on the road and you look into the car next to you, what is the driver usually doing?~talking/on phone=42;looking ahead=23;picking his nose=19;looking at you=8;music/singing=6;eating/drinking=2
d7133~If you were dating someone 10 years older, what might you have different tastes in?~music=41;food=18;clothes=16;movies=13;showing affection=10
d7143~Name something you'd need if you wanted to play a game of water polo.~pool=49;ball=28;swimsuit=12;net=4;goggles=2
d7193~Name a salty food that's hard to stop eating once you start.~potato chips=46;peanuts=20;popcorn=15;french fries=8;pretzels=8
d7203~Name something people carry on their shoulders.~backpacks=43;purses=33;kids=12;monkey=5;weight of the world=2
d7213~Name something a slob might never clean.~bedroom=46;bathroom=25;kitchen=8;car=7;clothes=7;himself/herself=6
d7263~Name something parents say is too short.~childhood=29;daughter's skirt=28;summer/school calendar=17;money=11;life=10;fuse/temper=5
d7283~Name a chore people had to do during colonial times that we don't do any more.~churn butter=28;carry water=18;handwash clothes=13;milk cows=13;farm work=10;chop wood=10;hunt=6
d7293~Name a reason why you might not get a good night's sleep while staying at someone else's house.~not your own bed=52;noisy house=17;host has pets=10;house is unfamiliar=9;homesick=7
d7313~Name a beverage that's not sweet.~coffee=28;water=25;tea=19;beer=17;milk=8
d7323~Name something you'll find on the breakfast menu no matter what kind of restaurant you're at.~eggs=35;coffee=30;pancakes=16;bacon=6;juice=4;toast=4
d7353~Name something you would allow the house sitter to use while at your place.~phone=40;tv=35;bathroom=12;computer=8;bed=3
d7363~Name something a man might try to keep covered during a first date.~tattoo=37;acne=27;bald spot=19;wedding ring=7;belly=5
d7373~Name a way that a man's voice might change when talking to his love interest.~deepens=33;softer=33;nervous stutter=16;higher pitch=7;crack=6
d7393~Name an item a company might put their logo on and give out for free.~pen=47;hat=18;shirt=16;food service=7;magnet=4;cup=3;key chain=3
d7413~Name something you hope that the people you're house-sitting for have in their home.~food/drinks=42;cable tv=27;hot tub/pool=11;alarm=7;internet access=6;air conditioning=3
d7423~Name something risky that most people do at least once in their lifetimes.~skydive=40;fly=27;get married=15;bungee jump=7;gamble=6
d7453~Name an expensive item that's often marked way down at a pre-Christmas sale.~tv=40;computer=24;jewelry=24;camera=4;video game system=3;article of clothing=3
d7463~Name something you might drive over that would cause a bumpy ride.~bumps=39;pothole=27;gravel road=12;rocks=11;railroad track=4
d7483~Name something you do to try and wake up your leg after it has fallen asleep.~shake it=45;walk=25;hit it=12;rub it=8;jump=5;stomp it=4
d7673~Name something every village has at least one of.~idiot=47;homes=15;leader=11;grocery store=10;doctor=9;drunk=8
d7723~Name any piece in a game of chess.~pawn=27;king=26;queen=23;knight=14;castle=6;bishop=4
d7753~Name a way that you can identify the school bully.~mean=38;steals lunch money=18;big=17;always in fights=14;name-calling=4;gives wedgies=4
d7793~Name something in your house that you wouldn't see on a pirate ship.~television=36;bathroom=26;refrigerator=13;stove=11;shower=7;microwave=7
d7813~Name something that's hard for a little kid to sit through.~class=50;movie=22;church=5;doctor=4;tv show=4;opera=4;dinner=3
d7843~Name a place where you might have to stand in line.~grocery store=30;concerts=21;bank=17;amusement park=12;movie theater=11;restaurant=9
d7883~Name something people might do when they retire.~travel=46;move=23;golf=15;relax=9;get a hobby=7
d7893~Name something you use for company when you're home alone.~television=39;pets=17;music=14;phone=10;book=10;movies=6
d7903~Name something you'd see in someone's shopping cart that would tell you that they're a parent.~diapers=42;formula=19;sugar cereal=13;toys=10;a child=8;snacks=8
d8033~Name a bad job for someone who hates kids.~teacher=36;day care employee=27;the babysitter=20;pediatrician=12;clown=5
d8053~Name something that would ruin a cruise.~illness=34;rain=30;shipwreck=12;hurricanes=11;bad food=7;rough seas=5
d8113~Name something you keep in a garden shed.~spade=29;rake=23;lawn mower=22;garden hose=18;fertilizer=8
d8203~Name a staple of a college student's diet.~ramen=35;pizza=22;pasta=21;potato chips=13;hamburgers=9
d8233~Name a public place where wimpy parents let their children act up.~mall/store=39;park/playground=32;restaurant=17;amusement park=7;movie theater=2
d8243~Name something you might bring on a date.~cash=38;flower=25;phone=15;breath mints=15;lip balm=7
d8293~Tell me something you overdid as a teenager that you can laugh about today.~drinking=26;hair styling=20;going out/partying=20;makeup=9;eating junk food=8;smoking=8;dieting/exercise=4
d8393~Which occupation would you expect a guy named Poindexter to have?~scientist=41;accountant=22;computer programmer/tech=19;teacher=6;lawyer=6
d8513~For what reason might you suspect that the person you're dating is in the mob?~carries a gun=44;lots of money=23;italian accent=20;black clothes=7;secretive=4
d8533~If you went out with Santa Claus, what might you do on your first date?~sleigh ride=36;make toys=26;eat cookies=19;deliver presents=7;sit on his lap=5;go to north pole=4
d8563~If you had to be locked inside a building for a year, which place would you want it to be?~shopping center=31;restaurant=26;grocery store=23;home=12;hotel=7
d8583~If a bad magician yanked a tablecloth from a fully set table, name something that might hit the ground.~plate=40;glass=29;silverware=20;candles=4;food=3
d8603~Name an activity you wouldn't want to do in the rain.~walk=35;picnic=23;golf=16;baseball=14;drive=7;garden=3
d8633~Name something you do before party guests arrive.~clean=46;cook=26;decorate=11;get dressed=5;shower=4;have a drink=3;go to the bathroom=2
d8653~Name something people do with both hands.~drive=40;dishes=14;massage=12;clap=11;cook=10;eat=6
d8683~Name a place where a mom might go when she says, "I need peace and quiet."~her bedroom=38;take a bath=30;spa=11;place of worship=9;library=6;park=3
d8693~Name an employee you'd find at a fancy hotel but not at a budget motel.~concierge=32;bellhop=22;valet=17;doorperson=12;room service=8;chef=6
d8773~Name a takeout food a family might have for dinner.~pizza=33;chow mein=28;chicken=25;hamburgers=4;mexican=3;hot dogs=3;sandwiches=2
d8793~Name something from her childhood that a woman might keep forever.~doll/teddy bear=52;diary=17;pictures=13;security blanket=11;piece of jewelry=5
d8803~Name something people spend their tax returns on.~car=33;clothes=22;bills=15;vacation=12;food=6;furniture=4;tv=3
d8813~Name something the doctor begins to check as you get older.~heart=34;prostate=28;blood pressure=18;colon=5;vision=4;hearing=4;cholesterol=3
d8833~Name something parents think their teenage son spends too much time doing.~playing video games=31;talking on the phone=18;watching tv=18;chasing girls=12;listening to music=9;sleeping=5
d8843~Name something from home that you wish movie theaters had.~couch/recliner=42;bed=20;remote control=15;pillows=6;blanket=5;alcohol=5
d8863~Name the most gentle farm animal.~lamb/sheep=33;cow=25;horse=13;pig=11;bunny=8;cat=5;chick/duckling=3
d8873~Name a place where it's usually not okay to wear jeans.~place of worship=45;work=20;wedding=14;beach/pool=7;funeral=4;fine restaurant=3
d8883~Name a reason why a celeb might refuse to sign an autograph.~busy=42;bad mood=15;stuck up=14;tired=11;no pen=8;with family=4
d8903~Name a reason you may get a tattoo removed.~ex's name=46;it's ugly=20;got old=15;occupation=12;faded=7
d8923~Name a way people try to stop a bloody nose.~hold head back=51;pinch nose=31;with a tissue=6;cotton in nose=4;cold towel=4;ice=2
d8943~Name a public place that you can almost never park right in front of.~hospital=26;police station=18;courthouse=12;shopping center=11;post office=10;bank=10;school=7
d9133~Name something that might creak.~floor=49;door=22;stairs=17;bones=7;bed=5
d9143~Name something people do on their hands and knees.~scrub/clean=47;pray=30;crawl=9;exercise=5;look for item=3;play=3
d9163~Name a place where kids always complain about having to go.~school=50;church=15;doctor/dentist=10;bed/sleep=9;bathroom=6;family gathering=4;shopping=4
d9203~Name something that could happen when you don't pay the IRS.~go to jail=51;pay penalty/fine=14;lose home/property=13;get audited=13;garnish wages=6
d9213~Name something that might keep new parents awake at night.~dog=35;sex=22;tv=18;worry=17;neighbors=8
d9253~Name something a firefighter might have.~fire hose=34;axe=25;helmet=18;fire suit=7;fire boots=7;oxygen tank=5;oxygen masks=4
d9303~Name the hardest thing to teach a dog to do.~roll over=30;housebroken=21;fetch=12;stop barking=11;sit=10;stay=8
d9363~Name something a rookie police officer would be embarrassed to admit he misplaced.~weapon=35;badge=20;handcuffs=18;evidence=13;squad car=7;criminal=3
d9443~Name an animal you would not want to see sitting on your car.~bear=37;elephant=27;lion=12;skunk=9;snake=6;tiger=5;cat=4
d9463~Name something someone might do to embarrass themselves at Thanksgiving.~burp=36;get drunk=24;fart=21;overeat=15;throw up=4
d9653~Name a style of ballroom dancing.~tango=32;waltz=27;foxtrot=15;salsa=7;rumba=5;cha cha=3;latin=3
d9703~On a bright, sunny day, why would you leave the beach?~too hot=40;sunburn=31;shark=11;tired=6;sick=5;crowded=4
d9733~Tell me the worst thing to have break if you're stuck in bed on doctor's orders.~television=45;remote control=20;phone=17;furnace/ac=10;the bed=5
d9803~What is the worst thing to forget on a camping trip?~tent=49;sleeping bag=18;food=11;water=10;matches=6;bug spray=4
d9813~What might a mail carrier keep on hand to deal with unfriendly dogs?~mace=43;stick=23;treats=16;bone=8;meat=5;whistle=3
d9843~What part of the school day might a kindergartener look forward to?~recess=42;lunch=23;nap time=18;going home=9;art=6
d9893~What do new parents spend most of their time doing?~changing diapers=51;sleeping=16;feeding=13;holding the baby=11;worrying=9
d9903~What might a new parent wish their baby would learn to do quickly to make life easier?~potty train=29;talk=28;walk=28;sleep through night=7;feed themselves=6
t0~At the beach, name something that might protect you from sun.~umbrella=38;sunscreen=36;sun hat=14;sunglasses=5;cover up=3;shade=3
t1~After a week of camping, what luxury of home are you most excited to have again?~bed=35;shower=25;tv=13;toilet=11;electricity=4;air conditioner=4;computer=3
t6~Name a reason why you might be nervous while driving.~weather conditions=24;heavy traffic=20;new driver=19;spot a police car=17;tailgating=11;lost=8
t7~Aside from animals, name something people hunt for.~bargains=38;treasure=16;easter eggs=14;lost keys=11;job=8;dates=7
t12~"Being in hot water" is one way of saying you're in trouble. Name another.~in the doghouse=30;on thin ice=28;in a pickle=15;burned your bridges=11;up the creek without a paddle=11
t29~Give me a fruit or vegetable that is purple.~eggplant=39;plum=25;grape=22;cabbage=3;beets=3
t30~Give me a part of your body that never stops growing.~hair=52;nails=25;brain/mind=6;feet=6;bottom=4;stomach=2
t35~How can you tell that your date isn't interested in the movie?~falls asleep=42;yawning=26;more into you=12;talking a lot=9;bathroom often=6;goes home=3
t36~How can you tell one car apart from another of the same model and year?~color=47;license plate=34;dents=6;bumper stickers=4;tires=3;dirty/clean=3
t44~If you ordered a pizza with the works, name a topping that you'd expect.~pepperoni=33;onions=27;mushrooms=14;sausage=10;olives=6;anchovies=3;peppers=3
t46~Instead of a horse, which animal is it hard to imagine a cowboy riding?~cow=39;dog=22;pig=12;donkey=10;elephant=7;camel=4
t49~If men carried purses, name something you'd find inside them.~wallet/money=34;cell phone=20;cigarettes=17;keys=15;tools=12
t58~If all else fails, name something people get for Dad for the holidays.~tie=48;tools=13;socks=12;money=12;cologne=4;shirt=4;watch=2
t59~In a large family, what often gets mixed up with that of your siblings?~laundry=48;names=21;toys=11;birthdays=9;food=7;toothbrush=3
t61~If you wanted to impersonate Mary Poppins, what would you do?~flying umbrella=44;sing=23;dance=8;spoonful of sugar=7;british accent=6;babysit=4
t67~If an alien landed at Christmastime, name a Christmas tradition that would be hard to explain.~santa=38;wrap/exchange gifts=22;tree in house=20;caroling=8;kiss under mistletoe=7
t71~If you could describe yourself as a shape, name the shape you would be.~triangle=33;circle=22;square=14;oval=9;rectangle=9;diamond=4;star=3
t81~If you were driving someone else's car, name something that would be hard to get used to.~seat=44;brakes=19;steering wheel=11;mirrors=10;stick shift=8;stereo=5
t100~Name an accessory that might be sold with a James Bond action figure.~gun=44;car=14;sunglasses=11;phone=10;clothes=9;watch=5;briefcase=4
t102~Name something that would be hard to steal from a hotel room.~television=41;bed=37;table=7;mini bar=6;couch=5;picture=4
t109~Name a comfort food that has cheese in/on it.~pizza=47;mac and cheese=21;grilled cheese=10;nachos=9;crackers=9
t110~Name something a really smart kid probably spends his summer doing.~reading=50;study=17;summer school=15;working=5;camp=5;stay on computer=2
t111~Name a reason a husband might send his wife flowers.~anniversary=51;apology=23;birthday=12;valentine's day=6;mother's day=4
t112~Name something people claim to have seen that others think is crazy.~ufo=38;elvis=21;ghost=15;big foot=12;lochness monster=9;angel=5
t115~Name a sign your girlfriend might be turning into a mermaid.~grows tail=39;she swims often=20;getting scales=15;always in water=12;gills=8
t117~Name something that you'd find more commonly in France than in the U.S.~wine=52;cheese=19;french people=10;art=8;beret=8
t119~Name something you make for dinner when you're short on time.~pizza=30;spaghetti=20;tv dinners=15;hot dogs=12;sandwiches=10;mac and cheese=6
t124~Name something about you that has not changed as you've gotten older.~personality/attitude=41;eyes=34;name=11;sense of humor=6;smile=5
t125~Name an animal that's often described as "beautiful."~cat=30;deer=20;horse=19;bird=13;lion=9;swan=3
t126~Name something that's difficult to do when driving a stick shift.~eat/drink=52;talk on phone=22;smoke=8;change gears=5;stop=4;park=3;steer=3
t127~Name a gift that a very practical woman would not be impressed by receiving from a man.~flowers=38;jewelry=27;perfume=13;candy=12;lingerie=7
t135~Name something naughty that a grandpa might secretly let his grandson get away with.~looking at girls=26;sipping beer=22;eating sweets=21;staying up late=20;bad language=8
t137~Name a reason you might be glad to put on a few pounds.~too thin=40;wrestler/athlete=17;been sick=13;pregnant=12;winter/keep warm=9;actor/movie role=6
t139~Name something people give as a housewarming gift.~plant=27;vase with flowers=19;fruit basket=15;linens=13;bottle of wine=11;toaster=10;dishes=5
t145~Name a food that someone with high cholesterol might give up.~eggs=36;butter=14;bacon=14;fried chicken=12;pizza=11;french fries=10
t147~Name something people do at the dinner table even though it's considered bad manners.~burp=41;elbows on table=32;talk with full mouth=18;eat with hands=3;chew with mouth open=3
t148~Name something a shy man might wear to hide his face.~hat/headband=45;glasses=24;facial hair=16;scarf=9;hood=4
t157~Name something for which a mermaid may be jealous of Barbie.~legs=46;hair=21;ken=16;wears clothes=5;car=5;lives on land=3
t158~Name a place where you sit until your name is called.~doctor's office=34;dmv=30;court=20;classroom=9;restaurant=5
t159~Name someone the groom might not want at his bachelor party.~bride=35;ex=20;dancer=16;mom=13;dad=7;father-in-law=6
t160~Name a situation where you wouldn't want someone looking over your shoulder.~test=46;office=20;in the bedroom=18;atm=9;bathroom=3
t162~Name a Shakespeare play which was made into a movie.~romeo & juliet=34;hamlet=24;othello=14;macbeth=9;taming of the shrew=7;a midsummer night's dream=5;much ado about nothing=4
t166~Name something you see trained monkeys doing in sitcoms and movies.~dancing=38;talking=22;eating bananas=18;smoking=15;driving=5
t167~Name something Christopher Columbus might have worried about during his voyage to America.~weather=42;running out of food=16;sickness=15;boat sinking=13;getting lost=8;death=6
t168~Name something you need to grow a vegetable garden.~seeds=41;tools=17;dirt=16;water=10;sunlight=7;fertilizer=5;yard=4
t171~Name a piece of equipment that was once considered modern technology, but few people even own anymore.~vcr=29;typewriter=25;record player=13;radio=13;pager=11;home telephone=6
t185~Name a kid's game a grown man would look pretty silly playing.~hopscotch=32;hide n seek=17;tag=15;twister=11;jump rope=9;musical chairs=8;dress up=5
t188~Name something men do today but probably didn't do years ago.~cook=50;clean=15;watch tv=14;change diapers=9;use computer=4;use cell phone=3;shop=3
t189~Name a reason why someone might make fun of your dance moves.~they're jealous=25;don't know steps=25;old fashioned moves=22;clumsy/tripping=17;no rhythm=8
t194~Name a job in which you need to dress well in order to succeed.~lawyer=52;model=15;salesperson=9;banker=9;ceo=7;teacher=4
t195~Name a vegetable that is not green.~carrot=32;corn=28;pumpkin=12;potato=9;beet=8;cauliflower=7;egg plant=4
t196~Name a last minute problem that could make you late for work.~traffic=35;car trouble=31;lost keys=11;child is sick=7;no gas=6;bad hair=5
t197~Name a type of business that has regular customers.~restaurant=30;grocery store=19;bar=17;coffee shop=13;bank=9;gas station=5;salon=4
t199~Name someplace you'd find a water fountain.~park=52;school yard=26;amusement park=4;beach=3;library=3;civic center=2;medical building=2
t201~Name a slow-moving vehicle that you hate to get stuck behind.~bus=34;semi truck=26;tractor=23;garbage truck=6;dump truck=4
t202~Name something you'd hate to find has happened to your car while it was parked.~hit by another car=43;carjacked=17;keyed=13;broken into=10;flat tire=5;towed=4;parking ticket=3
t205~Name a reason a person might get rid of a pet.~moving=28;they attack people=21;not housebroken=12;too messy=11;chew things=10;sickness=8;they're allergic=8
t206~Name something Snoopy does that your dog would not.~talk=34;fly/pilot=27;sleep on house=16;read/write=13;dance=8
t207~Name something almost every bride wants at her wedding.~flowers=29;cake=26;groom=16;ring=10;white dress=8;family=5;gifts=3
t208~Name a pastime that's considered more respectable than watching TV.~reading=39;exercise=22;sports=12;crafts=9;playing instrument=7;cooking=3;listening to radio=3
t224~Name a famous building that's big enough to house a dinosaur.~empire state building=38;white house=28;sears tower=17;eiffel tower=9;buckingham palace=5
t225~Name a word people use to describe someone who's in a bad mood.~grouchy=28;grumpy=21;crabby=18;cranky=13;angry=7;moody=5
t227~Name something in a woman's purse that a man would never ask to borrow.~lipstick=43;tampons=36;compact=7;eyelash curler=4;perfume=4
t228~Name a kind of cat you probably wouldn't keep as a pet.~tiger=36;lion=31;bobcat=10;jaguar=6;leopard=6;feral=4
t231~Name a type of professional who might overcharge if you don't know any better.~mechanic=42;lawyer=23;doctor/dentist=19;plumber=6;car salesperson=5
t235~Name something that people use less in the summer than in the winter.~coat=43;heater=29;gloves=6;shovel=6;boots=5;sweater=5;blankets=3
t237~Name a word that you'd probably see in a vacation brochure for Hawaii.~beach=29;aloha=25;sunny=17;surfing=8;volcano=6;beautiful=6;tropical=5
t239~Name a person in your life who it would be unwise to live with.~parent=43;boss=19;sibling=18;ex=10;best friend=5;boy/girlfriend=3
t241~Name a kitchen item that might be used to make lava on a volcano model.~baking soda=32;ketchup=32;jell o=8;water=7;soda=5;tomato sauce=5;pudding=4
t242~Name something that kids make out of paper.~airplanes=41;snowflakes=23;footballs=10;cards/valentines=9;paper dolls=8;crane/bird=4
t246~Name a professional you may come in contact with but should never flirt with.~cop=37;boss=25;teacher=14;priest=9;lawyer=8
t254~Name something you'd see on the back of a car.~license plate=32;bumper stickers=31;bumper=17;dirt=5;tires=4;lights=3
t255~Name something you might worry about while on a cruise ship.~ship sinking=48;iceberg=14;overeating=9;drowning=7;motion sickness=6;hurricane=5;fire=3
t256~Name a profession in which rain can ruin a day's work.~construction=38;house painter=21;landscaper=16;farmer=12;athlete=5;postal worker=3;lifeguard=3
t261~Name a word that describes someone who doesn't pull their own weight.~lazy=37;slacker=22;freeloader=13;bum=11;deadbeat=9;leech=6
t265~Name something you might find under a rock.~worm=30;ants=27;spider=12;dirt=11;roly poly=9;slug=4
t268~Name something around the house you might keep spare batteries for.~flashlight=42;remote control=26;radio=11;toys=8;music player=6;portable videogame=5
t269~Name something rude people do while you're trying to talk to them on the phone.~talk to someone else=27;eat=21;interrupt=21;hang up=11;put you on hold=8;make noises=6
t271~Name the easiest household chore.~washing dishes=18;dusting=17;vacuum=16;sweeping=14;taking out trash=11;picking up=10;making bed=6
t272~Name something a woman's doctor might advise her not to wear.~high heels=45;pantyhose=23;makeup=12;girdle/corset=9;perfume=4
t275~Name a type of pet that people rarely take out of their house.~cat=28;snake=24;bird=19;fish=15;hamster/gerbil=8;lizard=3
t276~Name something you might see at a cowboy's yard sale.~boots=26;saddles=25;cowboy hat=19;rope=7;horse=7;spurs=5;gun=3
t278~Name something that you need silence in order to do.~read=49;sleep=19;study=17;think=4;meditate/pray=4;take a test=3
t279~Name something people do for fun even though it scares them.~roller coasters=51;bungee jumping=12;horror movies=11;sky diving=9;fun houses=8;driving fast=5;rock climbing=4
t286~Name something that always makes you feel better when you're lonely.~candy=33;listening to music=19;pet=14;watching a movie/tv=14;friend/phone call=10;have a drink=4;reading=3
t287~Name something you may not be good at the first time you do it.~ride a bike=32;driving=21;cooking=14;golf=11;skiing=9;skating=8
t291~Name something that kids can use in a pool to help them float.~raft=32;inner tube=19;beach ball=14;life jacket=14;water wings=12;noodle=7
t292~Name something that's currently legal that people should be banned from doing while driving.~smoking=32;eating=23;sipping drink=20;using cell phone=18;applying make up=4
t294~Name something you can see at a kid's birthday party.~balloons=28;clown=26;cake=22;kids=6;inflatable jumping=6;barney=2;party hat=2
t304~Name something a leprechaun would have made for himself out of gold.~necklace=21;shoes=20;hat=19;ring=15;clover=8;pot of gold=8=pot;teeth=5
t309~Name an occasion that a man might propose to his girlfriend.~valentine's day=31;her birthday=22;christmas=18;at a wedding=11;anniversary=8;vacation=7
t310~Name something that people try to squeeze themselves into.~jeans=48;dress=21;car=17;elevator=5;bus=4;bathing suit=3
t314~Name an event a child closes their eyes for.~sleep=51;scary movie=17;shots=12;making a wish=7;prayer=5;roller coaster=3;hide and seek=3
t316~Name something that no wedding ceremony should be without.~bride=23;minister=22;rings=19;music=12;flowers=8;groom=7;vows=3
t317~Name a musical instrument that's difficult to play.~violin=34;harp=14;piano=14;guitar=11;flute=9;trumpet=9;oboe=5
t318~Name a toy that might be operated by remote control.~car=52;airplane=28;boat=11;tractor=4;motorcycle=3;robot dog=2
t321~Name something deep sea divers wear that you'd look silly wearing in the pool.~flippers=48;oxygen tank=33;mask=8;wet suit=7;snorkel=3
t326~Name something grownups sleep with in order to feel secure.~spouse=39;extra pillows=19;stuffed animal=14;blanket=10;night light=8;gun=3;pet=2
t328~Name something you might ask a house sitter to do while staying at your place.~clean=36;water plants=33;feed animals=8;take out trash=8;get mail=7
t329~Name something that parents are always telling their kids to clean.~their rooms=49;their teeth=17;their hands=13;behind their ears=10;their plates=8
t330~Name a reason you'd go by a nickname instead of your full name.~shorter=44;dislike full name=31;friends/family insist=12;rare name/hard to say=7;nickname sounds cool=5
t331~Name a place where it would be rude to laugh.~funeral=48;church=17;library=16;serious movie=5;hospital=5;court=4
t335~Name a typical holiday casserole.~green bean=23;tuna=21;chicken=17;turkey=15;sweet potato=11;broccoli=5;mushroom=2
t336~Name a small creature who can be very noisy.~cricket=38;bird=28;chihuahua=15;cat=11;frog=5
t338~Name something you might hook up to your TV.~dvd=49;cable=25;video game=9;antenna=6;satellite dish=4;entertainment center=2
t339~Name something an office worker says they could use more of.~paper=28;time=16;money=16;pens/pencils=12;breaks/time off=11;assistance=7;coffee=6
t341~Name a canned food that you'd never eat directly from the can.~tuna=25;soup=24;beans=18;corn=15;spam=8;pet food=4
t342~Name a room in the house where people like to read.~bedroom=40;living room=22;den=14;family room=9;bathroom=9;library=4
t345~Name a type of item that might be sold fake by a street vendor.~watch=52;purse=22;jewelry=11;fur/leather coat=7;dvd=4;perfume=3
t346~Name something people keep near their favorite easy chair.~remote control=47;magazines=18;telephone=11;newspaper=10;books=9;drink=5
t347~Name something people do to keep warm in the winter.~snuggle=28;drink hot cocoa=25;build a fire=25;turn up heat=7;wear a coat=7;exercise=4;blanket=3
t348~Name a sea creature you'd hate to run into while scuba diving.~shark=42;sea snake=30;octopus=12;whale=7;electric eel=2;squid=2
t351~Name something that a person might change many times throughout their life.~hair=31;clothes=24;careers=20;address=9;last name=7;partners=4
t352~Name something you keep in your pocket or purse "just in case."~money=32;personal products=24;tissue=18;mace/weapon=12;medicine=6;gum=5
t357~Name a hygiene product that you hope your office mate uses every day.~soap=34;deodorant=30;toothpaste=19;shampoo=5;mouthwash=4;hand sanitizer=4;perfume=3
t358~Name a profession where you might be called a shark.~loan shark=31;gambler=21;pool player=15;lawyer=14;car dealer=8;agent=6;politician=5
t364~Name the worst thing to have to share with a sibling.~clothes=33;bedroom=25;bed=20;toys=10;food=4;bathroom=3;car=3
t365~Name a reason why a baby may be more fussy than usual.~hungry=32;teething=22;tired=14;sickness=13;wet diaper=10;colic=3
t366~Name something you'd expect to see a lot of in Hawaii.~beaches=25;flower necklace=25;palm trees=15;water=9;hula dancers=7;girls in bikinis=7;pineapples=7
t368~Name something you wave in the air.~hands=39;flag=24;sign/banner=13;kite=11;lighter=6
t369~Name something kids use for fun, but adults use for exercise.~bike=48;ball=24;jumprope=18;trampoline=6;swimming pool=3
t374~Name a place you wait where it could be awkward to make too much small talk with others.~hospital=33;bathroom=29;bus stop=15;jail=13;voting booth=4;court/lawyer=4
t376~Name an occasion for which people return to their hometown.~reunion=37;christmas=27;wedding=21;funeral=10;birthday=3
t385~Name a good occupation for a woman who was head cheerleader.~dancer=33;coach/teacher=28;model=16;motivational speaker=12;fitness instructor=9
t391~Name an ingredient that you use in baking but would not eat on its own.~flour=43;salt=20;butter=11;sugar=9;baking soda=7;vanilla=4;oil=3
t394~Name a personality trait you hope people use when talking about you.~kind=38;funny=25;friendly=10;smart=9;honest=7;happy=4;fun=3
t395~Name a gift that's great to give to children if you don't live with them.~drum=30;candy=22;dog=16;horn=12;guitar=10;toy gun=7
t396~Name something parents worry that their kids do too much of.~watch tv=48;eat=14;sleep=12;party=10;play video games=5;text=4
t397~Name something you see on the set of every game show.~host=42;contestants=24;lights=12;people=6;podiums=5;announcer=4
t398~Name something people do in the woods that probably annoys the animals living there.~hunt=36;relieve themselves=33;camp=16;cut down trees=7;litter=4
t399~Name a fruit that people might add to jello.~strawberry=20;apple=18;pineapple=16;peach=16;banana=14;grape=7;cherry=5
t402~No matter what your age, name something that can make you feel like a kid again.~eating sweets=29;falling in love=27;playing games/sports=13;being around kids=8;disney/theme park=7;riding a bike=6;dancing=4
t405~Name an appliance you avoid using when people are sleeping.~vacuum=34;blender=32;tv=10;dishwasher=7;washer/dryer=6;microwave=5
t406~Name a breakfast food you could prepare using just one hand.~toast=39;eggs=28;cereal=23;waffle/pop tart=3;bacon=3
t411~Name a reason why you might want to hide from someone at work.~don't like them=39;late=29;owe them money=19;it's your ex=8;in trouble=4
t417~Name something you carry with you just in case but hate to get stuck carrying.~jacket=31;purse/wallet=19;cell phone=17;camera=14;umbrella=12;water bottle=6
t418~Name something about money that's hard to explain to a kid.~taxes=37;credit=25;interest=12;budget=8;stocks=7;mortgage=6;loans=5
t419~Name something you would rent, but probably not buy.~limo/vehicle=37;dvd=23;vacation home=22;carpet cleaner=7;tuxedo/gown=5;storage unit=3
t429~Name an ingredient in a casserole.~noodles=28;meat/fish=25;cheese=23;green beans=11;cream=9;eggs=4
t434~Name a breakfast item that you'd find on the menu of a fancy restaurant, but not your local diner.~eggs benedict=35;crepes=21;belgian waffles=15;bagel=13;quiche=8;croissant=4
t438~Name something that celebrities and young children have in common.~spoiled=45;crave attention=15;have lots of toys=11;immature=10;no privacy=7;they pretend=5
t439~Name an instance when a parent might try to distract a child.~getting a shot=34;violent movie=20;upset/hurt=15;tooth pulled=12;shopping trip=8;hiding a gift=8
t441~Name something a person might reach for at the dinner table.~salt and pepper=43;glass=15;silverware=14;bread=9;napkins=8;butter=6;food=5
t444~Name an activity people commonly take up after retirement.~golf=47;gardening=17;traveling=16;fishing=10;playing an instrument=3;knitting=3
t447~Name something a bachelor might buy for his bedroom to make it more romantic.~candles=35;mirrors=25;colored lights=16;silk sheets=11;stereo system=6
t448~Name something kids do over their summer vacation.~swim=32;play=24;go to camp=17;sleep in=12;travel=5;watch tv=3;read=3
t451~Name a reason why someone might be able to retire at 40.~high paying job=33;military veteran=20;won the lottery=20;inheritance/family=10;pro athlete=9;started work early=7
t454~Name something that you would buy at a bakery for Christmas.~cookies=40;cake=17;pie=16;fruit cake=10;bread=5;rolls=5
t455~Name something you need when you're moving.~moving truck=44;boxes=33;dolly=12;friends to help=6;movers=4
t462~Name something that a circus performer's parents would cringe at seeing him perform.~tightrope=43;trapeze=28;taming lion=12;sword swallowing=9;eating fire=7
t467~Name a movie that has become a cult classic.~rocky horror=31;pulp fiction=20;a clockwork orange=15;breakfast club=12;napoleon dynamite=11;blair witch project=6
t468~Name a tourist attraction that offers a great view.~grand canyon=30;empire state building=15;space needle=14;eiffel tower=12;washington monument=9;niagara falls=7;st. louis arch=5
t470~Name a part of grooming that you'd spend more time on before a big date.~fixing hair=39;applying makeup=21;shaving=18;dressing=7;showering=6;brushing teeth=6
t474~Name a food that would be disgusting to be fed romantically.~fish=28;soup=19;pizza=16;noodles=12;hot dog=8;ribs=7;chicken=6
t477~Name an occupation where women are often portrayed as sexy.~nurse=33;dancer=25;model=17;waitress=13;secretary=7
t478~Name something a deejay needs to play a gig.~music=34;turntable=23;microphone=16;laptop/ipod=12;sound system=9
t479~Name something a pirate has to take off before he goes to bed.~eye patch=32;hook=24;hat=21;wooden leg=7;sword=6;parrot=5
t480~Name a vegetable that people like to steam.~broccoli=52;carrots=24;corn=7;cabbage=5;cauliflower=4;asparagus=4;green beans=3
t482~Name something restaurants have in them to appear fancier.~table linens=33;fancy food=28;candles=20;wine list=9;chandelier=8
t484~Name something you can buy at a western store that you probably can't buy in a regular clothing store.~cowboy boots=41;cowboy hat=34;chaps=7;spurs=6;rope=3;saddle=3
t584~Name something a gladiator might take into battle.~sword=44;shield=29;helmet=13;axe=8;trident=6
t585~Name something you do in front of the mirror that you might not want anyone else to see.~dance=32;singing=30;flexing=12;popping a zit=10;nose picking=9;be nude=7
t591~Name a canned food you always have in your cupboard.~baked beans=43;tomatoes=15;spaghetti=12;soup=12;tuna=6;corn=4
t594~Name something you wish people would do more often.~be polite=31;smile=22;say thank you=18;shower=12;pray=11;help others=6
t596~Name something that is dangerous for children to play with.~knives=30;matches=25;fires=16;guns=12;scissors=12;electrical socket=5
t598~Name something kids want to do over and over when they first learn it.~ride bike=33;talk=25;walk=16;swim=11;tie shoes=8;read=7
t601~Name something a stay-at-home parent does while the kids are napping.~clean=46;sleep=25;watch tv=13;cook=10;read=6
t604~Name something you should always point out to a friend even though it's embarrassing.~food in teeth=29;need a kleenex=24;bad breath=21;zipper down=16;body odor=6;behaving badly=3
t616~Name something kids love to drink.~soft drink=37;kool-aid=27;juice=21;milk=9;hot chocolate=4
t625~Name something you see on the cover of a Christmas card.~santa=40;christmas tree=22;snow=14;nativity scene=12;family photos=6;snowman=6
t627~Name something dogs like to chase.~cats=47;cars=19;tails=16;balls=13;mailman=5
t630~Name something people might skip.~breakfast=38;class=30;jump ropes=11;lunch=10;work=6;church=5
t636~Name a command people give their dogs that they might wish they could give to their teenagers.~sit=32;stay=24;come here=16;fetch=14;speak=9;quiet=5
t637~Name something a really lazy guy might teach his dog to fetch for him.~beer=34;remote=26;newspaper=19;clothes/shoes=18;cigarettes=2
t638~Name something that people in the military use all the time.~uniforms=39;combat boots=24;helmets=19;camouflage=13;dog tags=5
t639~Name something people hate being interrupted while doing.~eating=25;talking=24;sleeping=19;reading=16;bathing=15
t640~Name something on her body that a woman might try to cover up.~stomach=26;cleavage=20;pimple=18;tattoo=17;mole=12;wrinkles=5
t645~Name someone that people have to hire if they decide to build a house.~contractor=40;carpenter=22;architect=16;electrician=14;plumber=3
t648~Name something you buy by the roll.~toilet paper=37;paper towels=27;tape=10;bread=8;wrapping paper=7;film=6;carpet=5
t654~Name a movie about robots.~i robot=43;robocop=21;terminator=13;transformers=12;short circuit=5;wall-e=5
t656~Name something you would put in a smoothie.~strawberry=42;banana=28;blueberry=12;chocolate=10;mango=8
t657~Name a movie with talking animals.~dr. dolittle=30;madagascar=23;babe=21;shrek=13;lion king=12
t658~Name something the U.S. government spends too much money on.~wars=43;foreign aid=23;welfare=17;politicians=9;defense=8
t662~Name a sport that shouldn't be played in high school.~football=34;hockey=21;boxing=15;wrestling=13;golf=9;rugby=8
t670~Name something people do to relax.~read=34;bathe=26;watch tv=16;sleep=10;listen to music=9;spa=5
t674~Name something that usually happens in September.~school begins=37;labor day=35;leaves turn color=12;fall=6;football season=3
t677~Name a holiday that people wear special colors for.~christmas=51;st. patrick's day=28;fourth of july=12;easter=3;halloween=2
t686~Name something that never lasts as long as you hope it would.~money=46;love=20;vacation=17;making love=7;food=5
t691~Name a sound kids make when they sing "Old MacDonald."~oink=32;moo=31;quack=29;e-i-e-i-o=6;cluck=2
t695~Name a type of receipt that a wife might find in her cheating husband's pocket.~hotel/motel=50;jewelry store=21;florist=10;restaurant=9;lingerie/clothes=4;bar=2;perfume=2
t696~Name something you might buy used.~cars=50;clothes=20;furniture=15;book=8;electronics=6
t698~Name something you see on a roulette table.~chips=33;ball=20;numbers=17;money=8;wheel=7;dice=7;cards=5
t710~Name something you might do when your hair is a mess.~wear hat=34;comb it=33;wash it=11;hairdresser=9;scarf=4;ponytail=2
t712~Name something you should read the manual before using but most people don't.~car=33;tv=32;computer=17;cell phone=5;microwave=4;dvd player=3
t716~Name something you would applaud.~concerts=49;plays=21;graduation=12;game show=10;speaker=8
t717~Name a place that has a lot of exits.~movie theater=36;hospital=24;shopping mall=17;school=14;freeway=9
t720~Name something you would give up if you were training for a marathon.~candy=44;fast food=19;smoking=15;soda=11;alcohol=10
t721~Name something pregnant women have trouble getting out of.~car=31;bed=19;chair=12;clothes=11;weight=10;labor=8;bathtub=5
t727~Name something people often buy on credit.~car=52;house=16;clothes=11;furniture=9;appliances=7;gasoline=5
t734~Name something you might keep within arm's reach while on a road trip.~phone=38;map=33;water=15;money=8;purse=6
t740~Name something that both infants and adults find soothing.~music=48;affection=15;bathing=15;sleeping=8;milk=5;rocking=3
t742~Name something you might do while stuck in traffic.~listen to radio=43;sing=20;talk on the phone=17;text=11;read=9
t744~Name something you hate cleaning.~bathroom=38;the toilet=30;stove=14;refrigerator=7;windows=6;dirty dishes=5
t748~Name a type of ball you would be surprised to see a golfer tee off with.~basketball=30;football=23;baseball=20;tennis ball=6;bowling ball=5;soccer ball=5;beach ball=3;ping pong ball=2
t750~Name something you might find in a freezer.~meat=33;ice=31;ice cream=22;popsicles=4;pizza=2
t751~Name something a waitress should never be without.~pen=51;pencil=25;pad=8;apron=3;good hearing=3;broom=2;car=2;comfortable shoes=2
t760~Name something that goes around the world.~plane=45;sun=30;moon=16;satellite=3;ship=3
t761~Name a way to prepare eggs.~scrambled=41;fried=23;hard boiled=18;over easy=7;poached eggs=6;sunny side up=5
t764~Name something you might find on a deserted island.~palm tree=41;sand=33;water=6;dirt=4;land=2;wild animals=2;fruit=2;cactus=2
t767~Name a way that you can tell your dog is sick.~lays around/mopes=44;throws up=17;nose is hot/dry=12;won't eat=11;whines/yelps=4;coughs=3;doesn't bark=3
t769~Name a food that is commonly served as an appetizer.~cheese=34;chicken wings=30;shrimp=16;chips=13;salad=7
t771~Name a place children are sent when they misbehave.~bedroom=47;corner/time-out=31;principal's office=8;juvenile detention=7;boarding school=3
t774~Name something a first-time knitter makes.~scarf=27;blanket=24;sweater=22;hat=10;socks/slippers=5;potholder=3;mittens=3
t779~Name something Switzerland is famous for.~chocolate=29;alps=24;swiss cheese=23;skiing=12;watches=7;bank accounts=5
t781~Name a place that offers senior citizen discounts.~restaurant=50;movie theater=14;department store=10;hotel=10;grocery store=5;drug store=4;airline=2
t787~Name something parents do for their children long after the children could do it themselves.~feed them=43;laundry=25;dress them=9;clean their rooms=7;pay bills=6;tie their shoes=5
t789~Name a ride at Disneyland.~space mountain=34;teacups=23;matterhorn bobsled=18;small world=14;splash mountain=6;tower of terror=5
t790~Name something that always comes in pairs.~shoes=48;socks=35;twins=6;eyes=2;gloves=2;jeans=2
t792~Name the most famous person alive.~barack obama=52;oprah=32;bill gates=6;will smith=5;madonna=5
t802~Name an instance when a teenager would be reminded to use their head.~school/test=46;driving=18;at a party=12;on a date=11;in a fight=8
t820~Name something a parent would not want their kid doing in his school picture.~frowning=29;picking his nose=26;crying=18;making a funny face=10;sticking out tongue=6;blinking=4
t825~Name a job that doesn't allow you to be very creative.~police officer=30;accountant=28;secretary=15;fast food worker=15;cashier=10
t831~Name something guys like to shoot.~guns/target=29;animals/birds=24;pool=19;basketball/hoops=16;the breeze=5
t834~Name something great about being an adult.~freedom=31;no curfew=23;allowed to drink=13;make decisions=12;driving=11;making money=10
t835~Name a job where networking is key.~sales=46;lawyer=17;realtor=14;finance=14;politician=9
t839~Name something you might see at a grocery check out counter.~magazines=40;cash register=23;candy=22;clerk=7;paper bags=2;scales=2
t849~Name something people often open their mouth to do.~talk/yell=42;eat/drink=41;yawn=8;sing=4;dental work/clean=3
t851~Name something that kids who are home schooled would have a hard time getting used to in public school.~classmates=47;different teachers=21;cafeteria food=16;bells/schedules=10;gym class=6
t855~Name something you might scratch.~head=39;your back=22;lottery tickets=18;bug bites=10;buttocks=6;car=5
t857~Name something everyone complains about.~weather=25;work=21;money=17;bills=14;taxes=12;traffic=6;gas prices=5
t866~Name something that comes in packs of six or twelve.~soda=36;beer=35;eggs=9;hot dogs=4;toilet tissue=3;gum=3;donuts=3
t869~Name a pet that isn't much work, but also isn't much fun.~fish=46;reptile=21;bird=5;cat=4;rat=4;hermit crab=4;dog=4;pet rock=4
t874~Name something a childless couple does more than a couple with kids.~traveling=41;going out=30;eat out=17;relax=7;shopping=5
t875~Name a video game console.~xbox=37;playstation=30;wii=16;sega genesis=12;atari=5
t881~Name an exotic animal you would like to eat.~snake=23;tiger=23;alligator=18;monkey=13;zebras=13;ostrich=10
t882~Name a breakfast cereal that adults hate but children don't.~raisin bran=27;cheerios=25;wheaties=20;corn flakes=16;special k=12
t887~Name something you buy that has to be weighed first.~fruit=47;meat=27;vegetables=8;fish=7;cheese=3
t891~Name something that's really, really hairy.~ape=38;dog=27;human=15;cat=7;bear=5;skunk=3
t901~Name a flower that can also be a woman's name.~rose=40;lily=26;daisy=21;poppy=7;violet=6
t906~Name a famous cop from TV or movies.~robocop=37;frank poncherello=17;dirty harry=16;baretta=12;kojak=11;magnum pi=7
t909~Name an event where you might find ticket scalpers.~concert=47;basketball=23;baseball=9;football=9;hockey=7;race track=5
t937~Name something a man might charge on a credit card that would make his wife suspect he's cheating on her.~hotel/motel=41;lingerie/clothes=25;jewelry=14;flowers=12;perfume=3
t941~Name a food you might eat on a stick.~corn dog=50;popsicle=23;chicken=11;shish kebab=9;candy apple=7
t946~Name something a woman wears when she's feeling fat.~girdle=26;sweats=22;big shirt=18;black clothes=13;muumuu=13
t955~Name a type of machine that requires coins.~vending machine=44;slot machine=28;payphone=12;washer=6;parking meter=3
t960~Name something that happens in the royal family that usually makes the news.~affairs/scandals=47;weddings=33;deaths/funerals=13;family feuds=2;births=2
t967~Name an event that wives get more excited about than their husbands.~wedding=50;sale=21;valentine's day=13;mother's day=5;anniversary=4
t969~Name the coldest room in the house.~bedroom=34;bathroom=33;basement=14;living room=8;dining room=3;garage=2
t970~Name a place you might ride your bicycle to.~the park=47;the store=21;school=18;work=6;friend's house=4;the beach=4
t972~Name something that just about everybody has a jar of in their refrigerator.~jam=32;mayonnaise=25;pickles=18;mustard=13;peanut butter=5;ketchup=4
t974~Name something that people's bodies tell them it's time to do.~go to sleep=34;go to bathroom=33;eat/drink=13;take a bath=12;exercise=3
t982~Name somewhere children love to go but adults don't.~park=42;amusement park=22;chuck e cheese=20;petting zoo=11;arcades=5
t984~Name something people store in a cupboard.~dishes=33;canned food=25;flour=20;cups=9;sugar=7;cereal=6
t985~Name something pregnant women are warned not to do.~drink alcohol=45;smoke=36;lift heavy things=6;run=4;drugs=3
t989~Name something that people want to do early in life.~have children=32;travel=22;getting married=17;retire=13;go to college=11;get rich=5
t992~Name something you close.~door=39;window=27;mouth=17;eyes=10;book=7
t995~Name something that can make a long flight seem even longer.~crying baby=51;turbulence=23;bad weather=11;no leg room=11;delays=4
t996~Name something you'd have at a Hawaiian theme party.~food/luau=33;leis/flowers=31;grass/hula skirts=13;hula dancers=7;island cocktails=4;hawaiian music=4
t998~Name a place where you would find a vending machine.~hotel=27;hospital=23;airport=18;cafeteria=13;schools=12;break room=7
t1004~Name a type of repairman whom you suspect is out to cheat you.~plumber=36;mechanic=35;roofer=8;electrician=5;cableman=4;tv repairman=2;builder=2
t1011~Name someone famous with the first name of Michael.~michael jackson=42;michael jordan=31;michael douglas=15;michael landon=6;michael j. fox=4
t1014~Name something you do at a concert.~dance=31;sing=31;scream=19;drink=11;clap=8
t1015~Name something that your kids might do before asking you for a favor.~do chores=25;say i love you=19;hug/kiss you=16;compliment/suck up=15;behave/act sweet=13;make plans=12
t1024~Name something you might do to celebrate during the summer.~party=49;at the beach=27;barbecue=14;picnic=6;fireworks=4
t1028~Name something you might see at a carnival.~ferris wheel=36;rides=26;clowns=25;elephants=8;children=5
t1030~Name something people do with their mouth.~talk=41;chew=35;kiss=11;whistle=8;smile=5
t1031~Name something a person might do as part of spring cleaning.~clean window=41;dusting=24;clean closet=19;garage sale=10;clean garage=6
t1034~Name a movie monster you think could take Dracula in a fight.~godzilla=43;frankenstein=26;king kong=13;wolfman/werewolf=10;freddy krueger=5;jason=2
t1039~Name an excuse for lateness that bosses get sick of hearing.~overslept/alarm=27;traffic jam=26;car trouble=20;missed bus/train=17;sick kids=4;not feeling well=3
t1045~Name something every husband wants to come home to.~cooked meal=51;loving wife/kids=31;clean home=11;hot lovin'/sex=4;peace & quiet=2
t1047~Name a member of the wedding party.~bride=45;bridesmaid=15;maid of honor=15;groom=13;best man=12
t1050~Name something that comes in a box.~cereal=38;shoes=35;chocolate=14;candy=8;jewelry=5
t1051~Name something you would like to see when traveling through Europe.~eiffel tower=43;big ben=27;stonehenge=16;alps=8;rome=6
t1052~Name a reason why a person might be jumping.~for joy/good news=34;jumping jacks/exercise=21;playing jump rope=21;sky diving=11;on a trampoline=7;to reach something=3
t1054~Name an animal that might be described as majestic.~lion=52;horse=19;eagle=13;tiger=9;unicorn=7
t1057~Name something you might brush.~hair=37;teeth=32;pets=16;paint=10;your shoulders off=5
t1064~Name a snack that's sold at sporting events.~hot dogs=45;popcorn=25;peanuts=15;nachos=5;pretzels=3
t1074~Name a legendary baseball player.~babe ruth=24;jackie robinson=19;joe dimaggio=18;hank aaron=17;mickey mantle=14;nolan ryan=8
t1075~Name something people buy that comes in "stick" form.~gum=40;deodorant=31;butter=16;lipstick=6;glue=2
t1080~Name a junk item lying around in your house.~newspapers=22;magazines=20;mail=20;car=13;tires=13;televisions=11
t1104~Name something that has a manager.~store=33;restaurant=24;sports=14;employee=8;actor=6;rockband=5;me=2
t1106~Name an occupation in which you are on duty.~police officer=31;soldier=22;doctor=18;nurse=17;firefighter=12
t1111~Name something you'd find in a ring.~gems=51;boxer=19;inscriptions=10;dirt=7;circus act=6
t1119~Name something people might bring to a gym.~towel=40;water bottle=25;change of clothes=9;gym bag=7;sneakers=7;gym clothes=7
t1125~Name an annual event that you do not look forward to.~birthday=27;tax time=24;family reunion=22;christmas=18;doctor's appointment=9
t1131~Name a furry creature that would not make a good pet.~bear=39;skunks=26;lions=16;raccoons=7;rat=6;tiger=6
t1134~Name something you do while you soak in the bathtub.~read=51;relax=25;listen to music=11;sing=8;drink wine=5
t1136~Name a reason why you might close your eyes.~sleep=39;scared=23;bright light=16;kiss=9;sneezing=8;praying=5
t1141~Name something that loses its elasticity.~clothes=46;skin=31;elastic bands=13;balloon=4;pantyhose=2
t1145~Name something you think of when you think of China.~chinese food=40;great wall of china=17;exports=14;population=13;chopsticks=10;pandas=6
t1165~Name something you would not want to wake up next to.~corpse=33;bear=21;snake=17;spider=11;stranger=10;an ex=8
t1166~Name something that is never there when you need it.~money=40;pen/pencil=14;significant other=13;police officer=11;keys=9;friends=7;remote control=6
t1167~Name a sport for which athletes wear special shoes.~american football=25;bowling=19;soccer=17;golf=15;baseball=10;basketball=7
t1169~Name a place where people like to go skiing.~colorado=29;aspen=23;mountains=22;the alps=12;tahoe=7;the poconos=7
t1170~Name something that might be served at a poolside snack bar.~soft drinks=44;ice cream=15;hot dogs=14;chips=13;fruit=8;beer=6
t1174~Name something you might make someone do while they are hypnotized.~bark=38;talk=23;act like a chicken=17;dance=15;sing=7
t1184~Name something a tall person might say is too short for them.~pants/clothing=35;doorway/ceiling=20;bed=14;a partner=11;sink=9;shower head=7
t1205~Tell me something you'd hear on the radio that would lead you to believe that the host is inexperienced.~stuttering=39;dead air=31;profanity=12;belch/cough=10;wrong song=6
t1206~Tell me a popular type of homemade candy served during the holidays.~fudge=44;chocolates=21;peanut brittle=14;toffee=9;taffy=7
t1207~Tell me an activity you might do to prove you aren't afraid of heights.~sky dive=43;bungee jump=26;rock climb=12;climb a ladder=6;paraglide=5
t1212~Tell me a slang word for "underwear."~drawers=31;panties=29;undies=12;boxer shorts=9;skivvies=7;briefs=5;knickers=3
t1214~Tell me a way you warm up your hands when they're cold.~rub them together=39;breathe on them=21;gloves/mittens=16;under warm water=10;use pockets=6;fire place/heater=5
t1215~Tell me a situation that makes just about everyone nervous.~wedding=27;dating=21;job interview=16;doctor's appt=13;public speaking=12;taking a test=6
t1216~Tell me something that makes you mad when you're watching TV.~commercials=30;background noise=28;phone rings=18;bad reception=15;violence=7
t1218~Tell me something kids fight over on a long car ride.~toys=46;radio=23;space=18;window seat=7;snack=4
t1220~Tell me an excuse you'd use to avoid singing at a karaoke club.~sore throat/sick=49;can't sing=24;lost voice=13;too much to drink=7;stage fright=5
t1222~Tell me a breakfast item that only tastes good if it's crispy.~bacon=46;french toast=29;cereal=18;waffles=3;hash browns=3
t1226~Tell me a place where you feel the need to get up and stretch your legs.~airplane=28;work=28;car/bus trip=15;place of worship=10;school=7;movie theater=6
t1227~Tell me a profession that works long hours.~doctor=38;police=17;firefighter=15;lawyer=12;teachers=11;nurse=7
t1229~Name something you might find in a nurse's pocket.~pen=45;thermometer=18;syringe=11;watch=9;stethoscope=7;gloves=5;pills=3
t1236~Tell me the title of a movie that used claymotion or puppets.~muppet movie=36;gumby the movie=16;wallace and gromit=13;dark crystal=12;chicken run=9;team america=6;nightmare before christmas=5
t1244~Tell me something you might keep under your sink.~cleaning supplies=43;dish soap=37;drain cleaner=9;plunger=6;toilet paper=5
t1247~Tell me something that people have a hard time remembering.~phone numbers=30;birthdays=26;names=24;anniversaries=11;passwords=7
t1249~Tell me something people often keep in their attic.~christmas decorations=35;old clothes=25;furniture=15;boxes=9;junk=8;pictures=8
t1251~Tell me something you might want to make disappear.~bills=43;debt=18;a family member=17;extra weight=13;pimples=9
t1257~Tell me something you might order in an Italian restaurant.~spaghetti=52;lasagna=29;pizza=8;cannoli=6;eggplant parmesan=5
t1261~Tell me something you might dig up.~treasure=33;plants=26;bones=23;information=12;worms=6
t1266~Tell me something that looks terrible when it's wet.~dogs/pets=43;hair=36;clothes/shoes=12;bread=4;newspaper=2
t1267~Tell me one fact about John Lennon.~was a Beatle=33=beatles|band;singer=25;shot=25;married yoko=8;wore glasses=5;has sons=2;believed in peace=2
t1270~Tell me something a kid might try to hide from their parents.~report card=44;bad grades=33;candy=10;secrets=8;money=5
t1274~Tell me something you would hate to be on when it breaks down.~roller coaster=38;airplanes=19;elevator=14;ferris wheel=13;car=10;train=6
t1278~Tell me something you might forget to put on in the morning and then feel weird all day.~deodorant=39;underwear=19;watch/jewelry=12;makeup=11;socks=10;belt=4;false teeth=2
t1286~What are some things truckers might take with them on a trip?~food=27;map=21;change of clothes=17;coffee=15;companion=9;music=5;cell phone=4
t1287~What's the first thing new parents buy after finding out they're having a baby?~crib=48;clothes=30;diapers=10;stroller=4;bottles=3;car seat=3
t1288~What are some things that people send by email that they used to send through the mail?~letter=37;pictures=23;cards=16;invitations=10;bills=8
t1290~What kind of a weather event makes the front page of the news?~hurricane=32;snow/blizzard=31;tornado=28;flood=4;earthquake=3
t1295~Name a popular type of flower used in a wedding.~roses=44;tulips=23;lilies=18;carnations=11;daisies=3
t1296~What one thing would you most hate to forget to pack on a trip?~clothes=34;toothbrush=30;money=21;camera=9;passport=4
t1298~Which show might you see a man on that would cause you to cancel your date with him immediately?~cops=31;cheaters=27;america's most wanted=21;jerry springer=13;the bachelor=5
t1299~Which orchestra instrument would be most effective if you wanted to wake someone up?~trumpet=40;tuba=23;french horn=17;drums=7;cymbals=5;xylophone=3;trombone=3
t1304~What might a washing machine do that would make you get rid of it?~stop working=34;leak=28;ruin clothes=11;make noise=9;overflow=8;shake=3
t1306~What occupation might someone have if they carry a folder marked "top secret"?~private investigator=28;police officer=25;lawyer=17;politician=12;soldier=8;irs=3;doctor=3
t1314~Which style of music would be least effective to sing when putting your baby to sleep?~rock=38;hip hop=35;heavy metal=17;classical=4;jazz=3;opera=3
t1316~What line of work should you get into if your hairstyle is stiff and plastered with hairspray?~politician=30;model=25;newscaster=20;actor=15;hairdresser=4
t1317~Why might someone who doesn't like reading go to the library?~use computer=36;study=31;meet people=13;research=10;it's quiet=5
t1318~What type of product has commercials that make you want what they're selling?~food=30;beer=24;car=18;hair care products=12;toys=7;makeup=7
t1321~Which Olympic sport would be most fun to watch live?~swimming=39;gymnastics=21;basketball=15;hockey=9;track=8;ice skating=5
t1322~What might you find out about a house that would make you back out of buying it?~haunted=38;termites=28;mold=18;price went up=6;leaky roof=5;bad foundation=3
t1325~What would you hate to live next to, because the noise would prevent you from sleeping?~airport=31;train=24;bar=19;fire station=9;highway=7;dog=6
t1328~Which physical characteristics would tell you that someone was part alien?~big eyes=29;green skin=26;big head=18;small/pointy ears=17;antenna=7
t1329~Why might you have to stop the car during a long ride?~use bathroom=40;get gas=18;eat=15;car trouble=11;need rest=7;car sick=5;kids fighting=4
t1332~When sitting close to a date, what clue might they give that they like you?~holds your hand=28;kisses you=25;smiling=21;arm around you=12;move closer=7;looking at you=5
t1334~While vacationing, what might a cheapskate buy as a souvenir for her friends?~postcard=32;keychain=28;t shirt=10;magnet=9;shot glass=9;pen=4;mug=4
t1335~What can you find out about a person by reading their bumper stickers?~religion=37;politics=15;sense of humor=13;age=12;if they have kids=9;male/female=9;where they live=3
t1337~What would you do in a job interview that would guarantee you don't get the job?~chew gum/candy=28;lie=20;pass gas=20;swear=11;smoke=9;sleep=5;arrive late=4
t1340~What kind of gift would you get somebody that spends a lot of time at the beach?~towel=45;bathing suit=17;sunscreen=10;umbrella=10;sunglasses=8;beach chair=7
t1341~What might a date do in the first minutes that tells you they have bad manners?~burp=40;leave=15;spit=14;try to kiss you=11;swear=7;not open door=7;talk on phone=3
t1342~When it gets chilly outside, but you don't want to turn on the heat, what do you do?~wear extra clothes=31;wrap in a blanket=20;light a fire=16;cuddle up=14;take a bath=9;drink something hot=8
t1345~Who or what might enter a house without using the front door?~burglar=35;pet=29;santa claus=18;kid/teen=10;police officer=5
t1365~Where might you be if someone asks, "Room for one more?"~taxi/car=26;elevator=21;public transit=18;restaurant=17;bar=15
t1367~While the rich get richer, name something everyone else is having trouble affording.~housing=33;food=16;car=15;gas=13;taxes=8;television=6;schooling=3
t1368~We surveyed 100 married women. If you didn't cook for your husband, what would he do?~cook for himself=40;order out=35;complain/get mad=10;starve=10;go to his mom's=3
t1371~While in flight, what would you hate to see the pilot doing instead of flying the plane?~napping=50;drinking=25;using phone=8;reading=7;snacking=5;socializing in cabin=3
t1376~When you sneak out of work and get caught, name the reason you give for leaving.~felt sick=49;family/emergency=30;dr./dentist appt=7;get a bite/lunch=4;went to smoke=3
t1380~What would you do if you saw a ghost?~scream=42;talk to it=24;run=18;pray=4;faint=3;pinch myself=3
t1390~We surveyed 100 men. If you wanted to be a ladies' man, name something you would need.~big bucks=42;flashy car=12;charm/gift of gab=10;have buff bod=8;have a good job=8;handsome face=7;fine threads=5
t1396~What is one of the first things a pirate learns to do?~sailing=42;fighting=22;stealing=18;saying arr=11;swimming=7
t1399~We surveyed 100 married men. Which of the seven dwarfs describes your wife in bed?~happy=50;sleepy=27;bashful=8;grumpy=7;dopey=4
t1406~What do you do to help out the less fortunate at the holidays?~give money=44;donate canned goods=24;serve meals=12;donate toys=8;invite to dinner=4
t1411~Where is the last place you would want to spend your weekend?~work=36;jail=29;hospital=17;home=13;church=5
t1415~We surveyed 100 women. What do you do when you discover there's a mouse in the house?~set trap=43;scream=24;get a cat=10;run/leave house=10;call someone/exterminator=9;jump on chair/bed=3
t1416~What is the first thing you do when you get off a long airplane flight?~stretch=40;find bathroom=19;get luggage=15;thank god=9;smoke=4;find family/friend=3;have a drink=3
t1420~When kids complain that they're bored, name something parents tell them to do.~play=37;chores=27;read book=24;homework=7;watch tv=3
t1422~We surveyed 100 married men. Name something you get every single Valentine's Day.~card=42;kiss/love=18;flowers=15;candy/chocolate=9;dinner=4;cologne=3;tie=3
t1425~What are some things that parents do to care for a sick child?~give medicine=40;make soup=26;take them to the doctor=15;take temp=13;cuddle=6
t1431~We surveyed 100 women. Name something you compliment a man on just to feed his ego.~his looks=37;his clothes=22;good body/strong=20;great personality=7;he smells good=4;his brain=3;his job=3
t1437~At a rock concert, name something people do when a song is over.~clap=47;scream=29;go home=12;call for encore=6;sit down=4
t1439~At the end of a work day, name something you're usually tired of.~paperwork=40;people=30;standing/sitting=10;boss=8;talking=4;computer=4
t1444~As Harry Potter gets older, name a part of his body that gets more hairy.~face=38;chest=35;arm=8;ears=5;head=3;back=3
t1479~During an argument, what might a teen do that makes their parents really angry?~yell=27;swear=20;slam doors=18;talk back=13;walk away=10;say i hate you=5;roll eyes=5
t1485~Finish this sentence: since I got married, I have more...~money=29;romance=24;kids=20;stress=11;bills=5;fun=4;weight=4
t1492~Give me a reason why friends might have a falling out.~money=33;children=27;marriage=22;move away=11;fighting=7
t1498~Give me something that you would hate to see when you return to your parked car.~ticket=40;flat tire=18;broken glass=11;dent/car hit=11;scratches=10;bird poop=4;not there=2
t1505~If you had a box in the attic labeled "wedding," name something that would be in it.~dress=37;photos=24;cake topper=15;veil=13;invitations=5;video tape=4
t1506~If there was a school for beauty queens, name a skill that would be taught there.~pageant walk=30;winning smile=16;make up application=16;pageant wave=14;hair styling=9;singing=6;correct posture=6
t1508~If there were no clean plates, what might you eat over?~napkin=35;sink=25;table=15;bowl=13;hand=7
t1509~If Barbie and Ken broke up, what might Barbie do with all the extra time?~shop=36;date=23;model/get a job=15;party=12;go to the beach=8;cruise in corvette=3
t1511~If you lived on Sesame Street, name somebody you might be friends with.~big bird=31;elmo=18;grover=14;ernie and bert=12;kermit=10;cookie monster=9;oscar the grouch=5
t1512~If Superman got old like the rest of us, name a sign that it might be time for him to retire.~can't fly=33;getting weak=26;slowing down=18;no x ray vision=7;gray hair=5;memory loss=4
t1515~If your company was saving money, name something that might not be at the holiday party.~food=42;alcohol=40;gifts=9;music=4;decorations=3
t1516~In which profession do you often find people with wacky hair?~hair stylist=45;musician=26;clown=15;scientist=5;model=3;comedian=3
t1518~In the heat of the moment, what might happen that could ruin it?~phone call=37;pass gas=20;family member=12;weather=11;sneeze/cough=8;door bell=6;bad breath=3
t1520~If you needed some fast cash, name a possession you might sell.~jewelry=49;car=24;tv=11;watch/clock=5;stocks=4;furniture=4;clothes=3
t1528~If Santa got the flu on Christmas Eve, who might he ask to fill in for him?~mrs. claus=47;elves=21;rudolph/reindeer=13;tooth fairy=8;easter bunny=6;kids' parents=4
t1529~If a teen gets his moves from Grandpa, what dance might he do at the prom?~waltz=26;the twist=22;swing/charleston=17;polka=13;square-dance=11;tango=5
t1535~If you criticize a chef's cooking, name something he might hit you with.~pot/pan=46;spatula=17;rolling pin=14;food=9;knife=3;cleaver=2;spoon=2
t1536~If you were the world's biggest slob, name something you might go an entire year without washing.~hair=45;clothes=34;sheets=9;dishes=6;car=4;bathroom=2
t1538~If bulls went on strike, name another animal that people would pay to see a matador fight.~horse=45;cow=24;lion=12;elephant=8;pig=4;tiger=4
t1549~Many hunters wear camouflage. Name a pattern you'd be surprised to see a hunter wear.~polka dots=36;stripes=33;floral=12;paisley=11;tie dye=5
t1550~Name something that's often brought into a pawn shop.~jewelry=36;tv=24;watch=17;gun=11;musical instrument=5;stereo=4
t1554~Name something on your body that you want to be shiny.~hair=39;teeth=22;nails=17;lips=8;eyes=6
t1555~Name something women wear that becomes uncomfortable after a while.~brassiere=50;high heels=21;underwear=15;girdle=9;nylons=3
t1556~Name a hair color that isn't natural.~green=27;bright red=20;blue=17;purple=13;orange=8;pink=8;yellow=3
t1557~Name a place where beverages are always overpriced.~bar/club=32;movie theater=19;concert=17;sporting event=14;airport=7;fair=6;coffee shop=3
t1558~Name something a little kid might tell you about Santa Claus.~he's plump=33;is jolly=14;has a beard=14;wears a red suit=12;he's real=11;brings presents=9;lives at north pole=3
t1560~Name something Hawaii is known for.~beaches=37;luau=15;volcanos=13;hula dancers=11;leis=9;pineapples=8;islands=6
t1561~Name a food that it's hard to keep your face clean while eating.~ice cream=26;ribs=25;spaghetti=25;sloppy joe=10;pizza=5;watermelon=4
t1566~Name a food that's baked in the oven but can't be cooked in the microwave.~cake=46;chicken=15;bread=14;cookies=11;pie=8;roast=3
t1567~Name something you try to avoid doing when posing for a photo.~closing eyes=35;smiling=22;laughing=12;sneezing=10;frowning=8;moving=6;slouching=5
t1568~Name a reason why a child can't wait to grow up.~drive=35;move out=22;have a job=14;no rules=12;romance=7;no school=3
t1574~Name something that a very thrifty person would re-use after a birthday party.~candles=48;wrapping paper=26;paper plates=9;plastic cups=6;decorations=4;tablecloth/napkins=3
t1575~Name something you'd need if you were going to be a private eye.~binoculars=23;camera=18;gun=16;car=13;clients=11;pen and paper=11
t1576~Name something kids love to eat that adults like too.~ice cream=30;candy=18;pizza=16;cookies=9;hot dog=8;french fries=7;popsicle=7
t1578~Name a job you would only do at night.~night watch=48;bartender=16;entertainer=14;janitor=12;bouncer=7
t1581~Name a place that gets crowded at the end of a work day.~bar=26;highway=20;bank=18;public transit=9;shopping center=9;grocery store=7;restaurant=6
t1584~Name something people think rich folks do all day instead of working.~shop=33;sleep=23;play golf=21;lay around=15;travel=5;have parties=3
t1586~Name something a camper does while camping that he wouldn't do at home.~build a fire=35;hike=18;sing campfire songs=17;sleep in a tent=14;use a latrine=10
t1589~Name a hidden cost when buying a car.~title=38;interest=22;tax=20;air conditioner=8;stereo=7
t1590~Name a place where you would not want to get into an argument with your partner.~place of worship=35;restaurant=25;in-laws/parents=12;work=10;movie theatre=7;supermarket=4
t1592~Name a household chore you do while sitting.~dusting=33;folding laundry=32;ironing=17;mending clothes=10;paying bills=5
t1596~Name something that both a dental office and a spa might have.~chair=29;water=29;magazines=14;towels=9;waiting room=9;music=8
t1597~Name something you can't wear to work at an office job.~shorts=33;jeans=32;mini skirt=12;bathing suit=12;cap=5;sneakers=4
t1602~Name the thing you most fear doing during an important job interview.~sounding stupid=32;not being hired=18;tongue tied=13;sweating=12;appearance=12;being nervous=5;forgetting name=4
t1605~Name something you can do during a car trip that you can't do during a plane ride.~pit stop=45;smoke=23;drive=10;talk on phone=8;sing=8
t1608~Name a winter activity that makes you sweat.~skiing=29;ice skating/hockey=16;snowboarding=15;shoveling=14;sledding=14;snowball fight=8
t1612~Name something kids love to ride on.~bicycle=30;pony/horse=25;carousel=14;dad's shoulders=12;riding mower=9;school bus=5
t1616~Name something you can buy at a rock concert.~t shirt=35;alcohol=24;album=18;poster=10;snacks=5;cap=4
t1620~Name something a professional baseball player might have a nightmare about.~striking out=31;getting hurt=16;getting hit by a ball=15;drug testing=12;losing a game=11;dropping ball=8
t1626~Name a reason why a woman wouldn't change her last name after marrying.~famous=34;business reasons=28;family connection=13;believes in keeping=8;dislikes husband's=4;too much paperwork=4;shares it with child=3
t1627~Name something you need in order to be happy.~money=47;love=34;family=7;friends=5;health=3;food=3
t1628~Name something a woman would be foolish to apply makeup before doing.~swimming=34;showering=28;going to sleep=14;washing her face=12;aerobics=7
t1629~Name a board game that you wouldn't play if you only had an hour.~monopoly=50;life=16;scrabble=11;risk=9;chess=5;checkers=4
t1631~Name something commercial pilots can't fly without.~license=34;airplane=21;radar=14;flight attendant=11;gas=9;passengers=7;uniforms=4
t1634~Name a type of person who might wear goggles.~swimmer=34;divers=25;lifeguard=14;welder=8;skier=7;pilot=6
t1636~Name something a housekeeper uses as part of her job.~vacuum=38;broom=21;mop=21;dust cloth=9;cleaner=5
t1639~Name a reason you'd stay inside on a Saturday.~bad weather=46;sick=38;tired=6;watching tv=5;housework=4
t1646~Name something people say they'll have time to do once they've retired.~travel=37;get more rest=18;golf=16;fish=13;read=6;garden=3
t1654~Name something you wonder about an ex you haven't spoken to in years.~single=38;who they're with=23;still look good=14;still think of me=10;have kids=7;doing well=5
t1655~Name an animal people set traps for.~mice=32;bears=18;beavers=14;raccoons=9;rats=9;opossums=6;coyotes=5
t1657~Name something men probably lie about most.~age=42;being single=20;income=19;success with women=6;job title=5;weight=5
t1659~Name a type of profession where you'd be the most surprised to see someone with a tattoo.~doctor=44;religious leader=32;lawyer=8;teacher=7;model/actor=6
t1660~Name something in an office that makes a lot of noise.~telephones=40;copier=26;fax machine=13;printer=10;shredder=5
t1664~Name something from home you might miss on vacation.~pet=38;bed=30;family=11;tv=9;computer=7
t1675~Name something you see cheerleaders do that would look strange to see people doing otherwise.~splits=31;shouting=27;cartwheel=15;pyramid=13;use pom poms=11
t1678~Name something you would do in front of children, but would be embarrassed to do in front of other adults.~sing=33;pass gas/burp=26;dance=20;play=13;baby talk=6
t1680~Name something you should always carry extra of when flying by plane.~money=38;change of clothes=23;snacks=17;gum=10;tissue=7
t1681~Name a place where people don't want to end up.~jail=52;dead=22;hell=17;homeless=2;dumpster=2
t1684~Name a place where it's always rainy.~seattle=50;rainforest=22;london=14;florida everglades=4;oregon=4
t1689~Name something you can't do until you're a certain age.~drink alcohol=44;drive=31;vote=9;smoke=7;gamble=4;retire=3
t1690~Name something people do in an engagement photo, that they don't do in a mug shot.~smile=50;kiss=32;pose=5;hold hands=3;dress up=3;embrace=3
t1691~Name something that makes you feel better when you're having a bad day.~food=46;drink=29;hug=7;friend=5;music=4;watching tv=3;taking bath=3
t1692~Name something a male rock star might do to make himself look more rebellious.~tattoos=28;get body pierced=26;dye hair=17;paint face=8;shave head=8;long hair=6;facial hair=3
t1697~Name a book you'd like to get as a gift.~harry potter=29;bible=19;chronicles of narnia=16;willy wonka=14;lord of the rings=7;catcher in the rye=7
t1699~Name something found on the bottom of a shoe.~gum=52;sole=26;lint=12;taps=3;heel=3;dog poo=3
t1700~Name an occasion for which people often end up overspending.~christmas=48;wedding=20;birthday=11;vacation=8;shopping trip=6;night out=4
t1704~Name something people often buy in large quantities at the department store.~toilet paper=35;socks=35;food=12;soap=7;soda=4
t1706~Name a reason why a particular kid might be popular in school.~good looking=29;good athlete=28;rich=18;nicely dressed=16;friendly=3
t1707~Name a prop you might hold in an old-time photo at the fair.~gun=46;parasol=17;pitchfork=12;cane=8;fan=7;hat=4
t1709~Name something a job ad should tell you about the job.~pay=45;title=25;hours=16;duties=9;location=3
t1718~Name a small space where you feel compelled to make small talk with a stranger.~elevator=37;airplane=31;restroom=16;waiting room=9;train station=5
t1724~Name a phrase that begins with the word "jump."~jump rope=25;jumpstart=23;jump up=15;jumping jacks=14;jump for joy=9;jump the broom=6;jump the gun=4
t1727~Name a profession where you get to wear boots all day.~construction=32;cowboy=21;firefighter=18;army=16;farmer=4;police officer=3
t1729~Name an occupation where you might wear suspenders.~firefighter=40;clown=15;farmer=14;construction=13;fisherman=7;barber=6;lumberjack=5
t1730~Name something you'd never wear to work out at the gym.~high heels=24;jeans=23;dress/skirt=21;bathing suit=12;business suit=11;boots=5
t1732~Name an article of clothing that only a neat freak would iron.~underwear=47;socks=29;jeans=14;tie=5;nightgown=3
t1737~Name something a student might turn on when they're studying.~radio=44;light=23;tv=12;computer=11;calculator=5
t1738~Name a class offered at gyms now that wasn't offered years ago.~yoga=44;spinning=28;pilates=18;dance workout=6;tae bo=3
t1740~Name someplace people go to help them think.~library=39;place of worship=16;parking=14;bedroom=12;bathroom=11;by the ocean=6
t1741~Name something that grows quickly.~weeds=45;kids=21;grass=15;hair=7;plants=4;animals=2
t1745~Name something people use pins for.~clothes=35;sewing=34;hold papers=10;hair=8;diapers=5
t1749~Name a place on your body that you can't scratch when it itches.~back=44;bottom=24;foot=13;throat=10;eyes=8
t1750~Name something that fast food rarely comes without.~fries=47;ketchup=14;grease=9;salt=8;fat=7;beverage=6;napkins=5
t1752~Name a meal you'd never serve at a fancy party.~pizza=40;hot dog=32;hamburger=11;spaghetti=6;meatloaf=5;sloppy joe=4
t1755~Name a grown-up activity kids do when they're playing pretend.~play teacher/go to job=22;dress up/make up=21;go to doctor=18;cook=12;have a wedding=12;act like mom/dad=8
t1760~Name a pizza topping a vegetarian would never order.~sausage=39;pepperoni=29;ground beef=12;bacon=8;ham=5;chicken=4
t1761~Name an activity that's often described in Christmas songs, though people seldom do it in real life.~carol=35;deck the halls=24;sleigh ride=18;roast chestnuts=16;walk/play in snow=6
t1764~Name something a nervous skydiver might do to distract himself before a jump.~pray=35;sing=31;close eyes=17;count=9;talk=5;look outside=3
t1765~Name something you can't be afraid of if you want to become a fisherman.~water=49;fish=21;hooks=15;boats=8;worms=7
t1768~Name something that makes an otherwise average person seem very attractive.~makeup=26;nice haircut=23;great smile=13;personality=12;clothes=8;money=7;alcohol=6
t1770~Name something that even a very small town usually has one of.~gas station=25;post office=21;bank=15;church=14;grocery store=9;bar=8;police station=4
t1771~Name something that gets stripped.~paint/wall paper=29;wood/furniture=22;used/stolen car=15;bedding=14;clothes/people=12;screw=5
t1774~Name something you might be asked to do at the doctor's office.~undress=30;cough=25;wait=20;open mouth=9;bend over=7;urine sample=6
t1777~Name something a college student might hide before his parents came to visit.~beer=46;dirty clothes=28;grades=9;sweetheart=5;cigarettes=4;dirty dishes=4
t1780~Name an article of clothing you can't wash in the wash machine.~shoes=29;brassiere=21;hat=16;coat=13;sweater=9;suit=7;gown=3
t1782~Name something you see a lot of in the summer.~flowers=29;sun=22;swimming suit=15;people in shorts=10;bugs=9;kids playing=8
t1784~Name something you'd wear to a Roaring '20s party.~hat/headband=34;flapper dress=25;beads=16;wig/bob=14;feather/boa=9
t1785~Name a room that you'd find in a mansion, but not a regular house.~library/study=40;game room=22;pool room=18;parlor=9;home theatre=8
t1790~Name an article of clothing a restaurant might require its customers to wear.~shirt=36;shoes=19;tie=17;sports coat=15;pants=8
t1792~Name something an employee sitting in the cubicle next to you might do that annoys you.~talks too loud=35;tap pen/pencil=29;sings=14;cough=10;chew gum=6
t1798~Name a place that might be dimly lit.~restaurant=42;bar=31;movie theater=11;basement=5;alley=4
t1801~Name a dangerous hobby you wouldn't want your partner to have.~skydiving=48;hunting=16;flying=16;rock climbing=14;car racing=3;motorcycling=3
t1804~Name a professional football team that's named for an animal.~bears=39;dolphins=13;lions=12;eagles=11;panthers=7;colts=6;rams=5
t1805~Name something that's fake on WWF wrestling.~blood=41;wrestling=34;bodies=10;names=7;injuries=3;tan=3
t1811~Name a dessert you'd find in every cafeteria.~jello=39;pudding=18;cake=17;pie=14;ice cream=7;brownies=5
t1812~Name something you would hate to find under your bed.~monster=43;snake=16;rotting food=12;spider=10;rodent=8;dust=4;person=3
t1815~Name a reason a person might wear a disguise.~halloween party=41;robber/on the run=27;undercover spy=12;celebrity=10;witness protection=7
t1819~Name something in your house that's been passed down for generations.~furniture=23;jewelry=19;clock=17;china=16;photo=15;clothes=8
t1821~Name something you are embarrassed to do in front of people at the gym.~change clothes=33;shower=25;pass gas=16;run=11;stretch/bend over=6;dance=3
t1827~Name something people are often chased by in movies.~monsters=32;police officer=25;killers=13;cars=10;bad guys=9;aliens=6;dogs=5
t1830~Name something new parents have to agree on before their baby is born.~name=52;religion=29;room color=8;childcare=5;discipline=3
t1832~Name the part of the wedding that the bride and groom might do more out of tradition than choice.~vows=36;kiss on command=23;dance=17;cut the cake=10;throw the bouquet=6;bridal song=5
t1841~Name a part of the body where people sprinkle powder.~feet=28;bottom=23;chest=22;underarms=10;back=7;legs=5
t1842~Name someplace you might be where it would be inappropriate to laugh out loud.~place of worship=46;funeral=37;class=4;library=4;symphony=3;morgue=2;court=2
t1846~Name something stressful that couples do together.~argue/counseling=29;manage money=27;raise kids=21;plan a wedding=12;buy a house=8
t1849~Name something a school might forbid students from wearing.~hat=36;shorts=25;mini skirt=15;tank top=15;jewelry=3;makeup=3
t1851~Name an activity people do on Christmas Eve.~sing carols=29;go to church=21;party=15;eat=9;trim the tree=7;visit family=6;wrap presents=6
t1857~Name something you'd expect to find on a pirate's ship.~pirates=36;treasure=26;parrot=16;pirate flag=7;sword=5;plank=4;rum=3
t1860~Name something they give away free to attract fans at a baseball game.~caps=47;baseball=12;t shirts=9;free tickets=8;baseball cards=8;stickers=5;autographs=4
t1864~Name something that college students get stolen from them on campus.~computer=30;money=27;book=24;car=5;bike=4;phone=4;ipod=3
t1866~Name something everyone knows about the TV dog Lassie.~collie=34;rescues people=21;smart=16;always comes home=9;owned by timmy=8;girl dog=6
t1867~Name someone you wish wouldn't call so often.~telemarketers=30;in-laws=23;bill collectors=16;mother=10;girlfriend=5;crank callers=5;boyfriend=5
t1868~Name something that would cause you to quit your job on your first day.~rude boss=44;too stressfull=27;bad pay=14;long hours/schedule=8;dangerous=5
t1871~Name something a cowboy wears that's made of leather.~chaps=42;boots=27;gloves=13;belt=8;vest=5;jacket=3
t1875~Name something you wouldn't want your children to do as you do.~smoke=33;drink alcohol=26;swear=18;eat=8;drive=5;work=4;gossip=3
t1877~Name something a patient might do that would make a dentist complain.~bite=26;move a lot=15;scream=12;not brushing=11;talk=11;spit=11;close mouth=10
t1878~Name something you might find in a person's shopping cart if they're planning a romantic dinner.~bottle of wine=45;candles=26;whipped cream=5;strawberries=5;champagne=5;oysters=3;flowers=3
t1879~Name something that people believe will tell you a lot about a person.~eyes=51;clothes=16;hands=12;smile=11;horoscope sign=4
t1884~Name a store that's always open even on Christmas day.~discount=27;convenience store=25;grocery store=16;drugstore=11;gas station=10;department store=4;toy store=3
t1894~Name something a person with extra long arms would be good at.~sports=51;reaching=26;hugging=6;rock climbing=6;paint ceilings=5;change lightbulbs=3
t1896~Name a popular Elvis Presley movie.~jailhouse rock=34;viva las vegas=23;blue hawaii=16;love me tender=9;girls girls girls=7;king creole=5
t1899~Name something you do at home, but not while staying in a hotel.~cook=51;clean=12;smoke inside=11;play loud music=9;walk around naked=7;laundry=5
t1901~Name a place where everyone seems to be in a good mood.~place of worship=25;bar=24;amusement park=22;party=15;beach=8
t1906~Name a place where many people would feel uncomfortable going without a date.~movie theatre=32;dance=27;wedding=19;restaurant=17;bar=3
t1907~Name something you should always keep secret even from your partner.~weight=35;affairs=25;dating history=12;spending=12;real age=5;passwords=4;diary=4
t1908~Name a subject you count on your partner to give you advice on.~money=31;work=24;romance=24;fashion=7;parenting=5;relationships=3
t1909~Name something that gets knocked over when it's really windy.~trees=43;trash can=19;plants=16;swing set=5;umbrella=5;chairs=5
t1911~Name something you do to a chicken before you cook it.~clean it=42;season it=19;cut it=11;kill it=9;pluck it=5;skin it=4;stuff it=4
t1912~Name a comic strip you see in almost every newspaper.~peanuts=40;doonesbury=13;garfield=13;blondie=12;boondocks=9;beetle bailey=7
t1915~Name something a cat would probably do if it felt threatened.~hiss=33;scratch=20;run=15;jump=14;attack=7;arch its back=6
t1917~Name a punishment that a misbehaving kid might get at school.~detention=51;stand in corner=26;suspension=9;write lines=6;principal's office=4;no recess=3
t1919~Name something in your kitchen that you'd use as a musical instrument.~pots and pans=44;spoons=25;glasses=11;wire whisk=6;broom=4;blender=3
t1921~Name a term you'd use for someone who has a lot of money.~rich=43;wealthy=17;millionaire=12;loaded=8;filthy rich=5;high roller=4;billionaire=4
t1927~Name something you see a candidate doing in TV campaign commercials.~talking=35;making promises=19;shaking hands=18;smiling=14;kissing babies=6;insulting opponent=3;waving=3
t2031~Name the first thing you think of doing on a rainy day.~sleep/nap=39;read=25;watch tv/movie=21;go to mall=3;make love=3;housework=2
t2035~Name something you might put in a box marked fragile.~glasses=40;vases=27;jewelry=17;chinaware=10;bottles=6
t2037~Name a popular word to describe your spouse.~honey=25;loving=24;hubby=18;wife=15;babe=10;handsome=8
t2041~Name a type of business where you might drop something off and pick it up later.~auto mechanic=35;dry cleaner=31;photos=23;copy place=8;storage=2
t2051~Name a food that kids want their own of even if they can't finish the whole thing.~pizza=52;hamburger=23;steak=12;ice cream=9;hot dog=4
t2058~Name a wood that's used for making furniture.~oak=38;pine=17;cherry=13;maple=11;cedar=9;mahogany=7
t2062~Name something that might be found in a summer salad.~tomatoes=34;strawberries=27;lettuce=14;watermelons=11;cucumbers=10;apples=4
t2065~Name something a real cowboy might like to be buried with when he dies.~his boots=45;his gun=25;his hat=14;his horse=7;his spurs=6
t2067~Name something that spins.~spinning top=32;washing machine=27;earth=16;dryer=15;wheels=10
t2076~Name something a parent tells their kids they should care more about.~school=52;money=18;hygiene=13;appearance=5;health=5;family=4
t2081~Name a quality that is important in a spouse.~trustworthy=48;loyalty=24;loving=13;personality=8;respectful=7
t2084~Name a common New Year's resolution.~lose weight=36;learn instrument=30;learn language=20;quit smoking=10;new career=4
t2089~Name a reason why people might honk their horn at you.~driving slow=39;green light=18;cut them off=16;saying hello=16;in the road=11
t2090~Name something tacky pirates wear.~eyepatch=50;hat=21;bandana=17;boots=6;pegleg=6
t2091~Name something you might see if you were in the Amazon forest.~trees=42;snakes=16;flowers=13;monkey=12;exotic birds=8;alligators=6
t2094~Name a food you can deep fry.~potatoes=40;chicken=28;fish=14;turkey=7;cheese=6;pickles=5
t2104~Name something a house can be infested with.~roaches=29;termites=26;bedbugs=19;mice=13;ants=12
t2105~Name a place where you're sometimes bothered by the person behind you.~movies=48;bus=21;restaurant=11;airplane=6;church=5;office=3
t2106~Name an activity that might leave you with a sunburn.~swimming=44;tanning=27;volleyball=19;yard work=5;boating=5
t2114~Name something people hate getting sand in.~shoes=43;swimsuit=17;hair=12;eyes=10;buttocks=8;shorts=5;underwear=5
t2116~Name something both adults and kids do to get into trouble with their parents.~lie=48;swear=23;talk back=18;drink=4;smoke=4;steal=3
t2118~Name something that siblings accuse one another of "hogging."~tv/remote=32;bathroom=27;toys=14;dinner/dessert=11;computer=6;bed/covers=5;parents' attention=3
t2119~Name something a kid might have to do to earn their allowance.~wash dishes=31;mow lawn=22;clean bedroom=17;take out garbage=17;care for pets=13
t2127~Name something of yours that costs a lot of money to keep looking good.~car=35;house=35;hair=15;face=3;body=2;clothing=2;yard=2
t2132~Name a way to make bathing a sexy experience.~bring a friend=45;bubbles/bath oil=24;light candles=21;rose petals=3;drink wine=3;eat fruit=3
t2135~Name a service people cancel when they move.~electricity=42;phone=26;cable=13;newspaper=9;mail=4
t2138~Name something a teenage girl might do if she met Leonardo DiCaprio in person.~scream=43;faint=27;kiss him=9;cry=5;ask for an autograph=5;smile=3;giggle a lot=3
t2141~Name an animal people wish didn't exist.~snakes=42;skunks=15;rats=13;spiders=9;alligators=8;mosquitoes=7;roaches=6
t2146~Name an insect that really bugs you.~mosquito=32;roach=26;fly=21;spider=8;ant=6;bee=5
t2147~Name a fruit that can fit in your mouth whole.~grapes=41;strawberries=27;cherries=18;blueberries=9;plums=5
t2148~Name something that would be a good gift for a pirate.~gold=39;alcohol=33;sword=16;eyepatch=7;parrot=5
t2151~Name a body part that gets wrinkled.~fingers=36;eyes=24;foreheads=19;noses=12;neck=9
t2152~Name something you shouldn't do in front of the Queen.~curse=35;fart=25;burp=20;pick your nose=7;laugh=6;smoke=5
t2156~Name a sport with rowdy spectators.~football=30;hockey=28;soccer=23;wrestling=12;rodeo=3
t2161~Name a famous video game character.~super mario=40;sonic=29;lara croft=17;luigi=9;pac-man=5
t2162~Name something you think is okay to do in public, but others frown upon.~kiss=52;breastfeeding=18;fart=13;belch=12;pee=5
t2164~Name a food that is easy to eat while driving.~french fries=41;hamburgers=23;chips=12;candy bar=11;sandwiches=7;hot dog=6
t2165~Name something most parents can't wait until their child starts doing on his or her own.~walking=38;driving=24;bathroom=14;eating=8;paying bills=6;dressing=5;laundry=5
t2167~Name something you would need to wash a pet elephant.~hose=37;broom=17;ladder=13;brush=13;water=11;sponge=5
t2168~Name a place you go where you turn your cell phone off.~church=33;movie=29;hospital=20;home=7;court=4;airplane=2
t2171~Name something you might see in a baby's room.~crib=45;diapers=22;teddy bears=15;changing table=10;mobile=8
t2174~Name an excuse kids use for not doing their homework.~dog ate it=38;forgot=24;illness=17;tired=16;left at school=5
t2176~Name something you might find in your car's glovebox.~registration=34;insurance card=33;owner's manual=16;map=9;flashlight=8
t2177~Name something a biker dude would look silly riding.~tricycle=29;bicycle=26;scooter=20;horse=16;skateboard=5
t2182~Name a bird people don't usually eat.~pigeon=26;crows=25;eagle=18;parrot=18;penguins=13
t2191~Name someone you might boss around.~parents=41;spouses=21;boss=19;sibling=14;coach=5
t2192~Name something you refill.~prescription=44;bottle=21;gas tank=19;soda=10;cup of coffee=6
t2197~Name something they sell at concerts that is too expensive.~shirts=39;food=27;alcohol=24;tickets=6;cds=4
t2198~Name something people all over the world might travel to see.~olympics=45;super bowl=26;world cup=14;the ball drop=8;mardi gras=7
t2204~Name something that can be called "vintage."~car=40;wine=34;clothing=13;cheese=6;grandparents=4
t2210~Name your favorite flavor of canned soup.~chicken noodle=45;tomato=22;beef=9;chicken and rice=8;cream of mushroom=4;vegetable=4
t2217~Name something you might see at the dentist.~drill=46;toothbrush=19;dentist=15;teeth=11;dentist chair=9
t2220~Name something you find on a cricket ground.~pitch=28;grass=24;stumps=20;players=14;ball=4;bat=3
t2222~Name something a younger sister might hide if she didn't want her older sister to go out on a date.~outfit=35;makeup=21;purse=16;keys=9;cell phone=7;perfume=6
t2224~Name a character from the South Park series.~kenny mccormick=34;eric cartman=26;chef=12;timmy burch=10;stan marsh=7;butters=6
t2227~Name something people practice in a mirror.~singing=26;dancing=20;speaking=17;smiling=13;modeling=6;greeting=5;kissing=4;flexing=4
t2228~Name something you would trade for fame and fortune.~job=37;nothing=19;love=16;family=11;house=10;health=7
t2231~Name something people remove glasses to do.~clean them=27;sleep=24;wash face/shower=15;read=14;rub/wipe eyes=8;play sports=2;kiss=2;watch television=2
t2232~Name a place in front of which people double park for a minute.~post office=50;store=14;bank=9;hospital=7;dry cleaners=6;airport=5;school=5
t2234~Name something you need when you give your dog a bath.~shampoo=32;soap=28;water=14;brush=10;gloves=6;towel=4;tub=2
t2236~Name a sport that needs ice.~hockey=51;figure skating=27;curling=11;bobsled=6;luge=5
t2237~Name something that makes it harder for a mailman to deliver the mail.~dog=47;bad weather=37;carrying packages=5;nobody home=3;locked fence=2
t2239~Name something found on a computer.~keyboards=36;monitor=22;internet=21;video games=13;windows=8
t2244~Name something a college student might do all night instead of sleep.~study=37;party=34;internet/chat=10;videogames=9;work=5;watch tv=4
t2254~Name a place where cowboys hang out.~saloon=39;ranch=33;rodeo=21;texas=5;range=2
t2257~Name a hobby people take up when they retire.~golfing=48;fishing=19;travel=15;knitting=11;gardening=7
t2258~Name something you wish you had been born with.~money=30;super powers=20;different hair=14;good looks=14;different eyes=12;intelligence=10
t2264~Name something a short person might have difficulty doing with a tall person.~dancing=51;kissing=28;walking/running=7;play basketball=6;boxing/fighting=3;making love=3
t2274~Name a talent that it's painful to watch an amateur do.~sing=33;box/fight=21;magic/circus tricks=19;dance=15;comedy=7;play instrument=3
t2275~Name a strong female public figure.~hillary clinton=35;oprah winfrey=24;michelle obama=23;sarah palin=12;angelina jolie=6
t2287~Name something a hairdresser uses.~scissors=36;blow dryer=23;brush=23;curling iron=7;hair spray=6;shampoo=5
t2289~Name a hockey team that has a huge following.~detroit red wings=37;new york rangers=20;chicago blackhawks=17;pittsburgh penguins=14;boston bruins=12
t2291~Name a child's toy that a dad might wish he had.~remote control car=43;toy train set=19;bike=14;action figure=10;video game system=8
t2292~Name something that flies but doesn't have an engine.~birds=49;kite=27;bees=11;hang glider=7;hot air balloon=6
t2296~Name something people deliver for a living.~pizza=36;mail=29;paper=11;milk=6;food=5;furniture=5;flowers=3
t2304~Name an animal you might see at an aquarium.~sharks=37;dolphins=28;turtles=10;seals=7;whales=7;stingrays=6;penguins=5
t2311~Name something you can do to fish to get picky eaters to like it.~fry it=51;season it=31;bread it=7;hide it=6;sauce=5
t2316~Name a food that is often found at a barbecue.~ribs=35;chicken=18;hamburgers=14;hot dog=11;potato salad=9;steak=8;baked beans=5
t2329~Name the most important person in American history.~george washington=45;abraham lincoln=28;martin luther king jr=16;thomas jefferson=6;christopher columbus=5
t2332~Name something a man might wear to disguise himself.~moustache=25;hat=19;glasses=14;mask=13;beard=12;wig=9;balaclava=4
t2338~Name something you might turn down.~job offer=43;television=20;meals=15;radio=13;proposal=9
t2339~Name something you leave to chance.~pregnancy=35;love=27;job=20;lottery=13;retirement=5
t2341~Name something that might go wrong on a date.~car broke down=32;no money=29;getting stood up=16;an argument=13;spilled drink=10
t2344~Name an accessory almost every woman wears.~earrings=37;rings=18;bra=9;watch=9;necklace=7;bracelet=5;purse=4;lipstick=3
t2345~Name something you might be hired to do for a wedding.~cater=35;play music=19;take pictures=15;provide flowers=12;plan it=8;make the cake=4;decorate=4
t2348~Name something people get nostalgic about.~childhood=27;school=24;music=15;holidays=13;past loves=11;weddings=10
t2354~Name an occupation that might get the attention of a bored housewife.~plumber=31;cable guy=22;mailman=18;pool cleaner=16;maid=13
t2355~Name a subject in which a 5th grader may be smarter than you are.~math=40;history=18;science=17;geography=12;english=5;computers=2
t2356~Name a part of a car that thieves often steal.~stereo=50;wheels=33;badge=6;hubcaps=4;engine=3
t2358~Name a professional that everyone consults sooner or later.~doctor=48;lawyer=23;teacher=13;dentist=8;accountant=5
t2359~Name something people do in their backyard.~barbecue=48;frisbee=24;yard work=15;play sports=8;tanning=5
t2372~Name something grown men still ask their mommy to do for them.~cook for them=47;laundry/ironing=39;loan them money=7;shop for them=2;sing to them=2;give ride in car=2
t2376~Name something you think of when you think of France.~eiffel tower=42;paris=22;romance=16;the food=14;wine=6
t2380~Name a monster that would have been hunted by Sinbad.~kraken=37;sea serpent=20;cyclops=16;whale=15;dragon=12
t2392~Name something that flies.~birds=38;airplanes=22;butterfly=12;fly=10;bees=7;kite=6
t2396~Name something people do at a movie.~eat popcorn=37;watch a movie=23;kiss=18;sleep=9;talk=7;laugh=6
t2397~Name something that firemen carry that regular people don't.~fire hose=41;axe=25;oxygen tank=12;badge=9;ladder=8;extinguisher=5
t2401~Name something people keep in the basement.~washer and dryer=39;furnace=19;furniture=14;boxes=13;bicycle=8;christmas decorations=7
t2406~Name something in your house with four legs.~table=49;pet=21;chair=19;bed=5;insect=3;couch=2
t2408~Name something dogs do while riding in a car.~head out window=51;bark=20;sleep=8;pant=7;throw up=6
t2412~Name something gorillas do all day.~scratch=26;eat/bananas=25;beat their chests=19;grunt/make noise=14;groom each other=6;jump around=6
t2416~Name something that accidentally gets stuck on the roof.~frisbee=34;ball=33;cat=10;kite=10;leaves=4;newspaper=3
t2420~Name a former British colony that is not The United States of America.~canada=36;india=25;australia=20;jamaica=10;hong kong=9
t2422~Name a place that kids beg their parents to take them to.~park=36;zoo=22;amusement park=13;movie theatre=7;mall=7;fast food restaurant=7;beach=4
t2428~Name something you might watch through binoculars.~bird=34;sporting event=23;neighbors=17;the stars=12;concert=6
t2448~Name a reason it might hurt to smile.~dental work=49;chapped lips=14;hurt=11;canker=9;feeling sad=6;sunburn=5
t2458~Name a part of her clothing that a woman would hate to have break while on a date.~bra strap=37;zipper/fly=20;button=18;high heels=18;jewelry clasp=5
t2464~Name something you blow on.~hot food=45;candles=29;whistle=15;dandelions=6;balloons=5
t2465~Name something a pregnant woman does to make sure her baby is healthy.~take vitamins=27;no smoking=26;visit doctor=17;eat well=11;no drinking=10;exercise=6
t2468~Name something many people have that's fake.~jewelry/watch=38;hair=21;teeth=12;bustline=11;fur=8;flowers=5;fingernails=3
t2471~Name a way that your friends would begin greeting you if you became a member of the royal family.~bow=39;your highness=30;sir/ma'am=16;your majesty=9;curtsy=6
t2476~Name something that might make you nervous.~interviews=40;tests=18;public speaking=13;doctors=11;heights=10;needles=6
t2477~Name something that gets adjusted.~belt/waistband=35;brassiere=18;tv antennae=16;seat belt=15;seat=6;spine=4;insurance=3
t2479~Name something you fill with water.~bathtub=34;water pitcher=26;swimming pool=25;cup=9;balloon=6
t2482~Name a place you always spend more time at than you planned to.~mall=34;grocery store=24;work=13;parent's house=9;party=8;doctor's office=7;friend's house=5
t2484~Name something that changes color.~chameleon=37;leaves=24;sky=24;eyes=8;hair=7
t2485~Name something people consider a snack food.~chips=51;nuts=13;popcorn=12;pretzels=10;apples=8
t2491~Name something people might do to pass time while traveling.~read=49;sleep=20;listen to music=12;play games=11;sing=8
t2496~Name something people do every day to show their patriotism.~pledge of allegiance=47;fly the flag=26;pray=12;work=9;sing anthem=6
t2500~Name a place where you might keep a spare key.~doormat=45;under a rock=20;flower pot=15;next door=12;drawer=7
t2506~Name something you eat by the slice.~pizza=35;bread=22;pie=16;cheese=13;cake=8;watermelon=6
t2508~Name something kids can do that adults can't.~play=45;fit in small places=16;cartwheel=15;nap=14;throw tantrums=9
t2510~Name a tradesperson who helps build a house.~carpenter=38;builder=32;plumber=10;bricklayer=10;electrician=7
t2514~Name a word you'd use to describe your mattress that could also describe someone's body.~firm=29;soft=28;lumpy=24;hard=12;flat=4
t2519~Name something found in every home.~television=51;refrigerator=16;bathroom=14;kitchen=11;bed=8
t2531~Name a place where you would not want to keep your toothbrush.~toilet=46;on the floor=18;in the kitchen=15;purse=8;pocket=7;garage=6
t2538~Name something a parent might try to convince their child to try in the summer.~swimming=47;camping=23;sports=13;reading=9;working=8
t2544~Name something that people spread.~butter=46;rumors=15;germs=14;peanut butter=10;jam=5;cream cheese=2;lies=2;mayonnaise=2
t2546~Name a quality you find desirable in people.~compassion=35;beauty=29;humor=19;educated=10;honesty=7
t2554~Name a sea creature a pirate might make friends with.~octopus=25;whale=23;dolphin=23;shark=20;mermaid=9
t2557~Name a type of vehicle that you'd hate to have to parallel park.~bus=33;semi=25;limo=16;van=8;suv=7;rv=5;tractor trailer=3
t2564~Name something you would see at a bullfight.~bull=47;matador=22;red cape=19;blood=5;crowd=3
t2567~Name another way of saying "goodbye."~see ya=41;adios=22;so long=14;later=8;waving=7;bye bye=6
t2571~Name something you'd hate to land on after skydiving.~water=44;manure=22;trees=9;mud=8;cactus=7;rocks=5;sand=3
t2572~Name something that vampires hate.~sunlight=41;garlic=30;crucifix=9;wooden stakes=8;holy water=7;mirrors=5
t2575~Name a piece of kid's playground equipment that parents would probably hurt themselves using.~monkey bars=35;slide=28;swing=27;merry-go-round=5;seesaw=3
t2578~Name something you might see on a sign on the highway.~speed limits=26;fast food restaurants=22;gas station=19;public restrooms=18;exits=10;hotels=5
t2588~Name something you check every day.~email=39;mailbox=30;time=14;weather forecast=10;facebook=7
t2591~Name a snack you might keep at your work desk.~popcorn=42;cookies=29;pretzels=17;chocolate bar=8;peanuts=4
t2597~Name something Jim Carrey is good at making.~faces=37;movies=31;jokes=16;people laugh=8;funny sounds=5;impressions=3
t2619~Tell me something that kids ride with ease, but an adult would be afraid to ride.~bicycle=35;roller coaster=33;skate board=15;horse=9;sled=6
t2620~They've cloned a sheep. Name a creature they should never clone because we already have too many.~snake=16;cat=15;rat=15;pigeon=15;human=13;dog=12;deer=10
t2624~Tell me a part of a bicycle that would be tough to ride without.~pedals=25;seat=23;wheels=21;handlebars=12;chain=12;bell=3;brakes=3
t2626~Tell me something you try to avoid hitting while sledding down a hill.~tree=44;rock=28;bump=10;people=9;wall/fence=4;parked car=3
t2628~Tell me something a man teaches his son to do.~play ball=34;fish/hunt=23;shave=15;drive=13;ride a bike=8;use a bathroom=4
t2629~Tell me something a child might complain about on a road trip.~sitting too long=36;need a bathroom=30;hungry=22;bored=6;temperature=4
t2632~Tell me something you've accidentally dropped in the toilet.~phone=37;jewelry/watch=22;toothbrush=13;comb/hairbrush=9;keys=8;glasses=5;money=3
t2635~Tell me something you would let your dog do, but not your child.~pee outside=31;lick=24;drink from toilet=17;eat scraps=15;run loose=9
t2638~Tell me something you feel before you buy it.~fruit/vegetables=44;clothes=23;bread=13;pillow=11;linens=7
t2640~Tell me a creature that you'd hate to hear in your room at night.~rodent=39;cricket=18;snake=15;monster=14;fly=4;mosquito=3
t2642~Tell me an activity that some people are told to do more of, and others are told to do less.~exercise=44;eat=35;talk=8;work=8;sleep=3
t2659~Tell me something parents blame for their kids' bad behavior.~tv/movie video=35;friends=30;school/daycare=8;other parents=8;not feeling well=7;music/music video=4
t2661~Tell me an occupation where you have to touch your customers.~doctor/dentist=37;hairdresser/barber=23;masseuse=20;nurse=6;tailor=4;manicurist=4
t2662~Tell me something you hate about roommates.~being loud=45;messy=36;snoring=8;talkative=6;throws parties=5
t2664~Tell me something you might do if you're feeling blue.~cry=31;sleep=22;eat=21;listen to music=14;call a friend=12
t2671~Tell me someone who always seems to be present whenever you make a fool out of yourself.~spouse=36;friend=18;children=11;mother=11;worst enemy=7;brother=6;boss=6;in-laws=3
t2672~Tell me a famous person named Jackie.~kennedy onassis=52;robinson=17;chan=16;wilson=4;gleason=4;joyner-kersee=4
t2681~Tell me something a lot of your friends have trouble keeping.~secrets=30;money=30;spouse=16;promises=6;job=5;track of time=5
t2682~Tell me something the human body has lots of.~hair=25;blood=20;bones=20;cells=18;water=17
t2686~They say money isn't everything. Tell me something that's definitely worth more to you than cash.~family=50;love=26;health=10;faith/religion=5;jewelry=4;friends=3
t2687~Tell me a pet that requires very little maintenance.~fish=49;cats=20;birds=9;turtle=6;hamster=5;snake=3
t2692~Tell me the worst place to celebrate Valentine's Day.~jail=29;at home=26;at work=17;hospital=15;bars=13
t2696~Where do many people go to get advice on love?~friends=38;parents=21;therapist=12;pastor=8;psychic=8;internet=6
t2698~What would a pirate need to do in order to look presentable for a job interview?~shave=34;remove eye patch=21;cut hair=19;change clothes=8;shower=7;leave parrot home=4
t2700~Which of Santa's reindeer has a name that sounds like a nickname for a ladies' man?~prancer=25;dasher=21;cupid=16;vixen=14;dancer=14;blitzen=7
t2705~Which movie should only be watched on a giant screen?~lord of the rings=21;star wars=20;titanic=19;jaws=14;king kong=12;jurassic park=6;the matrix=5
t2706~Which class do students take in college thinking it would be an easy A?~art=33;english=26;gym=24;music=5;psychology=5;cooking=4;drama=3
t2708~What do you do if you're eating at a friend's house, and don't like the food?~eat it anyway=33;pretend to eat it=28;excuse yourself=14;say "not hungry"=10;be honest=9
t2716~What might someone do when they walk into their surprise party?~scream=34;cry=20;jump=16;smile=8;faint=7;laugh=6;gasp=6
t2722~Which foods are you most likely to grab for a late night snack?~chips=39;cookies=24;ice cream=11;pizza=10;sandwich=8;cereal=5;popcorn=3
t2724~What's the first symptom you get when starting a cold?~runny nose=43;cough=31;sneeze=12;sore throat=7;fever=4;drowsiness=3
t2731~What might an overboard soccer mom do at a game that causes her to be thrown out?~scream=45;get into fight=21;argue with ref=17;swear=7;insult players=3;bother coach=3
t2732~What might you do to avoid being approached by a pushy salesperson at a car lot?~walk away=35;leave store=24;no eye contact=13;use cell phone=11;hide=7;ask to be alone=4
t2735~Which profession is least likely to have a wild night life after work?~doctor=36;police=15;teacher=11;lawyer=11;accountant=9;librarian=7;clergy=6
t2740~What complaints do people make about the Christmas holiday?~expense=27;nosey/pesky relatives=24;traffic/traveling=20;crowds=13;holiday food=10
t2741~Where do you go to find peace and quiet?~library=36;bedroom=26;bathroom=15;park=9;church=7;beach=3;spa=3
t2744~What might you see out your airplane window?~sky/clouds=46;birds=20;body of water=9;land=8;wings=8;another plane=3
t2750~While looking for a new home, what would you be surprised to find that a house didn't have?~bathroom=51;kitchen=15;roof=10;garage=9;doors=5;basement=4
t2778~What do you like best about Sundays?~church=41;sleeping=30;watching tv=9;family time=8;no work=7
t2782~What can you have layers of?~clothing=36;skin=20;cake=17;fat=14;hair=5;blankets=3
t2790~What might your cell phone say to you if it could talk?~get off me=23;charge me=22;hello=17;answer me=15;stop texting=13;shut up=10
t2791~When toddlers feed themselves, where does most of the food go?~on the floor=37;clothes/bibs=28;on their faces=18;on laps/bodies=8;high chair/tray=4;in their hair=2
t2795~When you're on a plane flight, name something you worry the pilot is doing in the cockpit.~sleeping=51;drinking=29;daydreaming=8;reading=5;smoking=4
t2802~What is hell to you?~hot=37;fire=24;work=17;the devil=13;bad=9
t2812~Which of your bills seems to keep going up for no reason at all?~gas=39;telephone=29;cable=12;credit cards=10;food=3
t2818~We surveyed 100 married women. Name something you wish your husband was an expert at doing.~fixing things/car=36;housework/laundry=16;cooking=13;making money=10;making love=7;driving=4;take care of kids=3;yard work=3
t2824~We surveyed 100 single men. Name something you hate women giving you advice about.~women=39;marriage=21;clothes=16;money=9;parenting=6;driving=3
t2832~How might a woman announce that she's pregnant?~over dinner=29;with a party=21;in an email=16;send out announcements=13;by phone=9;in person=6
t2846~Complete this sentence: Most girls would love to go out with a guy who has a great...~personality=37;body=23;job/big wallet=17;car=17;smile=5
t2856~Give me a word or phrase beginning with the word "mouth."~mouthwash=45;mouth off=15;mouth-to-mouth=13;mouthpiece=10;mouth of a river=3;mouthguard=3;mouthwatering=3
t2866~If water became as expensive as gas, name something you'd do a lot less of.~shower=31;drink=18;water lawn=17;laundry/wash=14;swim=11;flush=5
t2867~If your car could talk, name something it might complain about.~driving too fast=26;wash me=25;not enough gas=14;being run too much=10;irregular oil change=8;too much weight=5;left in the rain=4
t2872~If Fred Flintstone was your neighbor, name something you wouldn't ask to borrow.~car=45;clothes/shoes=24;food=15;lawn mower=8;phone=3
t2874~If you were friends with Nancy Drew, what might you buy for her birthday?~magnifying glass=42;book=38;notebook=5;pen=5;flashlight=4;detectives hat=4
t2878~If your license has expired, how do you get to the DMV to renew it?~bus=25;drive anyway=23;walk=19;ask a friend=16;take a cab=11;bike=4
t2879~If your blind date walked in and you didn't feel a spark, what would you do?~sneak out=42;finish the date=23;make up an excuse=18;be honest=10;hide=3
t2897~If you were told to evacuate your house immediately, what would be the first thing you would grab?~purse/money=32;family=29;pet=10;photographs/album=9;clothes=7;documents/papers=5
t2898~If Doc were to examine the other six dwarfs, who might he write a prescription for?~sneezy=31;sleepy=24;grumpy=22;dopey=12;bashful=9
t2901~Name something people do to let you know they're bored.~yawn=45;sigh=22;sleep=10;roll their eyes=9;twiddle thumbs=4;tap fingers=3;look at watch=3
t2905~Name a place where it's okay to be loud.~concert=48;outdoors=16;bar=14;party=11;athletic event=9
t2906~Name something a teen might cover up so her parents don't see it.~hickey=46;tattoo=24;piercing=15;revealing clothes=6;makeup=5;diary=3
t2909~Name a school supply that you haven't used since you were young.~crayon=38;ruler=25;pencil/eraser=18;paste/glue=11;compass=5
t2912~Name the worst thing about being on Noah's ark.~crowded=33;smell=23;animals=19;cleaning up=6;storms=6;boredom=5
t2915~Name a kind of place where you see people killing time.~mall/store=31;train/bus stop=23;airport=12;bar=11;work job=9;restaurant=8
t2916~Name a piece of information that can be found on a prescription bottle.~patient name=33;directions=30;date/expiration=16;drug/ingredients=11;doctor/contact=8
t2917~Name something that is harder to do when you have too many roommates.~sleep=36;be intimate=19;shower=14;keep house clean=13;cook=5;use bathroom=4;read/study=4
t2919~Name a creature that, until it moves, you don't know its head from its tail.~snake=33;worm=26;turtle=16;ant=13;caterpillar=5
t2920~Name a character that shows up in every church Christmas play.~jesus=52;mary=21;angel=10;joseph=4;wise men=3;donkey=3
t2925~Name a baby farm animal that a child would probably want to keep as a pet.~piglet=37;lamb=24;chick=19;kid/goat=9;bunny=8
t2927~Name something a child might never do if they weren't forced to.~brush teeth=27;eat vegetable=18;school/homework=17;bathe=11;go to bed=10;clean=10
t2929~Name a job from which you would come home smelling really good.~baker=41;perfume seller=32;florist=14;chef=9;spa employee=3
t2932~Name something that tastes better plain than fruit-flavored.~water=43;yogurt=25;gum=11;milk=10;tea=3;medicine=3;soda=3
t2934~Name a color you see a lot of in mobster movies.~black=41;red=19;green=16;blue=9;grey=8;white=6
t2941~Name something you do at least twice in the course of a long car ride with the family.~sing=27;fall asleep=26;make a pit stop=22;get food=14;fight=5;hear are we there yet=3
t2942~Name something that a secretary never wants to run out of at the office.~paper=41;pens/ink=23;coffee=12;staples=11;time=7
t2949~Name something a child might carry along everywhere.~blanket=27;toy=26;teddy bear=22;doll=15;bottle=5;pacifier=3
t2955~Name a movie about baseball players.~angels in the outfield=29;league of their own=18;field of dreams=17;the natural=16;bull durham=14
t2961~Name a type of work vehicle that's often seen as a child's toy.~dump truck=43;fire engine=34;tractor=10;police car=6;bulldozer=3
t2965~Name something you don't want to have happen during a moment of silence.~pass gas=25;cough=20;caught talking=15;get the giggles=14;baby cries=13;phone rings=11
t2967~Name an item you'd expect to find in a bathroom cabinet.~towels=32;toilet paper=24;medicine=21;toothpaste=9;soap/shampoo=6;makeup=4
t2968~Name something people do after they've eaten too much.~sleep=40;burp=17;unbutton pants=13;go to bathroom=10;smoke cigarettes=7;take antacid=7
t2969~Name something you do constantly when you have a cold.~sneeze=42;cough=30;blow nose=14;sleep=5;sniffle=4
t2970~Name something people do with a deck of cards.~shuffle=43;play poker=24;play solitaire=10;deal=7;do tricks=6;gamble=3
t2974~Name a food served in an elementary school cafeteria.~pizza=46;meatloaf=21;jell o=10;fries=7;chicken nuggets=4;hot dogs=3;hamburgers=3
t2975~Name a food you eat with your fingers.~french fries=48;chicken wings=25;pizza=13;hamburger=8;hot dog=6
t2977~Name a fruit that you might accidentally swallow the seeds of.~watermelon=47;grape=24;cherry=15;orange=8;apple=4
t2978~Name an expensive food that you wouldn't serve at a kid's birthday party.~caviar=31;filet mignon=27;lobster=24;shrimp=8;sushi=7
t2982~Name a type of business that's convenient to have in your neighborhood.~market/convenience store=48;gas station=33;bank=8;restaurant=4;laundromat=3
t2987~Name something about which many people have phobias.~spiders=37;heights=25;snakes=14;water=7;darkness=6;flying=4;small spaces=3
t2989~Name something a teen might take off before going to grandma's house for dinner.~makeup=38;hat=32;piercing=13;shoes=9;hoodie=3
t2995~Name an animal that children are excited by at the zoo.~monkey=27;lion=25;tiger=22;elephant=11;giraffe=6;bear=5
t2998~Name something at a rock concert that you don't pay to see, but see anyway.~fights=31;drinking/drugs=29;crowds=19;skimpy outfits=13;opening band=6
t3000~Name something that you don't want your dog to chew on over the holidays.~the tree=31;gifts/gift wrap=20;ornaments/figurines=18;lights=11;turkey/bones=10;stockings=6
t3005~Name something from childhood that many people save.~photos=44;toys=19;blanket=11;baby teeth=7;clothes=7;doll=6
t3006~Name a slender animal that wouldn't make a very good piggy bank.~snake=35;giraffe=33;cat=14;deer=5;pony=5;lizard=3;monkey=3
t3009~Name something you might do to make yourself feel cozy after playing in the snow all day.~hot chocolate=49;hot bath=15;sit by fire=13;change clothes=9;blanket=8;soup=3
t3010~Name something every UPS driver should have.~truck=19;uniform=18;clipboard=18;driver's license=16;packages=11;pen=11
t3015~Name something a baby doesn't have that most adults do.~teeth=49;hair=34;car=7;money=4;job=3
t3016~Name something a kid might do at the dinner table that would probably get him in trouble.~throw food=21;burp=20;play with food=14;not finish food=14;spit out food=9;spill something=9;eat with hands=7
t3019~Name an extra you might pay more for at the gym.~personal trainer=28;massage=18;laundry service=15;food/drink=14;pool access=9;tanning bed=7;locker room use=3
t3021~Name something you might see next to the cash register at a restaurant.~toothpicks=39;mints=30;chocolates=15;credit card machine=4;menu=3;penny jar=3
t3027~Name something that might be grape-flavored.~juice=33;bubblegum=23;soda=12;jelly=9;medicine=8;lollipop=6;ice cream=5
t3029~Name something you wouldn't want to discover in a hotel bed when checking into your room.~bugs/rodents=46;other peoples' stuff=32;dirty sheets=10;hair=6;a person=3
t3031~Name something that might come out of your nose when you laugh.~snot=48;milk=38;water=5;soda=4;breath=3
t3032~Name something people need change in order to pay for.~laundry=31;tolls=24;parking=15;soda/snacks=13;pay phone calls=6;car wash=4
t3034~Name an animal that's usually not dangerous, but many people are afraid to touch.~dog=45;snake=36;skunk=6;frog=5;mouse=5
t3040~Name something a person might accidentally leave behind in a taxicab.~purse/wallet=36;cell phone=17;coat=13;keys=9;briefcase/suitcase=9;umbrella=9;shopping bags=3
t3045~Name a place a baby sticks his fingers that he's not supposed to.~socket=39;nose=21;mouth=18;light switch=9;ear=8
t3048~Name a way a kid might get around town.~bike=42;bus=15;parents=14;walking=13;scooter=9;skateboard=7
t3055~Name a reason why basements are often less cozy than the rest of a house.~cold=33;dark=23;cement floors=17;damp=14;creatures live there=8
t3061~Name something you'd find in a scientist's lab.~test tubes=26;beakers=23;microscope=18;chemicals=12;bunsen burners=8;lab coat=6;goggles=4
t3066~Name something adults buy that can be very small or very large.~tv=36;car/vehicle=29;house=21;oven=5;stereo/speakers=4;refrigerator=3
t3067~Name something that keeps you from finishing a jigsaw puzzle.~missing piece=46;time=33;difficulty=7;kids=6;boredom=5
t3071~Name a word for someone who never does anything wrong.~perfectionist=34;saint=25;angel=21;do gooder=10;goody two shoes=8
t3072~Name something you might bring to your kid's high school football game.~blanket=26;snacks/drink=21;warm clothes=16;sign/banner=14;chair/cushion=10;horn=6;camera=4
t3074~Name a type of professional that you seldom see joking around.~lawyer=31;doctor=27;politician=19;judge=9;teacher=4;police=4;accountant=3
t3079~Name something that changes every year for a kid in elementary school.~teacher=48;grade=19;uniform/dress code=9;age=8;friends=6;textbooks=4
t3081~Name an occupation where you work in a studio.~photographer=41;director=14;artist=13;actor=13;musician=10;screenwriter=4
t3082~Name a job you might have if you worked at Disney World.~costume character=35;ride operator=26;stage performer=14;ticket seller/taker=10;food vendor=8
t3087~Name an occupation you'd want just for the car.~limo driver=32;police officer=25;racecar driver=22;taxi driver=11;pizza driver=8
t3088~Name an animal or person who might spend time in a tree.~tarzan=22;bird watcher=21;monkey=15;tree trimmer=12;bird=9;firefighter=9;child=7
t3089~Name something a family uses in their home that a robot family wouldn't need.~food=30;television=28;bathroom=8;dishwasher=8;microwave=8;drinks=8;bed=6
t3090~Name a place where you may have to stand for a long time.~bank=23;dmv=21;concert=15;bus stop=14;amusement park=8;work=7;grocery checkout=7
t3094~Name a big expense that some parents plan for years in advance.~child's education=41;child's wedding=18;retirement=13;buying a house=13;family vacation=12
t3096~Name something pregnant women do a lot of when they're in labor.~scream=49;breathe=19;cry=15;sweat=7;clench hands=5;curse=4
t3104~Name a weather condition you hate to drive in.~snow=46;rain=26;icy roads=9;sleet/hail=8;fog=5
t3105~Name someone you'd hate to show up late at your wedding.~groom=36;bride=35;clergy=17;best man=6;father=5
t3107~Name something that gets activated by water.~soap=40;yeast=26;coffee/tea=13;kool-aid=8;sea monkeys=5
t3108~Name a word that people use to avoid swearing.~darn=38;shoot=29;dang=15;fudge=8;gosh=5
t3112~Name something a bad golfer often runs out of.~golf balls=40;tees=24;patience=21;clubs=11;energy=3
t3114~Name a reason why a man might seem too immature to date.~younger man=35;lives with parents=23;no job=17;no car=8;goofs around=8;no money=4;baby face=4
t3115~Name a person you wouldn't want to get tipsy in front of.~parent=42;boss=41;pastor=7;police officer=4;in-laws=4
t3116~Name something that a germaphobe would hate to share.~food/drink=41;bathroom=16;lip balm/makeup=12;tooth brush=12;towel/washcloth=9;comb/brush=5;headphones=3
t3117~Name something that politicians would be better off without.~big promises=29;money/donors=27;scandal=25;media=8;power/control=5
t3119~Name a place where there's often a line for the women's restroom.~bar=29;concert=26;mall=19;restaurant=13;movie theatre=11
t3120~Name something you do at the library.~read=41;study=24;check out books=15;research=9;use a computer=7;make photocopies=4
t3126~Name a gift that adults often give to each other that would be weird to give a kid.~flowers=32;alcohol=24;money=18;jewelry=17;perfume=6
t3132~Name something you squeeze before you buy it.~tomatoes=24;melon=19;bread=18;orange=13;toilet paper=10;lemon=9
t3136~Name something you do on Christmas and your birthday.~gifts=41;eat sweets=21;party=15;time with family=13;sing=5
t3139~Name something you do to keep yourself from laughing.~hold breath=34;cover mouth=24;bite lip=21;think of something sad=7;look away=6;pinch yourself=6
t3146~Name something you may have once worn with a work uniform but wouldn't wear for a night on the town.~bowtie=28;name tag/badge=19;cap/visor=17;apron=11;work boots=10;hard hat=8;hairnet=4
t3148~Name an activity that you wear comfortable shoes for.~running=29;walking=27;dancing=25;sports=10;exercise=5;shopping=3
t3151~Name something an amusement park has a lot of.~rides=43;people=24;games/prizes=15;junk food=8;restrooms=4;lines=3
t3155~Name something a baby does that would be considered flirting if an adult did it.~blow kisses=32;smile=29;bat eyelashes=17;giggle=13;coo=7
t3159~Name something you might see at a crime scene.~blood=22;police=20;body=19;yellow tape=14;chalk outline=8;dog=6;police car=6
t3161~Name something that gets in your eye and irritates it.~dust=37;dirt=29;eyelash=14;bug=6;soap=5;smoke=3
t3162~Name something kids look forward to.~vacation=41;christmas=29;birthday=13;gifts=5;recess=5
t3171~Name an occupation where the workdays are made worse by nasty weather.~construction=41;mail carrier=27;traffic cop=16;bus/truck driver=11;pilot=3
t3172~Name something you have to do sometimes that a billionaire has probably never done.~low end job=30;clean/laundry=26;borrow money=17;fly economy=8;buy used=8;clip coupons=6
t3176~Name a salad that's not green.~pasta salad=47;potato salad=33;fruit salad=9;taco salad=5;egg salad=4
t3181~Name something a parent might miss about their younger years.~freedom/time alone=33;dating=19;youthful appearance=17;more friends=10;going to school=9;having energy=8;fewer bills=3
t3185~Name something people put on the outside of their car.~wax=29;sticker=28;license plate=15;cover=15;antenna=5
t3186~Name a complaint a pregnant woman might have.~clothes don't fit=24;back pain=16;hungry=14;tired=14;morning sickness=12;swollen feet=10;cramps=7
t3187~Name an image that's often used in ads at Thanksgiving.~turkey=44;family dinner=24;pilgrims=17;native americans=10;cornucopia=5
t3188~Name a drink you get at a cafe that most people can't make at home.~latte=36;cappuccino=30;espresso=15;frappe=8;mocha=6;coffee=5
t3189~Name a reason why a dog barks.~stranger at door=43;hungry=18;sees a cat=16;hears a loud noise=10;sees another dog=7
t3192~Name someone you wouldn't want to see you nude.~mom=39;dad=31;boss=12;grandma=9;kids=5;sibling=3
t3194~Name a food almost everyone knows how to make.~eggs=32;hamburger=15;spaghetti=14;macaroni & cheese=9;peanut butter & jelly=9;chicken=8;cereal=8
t3195~Name something you see on a Christmas wreath.~bow=34;holly/berries=32;lights=14;bells=12;pine cones=5
t3197~Name something the government knows about you but you wouldn't talk to a coworker about.~income=31;tax information=26;social security=21;criminal record=15;debt=5
t3201~Name your favorite type of Girl Scout cookie.~thin mint=36;peanut butter patty=22;chocolate chip=14;short bread=9;caramel delight=7;lemon chalet creme=5
t3205~Name something your parents look for in your date although you may not.~money=33;social graces=22;good job=19;appearance=13;maturity=6;well dressed=3;education=3
t3206~Name a food that smells good when it's cooking.~cake=26;cookies=23;bread=14;chicken=11;pie=9;beef=5;ribs=4
t3208~Name something you might see in a beauty shop.~hair dryer=39;scissors=26;makeup=14;salon chairs=8;shampoo=5;women=3
t3210~Name a breed of dog that everyone has heard of.~poodle=31;pit bull=21;german shepherd=15;labrador=12;collie=10;dalmatian=8
t3212~Name something very old that you find at many museums.~dinosaur bones=41;mummy=25;paintings=20;statues=6;fossils=6
t3215~Name a good job for someone who asks a lot of questions.~lawyer=27;reporter=21;telemarketer=17;doctor=11;detective=10;teacher=6;therapist=4
t3217~Name something a girl would need if she wanted to impersonate an elderly woman.~grey wig=46;cane=18;glasses=13;old dress=9;shawl/scarf=8;handbag=4
t3218~Name something a family might do on vacation at a winter lodge.~ski=52;sled=21;ice skate=9;snowboard=8;sit by fire=5
t3224~Name a vegetable that has an unmistakable smell when cooking.~onion=29;cabbage=25;broccoli=21;garlic=11;asparagus=7;corn=5
t3225~Name something you find on a fast food burger.~beef=27;ketchup=24;mustard=16;lettuce=15;grease=7;pickles=6;onions=5
t3226~Name a milestone for most teenagers.~driver's license=46;graduation=34;first kiss/date=7;prom=6;college=4
t3227~Name a movie character who always wears a hat.~cat in the hat=29;indiana jones=16;sherlock holmes=13;willy wonka=12;dick tracy=11;zorro=9;peter pan=7
t3229~Name something kids say they'd do if they were an adult, but that adults rarely do.~stay up late=34;party=20;become rich=13;sleep in=10;no house rules=8;eat junk food=6;travel=5
t3230~Name something embarrassing that might happen while you're laughing.~pass gas=23;pee=20;snort=18;spit=15;teeth fall out=7;cry=7;burp=3
t3231~Name something you might put on top of a salad.~dressing=45;croutons=24;cheese=22;fruit=5;bacon=4
t3232~Name something no Christmas party should be without.~egg nog=23;tree=19;gifts=17;santa claus=14;drinks=9;food=9;mistletoe=5
t3234~Name something a person might change after breaking up with a partner.~phone number=37;hair=21;name=18;locks=12;address=6
t3235~Name something a child might cry over losing.~toy=24;blanket=20;pet=18;teddy bear=13;tooth=10;game=9
t3239~Name something you dreaded talking to your parents about as a teen, and still do.~birds and the bees=50;drinking=15;relationships=14;money=12;smoking=3;politics=3
t3240~Name a sound that causes dogs to bark.~siren=23;doorbell=20;passing car=18;whistle=17;cat's meow=14;other dogs=5
t3241~Name an occupation that would never drive a small car.~bus driver=35;trucker=34;limo driver=13;fireman=5;postal delivery=4;construction worker=3
t3251~Name something a writer uses to work.~pen=35;computer=33;pencil=10;paper=8;internet=2;lamp=2;typewriter=2
t3252~Name a kid's toy your parents might have played with that's still around.~barbie doll=45;yo yo=15;baby doll=15;top=11;hula hoop=9
t3255~Name an extracurricular activity that parents say is good for a child.~team sports=36;music lessons=22;dance class=21;theater=12;martial arts=3
t3259~Name something that costs twice as much as it is worth.~car=34;house=26;clothes=15;jewelry=13;tv=7;computer=3
t3260~Name a reason a game show host might get fired.~cursing=30;intoxicated=25;rude=19;cheating=15;not funny=8
t3261~Name a job which is busiest in the summer time.~lifeguard=31;gardening=26;theme park employees=15;ice cream vendor=9;construction=7;painter=5
t3265~Name a piece of information that might be on a dog's tag.~name=42;address=22;phone number=21;owner's name=11;reward=2
t3267~Name a fish that tastes good grilled.~salmon=38;trout=17;flounder=12;swordfish=9;red fish=6;bass=5;catfish=5
t3268~Name something that might break a couple up if they disagreed about it.~finances=44;having kids=31;showing affection=8;religion=6;fidelity=5;parenting=4
t3270~Name something your wife asks you to do that your mom also asks you to do.~clean up mess=34;take out trash=22;dishes=14;laundry=12;make bed=6;eat better=5
t3272~Name a reason why it's harder to get out of bed on some days than on others.~tired=37;sick=27;bad weather=17;going to work/school=12;stayed up late=3;it's monday=3
t3276~Name something many people would love to live next to.~swimming area=52;park=16;shopping district=15;bar=6;celebrity's home=5;school=3
t3278~Name a food or drink that you smell outside a restaurant in the morning.~bacon=35;coffee=35;eggs=16;bread=5;doughnut=5
t3281~Name something an underage teen needs their parents' permission to do.~drive=39;go out=28;date=11;stay out late=7;move out=4;get a tattoo=3;get married=3
t3285~Name a bad job for someone who's afraid of dogs.~dog catcher=34;mail carrier=29;veterinarian=13;dog walker=6;pet shop manager=5;shelter worker=4;dog trainer=3
t3290~Name a reason why some TV commercials are more irritating than others.~loud sounds=38;played too much=22;too long=15;catchy song=15;too boring=6
t3292~Name something a hotel guest calls the front desk to ask about.~room service=32;getting more towels=26;wake up call=23;check out time=9;noise=4;phone message=3
t3294~Name something models and wrestlers both do.~pose=35;work out=30;act=13;dress up=8;fight=7;strut=4
t3330~Name a food you lick off your fingers.~chicken=29;sauce=27;chocolate=14;icing=9;pizza=5;ice cream=5;donuts=2;nachos=2
t3389~Name something people can ride.~horse=43;bicycle=36;bus=10;roller coaster=6;train=5
t3409~Name something it is impossible to do without a thumb.~write=29;hitchhike=16;tie shoes=16;use scissors=15;use a lighter=7;snap your fingers=7;knit=5
t3411~Name something people sometimes bang on when it's not working.~tv/remote=33;computer=20;car=15;vending machine=12;radio=12
t3415~Name something parents do to their children to embarrass them.~kiss them=35;show baby pictures=25;yell at them=18;brag=13;dance=9
t3420~Name a type of cheese Americans like the best.~cheddar=40;american=39;swiss=15;mozzarella=2;provolone=2
t3424~Name a book that could knock you out if you were hit over the head with it.~dictionary=39;encyclopedia=25;bible=14;phonebook=14;war and peace=6
t3432~Name a game you might play in a casino.~blackjack=41;slot machine=25;poker=19;roulette=10;craps=5
t3455~Name a food that goes great with potato chips.~dips=44;hamburgers=28;hot dog=12;sandwiches=8;casserole=3
t3456~Name something a hotel will give you for free.~shampoo=29;soap=27;breakfast=15;towels=14;internet=8;coffee=7
t3457~Name something you might be embarrassed to throw out.~underwear=50;feminine products=14;adult items=13;food=12;furniture=11
t3466~Name a reason why a pirate might be lost at sea.~storm=33;no compass=29;no map=27;shipwreck=6;too drunk=5
t3467~Name a comfort food.~chocolate=24;ice cream=22;mac and cheese=16;soup=12;mashed potato=11;fried chicken=7;pizza=6
t3475~Name an Olympic event in which speed is not important.~gymnastics=47;diving=13;volleyball=13;shot put=12;archery=7;long jump=5
t3476~Name something a college student might eat on the run.~apple=20;sandwich=19;pizza=18;hamburger=15;granola bar=11;potato chips=10;pop tart=7
t3477~Name something Marilyn Monroe will always be remembered for.~blonde bombshell=37;dress in air=28;sang happy birthday=14;acting/movies=8;kennedy brothers=7;her mole=3
t3479~Name something from Thanksgiving dinner you couldn't carry on a plane.~turkey=46;carving knife=24;alcohol=17;gravy=8;cranberry sauce=5
t3480~Name an animal in the park people like to feed.~birds=42;squirrels=27;ducks=16;monkeys=5;goats=2;horses=2
t3489~Name something you would take with you if you were forced to evacuate your home.~family photos=36;pet=33;clothes=18;kids=7;computers=6
t3492~Name a gift that a guest might bring to dinner.~bottle of wine=46;flowers=30;cake=11;pie=8;bread rolls=5
t3511~Name something you put on a sandwich.~bread=51;ham=22;turkey=14;mayonnaise=8;peanut butter=5
t3517~Name a feature of a kangaroo.~tail=36;pouch=34;jumps=11;feet=4;australian=3;paws=3;joey=3
t3519~Name a beverage that is served at a kid's birthday party.~kool-aid=36;punch=34;soda=16;lemonade=10;milk=2
t3522~Name something that has passengers.~bus=37;airplane=29;car=17;train=12;boat=5
t3524~Name a spice used in cooking.~pepper=34;salt=30;oregano=22;cinnamon=8;basil=5
t3530~Name something you would like to have named after you.~child=35;scholarship=30;street=20;hospital=10;award=5
t3531~Name something that would keep you from going back to a restaurant if it was bad.~food=47;service=40;bug problem=6;sanitary condition=3;price=3
t3534~Name something a pirate might use to distract a guard.~parrot=40;sword=32;hook=11;lady=9;treasure=8
t3540~Name a job that is dangerous.~police officer=35;firefighter=25;construction worker=23;miner=9;window washer=8
t3560~Name a kind of place where you're embarrassed when you doze off.~church=25;bus=18;work=17;classroom=15;movie/theater=9;subway/train=4;doctor's office=3;restaurant=3
t3567~Name something you might accidentally leave on a bus.~purse=31;backpack=15;cell phone=13;jacket=11;books=10;umbrella=9;gloves=6;wallet=5
t3571~Name something that might get passed around.~balls=31;illness=24;food=19;cigarettes=10;gossip=9;baby=7
t3576~Name something Canada is famous for.~hockey=43;the cold=15;niagara falls=14;mounties=11;beer=9;bacon=8
t3579~Name something people do when they are happy.~smile=51;laugh=24;sing=12;dance=7;jump up and down=6
t3581~Name something that might cause your car not to start.~dead battery=39;no gas=28;cold weather=17;engine trouble=9;no water=7
t3590~Name something that you would see around a fireplace.~firewood=40;fireplace tools=31;fire screen=16;matches=3;andirons=2;mantel=2
t3594~Name a fruit you never buy just one of.~grapes=44;apple=14;orange=13;banana=12;strawberry=8;cherry=5
t3595~Name something people are afraid of.~spiders=31;the dark=22;snakes=15;ghosts=13;heights=11;death=8
t3596~Name something a mom might ask her daughter to turn off because it's time for bed.~tv=35;lights=21;computer=17;radio=12;mobile phone=7;ipod=4
t3597~Name something you might find a kid "buried" in.~sand=50;snow=20;toys=13;leaves=9;homework=3
t3602~Name something people like to take photos of.~children=43;nature=25;family=13;sunsets=9;themselves=8
t3604~Name something people expect to see in Beverly Hills.~celeb/rich people=41;rodeo drive/shops=18;fancy cars=15;mansions=15;palm trees=7
t3607~Name a type of ticket stub that you might keep for sentimental reasons.~concert=38;movie=22;sporting event=19;prom/dance=10;airplane=9
t3614~Name something pirates would use as target practice.~bird=26;ship=19;bottles=16;another pirate=15;barrels=15;fish=9
t3617~Name a pet that doesn't live very long.~fish=45;birds=24;hamsters=21;housefly=3;mouse=2;turtle=2
t3618~Name something that might get you detention.~fighting=39;talking=18;cutting class=15;swearing=11;being late=10;not doing homework=7
t3626~Name something department stores don't allow you to do in them.~smoke=41;eat/drink=32;shoplift/steal=15;try on underwear=3;open things=2;undress in aisles=2
t3630~Name a type of fish people like to eat.~salmon=33;catfish=24;tuna fish=20;tilapia=10;trout=7;cod fish=6
t3637~Name a famous college located in California.~ucla=43;usc=28;stanford=18;berkeley=8;cal tech=2
t3638~Name a movie Keanu Reeves starred in.~matrix series=46;speed=39;bill & ted movies=5;the devil's advocate=4;point break=3;replacements=2
t3639~Name a chain of gas stations.~texaco=27;arco=22;shell=14;mobil=14;chevron=8;conoco=8
t3648~Name something people buy to prepare for hurricanes.~wood=39;water=22;food=15;flashlights=8;tape=4;batteries=4;candles=3
t3649~Name something you might buy at a flea market.~furniture=28;jewelry=25;clothes=19;antiques=17;tools=11
t3655~Name a place where you see adults carrying sleeping children.~mall=41;fair=14;church=13;movie=11;airport=7;zoo=7
t3660~Name a beverage you drink to cool off.~water=34;iced tea=28;soda=17;lemonade=9;beer=5;gatorade=4
t3662~Name something you accumulate through life.~wisdom=28;money=23;memories=14;clothes=13;photographs=12;friends=10
t3666~Name something that gets in your eyes and stings them.~soap=40;smoke=21;onion fumes=12;dust=10;chlorine=3;salt water=3;sweat=3
t3669~Name something a police officer might carry.~gun=48;billy club=25;badge=13;handcuffs=8;flashlight=5
t3672~Name something that's better to do in the dark.~sleep=49;make love/kiss=29;watch tv/movie=13;tell ghost story=3;cry=2
t3679~Name a game you might play at a 4th of July party.~horseshoes=29;baseball=23;volleyball=16;tag=10;football=8;bean bag toss=5;frisbee=5;hide and seek=4
t3681~Name an animal that is known for being black and white.~zebra=47;panda=21;skunk=19;dalmatian/dog=5;cat=4;cow=2
t3690~Name a horror movie that's had a lot of sequels.~scream=27;halloween=23;friday the 13th=21=friday the thirteenth;nightmare on elm street=15;frankenstein=4;jaws=3
t3694~Name something you would have to get used to if you joined the military.~discipline=42;early mornings=27;hairstyle=11;running=9;food=6
t3698~Name something you might step on at the beach.~seashells=33;jellyfish=22;crabs=14;rocks=12;towels=11;broken glass=8
t3706~Name something that a child would touch but an adult would not.~bugs=33;dirt=19;worms=18;poop=16;hot stove=9;boogers=5
t3711~Name something that kids get more of from their mom than they get from their dad.~love/affection=40;attention/time=22;money=14;discipline=9;food/snacks=5;toys=2
t3712~Name an article of clothing that you don't need a dressing room to try on.~jacket=46;footwear=20;hat=19;scarf/tie=7;belt=5
t3714~Name something neighbors might have a dispute about.~loud noise=35;property line=27;dogs=24;trees=9;kids=5
t3715~Name a U.S. tourist attraction everyone wants to visit.~statue of liberty=36;disney=30;grand canyon=22;white house=7;yellowstone=5
t3716~Name the most boring way to spend your summer.~stay at home=30;working=26;summer school=14;reading=13;sleeping=9;watching tv=8
t3718~Name something you wouldn't like to receive as a birthday gift.~clothes=43;cash=13;appliances=12;bills=10;nothing=9;vacuum cleaner=7;books=6
t3721~Name something you're never too tired to do before going to bed.~use bathroom=22;watch tv=20;brush teeth=19;eat=13;pray=10;reading=8
t3727~Name an occupation that uses a drill.~builder=38;carpenter=31;electrician=14;dentist=9;plumber=6
t3749~Name something kids play in the street during summer.~baseball=34;kick ball=22;basketball=14;hopscotch=12;tag=11;football=7
t3756~Name someone you would hate calling you during a date.~an ex=37;parents=31;children=12;partner=8;work=7;babysitter=5
t3758~Name a profession that pays too much.~pro athlete=32;lawyer=30;doctor=17;politician=9;actor=7;ceo=5
t3764~Name the busiest month of the year for a hotel.~july=45;december=18;june=18;august=7;november=5;may=3;january=2
t3765~Name something that might be spiky.~cactus=36;hedgehog=29;porcupine=18;hairstyle=10;high heels=7
t3766~Name something you shouldn't photocopy, but do anyway.~id=39;pictures=31;buttocks=20;books=5;money=5
t3774~Name an activity kids usually do with their grandparents rather than parents.~toy shopping=35;cook/bake=26;zoo=18;board games=13;fishing=8
t3775~Name a slimy animal.~snake=25;eel=21;snail=15;slug=15;frog=9;worm=8;fish=4
t3777~Name a manufacturer of men's cologne.~ralph lauren=33;calvin klein=27;old spice=25;stetson=6;tommy hilfiger=5;brut=4
t3782~Name a Disney movie that always makes you cry.~bambi=42;lion king=27;beauty and the beast=11;cinderella=9;old yeller=6;snow white=5
t3788~Name an occasion when a woman might be especially nervous and excited.~wedding day=49;first date=19;pregnant=17;proposal=6;job interview=4
t3792~Name a happy event that can also be stressful.~wedding=51;birthday=16;giving birth=11;vacation=5;anniversary=3;sporting event=3;christmas=3
t3794~Name something most homes have multiples of.~bedrooms=39;closets=30;television=17;bathroom=9;windows=5
t3797~Name an image that might accompany an article about teachers.~apple=40;books=24;blackboard/chalk=21;classroom/desks=9;map/globe=5
t3799~Name something you might see at a playground.~swing set=36;slide=25;children=18;monkey bars=10;merry go round=6;sandbox=5
t3801~Name a kid's Halloween costume that you can make at the very last minute.~ghost=52;witch=28;clown=6;mummy=5;vampire=3;cat=3;pumpkin=3
t3802~Name something a woman might consider trading with her best friend for one day.~clothes/shoes=48;husband/partner=14;car=13;jewelry=11;kids=11;secrets=2
t3806~Name something you would not want to be caught doing by someone you just started dating.~cheating=31;nose picking=27;farting=19;using the bathroom=15;lying=8
t3809~Name something you might see on your Thanksgiving table that is green.~green beans=35;salad=22;peas=14;lima beans=12;broccoli=10;spinach=7
t3829~Name a place you would hate to get a phone call.~church=33;bathroom=32;at work=20;movie theater=8;doctor's office=7
t3830~Name a food you never see in a vending machine.~steak=30;pizza=20;fruit=18;vegetables=12;salad=11;pasta=9
t3831~Name something people do while they're jogging on a treadmill.~listen to music=52;watch tv=19;sweat=10;read=7;sing=5;daydream=2;pant=2
t3846~Name something a lifeguard can do that someone with an office job can't.~swim=43;tan=25;wear a swimsuit=14;save a life=12;cpr=6
t3848~Name a place a student might go on a field trip.~museum=48;zoo=28;white house=11;state capitol=7;theater=6
t3851~Name an animal that is mentioned in the bible.~sheep=24;donkeys=22;snakes=17;camels=14;lions=13;doves=5;goats=5
t3870~Name something of their husband's that wives check regularly.~wallet=43;pockets=21;clothes=11;bank account=7;health=5;mobile phone=4;credit card bill=2
t3877~Name something you teach children to be careful with.~scissors=29;knives=20;fire=19;crossing the street=10;glass=9;money=7;pets=5
t3880~Name a way you'd know a dog is mad at you.~growl=52;barking=16;bites you=15;shows teeth=7;snarling=6
t3886~Name a physical characteristic of the Frankenstein monster.~bolts in neck=31;flat head=24;tall=13;scars=7;green skin=6;large forehead=6;big hands=3;big feet=2
t3902~Name something that some people seem to need more of than other people.~money=45;love/attention=36;sleep=6;friends=5;candy/food=2
t3906~Name a reason you might suspect a Little Leaguer is more than 12 years old.~facial hair=45;he's big=31;can hit=7;deep voice=6;looks older=3;drives to game=2
t3909~Name a place where you press buttons.~elevator=42;work=21;atm=17;arcade=10;casinos=8
t3920~Name a domestic pet.~dog=36;cat=26;hamster=21;guinea pig=10;goldfish=7
t3926~Name a snack food that has cream in the middle.~twinkie=49;oreo=26;donuts=8;ding dong=5;cupcake=3;bonbon=2
t3929~Name something you might eat at Thanksgiving dinner.~turkey=44;mashed potatoes=23;stuffing=16;cranberries=12;sweet potatoes=5
t3932~Name a yellow fruit.~bananas=50;lemons=26;pineapples=10;pears=8;apples=6
t3938~Name something you would not want to see in a school cafeteria.~bugs=41;rats=25;mice=17;hair=13;finger=4
t3942~Name a common gift kids receive when their grandparents visit.~cash=40;clothes=25;candy=15;toys=13;books=7
t3949~Name something that might not look right if you got ready without looking in the mirror.~hair=50;makeup=35;clothing=9;tie=4;toupee=2
t3951~Name something a person who loses 100 pounds suddenly has more of.~excess skin=50;friends=15;energy=12;nice clothes=8;self-esteem=5;shape=3
t3956~Name someone you see only once a year.~santa=46;grandparent=21;doctor=12;aunt=8;dentist=7;cousin=6
t3961~Name something with a flame.~lighter=31;candle=27;fire=21;torch=5;stove=4;matches=4
t3962~Name an activity that might take place during a slumber party.~pillow fight=45;play games=21;tell ghost stories=9;watch movie=9;makeover=6;dancing=5
t3964~Name something you don't have to be intelligent to win.~lottery=27;card game=22;bingo=20;sports game=14;race=7;game show=4;eating contest=3
t3967~Name something you might do on a date.~kiss=33;go out for dinner=22;talk=17;watch a movie=15;pay=13
t3984~Name something you check under the hood of your car.~oil=45;water=28;engine=13;battery=6;radiator=5
t3986~Name a profession that requires really good balance.~tightrope walker=29;acrobat=25;gymnast=17;trapeze artist=13;ballerina=11
t3992~Name an activity for which people wear boots.~hiking=39;ski/snowboarding=17;hunting=15;fishing=9;sledding=8;shoveling=8;horseback riding=3
t3999~Name a reason you might want to change seats on a plane.~want window or aisle=34;annoying person=32;crying baby=11;cramped=9;bad hygiene=8;turbulence=6
t4000~Name a kind of place where you hate to be seated next to a screaming baby.~movie/theater=27;restaurant=23;airplane=17;church=11;bus=9;doctor's office=4;concert=3
t4006~Once a baby can crawl, name something you make sure is baby-proofed in your house.~stairs=34;outlets=24;cabinets/bleach=22;table corners=11;medication=3;stove/oven=3
t4028~Name something in a woman's purse that's not in a man's wallet.~makeup=47;feminine products=24;perfume=9;brush=6;lotion=4;mirror=3
t4034~Tell me something you only do when you're sick.~nap=37;vomit=34;take medicine=14;eat soup=8;home from work=3;go to doctor=3
t4036~Tell me a food that has "hot" in its name.~hot dog=44;hot sauce=20;hot tamale=13;hot wings=9;hot pocket=7;hot peppers=4
t4037~Tell me a question that twins are often asked.~are you twins=29;identical/fraternal=23;who's older=20;who's who=16;similar names=4;think alike=3;dress alike=3
t4039~Tell me something you'd be reluctant to buy from a rummage sale.~underwear=51;shoes=12;tv=10;food=9;car=6;bed=5;computer=4
t4041~Tell me a word people use to describe female babies but not male babies.~pretty=35;cute=29;beautiful=12;princess=7;precious=6;adorable=4;doll=3
t4045~Tell me a place where it's easy to make friends.~work=30;school=23;bar=20;place of worship=15;internet=6;summer camp=4
t4046~Tell me something that is impossible to do with freshly painted nails.~eat=26;type=23;write=10;cook=10;get dressed=10;wash dishes=9;scratch an itch=9
t4047~Tell me a reason you exit the freeway.~traffic jam=33;get gas=27;your destination=17;accident=9;restroom=7;to eat=4
t4049~Tell me a name people use to describe someone who talks too much.~blabbermouth=39;big mouth=31;motormouth=23;chatterbox=4;gossip=3
t4051~Tell me an emotion that gets stronger after you have children.~love=38;fear/worry=16;anger=12;happy=11;distrustful=10;compassion=7;pride=3
t4065~Tell me where you store all your spare change.~jar=49;piggy bank=21;pocket=13;car=7;purse=4;drawer=3
t4067~Tell me something two people can ride at the same time.~tandem bicycles=45;car=18;motorcycles=14;horse=10;amusement ride=5;jet ski=3;bus=2
t4070~Tell me the age when a kid gets braces.~twelve=41;ten=31;thirteen=9;fourteen=4;eight=3;eleven=3;nine=3;six=3
t4072~Tell me an animal that people usually don't like to eat.~dog=34;deer=29;cats=14;skunks=13;snakes=10
t4074~Tell me something you'd love to be able to hypnotize your children to do.~clean up/room=49;listen/behave=27;homework/good grades=14;go to bed/sleep=3;say no to drugs=2;cook for me=2
t4076~Tell me a word you'd use to describe someone who is mean.~bully=35;horrible=27;bossy=21;wicked=11;cruel=6
t4077~Tell me something kids are always complaining about.~homework=36;going to school=23;chores=16;they're bored=14;bed time=9
t4078~Tell me a person children often learn about in school.~abraham lincoln=40;john f. kennedy=25;benjamin franklin=20;martin luther king jr=10;rosa parks=5
t4082~Tell me something that would make an unlikely weapon.~spoon=27;forks=15;pen=13;keys=12;shoes=11;pillows=10;bananas=7;feathers=5
t4089~Tell me a dance that a guy might do at his prom if his grandparents taught him how to dance.~waltz=29;the twist=25;swing=17;polka=13;square dance=11;tango=5
t4091~Tell me something that reminds you of winter.~snow=38;cold=31;christmas=17;snowman=9;hot chocolate=5
t4096~Tell me a lullaby that always works on babies.~rock-a-bye baby=43;hush little baby=26;twinkle, twinkle=17;go to sleep little baby=9;brahms lullaby=5
t4099~Tell me a form of transportation you wouldn't want to use in a rainstorm.~motorcycle=44;bicycle=23;airplane=20;boat=8;walking=5
t4101~Tell me a kind of place where it's acceptable to scream.~amusement park=33;sports event=26;home=15;movie/theater=12;concert=6;dr./delivery room=3
t4102~Tell me a dream job that you wanted as a kid and still want today.~doctor=27;astronaut=21;performer=19;athlete=12;pilot=10;lawyer=5
t4105~Tell me a person you call sir or ma'am.~teacher=44;boss=27;parent=14;judge=7;police officer=4;server=3
t4106~Tell me a place where you often have to pay for parking.~mall=28;hospital=18;concert=16;airport=15;work/downtown=14;sporting event=6
t4107~Unlike "honey bun," name a breakfast food that doesn't make a good pet name.~cereal=27;eggs=22;bacon=15;toast=11;pancake=10;donut=6;bagel=5
t4110~What do parents do as part of their children's bedtime routine?~read=43;tuck them in=17;brush teeth=10;give bath=9;pray=6;sing=6;kiss goodnight=5
t4111~Which of your usual bills goes up over the holidays?~credit card=31;electric/lights=23;food=19;phone=11;transportation/gas=8;heat=5
t4117~What might a kid take along if he's planning to run away from home?~clothes=36;food=25;money=15;bedding=7;toys=6;backpack=5;bike=3
t4119~What might a cowboy have hidden under his hat?~gun=45;money=20;hair=19;cigarettes=7;whiskey=4;bandana=3
t4121~What do you think a high school mascot wears under his costume?~nothing=48;shorts=21;underwear=21;tights=5;t shirt=3
t4125~What animal would you see at a farm, but never consider keeping for a pet?~cow=47;pig=34;goat=6;chicken=5;horse=3;sheep=3
t4126~What do you see at the Olympics that you might also see at a spelling bee?~judges=44;prize=20;audience=19;competition=8;timer=3;scores=3
t4127~When you have a headache, name something it hurts to do.~talk/yell=36;think=32;laugh=10;bend over=7;cough=5;look at light=5
t4130~What was your worst nightmare about?~death=29;monster=26;falling=24;ghosts=9;spiders=4;clowns=4;witches=3
t4137~What would you need if you wanted to dress as Rocky Balboa for Halloween?~boxing gloves=32;muscles=29;shorts=18;wig=9;black eye=4
t4141~What might you find in a briefcase that would make you think it belonged to a spy?~weapon=44;camera=18;money=13;magnifying glass=8;binoculars=6;spy glasses=4;tape recorder=4
t4142~When you don't want to get out of bed in the morning, name something that gets you up anyway.~alarm=35;kids=31;work=16;pet=5;hunger=4;sunlight=4;phone=3
t4145~Where in your house do you look for something that's been packed away for winter?~attic=41;closet=32;basement=15;garage=6;under bed=4
t4148~Which Christmas movie is played most often over the holidays?~a christmas story=35;rudolph=19=red nosed reindeer;the grinch=16;home alone=11;white christmas=5;it's a wonderful life=5;frosty the snowman=4
t4159~What hobby or activity could cause a man to have missing teeth?~boxing=45;hockey=33;football=6;drugs=5;baseball=3;wrestling=3;rugby=3
t4162~What food do you want to avoid before kissing someone?~garlic bread=29;pizza=24;tuna=22;onion rings=13;eggs=6;chili=4
t4167~What might you encounter on the freeway that would make you pull off for a while?~accident=37;traffic jam=17;animal=16;flat tire=12;rain/snow=11;police activity=5
t4189~What might a teenager do to cause their parents to forbid them from using the family car?~crash it=51;drink=17;bad grades=11;speed=10;stay out=6;get ticket=5
t4204~What do you imagine is the biggest disadvantage to being tall?~bump head/ceiling=45;small cars=14;clothes/shoes=13;finding partners=13;short beds=9
t4210~What part of people's bodies do dogs bite most?~legs=52;hands=17;ankles=17;feet=5;bottom=4;arms=3
t4212~What's your favorite thing to do when you're home alone?~watch tv=39;veg out=20;read=19;listen=10;computer=4;puzzles=2
t4215~When someone gets a case of the giggles, name something they blame it on.~another person=39;joke=25;being sleepy=11;alcohol=9;nervousness=8;sugar=5
t4216~What might you see at a baseball game?~players=40;hot dog=22;home runs=15;fans=14;strikes=9
t4222~What is a surefire way to liven up a dull party?~music/karaoke=36;alcohol=28;play games=13;exotic dancer=10;tell jokes=5;dance=5
t4231~When going on vacation, what's the worst thing to forget to pack?~toiletries=29;clothes/shoes=28;money/credit card=20;medication=9;camera=6
t4232~What type of healthy lunchbox foods would kids most want to trade for junk food?~fruit=39;vegetables=31;sandwich=21;apple=5;carrots=4
t4234~When your car is in the repair shop, name a place you ask your neighbor to drive you.~store=52;work=22;doctor=10;auto shop=10;home=3;bus stop=2
t4235~What would be the worst thing that you could be turned down for?~loan=27;job/promotion=24;date/prom=15;credit card=12;house/mortgage=12;nookie=5
t4240~Which scary movie character would be the hardest to turn into a sexy Halloween costume?~frankenstein=33;godzilla=21;king kong=15;dracula/vampire=12;jason=10;freddy krueger=6
t4244~As a house guest, name something in the host's bathroom that you assume you can use.~toilet paper=32;towels=29;soap=18;toothpaste=7;shampoo=5;lotion=3
t4245~At a party where you don't know anyone, how might you pass the time?~drink=42;dance=22;eat=20;watch tv=7;introduce yourself=3;listen to music=3
t4275~Give me a word Frankenstein would use to describe himself in a personal ad.~tall=40;strong=15;ugly=15;big=10;terrifying=10;monstrous=4
t4279~Give me a word that might complete the phrase "The three..."~three stooges=22;three musketeers=22;three little pigs=17;three bears=15;three blind mice=12;three wise men=6
t4282~Give me a movie that was based on a book.~harry potter series=38;twilight saga=26;gone with the wind=18;the help=10;the hunger games=8
t4296~If your husband could get one quality from James Bond what would you want it to be?~looks=49;charm=20;wealth=10;sophistication=9;british accent=4;fashion sense=3;intelligence=3
t4302~If you were designing an airport, name something you'd make sure there was a lot of.~bathrooms=30;runways=24;chairs=22;computers=10;smoking areas=8
t4306~If someone is talking too much, what might you offer them in the hope of keeping them quiet?~food=41;gum=26;money=17;drink=6;reading material=5
t4316~In order to solve a crime, what does an investigator need to find?~fingerprints=36;weapon=34;dna=17;suspect=5;blood=5
t4317~If a movie was really terrible, name something you might do in the theater to pass the time.~sleep=38;play on phone=24;visit snackbar=19;whisper=9;kiss=5;read=3
t4319~If there were prizes for good boyfriends, what categories would they be rated on?~appearance=29;kissing ability=25;romance=18;kind personality=10;communication=9;honesty=7
t4321~In order to seem like a "regular guy," name a place where a politician might hang out.~bar=38;bowling alley=27;diner=23;rock concert=6;pool hall=5
t4326~If you were wearing a swimsuit, name a place you might not be allowed into.~restaurant=52;church=20;mall=15;bar=7;school=6
t4335~In art class, name something a kid might use cotton balls to make.~snowman=47;clouds=30;rabbit=9;sheep=5;santa's beard=3
t4341~If you got mad like the Incredible Hulk, what part of your day would turn you into a monster?~shopping/lines=30;work=25;driving=19;cleaning=14;paying bills=9
t4347~Name a weather condition that is 4 letters long.~snow=41;rain=35;cold=13;wind=6;hail=3
t4350~Name an animal that a person with large teeth looks like.~beaver=34;horse=22;rabbit=18;tiger/lion=14;donkey=10
t4356~Name something people get trapped in.~relationship=27;elevator=16;lies=15;car=14;debt=11;traffic=5;cave=4
t4357~Name something you might bite, but wouldn't eat.~fingernail/finger=32;tongue/lip=23;partner's neck=20;pen/pencil=11;plastic/wrapper=6;glasses=5
t4359~Name a store or type of store that sells expensive merchandise.~jewelry store=44;macy's=27;neiman marcus=8;bloomingdales=8;department store=3;lord & taylor=3
t4360~Name an appliance you have only one of.~toaster=27;stove=24;microwave=23;refrigerator=16;dishwasher=8
t4365~Name something that gets delivered by trucks.~package=23;mail=21;furniture=17;cars=14;appliances=9;milk=8;food=8
t4370~Name a food that usually comes with a particular sauce.~pasta=37;pizza=18;chicken strips=11;shrimp=9;steak=9;fish=7;french fries=5
t4372~Name an animal with a terrifying bite.~snake=23;dog=18;shark=18;lion=17;tiger=11;alligator=5;bear=5
t4374~Name something you'd hate to forget to do during a job interview.~smile=22;talk/answer questions=20;say thank you=14;introduce yourself=12;bring resume=11;shake hands=10;ask about salary=9
t4376~Name a job where employees must get tired arms.~construction=29;movers=24;parcel delivery=18;hairdresser=12;traffic cop=5;food server=4
t4377~Name something about her infant son that a new mother talks about often.~sleep schedule=37;crying=18;how cute=14;feeding=13;changing diapers=11;weight=3
t4378~Name something ugly that can grow on your feet.~corn=38;athlete's foot=30;wart=19;bunion=7;ingrown toenail=6
t4382~Name a reason a mailman might have a bad day on his route.~dogs=52;rain=16;heat=12;bad weather=8;too much mail=4
t4386~Name a reason why a kid might not go trick-or-treating.~scared=46;sick=24;too old/young=23;no costume=3;bad weather=3
t4387~Name a public place where you undress.~dressing room/store=32;beach/pool=29;restroom=15;locker room=13;doctor's office=8
t4388~Name something you might have to wait a while for on an airplane.~food=39;drink=28;bathroom=15;take off=9;landing=3;late passenger=3
t4389~Name a drink people put ice in.~tea=47;soda=24;alcohol=14;water=8;juice=7
t4397~Name something a man might do if he nicks himself while shaving.~put toilet paper on it=44;curse=19;put bandaid on it=12;says ouch=11;let it bleed=7;put alcohol on it=5
t4398~Name a legendary creature that would be a huge hit if featured at the zoo.~big foot=34;king kong=17;godzilla=14;dragon=14;unicorn=11;loch ness monster=8
t4401~Name something you can do in a van that you can't do in a sports car.~lay down=42;make love=31;stand up=10;fit more people=9;haul stuff=5;watch tv=3
t4404~Name something red in the pizza parlor of a mafia movie.~blood=24;tomato sauce=23;pizza=13;table cloth=12;pepperoni=11;wine=9
t4407~Name something you might do after a bad restaurant experience.~complain=40;get sick=18;never return=14;bad tip=13;tell friends=8;bad review=4
t4408~Name something a king would hate to be without.~queen=31;crown=24;his kingdom=14;throne=9;servants=8;fool=7;subjects=6
t4411~Name something a parent might put a lock or gate on once their baby learns to walk.~stairs=40;door=26;swimming pool=11;cabinets=10;crib=6
t4412~Name something a gardener might use on the job.~lawn mower=42;hoe=26;shovel=8;hose=7;rake=6;edger=4
t4414~Name something warm served at an all-you-can-eat buffet.~soup=48;meat=22;bread=9;pizza=8;pasta=5;coffee/tea=4
t4416~Name a cliche people say about beauty.~only skin deep=30;in eye of beholder=23;it fades=18;it's on the inside=14;all beauty no brains=8;gets you further=3
t4417~Name something a man might do in the beginning of a relationship that he won't do after about a year.~buy flowers=47;open doors=29;kiss=9;hold hands=7;be nice=5
t4418~Name a kind of ticket people wait in line to buy.~concert=45;movie=43;amusement park=3;sports=3;theater=2
t4419~Name something you wish for while waiting for the doctor in an exam room.~short wait=31;good news=26;tv=17;magazine=11;food/drink=9;pain meds=4
t4421~Name an occupation that thinks their time is more important than yours.~doctor=47;lawyer=25;c.e.o.=13;banker=6;police officer=3
t4424~Name something you might eat for breakfast in the car on your way to work.~donut=25;bagel=19;granola bar=18;toast=10;pop tart=9;muffin=7;fruit=4
t4425~Name a bad job for someone who's accident-prone.~driver=33;construction=20;police officer=11;food service=10;glass maker=9;window washer=7;surgeon=6
t4428~Name something that a Las Vegas entertainer's outfit would have sewn on.~sequins=52;feathers=16;name=11;beads=9;jewels=9
t4429~Name a word or phrase that has the word "key" in it.~key chain=28;keyhole=19;keyboard=12;house key=10;door key=9;keystone=9;keynote=9
t4431~Name a heavy animal that a china shop owner wouldn't let into the store.~bull=47;elephant=24;bear=16;lion=6;giraffe=5
t4436~Name something about his job that Santa Claus might brag about.~flying reindeer=36;generosity=21;works once a year=12;world travel=11;paid in cookies=8;fancy sleigh=6;efficiency=4
t4437~Name a food many people have in their freezer right now.~ice cream=24;beef=20;chicken=18;pizza=15;hot dogs=12;vegetables=8
t4439~Name something about babies that makes you think twice about becoming a parent.~crying=43;diapers=22;expensive=11;sleepless nights=9;college tuition=4;kids grow up=4
t4441~Name an ice cream topping that every ice cream shop should have.~chocolate/fudge=33;sprinkles=27;strawberry=13;nuts=9;cherry=8;caramel=4;whipped cream=3
t4442~Name something guests do at a wedding.~dance=37;drink=21;eat=17;cry=11;chat=5;throw rice=4;toast the couple=4
t4445~Name something that is personalized.~license plate=47;watch/jewelry=23;polo/work shirt=19;towel set=6;luggage tag=3
t4452~Name someplace you might hear an echo.~cave=39;canyon=37;hallway=10;phone booth=4;mountain=4;bathroom=2
t4460~Name something football players wear for protection.~helmet=43;cup=25;shoulder pads=19;knee pads=5;mouth guard=3
t4462~Name a fruit that you squeeze to see if it's ripe.~orange=48;peach=16;melon=16;tomato=9;lemon=8
t4464~Name something a teenager has a lot of.~friends=34;clothes=33;free time=9;acne=9;music=7;emotions=5
t4467~Name something about Winnie the Pooh that is different from real bears.~can talk=40;wears a shirt=23;he's yellow/orange=11;has 'hunny' jar=10;friends with people=8;gentle=3
t4468~Name an animal that travels in groups.~birds=37;wolves=19;fish=17;lions=12;elephant=9;deer=4
t4469~Name a time when you should not send a text message to your love interest.~at work=41;midnight=22;while driving=13;when mad=12;after drinking=10
t4471~Name a public place where you might be spotted wearing less clothing than usual.~beach=43;pool=31;nightclub=10;spa=6;gym=5
t4474~Name a reason why a man might delay proposing to his girlfriend.~nervous=38;no money=33;not ready=17;unsure=6;someone else=5
t4475~Name someone who wears white clothes.~nurse=45;doctor=27;bride=8;chef=6;dentist=3;painter=2;ice cream vendor=2
t4477~Name something your mom told you was the key to a happy marriage.~love=39;trust=33;healthy love life=11;communication=10;compromise=3
t4481~Name something that expands in the microwave.~popcorn bag=48;bread=13;hot dog=13;plastic=13;marshmallow=11
t4484~Name something annoying that cats do.~meow=42;scratch=41;lick themselves=8;shed=4;bite=3
t4485~Name an extra something you add to your mac and cheese to make it more satisfying.~ketchup=33;salt=19;extra cheese=14;pepper=11;hot dogs=7;tuna=6;ham=4
t4490~Name something cats can chase all day.~mice=38;tail=25;ball of yarn=12;birds=10;toy/ball=9
t4491~Name an occupation in which one spends his day cutting.~barber=41;butcher=26;gardener=13;tailor=9;lumberjack=5;carpenter=3
t4492~Name a food that a parent might hide their child's pill in to get them to swallow it.~ice cream=38;applesauce=22;pudding=15;peanut butter=9;jell o=8;mashed potatoes=3;yogurt=3
t4498~Name something people need good posture to do.~model=35;dance=28;walk confidently=13;type=13;play piano=5;yoga=4
t4499~Name something that has a tip.~pen/pencil=36;restaurant server=20;finger=15;nose=10;needle/pin=7;q tip=4;dart/arrow=4
t4500~Name the best part of the grocery store to pick up a date.~produce=34;meat=23;frozen food=14;bakery=9;check out=8;dairy section=5
t4501~Name something parents photograph their baby doing for the first time.~walking=37;smiling=20;eating=18;taking a bath=10;crawling=8;sleeping=4
t4505~Name something that's hard to get over.~breakup=44;death=35;fence=8;virus=7;mountain=5
t4516~Name a job where it would be okay to yell at work.~construction=43;sports=31;teacher=8;police=6;stock broker=5;auctioneer=4
t4518~Name something teachers give their students.~homework=40;grades=32;tests=9;knowledge=3;stickers=3;encouragement=3;candy=2
t4527~Name the first bill you pay each month.~rent=41;mortgage=20;utilities=11;car payment=9;phone=7;credit=5
t4531~Name something a kid might do to get out of taking a bath.~cry/tantrum=40;go to bed=21;fake sickness=15;run=12;hide=9
t4532~Name something that would be annoying for your roommate to forget to do.~clean=26;lock door=18;pay rent=17;flush toilet=11;turn off lights=9;shower/bathe=7;take out the trash=4
t4536~Name something at your company holiday party that could lead you to embarrass yourself.~open bar=45;dance floor=22;karaoke=12;mistletoe=9;free food=7
t4538~Name something you might do with your fingers but not your toes.~eat=33;write/type=22;snap/clap=15;bite nails=9;count=8;cross them=5;point=4
t4540~Name a place where most Americans go at least once for vacation.~disneyland/world=45;hawaii=35;las vegas=6;mexico=5;grand canyon=4;new york city=4
t4542~Name something you are always tempted to steal from the doctor's office.~gloves=39;magazine=26;band aids=12;pen=11;medicine=7
t4546~Name something many people would be scared to do alone at night.~walk home=47;sleep=35;drive=7;watch scary movie=5;go for a jog=4
t4547~Name something from the ocean that you'd never find on a restaurant menu.~whale=23;sand/rocks=21;starfish=17;coral=16;sea shells=11;seahorse=6
t4548~Name something in a casino that may give you a headache.~noise=39;smoke=28;flashing lights=15;slot machines=13;alcohol=3
t4549~Name something that plugs into your computer.~printer=41;mouse=21;keyboard=14;phone=9;router=9;monitor=6
t4550~Name something you were afraid to do for the first time.~drive=42;kiss/intimacy=27;swim=11;ride a bike=6;go to school=5;get on a plane=4
t4551~Name someone whose orders should be followed.~boss=23;police=21;parents=19;president=14;judge=10;doctor=9
t4556~Name something in a woman's purse that she might lend out and not get back.~money=33;pen=19;lipstick=18;hygiene product=15;tissue=8;gum/candy=5
t4559~Name something that love gets compared to in pop songs.~flower=24;candy=23;battlefield=19;river=18;music=10
t4561~Name someone who might be on your roof.~santa claus=28;roofer=27;chimney sweep=23;burglar=11;electrician=3;a fiddler=2
t4564~Name a reason you may leave a blind date without saying goodbye.~not attracted=35;rude=29;no sparks=16;bad breath=14;boring=4
t4565~Name a public place where you're likely to catch a cold or flu bug.~school=41;hospital=21;airplane=10;doctor's office=9;public transit=6;shopping center=6;work=5
t4566~Name someone who might tell you to lose weight.~spouse=36;doctor=34;parents=13;boy/girl friend=5;friend=3;children=3
t4567~Name an instance when you fake a smile.~having a photo taken=34;hear a bad joke=18;job interview=13;upset=12;meeting new people=12;nervous=4
t4575~Name something you need to bake a cake.~flour=34;eggs=31;cake mix=9;baking pan=8;oven=6;spatula=3;milk=2
t4576~Name something a housekeeper should not open.~mail=30;safe/lock box=21;dresser drawers=16;jewelry box=13;purse/wallet=11;diary/journal=7
t4579~Name something you might sign up for if you like to receive mail.~magazine=49;coupons=19;credit card=8;catalogs=8;sweepstakes=6;newspaper=4;fan club=3
t4582~Name something that people go through a lot of obstacles in order to get.~job=38;money=23;love/married=18;degree=8;driver's license=5;house=4
t4584~Name an animal you'd find on a cereal box.~tiger=31;rabbit=22;parrot=13;bear=13;monkey=11;kangaroo=5;lion=5
t4587~Name something a hairdresser might complain about in a customer.~dirty hair=31;the tip=27;always moving=14;late=13;too picky=9
t4589~Name another stringed instrument that a guitarist would probably be good at right away.~banjo=42;bass=20;fiddle/violin=12;ukulele=10;harp=7;mandolin=6
t4590~Name something that has strings on it.~guitar=39;puppet=19;violin=16;kite=7;yo yo=6;balloon=4;cello=2
t4596~Name someplace where you'd see a lot of people gossiping.~party=24;mall=20;place of worship=18;work=14;school=10;hair salon=5;coffee shop=4
t4597~Name something you might pay someone to do while you're away on vacation.~care for pets=28;house sit=27;water plants=20;babysit=15;collect mail=4
t4598~Name something that comes in a bottle.~soda=29;beer=24;perfume=20;milk=12;shampoo=9
t4599~Name something a kid might use to slide down the stairs.~pillow=29;cardboard box=22;blanket=21;behind=8;mattress=8;towel=8
t4600~Name a food that people get fed in a romantic situation.~strawberries=38;chocolate=17;grapes=10;steak=9;oysters=9;lobster=8;pasta=7
t4605~Name a sign that you might be turning into a dog.~barking=51;grow a tail=14;growing fur=12;need to scratch=7;fetch=6;floppy ears=2
t4607~Name something in your home that you'd need to reset after the power went out.~clock=35;microwave=32;tv=12;computer=10;stove=5;vcr/dvd player=4
t4608~Name a design you often see on socks, but not on sneakers.~stripes=32;animals=17;argyle=14;flowers=12;polka dots=10;hearts=9
t4611~Name a piece of information you'd be surprised to find on someone's business card.~age=49;home address=14;weight=10;social security=9;home phone=7;marital status=6;religion=5
t4614~Name something you can only hear in your house when everyone's sleeping.~snoring=32;ticking clock=28;furnace/ac=14;crickets/mice=8;creaks=7;leaky faucet=4;refrigerator=4
t4618~Name Santa's biggest problem.~weight=31;time=23;going down the chimney=18;weather=14;not enough elves=4;naughty kids=4
t4626~Name something you might want to buy if you're hosting a Halloween party.~costume=35;candy=18;decorations=17;music=11;pumpkin=8;drinks=6;apples=5
t4629~Name something that even adults hate to share.~money=39;food=34;bed=15;bathroom=4;clothes=4;secrets=3
t4632~Name something you might use a flashlight while doing.~camping=42;searching for something=27;reading=11;hiking=11;fixing a car=7
t4634~Name something a man wouldn't want to have happen to him while he's giving a speech.~fly is open=25;burp=15;get laughed at=14;break wind=14;being heckled=10;stutter=8;coughing=8
t4636~Name something a guy might do when he's with his girlfriend that his buddies might tease him about.~kissing=25;holding hands=23;crying at a movie=21;go shopping=16;hold door open=11
t4637~Name a hobby whose participants are also called geeks.~chess=42;computer=35;video games=9;math=7;band=5
t4638~Name something you wouldn't leave in your car on a hot day.~dog=31;child=24;chocolate=18;ice cream=18;milk=6
t4640~Name something in your car that can be turned on and off.~radio=28;engine=26;lights=23;heater/ac=13;wipers=5
t4644~Name something a criminal might do to avoid being recognized in a police line-up.~shave=32;look down=16;cut hair=14;smile=12;dye hair=12;wear a disguise=9
t4645~Name something you'd see a lot of in California.~beaches=28;palm trees=24;sun=11;movie stars=11;artists=9;cars=6;blondes=6
t4646~Name an occupation in which you'd probably go through a lot of sunscreen.~lifeguard=45;road construction=20;landscaper/gardener=14;farmer=11;roofer=8
t4649~Name something that might be hard to do while pregnant.~run=29;bend over=22;tie shoes=15;sleep=13;exercise=9;walk=9
t4656~Name a reason you might be driving more cautiously than normal.~rain=35;children on board=24;snow=15;accident ahead=13;driver's test=9
t4658~Name something parents always seem to be buying for their kids.~clothes=35;shoes=29;toys=22;school supplies=4;candy=2;food=2
t4661~Name an animal that's known for eating garbage.~raccoon=44;rat=21;dog=13;pig=6;bear=5;goat=4
t4664~Name a profession where an engaged woman might remove her extravagant ring before work.~cook/baker=29;doctor=25;exotic dancer=13;hair stylist=11;actor/model=11;dishwasher=8
t4666~Name something a telemarketer probably hates about their job.~people hanging up=51;rude people=22;getting rejected=12;making phone calls=4;asking questions=2;boring=2
t4669~Name a complaint a door-to-door salesperson might have.~doors slammed in face=35;no sales=14;too much walking=14;feel hurt=10;no one answers door=8;rude people=7;rejection=5
t4674~Name a sport whose athletes wear hats.~baseball=45;golf=30;tennis=12;swimming=8;skiing=3
t4677~Name a word or phrase that's often followed up with an exclamation point.~wow=30;hey/hi=22;stop/no=19;what=8;help=7;oh my=7;yes/yeah=5
t4678~Name something that kids and some adults both collect.~coins=37;baseball cards=22;stamps=19;comic books=9;toys=7;records=3
t4680~Name something you wouldn't miss about daily life if you were stranded on a desert island.~work=27;tv=20;traffic=12;bills=12;telephone=10;people=8;housework=5
t4685~Name a reason you might need change for a dollar.~make a phone call=47;vending machine=38;parking meter=5;bus fare=4;newspaper machine=3
t4686~Name something people trade.~cars=29;trading cards=28;phone numbers=13;dance partners=8;stocks=8;secrets=7
t4688~Name something people buy, and then don't know how to use.~computer=39;cell phone=18;tv=17;camera=9;dvd player=6;car=4
t4689~Name something some kids need to have in order to sleep.~blanket=32;teddy bear=23;night light=16;milk=11;bedtime story=8;pacifier=3
t4691~Name a kitchen item that a man generally does not own until he is married.~blender=40;toaster=22;mixer=15;dishwasher=11;pan=4;knife=4;spatula=3
t4697~Name something that kids play in but an adult would not.~mud/dirt=43;sandbox=21;kiddie pool=13;ball pit=8;tree/playhouse=5;bath tub=3
t4699~Name a place where you'd least expect to see a superhero.~jail=27;place of worship=25;mall=19;bar=19;grocery store=8
t4701~Name a type of business in which you might have to work over the holidays.~retail=33;police officer=26;medical profession=15;postal work=13;hotel industry=8
t4797~Name the age when a woman goes from being a "babe" to a "ma'am."~thirty=47;twenty-five=26;twenty-seven=15;twenty-nine=4;twenty-eight=3;twenty-six=2
t4801~Name something a guy saves money on if he's bald.~shampoo=49;haircut=25;comb=6;hair gel=3;hair spray=3;hat=3;transplant=3;rogaine=3
t4810~Name something people do on Facebook.~upload content=36;chat=31;play games=14;stalk=11;find people=8
t4811~Name a reason you might go without TV for a week.~broken tv=31;cable/power out=16;punishment=16;on vacation=15;unpaid elec. bill=6;nothing good on=4;gave up for lent=4
t4812~Name something you need to set a table.~cutlery=37;tablecloth=35;plates=17;placemats=6;a table=3
t4825~Name a slang word for "stomach."~gut=41;belly=36;tummy=19;abs=2;bread basket=2
t4827~Name something a cowboy might ride if he lost his horse.~donkey=40;bull=30;motorcycle=11;truck=8;train=4;another horse=2;bicycle=2
t4829~Name an industry where a workers' strike would be inconvenient.~health care=39;teacher=18;sanitation=12;airline=11;transit=10;automotive=9
t4831~Name something people put in their front yard.~flowers=52;trees=14;bird bath=11;lawn gnomes=9;lawn ornaments=8;flagpole=6
t4837~Name a place that is usually very loud.~concert=34;bars=21;sports stadium=18;night club=13;mall=8;airport=6
t4851~Name an event on a cruise ship.~music=34;dance=29;casino=16;movies=8;shuffle board=7;comedy show=6
t4856~Name a cereal kids love to eat.~lucky charms=23;fruit loops=22;cheerios=21;frosted flakes=15;trix=12;cap'n crunch=7
t4868~Name something you would need if you were exploring the jungle.~knife=28;binoculars=18;bug repellent=12;gun=10;boots=9;guide=9;compass=8;jeep=6
t4874~Name a sign of their child growing up that parents may have a hard time accepting.~going on dates=49;puberty=21;learning to drive=12;moving out/college=9;graduation=4;wearing make-up=3
t4876~Name someone who usually wears a cape.~batman=48;superman=35;zorro=6;witch=2;dracula=2;magician=2
t4880~Name something you can count.~money=36;numbers=20;fingers=19;sheep=11;stars=3;people=3
t4890~Name an excuse men use for not calling.~lost number=28;work=26;too busy=22;fell asleep=10;forgot=8;broken phone=6
t4899~Name a household chore that you would want a robot to do.~dishes=35;laundry=31;clean bathroom=10;vacuum=10;cook=9;sweeping=5
t4900~Name something people do to exercise.~running=35;martial arts=27;sit ups=22;lift weights=10;yoga=6
t4915~Name something that people "pull down."~shades=52;trousers=33;windows=4;sheets=2;zipper=2
t4920~Name a way people warm up their cold feet in bed.~put on socks=42;put on spouse=26;rub them=14;cover with blanket=14;hot water bottle=3
t4922~Name something you might buy for a cat.~catnip=33;litter box=31;cat food=22;yarn=9;ball=5
t4937~Name an American sweetheart.~julia roberts=39;marilyn monroe=17;reese witherspoon=14;shirley temple=12;jennifer aniston=10;annette funicello=8
t4944~Name something you know about Russia.~the cold=36;communism=26;snow=17;vodka=13;hockey=8
t4950~Name something you can see a lot of in a Las Vegas casino.~slot machines=41;patrons=24;chips=15;lights=9;showgirls=4
t4952~Name something that a person might have a phobia about.~bugs=40;heights=25;enclosed areas=13;the dark=6;snakes=6;water=5
t4957~Name a dangerous water sport.~waterskiing=45;surfing=16;boating=12;jetskiing=8;diving=7;waterpolo=6;rafting=2
t4960~Name something your spouse might do that ticks you off.~snores=32;nagging=24;makes a mess=20;spends too much money=16;lying=8
t4966~Name a quality that makes a person a good family doctor.~good listener=44;caring=40;intelligent=6;patience=5;honest=3
t4975~Name something people do to keep from getting sick.~vitamins=45;eat=14;exercise=9;visit doctor=9;take medicine=9;dress warmly=6
t4976~Name something some women do with their little babies, that other women do with their little dogs.~dress them=40;hold=15;baby talk=14;stroller=10;carry=7;kiss them=7
t4978~Name something you cannot live without.~air=30;food=25;water=22;money=11;cell phone=7;love=5
t4979~Name something students do when they forget to study for a test.~cheat=48;cram=19;fail=14;play sick=12;cut school=4
t4982~Name something a really cheap airline might make passengers do for themselves.~get food/drinks=35;load luggage=30;find own seat=17;blanket/pillows=7;fly the plane=5
t4984~Name a decoration people put outside their house at Christmas.~lights=36;wreath=33;santa=14;nativity scene=6;snowman=5;tree=2
t4991~Name a gift your partner might not appreciate.~vacuum=27;socks=24;appliances=18;underwear=14;divorce papers=9;new clothes=8
t4997~Name something you'd do at work if you really wanted to get fired.~disrespect boss=28;steal=20;don't work/sleep=16;not show up=14;in late/out early=12;alcohol/drunk=4
t5004~Name something that's difficult to do on a turbulent air flight.~drink=37;eat=21;read=11;sleep=11;write=8;go to bathroom=6;relax=4
t5011~Name a place where you listen to music.~car=32;nightclub=24;concert=13;bedroom=11;home=9;music shop=4
t5014~Name a reason you'd avoid going to a certain restaurant even if their food is good.~bad service=29;expensive=24;dirty/infested=21;crowded=15;location=4
t5022~Name a place where you'd go through a turnstile.~subway=39;amusement park=21;stadium=16;grocery store=6;department store=4;movie theater=4;drugstore=3;zoo=3
t5024~Name something or someone with fangs.~vampire=43;dracula=25;snakes=12;wolves=11;bats=9
t5027~Name something you would expect to see at a gym.~weights=48;treadmill=30;people=9;mirrors=7;towels=6
t5038~Name something you might put on your armpits if you ran out of deodorant.~perfume=37;baby powder=25;baking soda=15;soap=12;lotion=3;lemon=2
t5045~Name something a parent might tell their child not to put in their mouth.~fingers=33;toys=25;money=24;dirt=13;paper=5
t5047~Name something you see in a courtroom.~judge=36;lawyers=28;jury=21;bailiff=8;gavel=7
t5051~Name a food that has an acquired taste.~caviar=33;sushi=26;brussels sprouts=13;oysters=12;fish=9;pizza=7
t5052~Name something that teeth do.~chew=49;chatter=20;bite=10;grind=6;rot=4;hurt=3
t5054~Name something you donate to charity.~clothes=29;money=24;car=20;your time=16;canned goods=11
t5058~Name the top things children tend to lie about.~homework=43;grades=28;breaking things=16;stealing=7;brushing teeth=4;house chores=2
t5062~Name something you'd hate to drop if you were holding it.~glass=38;baby=28;food=20;hot water=3;telephone=3
t5065~Name something you find in the waiting room of a doctor's office.~magazines=51;patients=23;chairs=12;water cooler=8;hand sanitizer=6
t5068~Name something that squeaks.~mouse=46;door=28;floors=8;dog toy=7;bed=6;brakes=5
t5072~Name something that you need gloves to handle.~hot dish=27;poop=24;blood=16;food=14;chemicals=12;snow=7
t5077~Name a profession in which you'd often go into strangers' houses.~plumber=29;salesperson=24;housekeeper=16;police officer=10;real estate agent=5;electrician=5;cable installer=4
t5079~Name a Disney movie that does not have a female villain.~aladdin=40;peter pan=17;bambi=15;toy story=12;pinocchio=10;princess and the frog=6
t5080~Name something that might take blood from you.~mosquito=37;doctor=22;leech=12;vampire=11;needle=10;snake=3
t5084~Name something that changes as kids get older.~height=28;voice=25;looks=12;attitude=11;hair=9;age=8;clothes=7
t5095~Name something that's fluffy.~pillows=41;bunnies=16;cotton=15;teddy bears=11;clouds=9;dogs=8
t5098~Name a character in one of Shakespeare's plays.~hamlet=25;romeo=23;macbeth=19;othello=17;juliet=7;julius caesar=4
t5107~Name a reason you might stand up a date.~illness=37;don't like=29;family emergency=10;changed mind=8;accidents=6;on another date=5
t5108~Name something you might see at a luau.~food=41;dancers=25;lei=22;grass skirts=7;bonfire=5
t5111~Name something an office summer retreat might include.~barbecue=31;swimming=18;meetings=14;hiking=11;camping=10;team building=9;fishing=7
t5112~Name something you would have to sacrifice if you hosted Thanksgiving.~time=27;space=15;peace and quiet=15;sleep=13;seats=8;football=8;bed=7;clean house=7
t5117~Name something you might order in a French restaurant.~escargot=42;wine=18;crepes=16;baguette=13;croissants=11
t5118~Name a clever animal.~cat=37;owl=30;elephant=18;fox=9;squirrel=6
t5119~Name a hygiene product a man might not use when on a camping trip.~deodorant=45;cologne/aftershave=14;shaving cream=11;soap/shampoo=10;toothpaste/brush=9;razor=4;toilet paper=3
t5121~Name something Dorothy and her friends asked the Wizard of Oz for.~for a heart=43;to go home=31;for courage=10;for a brain=8;where the road goes=4
t5128~Name something people do to "get smart."~read=43;study=27;go to school=20;crossword puzzle=3;smart pills=2
t5132~Name a term often used in golf.~fore=46;par=26;hole in one=9;birdie=7;tee=7;bogey=5
t5136~Name something that squirts.~water gun=42;hose=32;ketchup=15;lemon=6;squid=5
t5142~Name a subject some people consider "personal."~love life=49;finances=24;religion=11;weight=5;health=5
t5169~Name something about his appearance that a man checks before he approaches an attractive woman.~his hair=40;clothes/zipper=28;face/shave=14;his breath=9;his teeth=4
t5170~Name something people "bask in."~the sun=50;their glory=24;their wealth=12;the glow=8;the spotlight=3
t5171~Name a sign that two people are in love.~kissing=40;hold hands=36;married=11;smiling=8;always together=5
t5177~Name an occupation whose members should be very clean.~doctor=40;nurse=25;cook=25;house keeper=4;police officer=3
t5178~Name a famous female pop star.~britney spears=44;madonna=16;miley cyrus=14;beyonce=13;lady gaga=8;katy perry=5
t5180~Name something people do right after they eat.~relax=24;belch=21;brush teeth=20;dishes=10;use bathroom=9;loosen belt=8
t5181~Name something a child learns slowly how to do.~walk=42;read=28;talk=14;tie their shoes=10;write=6
t5184~Name something that might be against the rules at a public pool.~running=32;diving=27;pee=18;be nude=14;horse play=5;drinking=4
t5185~Name an Olympic event that has a judge.~skating=39;gymnastics=27;swimming=11;diving=6;boxing=5;skiing=4;tennis=2
t5189~Name a way you can tell that a fruit has gone bad.~color=36;mushy=28;smells=22;shriveled=6;moldy=4
t5190~Name something a kid might draw on their bedroom walls.~people=32;names=27;animals=19;celestial objects=12;family=10
t5191~Name a place where people hide things.~under mattress=35;closet=24;drawers=16;safe=12;freezer=8;attic=5
t5192~Name something people take inside during bad weather.~clothes=38;pets=36;umbrella=6;furniture=6;shoes=3;bicycle=3
t5196~Name something you need to sew a dress.~needle=33;sewing machine=28;thread=23;fabric=11;pin=3
t5202~Name a reason why someone might quit their job.~the pay=24;hate the boss=24;better job=22;won the lottery=15;moving=13
t5206~Name something you prepare for but hope never happens.~death=43;earthquake=17;tornados=13;fire=11;hurricane=9;divorce=7
t5207~Name something women might leave lipstick marks on.~face=27;letter=21;collar=18;cup=15;straw=8;pillow=5
t5208~Name the heaviest thing in your house.~fridge=27;couch=23;television=16;piano=11;bed=9;dresser=7
t5210~Name someone you might offer a ride to.~friends=41;neighbors=18;coworkers=16;hitch hiker=13;elderly person=7;family=5
t5211~Name a mistake that little children make when getting dressed.~shoes on wrong=42;clothes backwards=35;wrong button=8;inside out=5;tie shoes wrong=4
t5216~Name a movie you might watch on Valentine's Day.~the notebook=37;valentine's day=15;pretty woman=14;sleepless in seattle=12;titanic=11;love story=10
t5224~Name the profession that a woman's "dream man" would have.~doctor=39;president=13;ceo=13;entrepreneur=8;actor=7;lawyer=5;football player=5;carpenter=3
t5227~Name something that birds do.~they fly=51;they chirp/sing=21;they poop=7;they peck=7;they build nests=6
t5235~Name something robbers of the Wild West stole.~money=43;gold=29;horses=13;cattle=4;loot=3
t5256~Name something kids might throw at each other.~snowballs=36;water balloons=29;rocks=20;pillows=11;mud=4
t5259~Name something you would never want someone to see you wearing.~underwear=51;bikini=20;birthday suit=13;pajamas=9;wig=7
t5260~Name something a person might steal from your car that would make it impossible to drive.~tires=36;steering wheel=22;battery=17;keys=12;engine=4;gas=3;distributor cap=2;wires=2
t5262~Name a fruit pirates might eat in order to avoid getting scurvy.~orange=38;apple=28;pineapple=17;lemon=10;grapes=7
t5265~Name something on your car that you need to check often.~tires=37;brakes=36;wipers=11;the oil=10;engine=6
t5266~Name something you see in a restaurant that tells you its health standards are below par.~roaches/bugs=35;dirty dishes/silverware=16;health rating=14;rats/mice=9;dirty floors=9;hair in food=7;dirty bathroom=3
t5268~Name something you might have to get a credit check for.~buying a house=31;applying for a loan=26;buying a car=25;credit application=10;rent apartment=5
t5271~Name something you might do on Sunday.~church=48;relax=21;watch football=16;sleep in=11;watch tv=4
t5274~Name a part of the body that moves a lot.~hands=26;legs=23;eyes=16;arms=15;mouth=12;head=8
t5287~Name an instance when you should greet someone with a handshake instead of a hug.~interview/work=44;introduction=34;place of worship=8;family reunion=5;first date=3
t5288~Name something people often take for granted.~money=34;family=27;house=15;electricity=12;love=8;water=4
t5294~Name a place that does its best business in the morning.~coffee shop=45;fast food=26;bakery=16;pancake house=3;newsstand=2
t5297~Name something that many families have exactly two of.~vehicles=50;children=35;bathrooms=6;tv sets=4;pets=3
t5304~Name something a recruit in the military might spend a lot of time doing.~pushups=36;marching=21;running=18;yelling=11;drills=9;make beds=5
t5310~Name something people snack on between meals.~chips=35;fruit=21;chocolate=14;biscuits=14;nuts=6;bread=3
t5312~Name a part of a watch.~hands=47;band=23;face=15;battery=6;dial=5;numbers=3
t5314~Name something on your car that might break but wouldn't stop you from driving it.~mirrors=25;radio=23;windows=23;headlights=15;air conditioner=7;wipers=7
t5318~Name a type of bird that you wouldn't want to eat.~pigeon=28;crows=24;robin=15;parrot=14;vulture=11;buzzard=8
t5319~Name a place where teenagers would be embarrassed to have their parents show up.~cafeteria/school=41;party=26;prom=13;date=9;mall=8
t5321~Name a sport where people wear gloves.~boxing=44;baseball=30;football=10;golf=8;hockey=6
t5327~Name something commonly found in fairy tales.~princess=49;prince charming=19;fairies=14;happy ending=11;witches=7
t5329~Name a kind of boat that does not have an engine.~sailboat=32;canoe=27;rowboat=18;paddleboat=10;raft=3;kayak=3;barge=2
t5335~Name a reason a parent might not get their teenager a cell phone.~bad grades=34;bill=31;too expensive=16;too young=12;boys=4;irresponsible=3
t5339~Name something people might turn their basement into.~game room=29;living room=26;bedroom=22;man cave=14;home theater=7
t5351~Name an Olympic event that you'd be too terrified to try.~downhill skiing=35;diving=21;gymnastics=19;pole vault=12;bobsledding=8
t5358~Name something you hate to use if it's not clean.~towel=35;silverware=21;dishes=16;bathroom=15;socks=7
t5361~Name something your parents still don't seem to understand about you as an adult.~personality=30;love life=28;career=17;tastes=16;grown up=9
t5362~Name something people ask for when they wake up with a hangover.~aspirin/tylenol=49;coffee=18;cold water=15;hair of the dog=8;tomato juice=4;alka-seltzer=4
t5365~Name a long running reality TV series.~the bachelor=28;survivor=21;american idol=21;big brother=17;the real world=13
t5370~Name a kind of person who might use a megaphone.~cheerleader=47;police=19;coach=8;lifeguard=6;auctioneer=4;referee=4;singer=4
t5371~Name something a doctor recommends for people who are run-down.~vitamins=40;sleep=33;exercise=9;vacation=8;healthy foods=5;relax=3
t5406~Name something people always run out of when having a party.~drinks/alcohol=45;ice=31;food=9;cups/glasses=4;toilet paper=3;napkins=3
t5417~Tell me an article of clothing that people who live in warm climates are likely to have several of.~shorts=48;swim suits=30;flip flops=9;tank tops=7;t shirts=4
t5418~Tell me something you close your mouth to try to keep from doing.~talking=22;yawning=20;laughing=18;coughing=11;sneezing=10;snacking=9;snoring=5
t5420~Tell me something that causes skin to turn red.~sunburn=37;rash/allergy=25;embarrassment=18;alcohol=11;exercise=6
t5424~Tell me the worst way for someone to wake you up.~scream=39;splash with water=37;shake you=10;jump on bed=6;use the alarm=5
t5432~Tell me a slang word or phrase used to refer to husbands.~old man=35;better half=24;hubby=19;big daddy=9;poppy=7;spouse=2
t5434~Tell me something people often break.~glass=50;promises=13;dishes=13;hearts=10;bones=8;phones=6
t5441~Tell me something you would hate to see in a restaurant.~hair in food=41;cockroach=27;ants=18;mice=9;dirty=5
t5444~Tell me something people postpone doing for as long as they can.~new car=43;going to the doctor=26;diets=17;marriage=9;waking up=5
t5457~Tell me one thing you see in every movie about King Kong.~king kong/gorilla=35;empire state building=23;girl=22;jungle/tribe=8;destruction=5
t5458~Tell me something that might ruin a fancy dinner party.~an argument=32;alcohol=25;burnt food=25;kids=10;power outage=8
t5470~Tell me something that makes someone a bad house guest.~messy=50;outstays their welcome=24;rudeness=13;they steal=8;eats all of your food=5
t5476~Which animal makes a sound a lot like crying?~cat=35;dolphin=13;monkey=11;bird=11;dog=11;whale=10;hyena=5
t5478~Where does a woman try to avoid leaving lipstick marks?~teeth=38;shirt=22;glass=13;someone's cheek=13;around lips=11
t5479~When shopping for a new pair of jeans, name something that never fits quite right.~waist=34;length=28;backside=20;hips=7;thighs=6
t5481~What is the first thing you would do if you won a million dollars?~buy a house=48;buy a car=18;vacation=11;shopping spree=8;pay bills=7;quit job=5
t5482~What is the best way to spend a snow day?~sleeping=41;sledding=28;skiing=16;watching tv/movies=6;reading=6
t5485~Why might a person drink tea instead of coffee?~less caffeine=52;taste=21;healthier=10;have a cold=8;they're english=5
t5487~While driving, name something you have to keep an eye on.~road=33;other cars=27;speed limit=16;traffic signs=7;gas gauge=6;pedestrians=4
t5490~What would get you to call customer service about a food product?~stale food=52;hair in food=17;bugs in food=13;food poisoning=10;broken seal=5
t5491~What do people miss about their youth?~energy=29;looks=28;fun=19;going to school=12;freedom=10
t5492~What do fast food employees have to do that five-star waiters don't?~cook=34;clean=31;work drive thru=20;use cash register=6;wear uniform=4
t5494~What sport would become disastrous if the regular ball was replaced with a bowling ball?~baseball=29;football=27;basketball=14;soccer=11;tennis=8;dodgeball=4;volleyball=3
t5495~When you're stressed out, name the part of your body where you feel it most.~head=40;neck=23;back=18;shoulders=10;feet=2;chest=2
t5496~What might you hear in a weather forecast that would keep you from going outside?~rain=47;blizzard=21;thunderstorm=12;tornado=9;hurricane=4;cold temperature=3
t5497~What might a date do on your answering machine that would keep you from calling them back?~say i love you=28;ramble=19;shout=14;cry=10;beg for a date=9;say wrong name=8;sing=6
t5501~What item might a person who can't cook be asked to bring to Thanksgiving?~drinks=25;salad=20;dessert=20;rolls=17;cranberry sauce=15
t5506~Where do people often go for their honeymoons?~hawaii=37;bahamas=15;niagara falls=11;mexico=11;las vegas=8;paris=8;jamaica=7
t5515~What could your computer run without but it would be a bummer not to have?~internet=31;mouse=30;printer=16;speakers=12;keyboard=8
t5516~Why would you call the doctor if you're not sick?~ask a question=36;check up=24;prescription refill=14;doctor's excuse=12;someone else sick=8;vaccination=4
t5519~What Thanksgiving dish would do the least damage if thrown at you in a food fight?~turkey=41;stuffing=22;mashed potatoes=19;pie=8;cranberry sauce=7
t5520~What do we now do online that we didn't years ago?~banking=34;paying bills=28;shopping=10;emailing=7;doing taxes=6;education=4;working=4
t5522~What might you find out about a job that would keep you from accepting it?~low pay=37;hours are bad=27;mean boss=11;location=10;no benefits=5;dangerous=4;travel a lot=3
t5539~We surveyed 100 men. Tell me a snack that goes well with beer.~pretzels=42;peanuts=22;potato chips=17;chicken wings=6;pizza=3;popcorn=2
t5548~Why might kids want to stay up late on a hot summer night?~watching tv=28;playing=19;can't sleep=18;no school=14;swimming=12;camping=9
t5552~Who is the greatest female tennis player ever?~serena williams=28;billie jean king=25;martina navratilova=21;venus williams=18;chris evert=6
t5555~What should you always be on the lookout for when you're driving?~pedestrians=46;other drivers=33;police officers=7;animals=6;red lights=2;potholes=2;bicycles=2
t5571~Where do many teenagers have their first kiss?~car=35;school dance=30;movies=26;park=5;front door=3
t5580~What would a bank robber want to have plenty of while making his getaway?~money=37;gas=32;time=22;ammunition=3;speed=3
t5588~What do many people think will change about their partner once they get married?~weight=31;looks=24;physical affection=17;attitude=17;habits=6;financial status=3
t5600~You live to be 100. Name something you hope is still with you.~your mind=37;spouse=29;eyesight=11;health=9;my teeth=8;children=6
t5602~According to commercials, what product should a man buy in order to have women flock to him?~cologne/aftershave=42;car=22;deodorant=17;shampoo=7;hair growth cream=4;beer=4
t5605~At a public pool, what might you pay extra to rent?~locker=35;towel=26;chair=16;inner tube/float=12;umbrella=9
t5646~During your morning routine, name something you'd hate to discover wasn't working.~shower=38;coffeemaker=26;car=18;hair dryer=6;alarm clock=5
t5647~Duct tape can fix a lot of things, but name an expensive item it would probably be useless on.~car/tires=37;tv/electronics=26;ring/jewelry=16;fridge/appliance=13;glass/window=6
t5649~For which occasion would you hate to forget to buy a gift?~birthday=31;anniversary=20;wedding=19;christmas=17;valentine's day=5;mother's day=3
t5664~Husbands and wives share many things. What is something that a husband and wife should never share?~toothbrush=51;underwear=22;money=9;razor=8;secrets=5;a bathroom=3
t5666~If a woman had a midlife crisis, what might she do?~buy new car=45;have an affair=21;plastic surgery=17;shopping spree=8;cut/dye hair=8
t5667~If a woman was to marry Tarzan, name something she would have to get used to.~living in jungle=38;his yelling=17;his swinging=17;apes=13;his outfit=9;his odor=5
t5670~If you had no teeth, tell me a food you couldn't eat anymore.~corn on the cob=35;apples=23;steak=18;candy=12;ribs=10
t5671~If you go to sleep with the windows open, name a sound that might wake you up.~birds=40;wind=23;traffic=13;crickets=11;storm=5;dog=4
t5679~If adults had fights like toddlers do, what might your spouse do the next time you disagreed?~cry=30;bite=24;pull hair=19;pout=8;throw something=6;scream=6;tantrum=4
t5681~If they offered a class on how to be a rock star, name something they might teach you to do.~play guitar=41;sing=14;piano=13;dance=10;record=8;dress=6;be crazy=5
t5682~If Santa's reindeer couldn't fly on Christmas Eve, what mode of transportation might he use instead?~airplane=41;car=26;bus=10;train=9;helicopter=8;sled=6
t5689~If apple pie lost its title as the food defining America, what dessert might take its place?~chocolate cake=32;cheesecake=19;cherry pie=15;pumpkin pie=13;ice cream/float=10;chocolate chip cookie=6
t5704~If an angry dog was chasing you, what would you do?~run=44;stop/stand still=24;jump on something=14;kick/attack it=9;scream/yell=6;pray=2
t5712~Name something dogs get more excited about than people.~bones=27;food=21;people=11;treats=11;other dogs=11;going for a walk=7;toys=7
t5714~Name a kid's movie that most adults have seen too.~shrek=23;toy story=22;lion king=20;E.T.=10;bambi=9;cinderella=8;finding nemo=6
t5715~Name something given to both spoiled dogs and spoiled children.~treats=50;toys=33;attention=5;clothes=4;praise=3
t5717~Name a term or phrase with the word "control" in it.~control freak=38;remote control=26;out of control=12;control panel=7;self control=7;mind control=4
t5721~Name a job that you'd need a license to do.~doctor=33;truck driver=17;nurse=12;taxi driver=12;bus driver=9;electrician=7;teacher=5
t5726~Name a way you can tell that someone was just at the beach.~suntan=47;sunburn=26;sand=12;wet=4;beach smell=3;swim suit=2
t5727~Name something you might cut out of your morning routine if you were in a big hurry.~breakfast=42;makeup=14;shower=14;doing dishes=11;coffee=6;exercise=5
t5731~Name something you've come to realize you're too old to put up with.~kids=34;drama/gossip=29;dating=15;noise=12;nightlife=8
t5732~Name something you'd find washed up on the beach.~sea shells=38;whale=20;message in a bottle=13;fish=12;seaweed=11;trash=4
t5736~Name something in a hotel room that's smaller than usual.~fridge=33;tv=24;soap/shampoo=14;bathroom=12;shower=9;table=5
t5740~Name a worker you hold to a higher driving standard than anyone else.~truck driver=30;bus driver=26;police officers=20;taxi driver=9;ambulance driver=7;chauffeur=5
t5741~Name something you'd see if you were trapped in a dungeon.~chains/bars=29;dragons=26;bones=24;bats=6;candles/darkness=6;rats/mice=5
t5742~Name a recreational activity traditionally done in hot weather.~swimming=44;basketball=18;volleyball=17;surfing=11;boating=7
t5744~Name a print you'd find on a woman's dress but not on a country's flag.~floral=43;plaid=26;polka dots=17;paisley=7;leopard print=5
t5746~Name something a kid might not be allowed to go in a swimming pool without.~supervision=38;life jacket=20;swimsuit=16;inner tube=14;water wings=9;swimming cap=3
t5751~Name something you might do on a first date that ruins it.~pass gas=42;throw up/get sick=18;talk too much=11;go home together=9;get drunk=7;talk about ex=6
t5757~Name something that might be lying on a teenager's floor.~clothes=39;shoes=18;books=15;food=12;magazines=4;cd's=4;trash=4
t5760~Name something that a woman might wear in bright colors.~shirt=35;dress=26;shoes=13;hat=10;lipstick=6;swimsuit=6
t5762~Name something that's hard to do on a particularly hot summer day.~run=50;go in to work=18;yard work=15;sleep=10;breathe=5
t5764~Name a vehicle that you can hear coming before you see it.~semi truck=33;train=29;motorcycle=12;police car=10;ice cream truck=6;bus=4;ambulance=3
t5766~Name an occupation where you have to wake up early in the morning.~nurse=22;paperboy=22;doctor=21;construction worker=11;bus driver=7;farmer=7;baker=6
t5767~Name a type of sauce that you'd never put on pasta.~applesauce=30;hot sauce=26;ketchup=16;bbq=13;chocolate sauce=12
t5768~Name a food people serve on a bed of rice.~chicken=39;chow mein=19;chop suey=11;fish=10;mu shu pork=9;beans=5
t5771~Name a physical characteristic a store might look at when hiring a Santa.~big belly=48;facial hair=35;age=6;jolly face=5;white hair=3
t5772~Name something people always want to give you their opinion about.~politics=39;dating/marriage=24;parenting=16;finances=10;religion=7;weight/appearance=3
t5774~Name a fruit put in margaritas.~lime=46;strawberries=31;lemon=10;pineapple=4;peach=2;papaya=2;tomatoes=2
t5777~Name an excuse someone might give to get ahead of you in the checkout line.~in a hurry=42;not feeling well=15;late for work/appt=11;emergency=10;few items=7;kids with them=6;need to use bathroom=5
t5778~Name a phrase on a traffic sign that you could imagine seeing on your in-laws' house.~stop=33;yield/caution=23;do not enter=20;no turns=12;one way=9;dead end=3
t5779~Name something you want to know when you run into a friend you haven't seen in years.~married=31;how are you=29;your name again=16;have kids=12;what do you do=9
t5782~Name a class that parents enroll their kids in before they turn 3 years old.~swimming=40;dance=34;art=10;gymnastics=8;music=3
t5784~Name a place where the average person wouldn't last a day.~jail=43;desert=24;military=13;frozen tundra=11;outer space=6
t5786~Name something your dog might do that would make you think he was part cat.~meow=43;catch mice=16;climb tree=10;eat cat food=8;purr=8;scratching=8
t5787~Name a household appliance you would actually enjoy receiving as a gift.~blender=24;dishwasher=17;coffee maker=17;tv=16;microwave=11;fridge=9
t5788~Name something you need to check for if you're buying a dress used.~stains=39;fit=26;holes=15;price=9;missing buttons=3;broken zipper=3
t5792~Name one thing about yourself that you wish would stay the same as you age.~face/skin=39;weight=27;hair=23;health=4;personality=3;amount of energy=3
t5794~Name something moms tell their children not to climb on.~furniture=38;trees=23;countertop=17;ladders=8;their parents=5;roof=5
t5796~Name a way you might know your neighbors are on vacation.~papers in driveway=41;cars are gone=16;they told you=11;don't pick up phone=9;mail pile up=9;lights off at night=7
t5798~Name something you're supposed to do with both hands but people often use just one.~drive=49;eat=24;type=17;clap=5;ride a bike=3
t5804~Name a place you wouldn't want to be alone at night.~alley=37;graveyard=16;woods=16;park=16;home=12
t5806~Name something many people learned to do from their Dad.~drive=33;fish/hunt=21;shave=19;ride bike=16;curse=3;fix things=3
t5807~Name a profession that would be most difficult to perform while 8 months pregnant.~dancer=30;police officer=24;doctor/nurse=23;waitress=10;athlete=7;fitness instructor=4
t5809~Name a type of bread people order sandwiches on at a deli.~wheat=33;rye=22;sourdough=14;french roll=9;white bread=8;onion roll=3;pumpernickel=3
t5811~Name something people daydream about.~money=38;making love=22;vacation/travel=21;new house=5;love/marriage=5;new car=3
t5812~Name a public place where you take off your shoes.~beach/park=35;pool=24;shoe store=15;gym=11;place of worship=6;bowling alley=4
t5816~Name something politicians always say they'll improve.~tax system=25;budget deficit=21;health care=17;schools=14;war=9;welfare=7;roads=4
t5819~Name something people supposedly do differently than animals.~eat=43;walk=25;communicate=19;think=8;keep clean=3
t5821~Name a reason why you might not take part in take-your-child-to-work day.~no kids=39;job's not suitable=18;no job=18;naughty kid=11;too busy at work=7;boring job=5
t5825~Name a fruit that people drink juice from in the morning.~orange=47;apple=26;lemon=9;cranberry=5;tomato=3;grapefruit=3
t5828~Name something you'd put on your table when having a dinner party.~candles=28;centerpiece/flowers=23;tablecloth=16;food=12;dishes=10;napkins=5
t5830~Name something you know about the Easter Bunny.~carries eggs=45;hops=15;some don't believe=15;white=15;brings candy=6
t5831~Name a holiday food people plan to avoid but end up eating anyway.~pie=28;turkey=22;cake=17;cookies=11;fruitcake=10;ham=4;candy=4
t5832~Name an animal that would be an appropriate mascot for a team of marathon runners.~cheetah/cat=44;road runner=25;rabbit=15;gazelle=6;greyhound=5;horse=3
t5835~Name a job many husbands pretend they don't know how to do, just to get out of doing it.~laundry=36;dishes=22;cooking=19;fixing car=8;mowing lawn=5;fixing toilet=3
t5836~Name an animal with a long tail.~monkey=32;dog=18;cat=16;horse=11;tiger=9;kangaroo=7
t5837~Name something you might do on a date in the park.~kiss=38;picnic=35;walk=16;hold hands=6;use playground=3
t5839~Name something you dread having done while at your dentist appointment.~filling=49;root canal=25;teeth pulled=9;teeth cleaned=6;teeth flossed=4;shot=4
t5842~Name an appetizer you might find served at a bar.~peanuts=36;chicken wings=21;pretzels=19;popcorn=9;nachos=9
t5848~Name something that's forbidden in most swimming pools.~peeing=41;diving=21;street clothes=12;nudity=9;eating=7;rafts=5
t5855~Name a profession where you'd have to smile a lot.~model=41;salesperson=24;flight attendant=15;receptionist=8;news reporter=5;photographer=4;host=3
t5856~Name a creature that eats bugs.~frog=27;spider=23;anteater=21;bird=12;lizard=9;bat=5
t5858~Name a place where kids go after school.~home=39;park=19;childcare=13;mall=11;friend's house=6;library=6
t5859~Name something a college student would write down on a calendar.~exam/due dates=41;days off=23;graduation=11;parties=8;a date=7;class schedule=6
t5860~Name a job where you'd need great vision.~pilot=31;doctor=25;driver=21;umpire=16;police officer=7
t5867~Name something a germophobe would refuse to do on a date.~kiss=51;hold hands=23;shake hands=13;share a drink=4;hug=3
t5871~Name something that's expensive even when it's in used condition.~car=50;house=18;tv=12;jewelry=8;computer=6;name brand clothes=5
t5872~Name something you'd probably see in New York's Central Park.~benches=37;joggers=21;muggers=15;pigeons=8;people=7;trees=6;homeless people=6
t5874~Name something you do after returning home from a long vacation.~sleep=32;unpack=21;eating sweets=18;laundry=10;shower=6;check mail=5
t5875~Name a food you find raisins in.~cold cereal=33;cookies=16;oatmeal=14;salad=13;bread=11;bagels=7
t5876~Name something people do while riding a rollercoaster.~scream=43;raise arms=32;get sick=13;laugh=4;close their eyes=4
t5877~Name someone who owes you a big apology.~friend=20;romantic interest=18;ex=17;sibling=16;child=13;parent=11
t5878~Name something a kid passes out to all of his classmates.~sweets=45;valentines=18;notes=11;schoolwork=10;germs=5;invitations=4
t5880~Name a type of wave that you can't ride on.~tidal=39;hand=24;sound=16;radio=11;heat=4
t5882~Name something an experienced parent does automatically when they pick up a crying baby.~rock them=32;pat back=21;sing lullaby=11;feed=11;hug/cuddle=9;bounce them=7;change diaper=4
t5889~Name something that begins with the word "great."~great expectations=36;great dane=24;great wall of china=12;great day=6;great grandparents=5;great buy=5;great scott=4
t5892~Name something you really only need one of, but most households have more.~tv=51;car=25;pets=10;phone=4;bathroom=4;property/house=4
t5895~Name a food or drink you'd buy if you were having a Super Bowl party.~beer=44;chips=34;popcorn=8;pizza=8;soda=3;wings=3
t5896~Name something that people often write on the back of postcards.~name=30;address=26;with love=16;miss you=14;hi/hello=11
t5899~Name something you might do with your days off around Christmas.~shop=43;sleep=35;vacation=11;cook=5;decorate=4
t5901~Name a type of tree that looks pretty in the fall.~oak=33;maple=22;pine=15;apple=14;evergreen=6;spruce=5;elm=4
t5902~Name something on TV that causes people to yell at their screens.~ball game=46;commercials=17;boxing match=12;news=10;politics=5;horror movie=5;game show=3
t5904~Name something your partner might do first thing in the morning that wakes you up.~shower=42;kiss me=26;brush teeth=12;ignore alarm=9;turn on light=6
t5907~Name something a house needs in order to be considered a mansion.~lots of rooms=33;pool=28;staff=22;elevator=8;gate=4
t5908~Name the month with the nicest weather.~may=21;june=19;april=18;july=12;october=12;september=10;march=6
t5910~Name something you buy in a larger size if you have a large family.~groceries=29;toilet paper=27;car=20;house=15;couch=4
t5911~Name the vegetable that tastes the worst when it comes from a can.~peas=35;spinach=22;carrots=17;corn=11;green beans=7;asparagus=6
t5912~Name something you find in a little boy's pocket.~rocks=26;marbles=19;frog=18;dirt=10;worms=8;candy=7;toy car=7
t5918~Name something a boy scout wouldn't need to start a fire but you do.~matches=46;lighter=25;gasoline=12;kindling=11;newspaper=4
t5919~Name something a beauty queen and a figure skater have in common.~pretty=36;graceful=23;skinny=11;costumes=9;makeup=7;in shape=6;talent=4
t5920~Name an excuse people give for not seeing their dentist.~cost/no insurance=34;scared=26;pain=15;can't get off work=8;sick=6;no time=5;no bad teeth=3
t5922~Name a place it would be strange to go if you didn't have kids.~park/playground=33;chuck e cheese=22;zoo=14;school/daycare=12;disney/amusement park=12
t5925~Name an item that usually comes with a lot of packaging in the box.~glass/dishes=43;tv=33;computer=10;toys=6;stereo=5
t5926~Name something both men and women use to keep their hair in place.~hairspray=46;gel=18;mousse=11;rubber band=9;comb=5;brush=4
t5927~Name something you might accidentally leave in a department store fitting room.~purse=51;clothes=25;hat=9;keys=6;hangers=5;shopping bags=3
t5929~Name something Tarzan might do that could get him thrown out of a nice restaurant.~scream=42;swing from ceiling=27;eat with fingers=8;wear a loin cloth=8;grunt=4;stand on the table=4
t5930~Name something that is folded.~clothes=32;napkin=16;origami/paper=14;towels=13;sheet=9;newspaper=8;blanket=2
t5931~Name the room in your house that's used the least.~living room=38;dining room=26;extra bedroom=9;attic=6;bedroom=5;storage room=4;den=4
t5935~Name something an employee might be scolded about that isn't directly related to job performance.~attire=38;lateness=21;personal calls=15;office gossip=11;attitude/behavior=8;hygiene=3
t5936~Name a place where you wish people wouldn't answer their cell phones.~movie theater=27;place of worship=27;restaurant=13;car=11;library=9;at work=7;in the bathroom=4
t5939~Name a form of technology that some people refuse to use.~computer=33;cell phone=27;tv=17;microwave=9;car=7;gps=4
t5941~Name something a craft lover would have a lot of.~glue=38;yarn=22;construction paper=13;paint=12;beads=8;fabric=3
t5942~Name a place where you don't want front row seats.~movie theater=34;place of worship=23;concert=12;funeral=10;seaworld=7;circus=4;school=3
t5945~Name something many people spend a lot of money on just to impress others.~clothes=41;car=40;house=10;hair cut=3;jewelry=3
t5947~Name something you'd never forget to do on Christmas day.~exchange gifts=39;eat=20;wake up=14;cook=12;sing=4;go to church=3;say merry christmas=3
t5949~Name something you might need if you're eating a lobster.~butter=30;bib=29;fork=19;napkin=8;cracking tool=8
t5952~Name a type of makeup that most women don't wear on a regular basis.~lipstick=31;blush=20;foundation=14;eye shadow=13;mascara=11;eyeliner=7
t5958~Name a reason why kids might have a weekday off of school.~public holiday=38;snow day=27;sick=26;teacher conference=4;on vacation=3
t5966~Name a type of book that you're not expected to read all of.~bible=36;dictionary=28;encyclopedia=15;text book=10;phone book=8
t5968~Name something you might build in the backyard.~treehouse=26;fence=22;swing set/playground=20;deck/patio=12;doghouse=7;bird feeder=6
t5970~Name something two people on a date might share.~kiss=33;drink=24;food=20;bill=9;conversation=5;car=3;interests=3
t5976~Name something found at the bottom of the ocean.~sand=35;fish=21;seashells=12;rock=10;sunken ship/treasure=9;coral=5;seaweed=5
t5989~Name an instrument that can sound whiny.~violin=40;flute=28;clarinet=19;guitar=6;saxophone=4
t5992~Name something many people buy with credit card instead of cash.~clothes=30;car=22;gas=18;food=16;furniture=7;tv=4
t5995~Name a furry critter that kids keep in aquariums as pets.~hamster=37;gerbil=26;mouse=11;rabbit=10;ferret=5;guinea pig=5;tarantula=4
t6000~Name something that gets described as festive.~party=45;holiday=36;food=9;carnival=4;decorations=3
t6001~Name something some people do by hand, while others use a machine.~sew=44;wash clothes=19;wash dishes=10;write=10;saw=5;math=4
t6004~Name something an airline passenger might find there isn't enough of on the plane.~food=39;leg room=25;seats=16;pillows/blankets=12;drinks=8
t6007~Name a food that some people prefer to eat burnt.~toast=39;marshmallow=18;popcorn=13;steak=11;bacon=10;hot dogs=6
t6008~Name a complaint a circus clown might have about his job.~bad kids=29;too many kids=13;low pay=13;smells bad=10;no one laughs=10;costumes are hot=10;gets tired=7
t6010~Name something you order at McDonald's that you'd never order at a fancy French restaurant.~hamburger=45;french fries=27;chicken nuggets=10;milkshake=8;filet o fish=5
t6012~Name something that a person from a warm climate wouldn't know how to do in the snow.~drive=42;ski=26;walk through it=14;shovel=5;sled=5;dress=3;make a snowman=3
t6014~Name something of yours that you'd be angry to find a partner snooped into.~diary=44;purse/wallet=25;cell phone=9;underwear drawer=5;online accounts=4;bank account=4;mail=3
t6016~Name something that would make you suspicious if your date said he didn't have any.~money=47;friends=21;family=15;exes=8;identification=6
t6017~Name a type of fish a restaurant might feature as "catch of the day."~catfish=24;salmon=22;trout=18;red snapper=13;perch=6;halibut=5;swordfish=4
t6018~Name a professional who you hate to call because the bill is too expensive.~plumber=35;lawyer=29;doctor=24;electrician=5;mechanic=4
t6025~Name something a person sits next to on a hot day.~fan/air conditioner=45;swimming pool=20;ocean/lake=12;tree/shade=11;cold drink=9
t6026~Name a reason a person might wear their pajamas outside.~get mail/newspaper=37;emergency/fire=24;they're cold=18;they're lazy=13;pajama party=5;take out trash=3
t6027~Name something people hate to find on their windshield.~ticket=31;bugs=24;bird droppings=21;snow=8;a crack=7;fliers=6
t6030~Name something that causes people to change seats at the movies.~want better view=41;noisy neighbors=30;tall person in front=18;dirty/sticky seat=6;affectionate couple=4
t6035~Name an activity you'd never do without wearing a helmet.~ride a bicycle=35;play football=22;ride a motorcycle=16;rock climb=10;skydive=10;skateboard=4
t6039~Name something that your boyfriend does that makes you question why you're still with him.~cheat=33;lie=26;drink=20;has gas in public=9;smokes=4;snore=4
t6040~Name something people enjoy doing under a tree.~picnic=46;sleeping=19;reading a book=17;sitting=6;relaxing=6;kissing=2
t6041~Name a type of online site that asks you to log in.~email=31;social network=26;movies/tv=13;games=11;dating site=9;blog=4
t6042~Name a food you may find in someone's home garden.~tomatoes=34;carrots=33;lettuce=14;corn=8;potatoes=4;cucumber=4
t6044~Name something a person might do with chewing gum that other people think is rude.~pop it=47;smack=19;blow bubbles=13;put under table=8;spit it out=8
t6045~Name something people might buy for their new goldfish.~food=46;tank=26;some rocks=14;castle=5;another goldfish=4
t6046~Name a way to use leftover turkey.~sandwiches=38;soup=20;turkey salad=16;turkey pot pie=14;casserole=7;turkey a la king=3;turkey hash=2
t6047~Name something in your house you could not live without.~tv=27;bed=18;telephone=17;kitchen=16;running water=9;family=6
t6049~Name an article of clothing that you wouldn't wear to bed.~shoes=31;jeans=23;hat=14;bra=9;dress=8;jacket=8;socks=4
t6050~Name a magazine teenagers buy.~seventeen=37;teen=26;tiger beat=17;teen people=8;cosmogirl=7
t6051~Name a muscle that a body builder would show off.~upper arm=40;chest=27;stomach=20;calf=6;butt=3
t6052~Name a place where it'd be rude for a man to go without wearing a suit/tuxedo.~wedding=48;funeral=21;prom=12;place of worship=11;job interview=3
t6054~Name a place where it'd be smart for a lawyer to advertise.~jail=35;court=31;tv=11;billboard=9;hospital=7
t6057~Name something you keep in your car's glove compartment.~registration=35;map=23;insurance card=13;flashlight=12;gloves=8;tissues=4;car manual=3
t6062~Name something a boy might wear that is likely to get him kicked out of prep school.~hat=27;dress/skirt=23;blue jeans=18;piercing=17;shorts=9
t6066~Name something a person might worry about when speaking in front of a large group.~lack of preparation=28;stuttering=24;mispronunciation=15;sweating=8;impression=7;volume of voice=6;hair=6
t6068~Name a place where a woman would hate for her husband to be when she went into labor.~at the bar=38;at work=28;out of town=11;at a strip club=9;stuck in traffic=6;in an airplane=4;in jail=3
t6069~Name something people do when they've lost a pet.~post signs=33;look for him=28;be sad/cry=27;call humane society=5;call police=4;place an ad=3
t6070~Name something embarrassing that you don't want to do while asleep on a plane ride.~snore=44;drool=29;pass gas=12;jerk/fall over=9;talk in sleep=3
t6071~Name something about Rapunzel's hair she might have worried about.~length=28;tangles=17;falling out=17;split ends=10;lice=9;combing it=8;cutting it=6
t6075~Name a place you see a lot of green grass.~golf course=45;park=21;farm=15;suburbs=7;country=6
t6077~Name something people do to cure an aching back.~pain reliever=26;lay down=22;massage=16;heating pad=14;chiropractor=10;bengay=6
t6079~Name something a mobster might have a tattoo of.~gun=45;mom=26;skull=9;snake=5;cross=4;money=4
t6082~Name an object that kids pretend is a telephone.~banana=35;hand=24;shoe=17;remote=11;brush=6;tin can=4
t6085~Name something a baseball player might be holding during a game.~bat=45;mitt=31;baseball=9;batting gloves=6;chewing tobacco=4;water bottle=2
t6086~Name something of yours that you might someday change the color of.~hair=49;home/rooms=26;car=11;clothes/shoes=4;drapes=3;eyes=2
t6087~Name something kids do with snow but their parents don't.~eat it=34;throw snowballs=21;make snow angels=16;build snowmen=15;sled in it=9
t6090~Name something a teenager would hate to be the last of their friends to do.~drive=38;date=30;graduate=13;hit puberty=11;get a phone=5
t6096~Name something you wear that you should never spend more than $20 on.~socks=32;undergarments=29;t shirt=12;hat=8;makeup=7;sunglasses=5;tie=4
t6098~Name a gift you might buy if you're a secret Santa.~candles=19;cookies/candy=18;clothes=13;toys=12;gift certificate=12;perfume=10;jewelry=9
t6099~Name a place where you might see lots of police officers.~police station=42;donut shop=18;concert=11;riot=8;parade=8;crime scene=6
t6101~Name a food that you wish was healthy so you could eat it every day.~pizza=30;candy=24;ice cream=18;cake=10;chips=6;french fries=5;cookies=4
t6105~Name a business that you wish stayed open later.~bank=27;restaurant=24;bar=24;supermarket=13;post office=9
t6106~Name something you want a beach to have.~sand=25;bathroom/showers=23;umbrellas/shade=13;lifeguards=11;refreshments=11;clear water=8;seats=5
t6107~Name something that both men and women use to get ready for a date.~shower=34;fragrance=26;comb=15;toothpaste/brush=9;deodorant=5;mirror=4;razor=4
t6109~Name someplace you might expect to find a snake.~woods=36;mountains=13;farm=12;garden=12;grass=9;desert=9;zoo=7
t6110~Name something people check at least once a day.~e mail=37;time=31;mailbox=11;hair=10;voice mail=6
t6111~Name something that prevents you from seeing for miles.~fog=32;precipitation=21;trees=15;darkness=13;mountains=7;buildings=4;vision=3
t6115~Name something couples do months in advance to prepare for having a baby.~buy clothes=27;save money=26;buy crib=19;decorate nursery=11;have baby shower=10;choose a name=4
t6116~Name something you spend less time doing when you're on vacation.~working=37;sleeping=28;worrying=21;watching tv=6;cleaning/cooking=6
t6117~Name an indoor activity you spend much more time doing in winter.~watching tv/movie=42;reading=34;playing games=9;sleeping=8;cooking=3
t6118~Name a magazine you see at supermarket checkout stands.~national enquirer=30;people=22;star=12;time=9;cosmopolitan=8;seventeen=8;tv guide=6
t6119~Name a place that you need an ID to enter.~bar=29;airplane=19;casino=18;military base=12;school=10;work=8
t6120~Name someone whose phone calls you try to avoid.~bill collector=40;telemarketer=22;parents=13;boss=10;in-laws=7;your ex=5
t6121~Name a vegetable that they make baby food out of.~carrots=41;peas=39;beans=8;corn=4;spinach=2
t6122~Name something most parents have pictures of their child doing.~bathing=29;playing=25;eating=14;smile/laugh=13;sleeping=13;opening presents=4
t6216~Name a room in your home that's hard to keep clean.~bathroom=34;kitchen=31;bedroom=17;den=5;dining room=3;kids room=3;living room=3
t6218~Name a food that makes your whole kitchen smell.~fish=44;onions=30;garlic=12;cabbage=8;cookies=6
t6221~Name a non-traditional instrument you might see people playing.~harmonica=25;harp=21;banjo=13;flute=13;spoons=10;accordion=9;bagpipes=9
t6222~Name something a kid might be afraid of.~the dark=44;monsters=30;ghosts=8;dogs=7;spiders=6;clowns=5
t6226~Name another way to say "go away."~leave=37;get lost=20;scream=16;shoo=14;bye=7;get out=6
t6227~Name something you like about your job.~the pay=49;coworkers=25;the hours=15;vacation=6;benefits=5
t6231~Name something you would eat in Mexico.~tacos=46;burritos=31;enchiladas=10;tamales=8;tortillas=5
t6232~Name something you don't want to find in restaurant food.~hair=38;fly=29;roach=27;rat=3;dirt=2
t6244~Name something a small child would do as a chore.~wash dishes=26;cleaning bedroom=24;take out trash=23;pick up toys=15;make the bed=12
t6247~Name a costume a woman might wear for Halloween.~witch=51;a cat=16;a nurse=15;a maid=13;wonder woman=5
t6249~Name something you use to kill insects.~pesticide=46;fly swatter=32;shoes=12;newspaper=6;hands=4
t6252~Name a common tool you might find in your garage.~hammer=38;wrench=16;screwdriver=14;lawn mower=10;rake=9;saw=7;shovel=6
t6256~Name some people you're nice to even if you don't like them.~in-laws=40;boss=20;animals=9;neighbors=7;police officer=7;friends=5;spouse=4;ex-husband=3
t6268~Name a fruit that does not grow on a tree.~strawberries=30;watermelons=28;grapes=27;tomatoes=8;pineapples=7
t6269~Name something a germaphobe tries not to touch.~toilet=34;door knob=31;other people=21;money=4;pay phone=3;sink faucet=3
t6280~Name a summer job a lot of teenagers get.~fast food=43;mowing lawns=19;lifeguard=14;babysitter=8;paper route=5;camp counselor=4
t6286~Name something you'd hate to run out of if you lived in a submarine.~air/oxygen=39;water=20;food=18;toilet paper=15;deodorant=5;soap=2
t6288~Name something people get in shape for.~wedding=43;summer=21;school reunion=18;marathon=10;health=7
t6289~Name a place where you would see lots of flowers.~florist=35;funeral=28;garden=13;wedding=8;park=5;church=3;greenhouse=2;hospital room=2
t6298~Name a reason why a kid becomes uncomfortable in their snowsuit.~too hot=52;snow inside=14;too tight=11;need to use bathroom=8;get an itch=7;can't move/bulky=5
t6301~Name something kids with summer jobs might dream about.~beach=32;swimming pool=32;friends=11;shopping=10;car=7;partying=4
t6306~Name something a gardener might cut while he's on the job.~grass=26;shrubs=18;weeds=16;flowers=15;hand=10;trees=9
t6308~Name something teenagers pretend not to hear their parents say.~clean room/do chores=42;be home by curfew=18;no=18;go to bed=11;do your homework=5;you're grounded=3
t6311~Name something that keeps people safe.~police officer=24;security alarm=23;seat belts=21;guns=19;locks=13
t6320~Name something that moves very slowly.~turtles=50;snails=25;sloths=12;old people=8;worms=5
t6321~Name a costume adults like to wear on Halloween.~witch=45;dracula=18;french maid=10;ghost=8;devil=6;pirate=4;nurse=4
t6329~Name something people own that they brag about being really big.~house/property=38;car=36;tv=8;money/bank account=5;boat=5;body parts=5
t6330~Name an activity you see people doing in their backyard.~barbecuing=36;gardening=21;mowing lawn=13;play games/sports=12;swimming=7;raking leaves=6;sunbathing=2
t6338~Name a woman's name that has only three letters.~ann=22;sue=22;amy=14;eve=14;pam=11;mia=10;kim=7
t6340~Name a fruit you don't need to peel to eat.~apples=44;grapes=28;strawberries=17;peaches=6;cherries=5
t6346~Name a beast of burden.~donkey=44;ox=23;mule=13;horse=8;elephant=6;camel=6
t6351~Name a famous movie about a dog.~lassie=49;beethoven=17;old yeller=15;benji=13;air bud=6
t6355~Name something every person in America should be able to afford.~housing=34;healthcare/drugs=21;car=17;food=14;education=5;tv=4
t6358~Name a household chore that you feel like you're constantly doing.~dishes=39;laundry=34;dusting=10;sweeping=6;vacuuming=6;cooking=5
t6367~Name something that is not all it's cracked up to be.~marriage=32;growing up=24;working=13;life=11;movies=9;fame=6;college=5
t6369~Name something you keep in your car in case of emergency.~flashlight=37;jumper cables=19;blankets=17;first-aid kit=9;mobile phone=9;spare tire=9
t6371~Name something you might find in a parent's room.~money=38;television=26;pictures=15;bed=14;jewelry=7
t6377~Name something parents sacrifice buying in order to have money for their kid's college education.~new car=38;clothes=19;new house=17;vacation=7;toys=6;food=3;television=3
t6385~Name a household chore you refuse to do.~clean the bathroom=32;take out the trash=20;clean the windows=16;wash dishes=12;laundry=11;scrub floor=9
t6392~Name something kids get yelled at for sticking their fingers in.~food=49;electrical socket=21;nose=19;fan=3;fire=2;ear=2
t6394~Name something your dog would eat if you let him.~people food=47;poop=20;anything=16;shoes=8;furniture=2;bone=2
t6396~Name something people drink that's red.~red wine=43;kool-aid=28;cranberry juice=14;fruit punch=9;tomato juice=6
t6402~Name an animal that doesn't have a leg to stand on.~snake=42;fish=29;whale=8;seal=7;worm=4;dolphin=4
t6415~Name a job that requires a lot of communication.~customer service=40;teacher=30;receptionist=16;doctor=9;lawyer=5
t6420~Name something your child might do to annoy you.~cry=31;whine=27;slam door=15;scream=12;tantrum=9;repeat what i say=6
t6427~Name something that's just plain rude to show up late for.~wedding=36;work/interview=19;dinner=10;funeral=9;party=9;church=5;theater/show=5
t6430~Name a reason why a baby might be cranky.~hungry=39;teething=20;dirty diapers=19;gas=8;tired=6;sick=4
t6431~Name something you would find at a tennis match.~balls=31;rackets=28;net=17;players=9;spectators=7
t6434~Name something a dog likes to play with.~ball=50;chewing bone=32;toys=7;frisbee=6;shoes=5
t6435~Name something money can't buy.~love=47;happiness=30;health=13;trust=3;respect=3
t6439~Name someone people confess crimes to.~priest=33;friends=23;police officer=22;lawyer=10;judge=7;family=5
t6441~Name a public place where there's always at least one baby crying.~mall=41;church=17;restaurant=17;movie=9;airport=7;hospital=4;park=3
t6447~Name something that requires a lot of practice.~musical instrument=39;ice skating=28;knitting=19;cooking=8;dancing=6
t6452~Name something people might trip over.~cables=31;shoes=28;carpet=15;toys=10;pets=9;stairs=7
t6454~Name something you would not like to get while trick or treating.~apple=35;toothbrush=24;vegetables=15;bad candy=11;trick=8;rocks=7
t6455~Name a place that's meant for kids but parents love it too.~the park=42;disney/theme park=25;the zoo=17;chuck e cheese=9;the circus=4
t6460~Name something you should stop eating if you want to lose weight.~candy=41;hamburgers=15;cake=14;ice cream=11;bread=10;chips=9
t6462~Name something a really lazy person might get their dog to fetch for them.~paper=48;slippers=26;remote=11;beer=7;shoes=5
t6464~Name a reason why a person might not want to take a date back to their house.~it's a mess=40;don't like them=20;live with parents=16;already married=9;have a roommate=6;they have kids=5
t6466~Name something people love to give you their opinion on.~parenting=38;finance=27;love life=18;career=11;politics=6
t6467~Name something your house has three of.~bedrooms=42;bathrooms=16;tvs=14;doors=8;telephones=6;clocks=4;beds=3
t6470~Name something women leave lying all over the bathroom.~make-up=28;towels=27;hair=16;underwear=13;clothes=10
t6477~Name something your mother says that you don't do enough.~clean=37;sleep=19;work=12;exercise=10;eat=8;cook=6
t6488~Name a part of your body which might be padded when playing sport.~knees=25;legs=20;shins=14;groin=12;shoulders=11;head=6;chest=3;bottom=3
t6489~Name something you find in a court room.~judge=36;lawyers=28;jury=21;bailiff=8;gavel=7
t6491~Name a kind of place where people pretend to be paying attention.~school=51;church=29;meeting=7;movies=4;concert=3;sports event=2
t6502~Name something babies require a lot of.~attention=30;milk=22;love=14;sleep=9;diapers=8;cuddles=6;care=6;food=3
t6506~Name a good snack to have at a poker game.~chips and dip=46;pretzels=23;peanuts=13;popcorn=11;pizza=2;sandwiches=2
t6512~Name a character from The Flintstones.~fred flintstone=47;barney rubble=25;betty rubble=10;bam-bam=6;wilma flintstone=5;dino=4
t6517~Name something you might do when you can't sleep.~read=45;watch tv=34;count sheep=9;eat food=7;drink milk=5
t6524~Name a hobby people often have.~reading=32;stamp collecting=25;golf=21;gardening=14;knitting=8
t6525~Name something you would hate to be out of order.~bathroom=44;atm=24;elevator=11;vending machine=11;house=5;files=5
t6526~Name a movie from the 1980s.~the breakfast club=31;back to the future=18;ghostbusters=16;dirty dancing=13;e.t.=11;sixteen candles=11
t6527~Name something that is not heavy but still hard to carry.~children=39;box=23;tv=12;mattress=7;groceries=7;burden=6
t6531~Name something you look forward to seeing in the summer.~beach=36;sun=34;flowers=11;fireworks=8;swimming pool=7;baseball=4
t6534~Name a sign that your date isn't into you.~always on their phone=28;not talking=23;yawns=20;distracted=16;leaves early=13
t6542~Name something you shake before using.~salad dressing=36;ketchup=23;whipped cream=18;hairspray=13;shaving cream=10
t6550~Name the place where you do most of your singing.~shower/bathroom=50;church=25;car=8;living room=5;kitchen=3;on stage=3
t6551~Name a musical instrument that is too big to carry on an airplane.~tuba=31;piano=28;cello=10;harp=9;drums=8;bass=5;trombone=4;saxophone=3
t6566~Name something you might surprise your significant other with.~flowers=37;jewelry=22;dinner=15;vacation=10;car=9;gifts=7
t6569~Name something a bride wants to be huge.~wedding=32;wedding rings=26;wedding cake=21;bouquet=12;wedding dress=9
t6572~Name something a scorned woman might do to her ex-boyfriend's car.~key it/scratch it=44;flatten tires=25;break windows=20;throw something=3;sugar in gas tank=3;dent it=2
t6578~Name a brand of women's perfume.~chanel=47;estee lauder=25;calvin klein=15;avon=7;victoria's secret=6
t6581~Name something you can overdo.~exercise=40;eating=26;working=16;makeup=12;cooking=6
t6585~Name something a kid might practice kissing on.~pillows=34;hand=21;dolls=18;mirror=16;teddy bears=11
t6590~Name something that might set off a metal detector in an airport.~keys=34;belt buckle=23;gun=15;change=9;knife=7;watch=6
t6591~Name something a car thief might see inside a car that might make him think twice about stealing it.~security alarm=39;club=33;dog=13;stereo=5;people=2
t6597~Name something many dads teach their children how to do.~drive=38;ride a bike=30;fish=17;play sports=8;read=4;walk=3
t6604~Name an occupation in which you're either loved or hated.~lawyer=24;teacher=22;politician=13;police officer=12;judge=10;actor=9;athlete=6
t6606~Name something that makes noise in the kitchen.~blender=47;dishwasher=21;microwave=14;pots and pans=10;refrigerator=8
t6607~Name a root vegetable.~carrots=38;potatoes=21;beets=20;radishes=10;turnips=9
t6609~Name something that leaves a bitter taste in your mouth.~beer=47;medicine=22;coffee=12;betrayal=11;bad relationship=6
t6611~Name something you can find out about a plane flight just by looking at an airport monitor.~arrival time=38;if it is delayed=25;departure time=22;flight number=8;gate=7
t6621~Name someone in your life who you'd hate to run into at a nude beach.~boss/coworker=42;mom/dad=33;ex=15;church leader=6;teacher=3
t6625~Name something in your house that you need a professional to fix.~plumbing=44;air conditioner=24;electricity=15;the toilet=11;the roof=6
t6627~Name something you would hate to get as a Christmas gift.~socks=27;fruit cake=18;coal=16;underwear=13;sweater=11;vacuum=10;appliances=5
t6635~Name a tropical fruit.~pineapples=44;mangos=22;coconut=18;kiwi=8;papaya=8
t6640~Name a reason why a restaurant might not make a customer pay for his lunch.~bugs=38;bad service=19;awful food=16;hair=12;time=4;birthday=2;sale=2
t6644~Name a way kids amused themselves on road trips before there were screens in the car.~i spy=31;singing=26;reading=20;coloring=10;radio=7;license plate game=6
t6647~Name a fruit that's messy when you eat it.~watermelon=45;orange=18;peach=13;mango=10;plum=5;strawberry=2
t6648~Name a place where you make sure to use your best manners.~restaurant=35;church=33;dinner table=9;someone's home=8;work=7;funeral=2
t6650~Name something that you often see on a fireplace mantel.~pictures=47;clock=31;candles=11;trophy=5;vase=2;matches=2
t6655~Name a sport that doesn't include a ball.~hockey=44;swimming=36;track=8;wrestling=5;boxing=4
t6656~Name something adults look forward to at Christmastime.~presents=29;food=26;drinking=18;holidays=11;family=4;pudding=3;turkey=3
t6664~Name a place that is known for having great food.~italy=27;france=23;new york=19;red lobster=11;applebee's=8;olive garden=7;mcdonald's=5
t6667~Name a food item you peel.~orange=42;banana=35;potato=10;apple=8;onion=5
t6669~Name something people do when they are annoyed.~yell=43;roll their eyes=18;sigh=10;frown=8;curse=7;get mad=7;walk away=7
t6671~Name a part of the body that you stretch.~legs=40;arms=32;back=13;neck=4;muscles=3
t6674~Name something that always gets on your nerves.~rude people=27;kids=24;crying babies=18;noise=16;traffic=15
t6676~Name a gift that you'd never buy for your workplace secret Santa exchange.~underwear=36;adult toy=33;car=11;jewelry=7;clothes=4;alcohol=3
t6678~Name a drink that quenches your thirst.~water=37;gatorade=31;soft drink=15;lemonade=7;iced tea=6;orange juice=2
t6681~Name a type of business that is dependent on good summer weather.~amusement park=30;ice cream parlor=23;swimming pool=19;boat rental=9;the beach=8;lifeguard=7;country club=4
t6686~Name something around the house that your family members use the last of and don't replace.~toilet paper=46;milk=33;tissue=7;toothpaste=7;soap=5
t6696~Name the first thing a millionaire might sell if they went broke.~mansion/property=42;their car/limo=28;their boat/yacht=10;jewelry/watch=7;their business=5;their stocks=2
t6699~Name an island nation.~australia=35;new zealand=27;fiji=21;japan=11;iceland=6
t6714~Name something imported from Germany.~beer=48;cars=31;clocks=8;chocolate=5;hummel figures=3
t6716~Name a place that should never host the Winter Olympics.~florida=34;hawaii=29;jamaica=13;california=11;brazil=7;russia=6
t6717~Name something that beeps to alert you.~pager=32;alarm clock=29;smoke alarm=24;cell phone=4;timer=3
t6722~Name something you would not want showing up at your house unexpectedly.~in-laws=28;ex-lovers=24;police officer=23;your parents=11;the boss=9;bill collector=5
t6724~Name something you would hate to happen at your wedding.~no show=34;fight=19;fall=18;rain=18;says no=6;an ex=5
t6730~Name an instrument kids learn to play at school.~recorder=40;piano=14;flute=13;drums=12;trumpet=4;violin=4;guitar=4;triangle=3
t6734~Name something a criminal would ditch if the Feds were after him.~weapon=32;car=25;disguise/mask=18;money/loot=17;accomplice=3
t6735~Name a tattoo that too many people have.~butterfly=28;heart=24;flower=20;skull=18;cross=10
t6756~Name a way a rich person might lose all his money.~gamble=41;stock market=31;bad investment=10;bankruptcy=4;put in an ira=3;invest in microsoft=3
t6757~Name something every student knows how to cook.~eggs=34;mac and cheese=24;ramen=23;hot dog=12;grilled cheese=7
t6767~Name one of the disadvantages of driving an SUV.~gas guzzler=44;overturn easily=19;hard to park=18;too big=13;blind spots=2
t6776~Name the last thing you would say to your boss if you quit your job.~goodbye=37;i quit=18;i hate you=15;thank you=11;good luck=10;shove it=9
t6778~Name something for which you've gotten a traffic ticket.~speeding=50;illegal parking=18;running red lights=15;running stop signs=7;illegal turn=4
t6787~Name something people might regret doing to their body.~get a tattoo=41;piercing=25;plastic surgery=14;smoking=13;sunbathing=7
t6799~Name an ugly dog breed.~pug=40;chinese crested=18;bulldog=12;pit bull=11;poodle=9;boxer=7
t6804~Name a reason you might paint your face.~halloween costume=50;sports=25;party=12;you're a clown=8;carnival=5
t6807~Name something that a magician might try to escape from.~locked box=39;chains/handcuffs=31;water tank=12;straitjacket=9;cage/cell=5
t6810~Name something people often steal from the office to use at home.~pens/pencils=50;paper=20;stapler=6;paper clips=6;computer=4;tape=4;post-its=3;toilet paper=3
t6812~Name something that parents would ask their kids to wear in cold weather.~coat=42;hat=24;gloves=17;boots=10;scarves=4;sweater=3
t6815~Name something your doctor might tell you to do.~lose weight=46;exercise=21;rest=16;take medicine=10;go on a diet=7
t6816~Name something you might find in a park.~playgrounds=39;park benches=30;trees=20;other people=6;birds=5
t6849~Tell me an article of clothing worn by both men and women.~jacket=24;jeans=24;t-shirt=15;hat=9;earrings=8;pants=8;belts=6
t6852~Tell me a reason why a person might be awake at 3AM.~insomnia=34;working=29;sick=13;new baby=8;studying=6;nightmare=4;use bathroom=3
t6854~Tell me a place you would dread being when your laxative kicks in.~work=40;church=21;school=10;car=9;movies=9;airplane=5;pool=4
t6856~Tell me a place in the house where a nosey house guest might snoop.~bedroom doors=47;medicine cabinet=36;fridge/pantry=7;closets=5;basement=3
t6857~Tell me a noise that birds make.~chirp/cheep=38;tweet=30;caw caw=14;squawk=6;cluck=5
t6858~Tell me something you're likely to find at a hotel continental breakfast.~eggs=44;cereal=18;muffins=10;coffee=9;bagels=9;toast=8
t6859~Tell me a food that goes great with beer.~pizza=40;nuts=22;pretzels=17;chips=14;chicken wings=4
t6860~Tell me something you watch for out of your plane window.~clouds=41;lightning=39;bodies of water=6;other planes=5;houses=4;birds=3
t6862~Tell me a reason you like to shop online.~easy=35;cheaper=27;no lines=18;faster=10;stay at home=6
t6864~Tell me a critter you'd only eat if you were stranded in the woods for weeks.~squirrel=42;ants/bugs=15;worms=14;rat/mouse=12;rabbit=9;raccoon=5
t6865~Tell me something that responsible adults do on a regular basis.~work=34;pay bills=25;cook=13;clean/laundry=13;doctor/dentist=7;oil change=6
t6866~Tell me something a cab driver gets sick of his passengers doing.~talking=43;no tip=24;giving orders=9;eating=7;drunk/sick=6;kissing=4;leaving things=3
t6874~Tell me something you should never do in a crowded movie theater.~talk=35;fart=23;yell "fire"=19;talk on the phone=18;make out=5
t6879~Tell me something most men think they can't live without.~sex/women=52;television/remote=13;money=11;car=8;sports=6;food=5
t6887~Tell me someplace where a fight might break out.~bar=51;school yard=19;hockey=9;alley=9;bus stop=2;prison=2
t6890~Tell me something you get when you join the army.~uniform=39;guns=19;combat boots=18;haircut=17;dog tags=7
t6892~Tell me something you would trade in for a better one if you could.~car=50;house=20;spouse=15;dog=10;children=5
t6894~Tell me something you know about Romeo and Juliet.~forbidden love=37;they died=35;they were young=11;written by shakespeare=9;it's a tragedy=7
t6896~Tell me something about Cupid.~bow and arrow=49;love=29;little=7;fictitious=6;valentine's icon=4
t6901~Tell me the age when a person falls in love the first time.~sixteen=36;fifteen=14;thirteen=14;twelve=11;fourteen=10;seventeen=4;six=3
t6902~Tell me something that you'd never consider eating without salt.~french fries=36;popcorn=24;eggs=16;corn=11;meat=5;watermelon=4
t6908~Tell me an animal that might ruin a farmer's crop.~rabbit=35;crows=30;deer=19;gophers=9;pigs=7
t6914~Which traditional dish would you prepare for somebody learning about American culture?~hamburger=39;fried chicken=20;pizza=17;hot dog=13;apple pie=8
t6915~Which piece of playground equipment has probably resulted in the most injuries?~swings=36;jungle gym=30;slide=23;seesaw=4;merry go round=4
t6918~Who or what might you give a nickname to?~pet=34;friend=26;child=23;partner=12;car=3
t6920~What might you find in your food that belongs to the cook?~hair=46;ring=23;fingernail=17;bandage=5;tooth=3
t6921~Which terms for weather phenomena could a roller coaster be named after?~tornado=32;hurricane=29;twister=20;thunder=6;cyclone=5;tsunami=3;typhoon=3
t6924~What item that you wear year-round gets exceptionally gaudy during the holidays?~sweater=32;hat=28;socks=21;earrings=11;tie/scarf=5
t6925~What might a shopaholic do at the store to prevent overspending?~leave store=32;carry no money=26;cash not credit=26;set a budget=6;use coupons=6
t6928~What places are most likely to get tagged with graffiti?~subway station=26;overpass=23;trains=22;buildings=18;billboards=4;bathrooms=3;parks=3
t6935~Which sports are you most likely to break an arm playing?~american football=43;hockey=17;wrestling=14;baseball=14;basketball=5;skiing=3;rugby=3
t6939~What might a child bring to summer camp in case they get homesick?~family photo=36;teddy bear=28;blanket=23;pillow=6;cell phone=4
t6940~What might a girl wear for the first time to her junior high dance?~formal dress=39;high heels=26;makeup=17;corsage=11;bra=4
t6944~What might you put in the yard if you had nosey neighbors?~fence=51;dog=27;camera=5;trees=4;trespassing sign=4;bushes=3;sprinkler=3
t6946~What might a flower gardener name his daughter?~rose=39;daisy=33;lily=17;iris=5;violet=5
t6950~What brand of candy bar would make for an unflattering nickname?~snickers=41;butterfingers=22;chunky=13;mars=8;mounds=7;hershey=7
t6956~Why might someone refuse to use a swimming pool?~dirty water=38;can't swim=35;cold=11;kids in it=5;chlorine=3;crowded=3
t6960~What is the most used room in most homes?~bathroom=30;living room=27;kitchen=25;bedroom=14;family room=3
t6966~What animals might you see if you go on an African safari?~lion=29;elephant=25;giraffe=21;tiger=10;zebra=10;monkey=3
t6967~What is something your spouse does to prevent you from sleeping?~snore=45;talk=30;snuggle=17;watch tv=4;toss and turn=3
t6982~When you get to a party, name something you can't wait to do.~drink=34;dance=25;eat=22;socialize/mingle=12;leave=4
t6984~Without seeing the cat, name a way you can tell a person owns a cat just by looking around their house.~cat hair=32;litter box=25;bad smell=17;cat toys=16;torn furniture=3;cat food=3
t6992~We surveyed 100 women. Tell me the sexiest part of Brad Pitt.~his bod=43;his eyes=33;his smile=14;his hair=7;his jaw=2
t6996~When you were a kid, what would happen if you brought home a bad report card?~grounded=51;got lectured=13;spanking=12;nothing=9;punished=6;made to study=2
t7007~When you count your blessings, name a blessing you count.~being alive=38;family=27;good health=21;god's goodness=3;food on table=3;my home=2
t7012~Which job would a boy love for his dad to have on take-your-child-to-work day?~cop=39;firefighter=23;astronaut=19;pilot=10;pro athlete=5
t7014~While driving, name something you rubberneck to look at.~accident=35;sexy man/woman=31;hot cars=13;stores/sales=6;nice house=4;billboard/sign=4
t7038~After a cop pulls you over, what might you do to try to avoid getting a ticket?~cry=28;flirt=26;lie=18;smile=8;be nice=8;beg=6;apologize=3
t7039~At the grocery store, name something a kid is told not to do.~run ahead=42;touch anything=24;steal=14;scream/cry=9;beg for junk food=4;eat food=4
t7045~Name a movie that starred Mel Gibson.~lethal weapon=39;braveheart=28;mad max=10;what women want=7;signs=3;payback=3;patriot=3;ransom=3
t7070~Complete this sentence: I'd never date someone who had bad...~breath=42;hair=27;manners=12;attitude=8;hygiene=5;credit=4
t7077~Gray hair on older men is distinguished. What happens to aging men that isn't distinguished?~wrinkles=43;baldness=23;gain weight=18;nose/ear hair=5;lose teeth=4;lose hearing=3
t7081~Give me a word or phrase containing the word "chip."~chocolate chip=31;chip off the old block=20;potato chip=20;chip dip=7;chip on shoulder=6;chipmunk=3;poker chip=3;computer chip=2
t7082~Give me one of the 10 commandments.~shall not kill=36;shall not steal=36;honor mom and dad=14;shall not lie=5;no adultery=3;shall not covet=2
t7091~Instead of a veil, what would you be surprised to see on a bride's head?~crown=45;beanie=28;baseball cap=9;cowboy hat=8;helmet=7
t7096~In movie endings, name a place the main character goes to catch her crush before it's too late.~airport=51;wedding/church=22;train station/bus depot=12;beach=7;bridge=4;park=3
t7098~If you elope to Las Vegas, name something you might not have at your wedding.~guests=42;cake=18;wedding dress=13;bridal party=9;flowers=7;clergy=4
t7101~In the store, name a product that you might choose because it's soft.~toilet paper=35;bread=23;pillow=17;blanket=14;towel=4;shirt=3
t7104~If you were going rock climbing, name something you'd want to bring with you.~rope=42;food=16;water=14;boots=12;first aid=7;cell phone=5;chalk=4
t7105~If you were filling in for Santa, name something you'd have to learn how to do.~say ho ho ho=42;drive a sleigh=21;climb down the chimney=11;make a list=8;work with reindeer=7;wear his suit=4
t7109~If you had to spend the night in your garage, name a critter that you'd dread an encounter with.~rat/mouse=27;snake=18;skunk=17;raccoon=14;spider=9;cockroach=8;bat=4
t7142~Name a fruit people put in cakes.~strawberries=33;pineapple=27;bananas=14;apples=12;lemon=4;cherries=3;peaches=3
t7146~Name someone who might make a speech at a wedding.~best man=43;parent=28;bridesmaid=14;bride/groom=9;clergy member=5
t7147~Name a product door-to-door salesmen used to sell.~vacuum cleaner=46;cosmetics=28;encyclopedia=11;bible=5;knives=4
t7151~Name a word or short phrase that begins with the word "high."~high school=30;high five=24;high roller=15;high noon=14;highway=9;high heels=5
t7152~Name something a goldfish might complain about.~dirty water=40;no food=37;bowl too small=10;not enough water=3;beat up by other fish=3
t7155~Name something that causes your spouse to snore worse than usual.~cold/allergies=40;alcohol=28;exhaustion=21;sleeping on back=6;stress=4
t7160~Name a place where a child makes friends.~school/childcare=42;playground=31;sports team=8;neighborhood=6;place of worship=5;camp=5
t7166~Name a term for someone who thinks very highly of himself.~conceited=27;arrogant=19;cocky=17;stuck up=15;snob=9;vain=5;egotistical=5
t7167~Name an organ people might have removed.~kidney=43;appendix=26;gall bladder=12;lung=8;spleen=5
t7169~Name something a husband might forget to take to the hospital when his wife is having a baby.~suitcase=43;wife=19;extra clothes=18;baby bag=5;flowers=4;car seat=4
t7170~Name the most expensive sport for kids to participate in.~football=34;golf=19;baseball=12;hockey=12;cheerleading=8;horseback riding=5;gymnastics=3
t7172~Name something a teacher might use to help them teach their class.~books=28;computer=23;chalkboard=13;maps=13;videos=11;newspaper=5
t7179~Name something that's expensive to replace if you lose it.~jewelry=44;watch=20;cell phone=17;house=7;pair of glasses=6
t7180~Name something your spouse might get mad at you for doing too much.~talking=27;shopping/spending=21;drinking=18;sleeping=16;spending money=9;watching tv=6
t7182~Name something that a child often loses.~teeth=35;toys=34;money=13;homework=7;gloves=4;jacket=3;temper=3
t7185~Name a reason why a person would say they had a horrible cab driver.~got lost=27;too fast=25;accident=21;too slow=9;expensive=7;smelly=5
t7186~Name something people turn on just before they get in bed.~alarm=50;tv=24;lamp=12;radio=7;electric blanket=4
t7187~Name an act of high school rebellion that you can't imagine a kindergartener doing.~smoking=39;fighting=21;alcohol/drugs=17;skipping school=14;swearing=5;breaking curfew=3
t7190~Name something you might have to put up with at an outdoor cafe that you wouldn't when eating indoors.~bugs=31;wind=21;cold weather=16;sun=15;rain=12
t7191~Name an animal you would find in the ocean but not in a pond.~shark=44;whale=24;dolphin=16;octopus=7;seal=6
t7196~Name something people do while telling a lie that gives them away.~no eye contact=38;stutter=25;sweating=15;smile/nervous laugh=11;red face=5
t7209~Name something you need in order to make a garden.~seeds=35;soil=28;water=15;hoe=7;shovel=5;plot of land=3
t7210~Name a rule a parent might have for when their child goes swimming.~no diving=33;no running=29;lifejacket/floaties=14;wait an hour after eating=8=no swimming after eating;no deep water=8;stay supervised=7
t7214~Name something Snow White and Cinderella have in common.~a prince=31;evil stepmothers=21;fairy tales=18;beauty=7;women=6;princesses=5;cartoons=4
t7224~Name something you'd see at a gas station.~gas pumps=41;cars=23;drinks=14;oil=7;people=6;lottery tickets=5;air pump=4
t7225~Name something men do in the bathroom that really ticks women off.~leave seat up=34;pee on seat=26;don't clean sink=21;cut their hair=5;leave underwear=4;read=3
t7226~Name something celebrities do when their children are born that most of us don't do.~sell pictures=31;hide them=21;big party=20;weird names=15;hire nanny=4;give interview=3
t7228~Name an activity that involves a paddle.~ping pong=36;rowing=34;paddle ball=19;racquetball=4;cricket=3;frat initiation=2
t7231~Name a superhero who doesn't fly.~spider man=41;batman=38;flash=10;incredible hulk=3;robin=2;wonder woman=2
t7238~Name something a caveman might do to impress a cavewoman.~kill dinosaur=36;beat his chest=21;make fire=14;bring her meat=14;pull her by the hair=9
t7244~Name something people do while they're gambling.~drink=38;lose money=28;smoke=14;play cards=8;scream=7;sweat=5
t7247~Name someone famous who plays the piano.~sir elton john=35;stevie wonder=19;liberace=13;ray charles=12;beethoven=9;billy joel=5
t7251~Name something people are said to "break."~legs=27;hearts=25;glass=18;promise=14;rules=7;the bank=5;habits=3
t7254~Name something a zombie might see a doctor about.~green skin=31;no pulse=26;insomnia=15;bloody sores=10;falling apart=7;odd appetite=7
t7255~Name something you'd probably see at a construction site.~men=28;hard hats=16;tractors=13;big trucks=12;bulldozer=9;hammers=9;wood=7
t7256~Name a part of the house where you're most likely to set a mousetrap.~kitchen=48;basement=25;garage=11;dining room=7;bedroom=5;bathroom=4
t7258~Name something you do at an office holiday party.~drink=44;eat=21;talk=11;exchange gifts=10;dance=7;sing=2
t7259~Name something kids are afraid to get from their teacher.~bad grade=43;detention=25;homework=17;test=6;letter sent home=6
t7262~Name someone who might work at a mansion.~maid=45;butler=37;cook=5;gardener=5;chauffeur=2
t7264~Name something you use in the bathtub, that you'd look silly bringing into a jacuzzi.~bar of soap=34;wash cloth/loofah=28;bubble bath/salts=13;shampoo=11;rubber ducky=8;razor=3
t7265~Name a reason you might suspect you're becoming a Martian.~turning green=39;ears grow=35;growing antennas=8;eyes get bigger=6;glowing=4;can't speak=2
t7268~Name something that goes well with a juicy steak.~baked potato=41;salad=12;fries=10;wine=10;beer=9;steak sauce=8;mushrooms=7
t7269~Name a fast food restaurant people would recognize by their sign.~mcdonald's=39;burger king=25;taco bell=14;kfc=11;pizza hut=5
t7271~Name a souvenir people collect that has a city's name on it.~spoon=20;shirt=19;key chain=18;coffee cups=11;glasses=10;plates=10;ashtray=8
t7272~Name something a teen can do for longer amounts of time than their parents.~sleep=28;exercise=26;talk on the phone=16;stay up=12;watch tv=10;play video games=4
t7274~Name a good gift for a lifeguard.~sunscreen=34;bathing suit=32;whistle=12;sunglasses=9;bullhorn=4;life preserver=3
t7275~Name something people do to make their breath smell good.~brush teeth=44;mints/gum=30;mouthwash=13;floss=4;breath spray=3
t7277~Name a reason why a student might be moved to the front of the class.~poor vision=46;in trouble=23;teacher's pet=23;hear better=5;attractive teacher=3
t7279~Name something you would change if you could in your life.~job=36;salary=21;weight=14;age=13;looks=7;name=3;marriage=3
t7280~Name something a magician might make disappear.~rabbit=43;assistant/spectator=36;bird=7;money=4;flowers=3;her/himself=3
t7288~Name something a kid's moustache is often made of.~milk=43;fake hair=21;marker/pen=14;plastic=7;kool-aid=5;ketchup=3
t7289~Name something that can make you look older than your age.~makeup=33;wrinkles=30;hair style/color=17;smoking=8;clothes=5;sun=3;facial hair=3
t7290~Name something that every movie theater, fancy or not, has.~concession stand=36;seats=25;screen=22;bathroom=6;movies=6;customers=3
t7295~Name something in your house that you'd hate to find wasn't working.~tv=41;refrigerator=14;toilet=12;stove=9;computer=8;washing machine=7;phone=6
t7299~Name something you might see at a high school homecoming.~queen=26;balloons=17;float=14;football game=11;dresses=11;limos=10;king=7
t7300~Name something you would hate to go on a road trip without.~map/gps=35;money=26;snacks=18;change of clothes=6;cell phone=5;family/friends=4;music=4
t7307~Name something people want for Christmas, that can't be put in a box.~car=47;love=13;bike=13;pet=12;house=6;world peace=5
t7308~Name something you'd find on a cruise ship, but not on a regular boat.~pool=32;bar/restaurant=24;casino=18;beds=8;entertainment=7;staff=4
t7311~Name something a woman might wish her husband had more of.~money=41;hair=28;time=7;muscles=5;love=5;energy=3;patience=3
t7312~Name a reason why someone might miss their exit while driving on a freeway.~not paying attention=33;busy talking=26;cell phone=16;speeding=8;radio is on=6;in the wrong lane=5;weather=4
t7315~Name something a person on a diet might eat for breakfast.~fruit=33;yogurt=26;dry toast=12;cereal=11;slim fast=8;bran muffins=6;breakfast bar=4
t7316~Name an article of clothing that makes you feel like you can't move.~coat=30;jeans=29;girdle=20;tights=10;snowsuit=7
t7319~Name something you can do on even the oldest of computers.~word processing=36;e mail=20;print=16;play solitaire=14;use calculator=11
t7321~Name a type of crisis that usually happens at least once in an action movie.~violent crime=38;explosion/fire=20;kidnapping=16;car crash/chase=13;fight=8
t7322~Name something a grown man might be embarrassed to admit that he collects.~dolls=33;stamps=30;action figures=18;baseball cards=9;comic books=6;stuffed animals=3
t7324~Name something a teenager couldn't live without.~cell phone=49;computer=13;car=12;music=9;tv=7;money=6;clothes=3
t7325~Name an activity some men do with their buddies where wives aren't invited.~play poker=35;go to bar=30;watch sports=12;golf outing=11;bachelor party=6
t7326~Name something fierce animals have that makes them threatening.~sharp teeth=50;claws=18;roar=14;horns=5;venom=5
t7328~Name a movie that wasn't nearly as good as the book.~harry potter=47;twilight=12;the shining=11;lord of the rings=10;color purple=9;gone with the wind=7;hitchhiker's guide=4
t7336~Name something a bank robber wants to get rid of quickly, so it isn't used as evidence.~weapon=32;mask=29;car=15;bags of money=13;gloves=8
t7338~Name something you try to get rid of that always seems to come back.~pimple=26;men=18;bugs=16;cold=12;boomerang=10;bad headache=8;bad habit=6
t7340~Name something you'd expect to see in a boardroom meeting.~conference table=29;executives=26;office chairs=17;charts/presentation=12;coffee/donuts=9;computers/phones=4
t7345~Name a fictional character with two identities.~superman=35;jekyll & hyde=33;batman=17;spiderman=5;hulk=3
t7346~Name something a telemarketer tries to sell you.~insurance=37;books=26;timeshare=14;vacations=10;phone services=7;credit card=6
t7347~Name something some women spend a lot of money on just to look good.~makeup=47;hair=24;clothes=12;nails=5;plastic surgery=3;gym=2
t7349~Name something a drive-thru worker might forget to give you that would be annoying.~straw=26;change=20;napkins=19;ketchup=13;food=11;drink=7;receipt=3
t7352~Name something that happens to most people but not to Santa Claus.~death=41;get old=33;traffic problems=11;weight loss=5;taxation=3
t7356~Name a place that you wouldn't want to go after having a few too many drinks.~place of worship=32;work=26;police station=13;home=10;parents' house=6;in-laws' house=3;court=3
t7359~Name something you shouldn't do after getting a manicure.~wash hands=30;wash dishes=19;drive=17;touch anything=17;eat=15
t7362~Name an animal with sharp teeth.~shark=36;tiger=20;lion=18;dog=11;bear=7;wolf=4;cat=3
t7364~Name a job where you might have your name on the front of your shirt.~food server=31;salesperson=25;doctor=15;mechanic=13;nurse=8;police officer=5
t7365~Name something you put on a Chicago-style hot dog.~mustard=32;relish=18;onion=16;tomato=14;sauerkraut=8;cheese=6
t7368~Name a place in their home that people hide money.~under mattress=49;dresser drawer=24;cookie jar=9;closet=7;freezer=5
t7372~Name something in a person's house a burglar wouldn't want to steal.~pet=31;food=21;underwear=19;laundry=16;trash=11
t7374~Name something that farmers 100 years ago did by hand, but now do with machines.~plow the field=36;plant seeds=24;milk cows=23;harvest crops=11;water crops=5
t7376~Name an animal that a person can be referred to as.~dog=49;pig=24;tiger=6;bear=5;fox=4;cow=3;kitten=3
t7380~Name a part on a car most people would replace themselves.~tire=23;lightbulb=19;windshield wipers=18;spark plugs=11;battery=11;air filter=11
t7382~Name something that you might find around a pool.~lounge chair=36;puddles=15;towels=14;swimmers=12;fence=8;lifeguard=8;diving board=3
t7385~Name something a patient in a hospital might have trouble doing on his own.~bathroom=35;walking=21;bathing=13;get out of bed=11;eating=10;breathing=4
t7390~Name something kids get in trouble for throwing.~food=25;football/baseball=18;snowballs=16;stones=16;tantrum=12;spitballs=11
t7391~Name something in cars now that you can't believe people once went without.~stereo=41;gps=28;air conditioning=17;seat belts=8;air bags=3
t7392~Name a drink that you might stir.~coffee=50;tea=17;martini=12;chocolate milk=8;kool-aid=7
t7397~Name a popular children's food that's sold in cups.~jell o=44;ice cream=31;fruit=9;yogurt=8;applesauce=3;mac & cheese=3
t7399~Name something that you can tell is fake in a cheesy movie.~blood=50;love scenes=13;scenery=12;acting=10;monsters=6;fight scenes=5
t7404~Name something dogs are trained to find.~illegal substance=47;criminals=18;bones=15;missing people=11;birds=3
t7406~Name something romantic you hope to still do with your partner when you're old.~kiss=30;hold hands=27;intimacy=22;dance=9;go on dates=6;take walks=4
t7407~Name something you're likely to find at a fall harvest fair.~pumpkins=39;corn=20;leaves=18;apples=12;people=5;hay rides=3
t7409~Name a type of party that's bound to get a little out of hand.~bachelor(ette) party=36;college/frat party=24;house party=14;new year's eve=10;halloween/costume=8
t7414~Name someone Big Bird might invite to his birthday party.~snuffleupagus=19;oscar the grouch=18;elmo=18;cookie monster=13;kermit the frog=9;ernie=9;gordon=7
t7419~Name someone in your life who you hope never writes a tell-all book.~parent=43;significant other=18;ex=17;best friend=10;sibling=8;son/daughter=3
t7420~Name a position played in a baseball game.~pitcher=27;catcher=24;shortstop=20;first base=10;batter=9;outfield=7
t7421~Name a place that, once you enter, it's hard to leave.~bar=32;mall=19;jail=17;casino=16;church=8;party=4
t7422~Name an occasion where parents force their child to wear a certain outfit.~wedding=26;easter=23;halloween=20;church=15;christmas=9;school picture day=4
t7427~Name someone you might call if you thought your house was haunted.~priest=50;exorcist=17;ghostbusters=16;psychic=9;movers=2;police=2
t7432~Name a movie character you would hate to be stuck with in a broken elevator.~freddy krueger=24;hannibal lecter=19;jason=18;dracula=12;daffy duck=10;darth vader=8;pee wee herman=7
t7437~Name something that can go wrong during a first kiss with someone.~bad breath=35;miss their mouth=16;bump nose/head=12;cough=8;sneeze=8;burp=8;bite lip=7
t7438~Name something a baby learns to do even before it can talk.~crawl=43;walk=24;eating junk=12;cry=10;smile=4
t7439~Name a character in The Wizard of Oz that would require the most elaborate costume.~tin man=41;lion=29;scarecrow=11;wicked witch=8;dorothy=7
t7441~Name a dessert you might not serve at a fancy dinner party.~ice cream=44;jell o=23;cookies=15;brownies=6;pie=4;cupcakes=4;donuts=3
t7445~Name something a child might sleep with.~teddy bear=39;blanket=31;pillow=10;parents=7;doll=5;night light=4;pacifier=3
t7450~Name a characteristic of a pub that you wouldn't want for your home.~drunk people=35;smoke=30;loud=16;dark=7;fights=6;crowded=3
t7451~Name a reason why a child might not want long hair.~hot=38;tangles=24;looks like a girl=19;hard to wash=7;in their eyes=7
t7457~Name something you can test in the store before buying it.~perfume=38;tv=26;clothes/shoes=12;computer=11;cd=8
t7459~Name a food parents are afraid to give their children due to its messiness.~pasta=38;ice cream=28;chocolate/desserts=22;sloppy joe=5;pizza=4
t7460~Name a reason why a boss calls an employee into his office.~getting let go=44;promotion/raise=34;lateness=13;warning/reprimand=4;have a meeting=3
t7461~Name a button you'd find on a video camera.~record=31;play=22;power=12;pause=11;rewind=10;eject=7;stop=6
t7462~Name a way you might know someone is in the Secret Service.~dark sunglasses=32;the way they dress=12;haircut=12;with the president=10;have an earpiece=10;they're quiet=10;id card=8
t7465~Name a movie that is based on a true story.~titanic=23;social network=22;blind side=16;milk=13;malcolm x=9;the king's speech=9;pearl harbor=6
t7467~Name something both a logger and a rock star wear.~boots=50;hat=24;jeans=10;flannel shirt=6;sunglasses=6
t7469~Name someone in her life that a woman might have a crush on.~teacher=36;boss=26;friend=21;doctor=11;neighbor=3
t7471~Name a job where you could claim disability if you lost your voice.~telemarketer=26;singer=20;customer service=17;news reporter=13;radio broadcaster=11;operator=6
t7474~Name something you try to avoid getting sand in while at the beach.~shoes=30;car=22;hair=15;bathing suit=14;food=11;eyes=7
t7475~Name a good occupation for someone who likes to be the center of attention.~actor=47;singer=27;teacher=12;model=6;politician=4
t7476~Name a food that can be eaten directly from its container.~ice cream=32;yogurt=21;chips=19;tuna=10;soup=8;peanut butter=7
t7477~Name something people might have to do at traffic school.~learn how to drive=28;take driving test=20;learn rules of road=17;watch videos=11;read a book=10;take notes=7
t7478~Name a type of event that adults dress up to go to but kids would find boring.~opera=36;broadway/play=22;wedding=15;symphony=14;ballet=9
t7479~Name a service a hotel provides that you wish you had at your house.~room service=42;housekeeping=33;massage=13;laundry=7;valet=5
t7480~Name the first thing you would do if you were stranded on a deserted island.~build a shelter=24;find food=20;find fresh water=16;pray=10;cry=10;build a fire=10;explore=6
t7486~Name something people mean to do in their spare time, but end up watching TV instead.~clean=49;read=17;paperwork=10;bake=6;exercise=6;nap=5
t7489~Name a reason a casino dealer might complain about someone at their table.~cheating=44;drunk=15;smoking=12;winning too much=10;loud=7;rude=4
t7496~Name a gift that works well as a stocking stuffer.~candy=46;socks=24;cd=13;dvd=4;jewelry=3;toothbrush=3
t7499~Name a reason a couple might not want to have kids.~expensive=35;too old=25;focus on career=14;not married=14;too young=10
t7500~Name something a couple starts fighting about once they move in together.~money=41;space=38;cleaning=7;bathroom=7;tv=4
t7501~Name something a truck driver might have to go without for a while.~bathroom break=28;comfortable bed=22;a meal=18;intimacy=13;a bath=8;home=6
t7504~Name something people take along to make a long car ride go faster.~music=38;reading material=27;games=14;snacks=10;tv/movie=5
t7508~Name something your grandma might repair when it gets old, but you just buy a new one.~car=30;tv=26;socks=21;sweater=14;shoes=5
t7509~Name an animal that it'd be unflattering to be compared to.~pig=35;elephant=22;cow=17;monkey=13;dog=7;whale=3
t7510~Name a reason a teenaged boy would have for wearing a suit.~wedding=43;church=24;prom=15;funeral=11;graduation=5
t7511~Name a sign that your television is over 40 years old.~black and white=36;has knobs=18;no remote control=14;doesn't work=12;small screen=8;fuzzy picture=7;console cabinet=5
t7512~Name something that people with roommates do more of in their bedroom than people without.~watch tv=34;talk on the phone=18;sleep=15;eat=14;read/study=13
t7629~Name something teenagers can do for hours on end.~computer/games=38;talk on phone=32;watch tv/movies=12;dance=4;listen to music=3;shop=3
t7634~Name a reason parents might send their child to bed early.~punishment=32;bad attitude=26;school=19;chores not done=7;alone time=6;bad grades=5;get up early=5
t7645~Name something that slows down the line at a fast food restaurant.~old people=42;children=19;no food=13;cashier=11;wrong order=9;bad service=6
t7646~Name a place where you find lots of water.~ocean=33;beach=20;lake=14;river=10;pool=9;dam=7
t7650~Name a kind of item that people frequently buy on impulse.~food=50;clothes=29;jewelry=9;music=2;car=2;perfume=2
t7651~Name something parents do when their kids are away at summer camp.~relax=50;sleep in=19;clean=12;travel=10;party=9
t7654~Name something you buy that you use mainly in the morning.~coffee=42;coffee machine=19;toothbrush=12;cereal=10;toothpaste=9;deodorant=8
t7661~Name something found outside that people might collect.~rocks=48;seashells=24;butterflies=11;leaf=10;flower=7
t7662~Name something kids hope to someday have just like their parents.~car=36;house=26;money=20;their own family=7;job=3
t7665~Name something people keep putting off.~paying bills=26;housework=20;dentist/doctor=15;paying taxes=14;wedding=12;dieting=7
t7667~Name something that might happen on a first date which would rule out a second date.~rudeness=36;goes dutch=17;kiss=17;bad breath=12;farting=11;argument=7
t7670~Name something parents teach their children how to save.~money=45;time=30;food=13;electricity=6;clothes=6
t7674~Name a way to keep your kids busy.~television=29;chores=19;video games=16;coloring=13;sports=10;toys=8;movies=5
t7678~Name a wild animal you would like as a pet.~tiger=39;lions=28;monkey=21;wolf=7;bear=5
t7680~Name something you might see during an NFL football game.~touchdowns=31;cheerleaders=25;football players=21;commercials=14;tackling=9
t7682~Name something you take into the shower.~soap=47;shampoo=23;wash cloth=16;towel=9;razor=5
t7687~Name somewhere you find a radio.~car=42;bedroom=18;kitchen=17;bathroom=13;work=4;shed=3
t7700~Name something women think they know more about than men.~cooking=33;children=20;everything=14;relationships=11;clothes=9;fashion=8
t7710~Name something a couple has to pick out for their wedding.~wedding rings=28;wedding cake=26;wedding venue=19;invitations=10;flower=9;color scheme=8
t7716~Name something at a cookout someone might ask to be passed to them.~ketchup=52;potato salad=16;salt=14;napkins=10;mustard=4;plates=4
t7717~Name something you might go online to check every day.~email=36;blogs=19;stocks=17;news=15;sports=8;weather=5
t7725~Name a place where people always try to squeeze in one more person.~car=36;elevator=23;bus=21;restaurant/table=6;concert=3;church pew=3
t7726~Name something a girl might do to her ex-boyfriend's car as revenge.~slash tires=29;key/scratch it=25;break windows=19;air out of tires=13;dent/kick it=5;spray-paint it=4;sugar in gas tank=4
t7728~Name something babies have that their parents think is adorable.~dimples=39;sweet smile=21;chubby cheeks=14;baby fat=13;tiny toes/feet=5;curls/hair=3
t7737~Name a piece of equipment you'd find in any office.~typewriter=45;telephone=16;desk=15;copier=7;computer=6;calculator=3;pencil sharpener=3
t7740~Name something found in a movie theatre.~chairs=39;popcorn=37;screen=10;people=7;movies=6
t7746~Name a place people go to escape the heat.~swimming pool=29;indoors=21;beach=17;movies=13;shopping mall=10;alaska=5;mountains=5
t7751~Name a place on your body where you forget to put sunscreen.~face=33;beach=25;back=17;feet=10;swimming pool=8;neck=7
t7758~Name an animal you might see at SeaWorld.~dolphin=40;killer whale=31;sea lion=13;seal=10;manatee=6
t7765~Name one thing about a vacation that costs the most money.~hotel room=40;airfare=26;food/dining out=17;souvenirs/shopping=9;gas/driving=5
t7767~Name a food that people give as gifts during the holidays.~fruitcake=28;cookies=23;pies=12;fruit basket=10;chocolates=8;nuts=8;cheese=5
t7771~Name something a wealthy person would have at the vacation house.~swimming pool=44;boat=28;maids=19;hot tub=5;cards=4
t7774~Name something a journalist often uses.~pen=28;computer=27;notepad=25;tape recorder=13;camera=7
t7782~Name something that's sometimes red and sometimes green.~fruits=46;traffic signal=35;leaves=6;christmas lights=5;mood=2
t7787~Name something people do to a live mouse that would be strange to do to your computer's mouse.~trap it=45;kill it=29;pet it=10;feed it cheese=4;poison it=3;feed it to snake=3
t7794~Name a type of large cat.~lions=39;cheetah=27;tiger=17;lynx=11;leopard=6
t7808~Name something you might toast.~bread=50;wedding=22;bagels=12;anniversary=9;eggo waffle=7=waffle
t7812~Name something you buy more than one of for Thanksgiving.~turkey=39;pie=27;potato=12;dinner roll=8;corn on the cob=5;cranberry sauce=5;ham=4
t7815~Name a part of the body men put cologne on.~neck=48;face/cheeks=30;chest=14;behind ears=3;underarms=2;shoulders=2
t7818~Name something people take out.~trash=40;food=31;money/loan=9;dog/pet=8;spouse/mate=5;library books=2;life insurance=2
t7826~Name a zoo animal you could recognize just from the smell.~elephant=36;monkey=22;skunk=19;pig=10;horse=5;lion=3
t7829~Name a place where people would notice if you came in late.~work=38;church/wedding=25;meeting=9;movie/theater=9;school=9;doctor's office=3
t7832~Name something your body tells you to do.~sleep=40;eat=31;use bathroom=16;breathe=8;move=5
t7839~Name something that Texas is famous for.~cowboys=47;oil=16;big=11;barbecue=10;football=8;steak=6
t7840~Name a monthly bill where the amount changes every month.~electric=41;phone=24;gas bill=21;credit card=7;water=4
t7849~Name something that might make a person decide to retire.~job situation=31;getting older=29;health reasons=17;having enough=13;want to travel=5
t7850~Name a spy movie without James Bond in it.~bourne identity=25;austin powers=20;mission impossible=18;enemy of the state=17;north by northwest=7;man who knew too much=6;harriet the spy=5
t7852~Name something that has a shell.~turtles=49;crabs=18;nuts=14;snails=12;eggs=6
t7857~Name an accessory you might buy for the 4th of July.~fireworks=42;flags=27;party hats=19;grills=7;balloons=5
t7864~Name something you bring to the airport.~luggage=37;passport=24;tickets=18;laptop=14;books=7
t7867~Name something that a fisherman might keep in his garage.~fishing pole=35;boat=25;tackle box=18;net=9;bait/worms=7;fish hook=4
t7868~Name a sport you might play on a sunny day.~baseball=39;football=14;volleyball=13;tennis=12;basketball=10;golf=7;soccer=5
t7872~Name a source of gossip.~social media=38;magazines=29;colleagues=19;friends=10;family=4
t7882~Name a brand of sneaker.~nike=45;adidas=21;skechers=17;reebok=11;converse=6
t7884~Name someone you know better than to interrupt when they're talking to you.~mother=32;boss=24;spouse=18;police officer=11;judge=3;teacher=2;neighbor=2;grandmother=2
t7887~Name a piece of sporting equipment that has its own carrying case.~tennis racket=35;bowling ball=27;golf clubs=24;pool cue=5;cricket bat=4
t7889~Name something that was built better in the good old days.~cars=36;houses/buildings=35;furniture=19;stoves=3;families=3
t7890~Name something people ride in a 4th of July parade.~floats=51;horses=24;convertibles=9;bikes=6;fire trucks=5;motorcycles=5
t7894~Name an annoying habit.~nail biting=43;smoking=24;cracking bones=17;chewing loudly=10;burping=6
t7896~Name something you do on your way to work.~listen to music=34;get coffee=29;drive=17;get food=12;get gas=8
t7902~Name something you might find on a miniature golf course.~golf balls=44;golf clubs=20;windmill=19;holes=5;astroturf=5
t7904~Name something you would not want to stick your nose into.~other's business=46;poop=27;garbage=11;fight=10;beehive=6
t7910~Name something that nervous parents do in the passenger seat while their teen is learning to drive.~yell=43;hold on to something=14;bite their nails=13;say a prayer=10;hit their brake=9;close their eyes=7
t7915~Name something you might see floating in the sky.~balloon=39;blimp=20;airplane=14;clouds=14;kite=13
t7917~Name something a guy hates giving up in a divorce.~money=47;house=27;children/wife=9;car=7;half=5;dog=3
t7920~Name something you should never try to take from a cowboy.~hat=32;gun=30;horse=26;boots=7;rope/lasso=3
t7922~Name something you take with you wherever you go.~keys=47;laptop=25;cell phone=13;wallet=10;credit card=5
t7927~Name something parents are always telling children they're lucky to have.~parents/family=46;home=20;food=14;education=4;toys=3;tv=2;health=2;life=2
t7928~Name the place where you'd most hate to be stood up.~wedding=41;at dinner=20;at a bar=15;at prom=10;at the movies=8
t7929~Name something that people might go to during the summer.~beaches=38;concerts=34;swimming pools=10;amusement parks=7;fireworks=6;parades=5
t7936~Name a body part you might need to replace as you get older.~hips=43;knee=29;teeth=12;kidney=10;heart=6
t7939~Name a musical instrument played with the mouth.~flute=39;harmonica=37;trumpet=13;clarinet=3;saxophone=3
t7942~Name an attraction you may avoid because of summer crowds.~amusement parks=39;beaches=26;concerts=16;swimming pools=11;movie theaters=8
t7952~Name a command on your remote control that you wish you could use in your daily life.~mute/volume=33;pause=26;rewind=16;stop=6;fast forward=6;off/power=5
t7956~Name something a dentist might give you.~toothbrush=47;anesthesia=25;fillings=16;floss=7;root canal=5
t7965~Name something a person having a midlife crisis might do.~buy a sports car=28;have an affair=27;drink=24;change appearance=13;change jobs=7
t7982~Name something that comes in a spray can.~hair spray=39;spray paint=25;air freshener=15;deodorant=9;easy cheese=7;bug spray=5
t7990~Name something teenagers teach their parents how to use.~computer=51;mobile phone=22;ipod=15;video game=5;electronics=2
t7991~Name a reason people give to their bosses, when they ask for a raise.~work hard=35;cost of living=29;extra duty=11;family=9;worked for years=6;better job offer=4
t7998~Name something you might only wear on a special occasion.~dress=33;tuxedos=23;jewelry=20;tie=10;a suit=8;high heels=6
t8000~Name a punishment children get for bad behavior that wouldn't be very effective to use on criminals.~time out=38;spanking=29;grounded=15;no tv=7;sent to bed=5;no toys/games=4
t8002~Name a food or drink that begins with the word "hot."~hot tamale=31;hot chocolate=30;hot coffee=17;hot dog=7;hot cross buns=6;hot tea=5
t8004~Name a part of the fish you wouldn't want to find in your fish sticks.~eyes=46;bones=18;head=12;tail=8;fins=6;intestines=6
t8011~Name something people use an excuse to get out of.~work=33;school=21;jury duty=18;date=17;party=10
t8020~Name something a kid might put off until the end of summer.~reading=46;homework=27;cleaning=9;hair cut=7;shopping=6;studying=5
t8025~Name a reason you might not want to go into a swimming pool.~dirty=48;cannot swim=23;cold=12;afraid=7;just ate=3
t8028~Name a movie that contains the word "king."~the king & i=38;lion king=25;king kong=21;kingpin=3;the man who would be king=3;three kings=2
t8032~Name something you put on pizza.~cheese=41;pepperoni=28;mushroom=11;sausage=9;sauce=6;garlic=5
t8037~Name something in your house that's easy to break.~glasses=40;chinaware=22;windows=14;mirrors=10;vase=8;lamps=6
t8042~Name a trait you would need to have if you wanted to be an NFL player.~super speed=49;strength=24;coordination=12;toughness=9;agility=6
t8048~Name an outdated form of communication.~letters=27;pager=24;telegram=14;telegraph=11;mail=10;payphone=8;morse code=6
t8049~Name a place you go to hear music.~concerts=46;night club=22;bars=16;car=9;opera=7
t8050~Name a reason why couples elope.~finances=40;family problems=32;love/want to=16;pregnant=3;they're dumb/nuts=2
t8057~Name something you buy for a dog.~bone=33;collar=29;food=12;leash=8;ball=5;kennel=4;biscuits=3
t8061~Name something you need to play a trivia board game.~cards=43;players=14;board=13;dice=11;knowledge=7;a good memory=4
t8065~Name something you need relief from on occasion.~kids=40;illness=18;work=17;school=6;stress=5;bills=5;lousy weather=3
t8069~Name something an accountant stocks up on for tax season.~pencils/pens=36;paper=29;forms=15;envelopes=6;stamps=5;calculators=3
t8070~Name a job that teenagers do when they need money.~restaurant worker=32;yard work=26;babysit=20;supermarket=13;lifeguard=4
t8076~Name a color a pirate would not want his flag to be.~pink=48;all white=26;red=10;yellow=8;black=4;orange=4
t8082~Name a reason why your eyes might tear up.~chopping onions=27;crying=24;allergies=18;sad=15;dirt in eyes=10;cold weather=6
t8087~Name something a cow might be doing that would make it a bad time to milk her.~eating/grazing=41;she's going potty=25;she's sleeping=16;giving birth=11;she's mating=2
t8107~Name something you might see when visiting Rome.~vatican=42;colosseum=27;pope=13;trevi fountain=11;pantheon=7
t8110~Name something that gets tuned.~radio=40;television=22;car=12;guitar=11;piano=11
t8127~Name something that people stretch.~legs/bodies=44;rubber band=22;budget/money=12;clothes/shoes=11;the truth=7
t8128~Name a household pet you could leave by itself for a couple of days.~cat=44;fish=34;bird=10;dog=7;snake=2
t8138~Name a person people go to when they feel worried.~doctor=32;psychiatrist=16;mother=13;friend=13;counselor=11;priest=10
t8139~Name a part of a bicycle.~tire=30;handle bars=21;pedals=16;seat=13;brakes=11;chains=9
t8142~Name a country in the Middle East.~iraq=41;iran=34;israel=8;saudi arabia=6;egypt=6;afghanistan=5
t8147~Name something kids might miss while they are away at summer camp.~family=48;friends=25;pets=15;home=7;video games=5
t8149~Name something that might be dangerous to cross.~railroad track=37;street=26;highway=14;river=8;people=5;bridge=4
t8164~Name an animal you might see in the woods.~deer=34;bear=28;fox=11;squirrel=11;wolf=10;rabbit=6
t8165~Name a fruit found in canned fruit salad.~peach=47;pineapple=22;pear=15;cherry=5;grape=4;orange=3
t8166~Name something a farmer has on his farm that he might end up eating.~pig=34;cow=24;chicken=19;grain=12;vegetables=9
t8171~Name something you dress up for.~weddings=51;church=19;party=10;dates=8;halloween=7;work=5
t8174~Name something an accountant might do the day after taxes are due.~go on a vacation=32;sleep=24;relax/rest=12;drink/party=12;take a day off=7;go shopping=6;keep working=4
t8181~Name something people hate waiting for.~bus/transport=43;food/restaurant=18;money/paycheck=17;doctor=6;grocery/checkout=6;movie/tickets=4
t8188~Name a famous woman named Susan.~sarandon=32;b. anthony=26;somers=17;lucci=14;hayward=6;dey=3
t8190~Name something you always see in Western movies.~gun=50;cowboys=28;native americans=8;horse=6;stagecoach=4;john wayne=2;hairy beard=2
t8192~Name something grandmothers like to knit or sew.~sweater=41;quilt=27;afghan=18;socks=9;mittens=3
t8194~Name an Oscar award category everybody watches.~best actor=41;best picture=22;best song=16;best actress=15;best costume=6
t8197~Name an animal that's easy to imitate in charades.~monkey/ape=32;dog=21;cat=16;bird=14;rabbit=4;kangaroo=4;elephant=4
t8199~Name something your passport reveals about you.~your age=40;your name=31;birthday=17;nationality=7;place of birth=5
t8201~Name a musical instrument that sounds terrible when someone's learning to play it.~violin=33;trumpet=22;flute=12;clarinet=9;tuba=7;piano=6;drums=6
t8204~Name something nobody ever teaches you.~good manners=35;common sense=29;house work=15;religion=8;parenting=8;walking=5
t8205~Name something a person may be required to wear around their neck.~tie=41;chain/necklace=26;scarf=18;identification=7;brace=5
t8214~Name something you do to show your kids who's boss.~ground them=46;time out=21;raise your voice=13;spank them=10;take away toy=10
t8216~Name a job found in every school.~teacher=48;custodian=25;principal=12;secretary=5;nurse=3
t8217~Name something a teenage girl might save her money to buy.~clothes=40;car=24;makeup=17;cell phone=7;shoes=6;jewelry=5
t8220~Name a job that involves telling people bad news.~doctor=39;police officer=33;coroner/mortician=9;news reporter=7;lawyer=3;collection agent=3;clergy=2
t8224~Name something you can now buy unsalted.~peanuts=41;crackers=24;potato chips=16;popcorn=7;canned vegetables=4;pretzels=4
t8236~Name something you could save money on if you didn't have any teeth.~toothpaste=36;food=33;dentist=17;toothbrush=5;gum=4;dental floss=4
t8238~Name something children bring home from school.~homework=43;lunch=19;paintings=10;books=8;bag=5;lice=4;friend=3
t8242~Name the most romantic place to propose.~beaches=36;restaurant=23;paris=20;italy=7;church=6
t8251~Name a boy's pet that a mother might dread feeding.~snake=51;lizard=17;dog=9;spider=7;rat=5;frog=5;hamster=2
t8278~Name something a married man might do in Las Vegas that would get him in trouble.~cheat on wife=44;gamble/lose money=41;go to strip club=9;get married again=2;commit crime=2
t8279~Tell me a reason you might be low on sleep.~overworked=44;kids/new baby=26;can't sleep=13;sick=6;studying=5
t8281~Tell me a fictional character that would have been on Santa's "naughty" list.~big bad wolf=38;wicked witch=23;grinch=13;scrooge=10;the joker=9;cruella de vil=4
t8287~Tell me a sign that it's time to enroll your dog in obedience school.~not housetrained=26;bites people=17;chews=15;barks a lot=12;doesn't obey you=11;runs away=7;won't come when called=7
t8288~Tell me a way to communicate without technology.~face to face=36;mail=29;sign language=15;smoke signal=6;morse code=5;telepathy=4;body language=4
t8292~Tell me something you might lie to a friend about.~age=30;your income=28;weight=21;who you're dating=13;how they look=5
t8296~Tell me something spies wear to disguise their identity.~sunglasses=38;mask=27;wig=27;facial hair=4;trench coat=3
t8297~Tell me something fast-food employees always give you too much of.~ketchup/sauce=29;napkins=26;french fries=20;salt=11;ice=8;attitude=4
t8311~Tell me something you think of when you think of Star Trek.~captain kirk=30;space=27;spock=20;uss enterprise=13;khan=10
t8315~Tell me something neighbors fight over.~parking=23;noise/loud music=21;kids=21;property line=21;maintaining lawn=7;pets=5;trees=2
t8319~Tell me something people crack.~nuts=42;eggs=25;knuckles=11;glass/window=10;safes=2;ice=2
t8325~To stay undercover, what might a criminal have that's fake?~id=49;hair=19;name=18;facial hair=10;glasses=3
t8326~Tell me an occasion for throwing a party.~birthday=48;graduation=24;weddings=13;christmas=10;new year's=5
t8330~Tell me something you'd hate to be doing at home when the fire alarm goes off.~showering/bathing=39;sleeping=31;on the throne=14=toilet;making love=8;eating/cooking=5
t8331~Tell me something mothers tell their children not to do in public.~pick their nose=50;yell=22;cry=10;pee=7;misbehave=6;belch=5
t8334~Tell me something you can't control, but you wish you could.~weather=42;other people=16;life=15;time=10;money=9;government=8
t8338~Tell me something that a teenager still needs from their parents.~love=38;guidance=30;rides=17;rules=8;shelter=7
t8345~Which Olympic sport would a cow look most funny participating in?~running=33;swimming=19;skiing=15;long jump=10;gymnastics=9;figure skating=8
t8346~What would the world record holder for longest fingernails have trouble doing?~typing=48;eating=17;blowing nose=15;writing=10;scratching an itch=5;tying shoes=3
t8349~What's the first thing a husband does when he finds out his wife is pregnant?~cry=51;faint=21;hug her=13;celebrate=7;call family=4
t8351~Which item does a prank store likely sell a lot of?~whoopee cushion=45;dog doo doo=28;hand buzzer=7;decks of cards=7;trick gum=5;silly string=4
t8354~Who wears a uniform with shirt and pants of the same color?~medical professional=35;cop=31;military=11;mail carrier=8;prisoner=6;janitor=5
t8358~What do parents most like to receive from their children?~hugs=37;love=23;kisses=11;good grades=8;artwork=6;cards=6;respect=5
t8361~Why might a person refuse to remove their shoes at a party?~smelly feet=37;dirty floor=33;no socks=11;ugly feet=10;cold feet=4
t8362~When wading in a lake, tell me something you feel against your feet.~pebbles=31;sand/mud=24;fish=20;seaweed=18;shells=5
t8364~What's a job out of work actors do?~wait tables=34;clean=24;security=13;commercials=10;valet parking=8;model=6;singing telegram=5
t8375~Where were you the last time you had a bit too much to drink?~bar=52;home=16;holiday party=15;wedding=8;college=7
t8378~What do you find out about a hotel ahead of time when deciding whether to stay there?~price=39;pool=22;location=20;star rating=7;includes breakfast=5;clean=3;vacancy=3
t8381~Which type of professional would you least like to get into an argument with, because you'd never win?~lawyer=42;boxer=17;politician=16;police=14;therapist=4;judge=3
t8387~What Christmas "gift" can you give someone, without going shopping?~money=37;love=20;baked goods=13;card=11;gift card=8;hugs/kiss=8
t8388~Which activity would a celeb least like to be photographed doing?~eating=34;showing affection=25;picking nose=11;wearing swimsuit=9;drinking=9;sleeping=8
t8392~What do people bring back as a souvenir from Disney World?~mouse ears=41;t shirt=30;keychain=9;stuffed animal/doll=8;autograph=4
t8394~Where were you the last time you felt you'd been ripped off?~mall/dept store=36;grocery store=15;bank=11;mechanic=10;restaurant=10;movie theatre=9;gas station=7
t8418~We surveyed 100 men. Name something you've learned the hard way to never criticize a woman about.~her weight=45;her looks/hair=21;her clothes=9;her age=8;her cooking=7;way raises kids=2;her husband=2
t8428~What is your favorite part of a wedding?~reception=50;end=19;ceremony=13;kiss=11;bride's dress=4
t8432~What kids' toys do adults like to play with during the holidays?~videogames=41;rc cars=25;legos=12;trains=10;board games=7;puzzles=5
t8441~What weather condition might a meteorologist have trouble pronouncing?~tsunami=31;tornado=27;hurricane=26;typhoon=7;precipitation=7
t8460~We surveyed 100 women. Finish this sentence: A man doesn't have a chance with me if he doesn't have a...~job=42;personality=22;good heart/kind=10;car=9;bank account=7;brain=3
t8461~What do many new husbands promise they'll get their wives "someday"?~house=37;clothes=33;jewelry=19;car=5;furniture=3
t8462~What are common games to play at a family reunion?~horseshoes=30;cards/board game=18;volleyball=15;charades=12;baseball=10;bingo=10;tag=5
t8521~Give me a word for a part of the day.~morning=37;midday=21;afternoon=21;evening=5;lunchtime=5;night=4
t8522~Give me a man's name that is 4 letters long.~john=45;paul=14;mike=11;fred=10;mark=8;bill=7;dave=5
t8524~How can you tell that a dog is still a puppy?~small=29;energetic=24;chews=18;big paws=11;puppy's bark=9;not house trained=6
t8525~How can you tell the person you're talking to is not interested in listening?~not looking at you=41;yawning=30;fall asleep=16;rolling eyes=6;talking to someone else=5
t8534~If you were in an eating contest, tell me the food that would be hardest to eat without breaks for water.~bread=33;spicy food=26;crackers=16;peanut butter=9;cake/pie=8;pretzels=5
t8536~If your local gym was run by 5-year-olds, what classes would you take instead of pilates?~tag=31;dodge ball=21;jump rope=18;kickball=16;trampoline use=6;hopscotch=5
t8537~If you got a new puppy, name something you'd teach it.~sit=34;house training=20;fetch=19;roll over=16;don't bite/chew=5;stay=5
t8539~If you were turned into a dolphin, name something you'd have to learn how to do.~swim=41;breathe/blow hole=17;jump high=14;catch fish=12;balance ball on nose=9;speak dolphin=5
t8540~If a restaurant was going bankrupt, name something they might stop giving away free.~water=42;soda/coffee refills=18;bread=14;napkins=12;mints=7;meals/samples=4
t8542~Instead of getting a job, name something a person might do after college.~travel=35;get married=33;go back to school=12;move back home=8;party=5;join the military=3
t8545~If there was a gourmet cafe for dogs, which coffee flavors would likely be on the menu?~beef=43;milkbone=25;bacon=13;chicken=9;cat=8
t8546~If there was an airline called No Frills Air, name something they might not offer passengers.~meals=44;snacks=23;movies=14;drinks=10;pillows=5;phones=4
t8547~In a new house, what are the first things you unpack because you're sure to need them right away?~coffeepot/dishes=33;clothes/pajamas=28;food=12;toilet paper=9;toothbrush/soap=9;bedding=7
t8548~If you went on a camping trip by yourself, what might you spend the week doing?~fishing=34;sleeping=25;reading=17;hiking=10;relaxing=5;hunting=3;eating=3
t8549~If you moved to England, name something that would take some getting used to.~british accent=43;weather=18;driving on other side=17;culture=12;time difference=4
t8550~If you're a parent, name something you think about when picking a new home.~schools=47;yard=23;bedrooms/bathrooms=13;neighborhood/kids=10;near playground=4
t8551~If a man is trying to get a date with a woman, what might he do in order to woo her?~send flowers=42;buy her a drink=16;compliment her=16;flirt=12;pickup line=9
t8552~If you could choose your neighbors, which trait would you look for?~quiet=40;friendly=36;trustworthy=9;clean=8;attractive=3
t8554~If someone hates to cook, name a dinner that they probably eat often.~pizza=28;noodles=26;tv dinner=14;fast food=12;soup=8;sandwich=6
t8557~If Madonna were to make a snowman, name something she might put on it.~pointy bra=52;top hat=13;jewelry=8;a cross=8;dress=7;a wig=7;makeup=5
t8558~If you could be a rock star for one night, what's the first thing you'd want to do?~perform at concert=34;throw a party=27;spend money=16;travel=8;get dates=7;get a paycheck=4
t8561~In the Bible, name a creature Noah would have had the hardest time capturing two of for his ark.~elephant=31;lion/big cats=27;snake=15;birds=11;shark=8;whales=5
t8562~Instead of courage or a brain, what quality would you ask the Wizard of Oz for?~love=30;strength=26;beauty=24;wisdom=12;kindness=5
t8571~If a man got dressed in the dark, name something of his wife's he might put on by mistake.~underwear=49;socks=16;shirt=15;pants=11;pantyhose=2
t8586~If a millionaire loses his money, name something else he might lose.~mate/family=30;mind/sanity=29;house=17;dignity/respect=12;friends=3;the limo=2
t8589~If you couldn't be smart, what would you prefer to be?~beautiful=52;rich=32;athletic=6;strong=5;wise=5
t8592~Name something a magician might remove from audience members without them ever knowing it was gone.~money=29;watch=26;wallet/purse=14;handkerchief=12;necklace=8;ring=6;earrings=5
t8594~Name something you might see a picture of on a postcard from Hawaii.~palm trees=29;beach=27;water=17;hawaiian woman=15;volcano=7
t8600~Name something teenagers do that they'll kick themselves for later in life.~drink/smoke=28;bad grades=20;put off college=14;drop out=14;date too soon=12;get a tattoo=9
t8605~Name something kids might put on their face that is hard to wash off.~paint=51;marker=32;makeup=6;glue=3;candy=3;dirt=3
t8607~Name something you'd need if you wanted to look like the grim reaper.~black hood & cape=43;sickle=20;skeleton=13;mask=11;makeup=8
t8608~Name something a first-time parent would need to do before the baby was born.~buy a crib=39;buy clothes=23;buy diapers=21;baby shower=7;parenting classes=5
t8609~Name something you often feel sleepy while doing.~reading=48;driving=27;watching tv=10;working=5;homework=4;eating=3
t8611~Name something a kid picks up from school.~illness=34;profane language=28;homework=25;books=7;head lice=6
t8612~Name a good place to spend the day when it's raining outside.~home=37;movie theatre=28;mall=17;library=11;museum=3;gym=3
t8624~Name a foreign language that is not usually offered in high school.~japanese=29;chinese=23;latin=21;russian=18;german=9
t8627~Name something that has the word "pop" in it.~popcorn=37;soda pop=25;pop tart=12;popsicle=9;popular=6;pop goes the weasel=5
t8629~Name something that can make an ordinary dinner romantic.~candles/lighting=35;wine=28;flowers=21;music=9;chocolates=3
t8631~Name a door that you'd hate to leave unlocked accidentally.~front door=37;car door=35;bathroom door=13;safe=7;pet=5
t8632~Name something men in fairy tales fight against that real men don't.~dragon=42;ogre=24;witch=13;monster=8;beast=5;troll=3
t8634~Name a job you'd accept just to get access to the "company car."~car sales=35;limo driver=25;police=18;delivery person=9;taxi=8;racecar driver=3
t8635~Name a public place where even an adult can get lost easily.~mall=45;amusement park=22;park=10;fair=6;parking garage=5;airport=4;zoo=4
t8636~Name something you're hoping is fake at a Halloween party because you'd be afraid of a real one.~ghost=30;monster=21;witch=15;vampire=15;spider=10;bat=6
t8637~Name something that gets thrown.~ball=44;frisbee=26;game/contest=8;darts=7;tantrum=6;party=6
t8640~Name something your child knows about you that you hope she's not telling strangers.~age=42;weight=26;address=12;phone number=6;income=4;drinking habits=3;sleep naked=3
t8641~Name someone who you wish didn't have your address.~ex=29;bill collector=26;boss=16;the police=11;irs=9;in-laws=6
t8642~Name something that kids promise their parents they'll do if they're allowed to borrow the family car.~chores=29;drive carefully=27;fill it up=25;make curfew=11;wash it=6
t8646~Name something on a car that lets you know the owner takes a lot of pride in their ride.~rims/wheels=28;shine=27;paint job=23;bumper sticker=8;spoiler=6;seat covers=3;vanity plate=3
t8648~Name something embarrassing that can happen if you laugh too hard.~pass gas=37;wet pants=30;snort=13;choke=6;cry=6;nose runs=3;spit=3
t8649~Name a complaint an astronaut might have about living on the space station.~bad food=40;lonely=18;no gravity=15;no bathroom=11;no fresh air=5;cramped=5;it's cold=4
t8650~Name something you might find in the Godfather's basement.~bodies=39;guns=21;money=17;wine=7;horse's head=5;jimmy hoffa=4
t8652~Name a dessert that's made with chocolate.~cake=32;mousse=21;pudding=15;brownies=10;ice cream=8;candy=3;donuts=3
t8654~Name someone who's known for inventing something.~albert einstein=32;thomas edison=32;ben franklin=18;alexander graham bell=13;eli whitney=3
t8656~Name something that spies in movies always carry.~weapon=34;binoculars=20;camera=18;phone=9;magnifying glass=8;briefcase=4;flashlight=4
t8660~Name a flavor of pudding.~chocolate=40;vanilla=20;tapioca=11;banana=10;butterscotch=6;lemon=5;pistachio=4
t8661~Name something that supermodels would rather do without.~food/diet food=38;high heels=18;cameras=16;makeup=13;flaws=9
t8665~Name a place you may keep your keys while swimming.~locker=47;beach bag=12;purse=12;pocket=9;cars=6;shoes=5;towel=5
t8666~Name someone famous who wore a cape but was not a superhero.~dracula=51;zorro=28;elvis presley=7;sherlock holmes=7;pope=5
t8674~Name an occupation where you often see people with stiff, hairsprayed hair.~model=33;hair stylist=26;actor=22;rock star=8;food server=7;news anchor=3
t8675~Name a school subject that people often become bad at in adulthood.~math=35;english/spelling=21;history=20;science=12;geography=5;physical fitness=3;foreign language=3
t8677~Name something people like to listen to music while doing.~cleaning=21;exercising=18;studying=18;gardening=12;eating=10;dancing=8;driving=8
t8678~Name a piece of protective gear that only a real klutz would consider wearing while walking.~helmet=43;knee pads=18;protective cup=13;elbow pads=10;goggles=10;gloves=4
t8679~Name a type of person that wears a name tag.~store clerks=24;waitress=22;doctor=16;police officer=16;nurse=11;teacher=3
t8682~Name a way to get down from a tall building.~jump=32;elevator=28;ladder=19;stairs=8;scale it=6
t8684~Name a piece of equipment many bikers don't use but ought to.~helmet=51;knee pads=18;gloves=12;horn=8;brakes=5;reflective light/tape=3
t8685~Name something you hear cops say in a police movie.~freeze=31;put your hands up=19;right/remain silent=17;under arrest=14;drop your weapon=8;book em=6;ten four=5
t8687~Name something most people try at least once in their life.~drinking=20;smoking=19;sky diving=18;sushi=16;riding in airplane=14;marriage=10
t8688~Name one word you'd see on the cover of a women's magazine but probably not on a magazine for men.~sexy/hot=33;makeup=25;diet=24;fashion=8;love=7
t8689~Name something you might pay extra for when you get your car washed.~wax=48;vacuum=37;detailing=6;dry car=3;polish=3
t8690~Name a food item a restaurant might offer as "all-you-can-eat."~chicken=32;salad bar=26;shrimp=21;crab legs=7;pasta=6
t8692~Name something everyone says they're good at in a job interview, even if it's a lie.~computers=31;people skills=29;punctuality=17;multitasking=15;organization=5
t8697~Name something you're better off spending too much money on than too little.~car=35;house/home repair=23;food=20;gifts=11;insurance=9
t8698~Name something you wouldn't want to lose on the dance floor.~top/bottoms=33;jewelry=26;shoes=15;money=7;cell phone=7;keys=4;balance=3
t8706~Name something you hate to find when you open your freezer.~no food=36;spoiled food=24;frost=11;empty ice tray=10;food is thawed=9;exploded can=7
t8708~Name a kind of event a child in a large family might have to go to a lot.~birthday parties=30;sporting events=23;graduations=10;family reunions=10;weddings=9;recitals/plays=6;church=5
t8709~Name a chore people do most often.~wash dishes=42;laundry=16;vacuum=12;cook=9;sweep=7;clean bathroom=6
t8712~Name something you might know your partner's password for.~e mail=40;computer=23;bank account=20;credit card=7;voice mail=4
t8714~Name something parents let their kids do in the past, that would make them seem like bad parents today.~no seatbelt=33;unsupervised play=24;no bike helmet=22;walk to school=11;sit in front seat=8
t8715~Name something you have in your house that you also have in your car.~radio=26;phone=20;dvd player=10;cd player=10;windows=9;air conditioner=9;doors=8
t8720~Name a breed of dog that might be used as a guard dog.~german shepherd=36;pit bull=23;doberman pinscher=20;rottweiler=8;bulldog=5
t8721~Name something that's more important to a teenager than to an adult.~friends/popularity=43;clothes=14;talking on phone=13;car/driving=11;music=8;dating=5
t8722~Name a game that you see people playing in the park.~frisbee=37;baseball=20;football=11;tag=10;chess=9;basketball=6;soccer=5
t8724~Name something in your home you probably turn on every day.~television=49;lights=34;water=5;stove=5;microwave=3;radio=2;dishwasher=2
t8726~Name a place where you see a scale.~doctor's office=27;gym=26;fish market=19;bathroom=14;truck stop=6;butcher/deli=5
t8728~Name something you'd find in a hearty stew.~beef/meat=35;potatoes=29;carrots=17;beans=8;onions=7;peas=3
t8729~Name something a cheerleader has lots of.~energy=37;pom pom=25;spirit=24;cheers=5;hair=2
t8730~Name an animal in a pet store that probably wouldn't attack someone.~goldfish=42;kitten=14;bunny=12;hamster=10;turtle=8;gerbil=6
t8732~Name a game that would be inappropriate at a company party.~spin the bottle=41;strip poker=32;twister=11;truth or dare=11;beer pong=3
t8734~Name something the world's dumbest bank robber might leave at the scene of the crime.~the loot=33;id=22;fingerprints=20;wallet=14;his gun=5
t8736~Name a food that can be molded into a shape.~jello=47;dough=28;cheese=9;meatloaf=5;mashed potatoes=5
t8737~Name a place of business that you would not return to after only one bad customer service experience.~restaurant=41;bank=21;hair salon=10;doctor=10;store=9;hotel=7
t8745~Name one of baby's "firsts" that people write down.~word=41;steps=31;tooth=16;smile=8;haircut=3
t8749~Name something that grows on trees, but isn't fruit.~leaves=49;nuts=25;flowers=10;acorn=8;money=4;pine cones=3
t8752~Name something a ballet dancer has that most people do not.~tutu=29;ballet shoes=25;balance/poise=17;strong legs=14;talent=7;callused feet=5
t8755~Name a way you know your teacher is having a bad day.~yells a lot=36;grumpy=22;extra homework=19;gives punishments=16;facial expression=3
t8756~Name a really long movie.~titanic=43;lord of the rings=19;gone with the wind=15;harry potter=10;king kong=7;dances with wolves=4
t8760~Name something a mother-to-be might ask her friends' advice on before the baby is born.~names=31;feeding=26;labor pain=15;potty training=10;must have items=9;sleeping schedule=7
t8762~Name something people decorate with in winter to get in the holiday spirit.~lights=43;fake snow=26;pine/trees=13;tinsel/garland=7;wreath/mistletoe=5;candles=4
t8767~Name a place where you would find an usher.~place of worship=30;wedding=26;movie theatre=22;funeral=13;concert=7
t8768~Name something you need in order to get a great job.~resume=34;education=30;experience=13;good looks=8;personality=5;intelligence=3;connections=3
t8770~Name a sport that can only be played in the winter.~ice hockey=34;skiing=30;ice skating=15;snowboarding=13;bobsledding=6
t8772~Name something you'd eat a lot of if you needed to gain a quick 10 pounds.~candy bar=26;potato chips=15;potatoes=15;fast food=14;ice cream=12;bread=10
t8774~Name something people do in Hawaii that they don't do in Alaska in the winter.~surf=27;swim=25;sun bathe=23;wear bathing suits=7;hula dance=6;skinny dip=5
t8776~Name a drink that tastes disgusting when it's warm.~beer=35;milk=26;soda=14;coffee=13;milkshake=8;juice=4
t8779~Name a reason why another driver may flash their headlights at you.~police ahead=38;driving too slow=23;lights off/on=20;brights on=9;deer/animal in the road=7
t8780~Name a place that single people travel to for its party atmosphere.~las vegas=41;cancun=26;new orleans=14;new york=8;amsterdam=4;los angeles=3
t8782~Name something twins might always share.~looks=40;parents=27;birthday=24;genes=5;last name=3
t8786~Name something that people put behind their ears.~pen/pencil=50;hair=21;glasses=8;perfume=6;earrings=6;cigarette=2
t8788~Name something of her child's that a mom would save forever.~lock of baby hair=40;photos=27;baby teeth=18;clothes=5;blanket=5;artwork=3
t8790~Name something you can't do in a home gym that you can do in a real gym.~swim=40;run track=33;sauna=8;lift weights=6;socialize=5
t8792~Name something that could ruin a romantic dinner.~passing gas=21;fight=19;bad food=18;phone call=16;kids=15;getting sick=9
t8798~Name a fairy tale character whose name would cause her to stand out in the real world.~cinderella=37;snow white=24;little red riding hood=19;rapunzel=5;goldilocks=4;sleeping beauty=3
t8800~Name something that probably drops in sales in the winter.~swimsuit=35;summer clothing=18;pool equipment=16;lawn care=13;ice cream=6;air conditioner=5
t8808~Name something a clown might be carrying.~balloons=28;pie=21;flowers=14;horn=12;ball=11;umbrella=9;handkerchief=4
t8815~Name a reason why you don't answer the phone when you're home.~don't want to talk=33;sleeping=31;busy=16;telemarketer=7;in the shower=7
t8816~Name a famous character who is never seen without his mask.~batman=33;spiderman=21;zorro=20;jason voorhees=14;lone ranger=6;the mask=3
t8817~Name something you do to your lawn that you would never do to your wall-to-wall carpet.~water it=39;cut it=36;fertilize it=13;plant flowers=4;rake it=2
t8819~Name a reason a kid might get sent home from school.~got in a fight=35;being sick=21;talk back to teacher=16;bring a weapon=9;swearing=7;smoking=4
t8827~Name an animal character that talks in the movies.~bugs bunny=25;babe=22;mickey mouse=19;kermit the frog=10;daffy duck=8;porky pig=6;donald duck=5
t8831~Name something you would need if you were putting on a rock concert.~band=26;stage=19;amplifiers=15;speakers=14;guitar=10;fans=7;ear plugs=5
t8832~Name something that used to be sold door-to-door.~vacuums=23;book=17;magazines=14;cosmetics=14;cookies=11;insurance=10;fuller brushes=6
t8838~Name a type of magazine that you'd be surprised to see a supermodel browsing through.~sports=26;car=19;cooking=18;men's mag=13;news/politics=11;hunting/fishing=7
t8846~Name a place where you'd find colorful neon lights.~las vegas=23;theater=19;times square=18;bar=16;store=11;motel=8;theme park=5
t8847~Name a drink that often comes with a spoon.~milkshake=33;coffee=28;tea=24;hot chocolate=8;root beer float=3;slush/smoothie=3
t8848~Name a reason why your kid's teacher might call from school.~sick=51;bad behavior=17;bad grades=13;fight=11;skipping class=6
t8850~Name something you buy to go with a guitar.~pick=32;case=28;strings=18;amp=16;sheet music=6
t8852~Name a reason why teenagers want to get older.~drive=36;drink=33;move out=12;date=6;get a job=3;no curfew=3
t8857~Name something a flight attendant sees every day.~passengers=40;planes=16;clouds=12;pilot=9;sky=9;in flight movie=4;safety movie=2
t8859~Name an event that takes place at a church.~wedding=46;prayer service=15;baptism=12;bible studies=10;holy communion=5;concert=4
t8860~Name something important that you're careful not to misplace when you move.~keys=42;passport=25;wallet/money=18;jewelry=8;phone=5
t8865~Name a messy food you can tell a kid has been eating.~spaghetti=30;ice cream=28;chocolate=23;pizza=10;cake=6
t8867~Name a common sickness that kids seem to get more often than adults.~cold=32;flu=30;chicken pox=28;ear infection=5;strep throat=3
t8868~Name something in your house you wish were just a little bit bigger.~tv=30;bathroom=22;bed=13;kitchen=10;closets=9;bedroom=6;backyard=3
t8872~Name an accent that many Americans consider sexy.~french=34;italian=20;spanish=17;british=17;southern=4;australian=3;irish=3
t8874~Name a profession where neatness counts.~doctor/nurse=35;maid=23;teacher=16;secretary=14;accountant/banker=9
t8881~Name something people wear that has their company logo on it.~shirt=40;hat=38;jacket=10;uniform=7;badge=3
t8882~Name a measurement a man probably doesn't know about his wife's body.~her waist=33;bust=30;her hips=10;her weight=7;butt size=7;feet size=6
t8885~Name a Halloween costume adults wear to look sexy.~nurse=34;maid=21;devil=17;cat=11;witch=9;vampire=4;cop=3
t8886~Name a modern device that older people have trouble using.~computer=46;video player=21;hearing aid=11;microwave=8;telephone=5;remote control=2
t8891~Name a kind of drink you wouldn't want to have spilled on you.~wine=36;coffee=35;beer=13;juice=8;milk=5
t8892~Name a color most people wouldn't want to paint their house.~black=27;pink=23;purple=22;orange=9;red=7;white=4;green=2
t8894~Name an occasion that it would not be fashionable to arrive late to.~wedding=42;funeral=30;work/meeting=13;job interview=7;court=5
t8895~Name a hobby or activity in which you'd love to get lessons from a pro.~golf=44;tennis=19;piano=10;football=8;playing guitar=6;dancing=6;singing=4
t8897~Name something that might be advertised on the bulletin board at a college.~roommate wanted=27;jobs=26;books=13;lecture=10;concert=8;classes=4;tutoring=4
t8898~Name something you might see in a museum about the Old West.~gun=31;pictures=24;covered wagon=16;stagecoach=14;buffalo=12
t8899~Name something a mom says that her kids pretend not to hear.~clean your room=43;go to bed=18;do your homework=12;eat your vegetables=8;be quiet=7;their name=4;no=3
t8901~Name something about a teddy bear that's different from a real bear.~huggable=29;stuffed=19;smaller=16;softer=12;no teeth=10;safe=7
t8904~Name a type of business that you can smell before you see it.~bakery=34;restaurant=30;fish market=13;sewage treatment=9;coffee shop=6;florist=5
t8905~Name something you might see at a bus stop.~people=37;bench=23;bus=13;bus signs=10;bus schedule=8;poster=6
t8907~Name a food that's noisy when people eat it.~chips=44;popcorn=23;celery=10;carrots=9;apple=8;cereal=5
t8908~Name the best place to be on a winter night.~near the fireplace=37;home=28;in a warm bed=14;in a warm place=5;mountains=5;cozy cottage=4
t8910~Name someplace that kids need their parents to drive them.~school=41;the mall=20;the movies=15;clubs/practice=12;friend's/party=10
t8911~Name an occupation that might get tired of wearing the same thing every day.~nurse=33;doctor=26;police officer=21;food server=13;mail carrier=4
t8912~Name some leisure activity you often spend more time doing than you originally expected to.~reading=31;watching tv=18;sleeping=15;golfing=9;swimming=9;shopping=8;using a computer=6
t8914~Name an activity that could be rained out.~sports event=45;picnic=34;wedding=10;concert=7;barbeque=3
t8918~Name a common potato chip flavor.~barbecue=45;sour cream/onion=14;salt and vinegar=12;plain=11;cheddar=11;ranch=6
t8920~Name a Halloween costume people wear if they don't want to go all out.~ghost=50;witch=36;pumpkin=5;vampire=4;pajamas=3
t8922~Name something you'd hate for your doctor to forget before operating on you.~anesthetic=42;wash hands=27;my name=7;procedure=6;rubber gloves=5;drugs=5
t8924~Name something that will make a person age faster.~smoking=44;sunbathing=23;drinking=16;lack of sleep=8;stress=5
t8928~Name an animal with a fluffy tail.~rabbit=41;cat=19;squirrel=14;husky/dog=12;fox=7;skunk=4
t8931~Name something that might have nuts in it.~candy=33;cookies=21;brownies=18;pies=15;cake=9
t8932~Name a food you cook for which you don't need to read a recipe.~eggs=34;rice=19;mac and cheese=11;soup=10;spaghetti=10;frozen pizza=8;cookies=6
t8934~Name something contagious that kids sometimes catch, but adults seldom do.~chicken pox=38;cold=32;measles=13;lice=7;mumps=5;pink eye=3
t8935~Name something on a baby that might be described as "chubby."~cheeks=48;legs=32;belly=7;arms=5;hands=3;feet=3
t8936~Name something that only a nosy person would look through.~your windows=24;your diary/journal=20;medicine cabinet/closet=19;your purse=15;your mail=11;cell phone records=4;your trash=3
t8939~Name a place where you might see lots of minivans in the parking lot.~school=28;mall=26;sports game=21;park=12;car dealership=6;grocery store=5
t8940~Name your favorite filling in a Valentine's Day chocolate.~caramel=31;cherry=30;strawberry=13;chocolate creme=13;nut=4;peanut butter=3;vanilla=3
t8942~Name something Hawaiians do to celebrate winter.~lu'au=30;dance=28;surf=14;party=11;decorate=8;swim=3
t8944~Name a kitchen appliance that is hardest to clean.~stove/oven=45;blender=16;refrigerator=11;microwave=10;toaster=8;coffee maker=7
t8945~Name something that people have a desire to smash.~pumpkin=33;glass=28;bugs=13;cans=10;potatoes=5;eggs=4
t8946~Name something people go to that might be sold out.~concert=47;movies=25;sports event=11;theater=9;musical=3
t8951~Name something a man might put in his hair.~gel=42;mousse=24;grease=10;shampoo=7;hair spray=7;dye=5;oil=3;texturizer=2
t8952~Name something you expect to see when you watch the Academy Awards.~movie stars=26;designer clothes=18;acceptance speeches=15;red carpet=12;fans=10;bad dance numbers=6;musicians=5
t8955~Name something you may do if you were trying to woo a cowboy.~ride a horse=33;ride in rodeo=24;wear boots=13;lasso him=12;use cowboy slang=8;wear cowboy hat=5
t8958~Name a jelly bean flavor.~cherry=26;licorice=24;lemon=11;strawberry=11;orange=7;grape=7;watermelon=6
t8959~Name a language spoken in Europe.~french=49;english=21;spanish=11;german=9;italian=6
t8960~Name a place in your house that you don't bother decorating.~bathroom=31;closet=25;basement=19;garage=12;laundry room=5;attic=4
t8961~Name something that grows without being watered.~hair=28;weeds=25;cactus=19;people=17;nails=3
t8962~Name something Boy Scouts and Girl Scouts both learn to do.~start fire=38;door to door sales=27;camp=24;community service=6;first aid=3
t8965~Name a word men use to mean friend.~buddy=40;bro=23;pal=16;dude=7;mate=5;chum=4
t8967~Name something you use to cover up bad smells in your house.~air freshener=48;candles=38;perfume=6;incense=3;baking soda=3
t8969~Name something you see a lot of when you look out the window on a long car ride.~trees=41;vehicles=26;fields=9;cows=8;road=6;billboards=4;mountains=3
t8971~Name something you'd be turned off to hear your date bragging about.~their wealth=38;their conquests=34;their looks=10;their job=5;their education=3;their car=3
t8975~Name something a pro athlete might do to prepare for a game.~stretch=42;warm up=35;meditate=9;eat well=4;plenty of sleep=4
t8976~Name something that Godzilla would crush at Disney World.~bambi=30;mickey mouse=25;castle=15;people=10;epcot center=9;space mountain=5;tea cups=5
t8979~Name something an impatient person might do while waiting in line.~complain=27;tap foot=25;yell=14;bite nails=12;swear=9;sigh/moan=6
t8980~Name something you don't want the person next to you to do while you're eating.~pass gas=28;sneeze=22;smoke=19;blow nose=15;cough=8
t9117~Name something that would make you freak out if you lost it.~wallet=28;wedding rings=20;cell phone=18;keys=14;money=11;child=9
t9118~Name a measuring device.~ruler=33;measuring cup=26;tape measure=19;measuring spoon=10;yard stick=9
t9122~Name something that might be described as steamy.~romance=33;shower=32;sauna=16;movies=12;vegetables=7
t9124~Name something a teenager might use to cover a hickey on their neck.~makeup=48;scarf=20;turtleneck=19;band-aid=9;collar=3
t9125~Name something a man owns that he might try to bet in a big poker game.~watch/jewelry=48;car=31;house=11;money=4;the farm=2;playstation=2
t9130~Name something that might have a cherry on or in it.~ice cream sundae=44;cherry pie=17;drink=13;yogurt=9;chocolate covered=7;cake=6;cherries jubilee=4
t9132~Name something in a restaurant that had better not be dirty, or you'll get up and leave.~utensils=33;dishware=30;table=10;chef=8;kitchen=6;food=5;washroom=4
t9141~Name something you only use in the summer.~swimsuit=36;swimming pool=22;sunscreen=20;air conditioner=16;grill=6
t9142~Name a sport where you see players behaving badly.~hockey=52;basketball=23;football=10;baseball=6;soccer=5;wrestling=2
t9152~Name something you might see at Hogwarts.~harry potter=31;ghosts=20;wizards=19;magic=12;wands=10;owls=8
t9157~Name a reason why a person might wear a hat.~bad hair day=33;cold weather=26;bald=21;block sun=15;rain=5
t9170~Name something a student probably would not want to attempt the first day of driving school.~parallel parking=44;speeding=15;highway=13;u-turn=11;driving=8;reversing=4
t9175~Name something that gets carved.~pumpkins=30;turkey=25;wood=14;initials=13;stone=4;ice=4;roast=2
t9176~Name a pet some people keep that others would try to kill if they saw it in their house.~snakes=30;rats=25;mice=24;cat=6;lizard=5;piranha=5;pigs=2
t9182~Name something you look for in a potential spouse.~trustworthy=30;sense of humor=17;kindness=13;loving=12;personality=9;money=8;looks=6;profession=5
t9186~Name a popular tattoo that you'd be shocked to see on a tough mob boss.~heart=40;flower=24;mom=16;butterfly=10;angel=6;fairy=3
t9196~Name a reason a person might call into a radio show.~make request=25;for prizes=24;for tickets=22;win money=14;contest=9;dedication=4;desperate=2
t9204~Name a popular dish made with ground meat.~meatloaf=38;spaghetti=28;taco=17;sloppy joes=10;hamburgers=7
t9206~Name something you have to watch out for when you're walking down the street.~people/muggers=29;cars/traffic=26;dog poop=15;potholes/cracks=13;dogs/animals=12
t9214~Name something people bungee jump off of.~bridge=51;cliffs=23;buildings=9;mountain=7;tower=6
t9218~Name an instance where two macho men might hug one another.~sporting event=34;wedding=23;family reunion=20;funeral=14;new father=8
t9219~Name something that mothers pass down to their daughters.~jewelry=37;advice/wisdom=25;clothes=14;looks/genes=12;cooking/recipes=5
t9237~Name a reason you get butterflies in your stomach.~wedding=36;going on a date=30;job interview=17;public speaking=12;roller coaster=5
t9251~Name a wild animal found in the U.S.~bears=38;wolves=25;mountain lions=18;deer=11;foxes=8
t9252~Name a genre of music you think a pirate might like.~hip hop=37;rock and roll=29;country=11;jazz=11;pop=7;heavy metal=5
t9258~Name a public place where only the world's least romantic guy would propose.~restroom=42;bar=24;library=9;fast food restaurant=9;workplace=5;mall=5;sports game=4
t9274~Name something you might have on your lap.~children=31;laptop=22;dogs=19;cats=15;napkins=8;blankets=5
t9284~Name an excuse a husband gives for not going with his wife to church.~too tired=34;watching sports=28;sick/in pain=22;work around home=6;not religious=2;church is boring=2
t9292~Name something that some people are afraid to ride on or in.~airplane=44;motorcycle=21;roller coaster=16;horse=4;boat=4;elevator=3
t9294~Name a public place where it's ok to scream.~amusement park=31;rock concert=24;playground=18;movie theater=17;sports event=5;spookhouse=3
t9296~Name a trick that people teach their pets.~sit=44;roll over=22;fetch=11;shake=11;stay=5;play dead=4
t9299~Name an animal that appears in a lot of fairy tales.~horses=27;wolves=21;dragons=18;rabbits=17;mice=12;bears=5
t9308~Name something that has a needle.~sewing machine=47;syringe=21;record player=14;tattoo machine=9;speedometer=4;tree=3
t9312~Name something you'd find on a person's arm.~watch=49;tattoo=23;hair=16;sleeve=3;bracelet=2;freckles=2
t9315~Name an insect most people find harmless.~ants=48;fly=20;ladybug=18;roly poly=4;caterpillar=2;daddy longlegs=2;butterfly=2;earthworm=2
t9320~Name something you might take mountain climbing.~rope=47;water=25;backpack=13;boots=9;first aid kit=6
t9321~Name a kid's game that an over-caffeinated teacher might be tempted to join at recess.~tag=34;kick ball=27;monkey bars=16;swings=15;jump rope=8
t9322~Name something you might freeze.~water=38;meat=28;ice cream=19;popsicle=5;drinks=5;leftovers=4
t9329~Name one of the basic necessities of life.~food=46;water=24;air=11;love=6;shelter=5;health=3
t9331~Name something you fill with air.~balloons=51;tires=28;lungs=9;air mattress=7;basketball=5
t9332~Name an animal whose legs you eat.~chicken=47;frog=23;lamb=9;pig=7;turkey=5;rabbit=3;crab=3
t9334~Name something you might see in the Macy's Thanksgiving Day Parade.~floats=42;santa=34;turkey=11;balloons=8;marching band=5
t9337~Name something that makes people sneeze.~pepper=52;pollen=30;dust=6;ragweed=3;colds=2
t9341~Name something that a rich kid might brag about to his schoolmates.~car=40;money=33;house=6;clothing=6;toys=4;rich parents=3
t9345~Name something you can read from.~book=51;e reader=16;dictionary=13;computer=10;ipad=5;phone=5
t9350~Name something you'd get a dirty look for doing in the movie theater.~talking=40;smooching=36;texting=10;flatulence=8;snoring=3
t9367~Name something a guy might rent for a special date.~limo=46;car=26;tuxedo=17;hotel room=4;spa=2
t9375~Name something people use to carry water.~bucket=42;canteen=16;thermos=15;jug=13;bottle=6;pitcher=4;glass=2
t9376~Name something that's routinely done to a person when he's arrested.~handcuffed=38;read rights=36;fingerprinted=10;mug shot=6;questioned=4
t9377~Name something a farmer might be embarrassed to say he doesn't know how to do.~milk cow=37;plant=31;drive tractor=13;fix tractor=3;use computer=2;read=2;ride horse=2;mow lawn=2
t9380~Name something that begins with "The Real..."~world=47;mccoy=21;deal=12;thing=11;life=2;steele=2
t9381~Name something you never forget how to do.~ride a bike=34;tie shoes=28;drive=16;walk=9;cook=7;talk=6
t9397~Name something people use to foretell the future.~crystal ball=41;tarot cards=21;fortune teller=15;horoscope=11;ouija board=5
t9398~Name something you wear that you don't replace or buy new very often.~coat=32;shoes=26;underwear=21;jewelry=10;glasses=6;jeans=4
t9399~Name something a high school student might do in gym class.~run=48;push-ups=18;rope climbing=15;jumping jacks=11;sit-ups=8
t9409~Name something that people soak.~feet/themselves=49;clothes/laundry=39;dishes=5;dentures=4;beans=2
t9411~Name a part of the body you'd be shocked to hear your grandmother got pierced.~bellybutton=35;bosom=23;nose=15;tongue=11;ears=9
t9418~Name a short phrase that begins with "hang."~hang ten=21;hang out=18;hangman=17;hangover=14;hang loose=9;hang on=8;hang in there=8
t9424~Name something you might accidentally leave on all night.~television=37;lights=27;oven=18;computer=12;contact lenses=6
t9426~Name your favorite thing to do at parties.~dance=45;socialize=21;drink=18;eat=8;sing=6
t9432~Name something belonging to their children that all parents are sometimes tempted to look through.~diary/journal=50;dresser/drawers=17;backpack/bookbag=12;their bedroom=8;wallet/purse=5
t9442~Name something you put on top of ice cream.~chocolate syrup=50;sprinkles=16;cherries=10;nuts=10;whipped cream=9;caramel=5
t9448~Name something you wipe.~buttocks=23;runny nose=22;kitchen table=17;your face=15;countertop=9;windows=8;tears=6
t9449~Name something that bothers airline passengers the most.~waiting=23;baby=23;seating=19;passengers=16;security=7;turbulence=4
t9452~Name something you do when your zipper gets stuck.~unstick it=49;swear=22;scream=12;change pants=5;panic=3;cover with a sweater=3
t9455~Name something that might put a kid on Santa's naughty list.~swearing=31;bad grades=26;fighting=20;stealing=14;bullying=9
t9457~Name a public place you might see someone snoring.~church=23;movie theater=18;airport=18;bus=16;libraries=11;hospital=7
t9467~Name a profession that is very stressful.~doctor=38;lawyer=19;teacher=16;police officer=12;nurse=8;customer service=7
t9468~Name an activity you do in the summer that is harder to do with a baby.~swimming=47;go to the beach=14;camping=11;traveling=9;hiking=8;jogging=6;surfing=5
t9469~Name a dance that is no longer hip.~the twist=45;waltz=18;the macarena=14;disco=12;jitterbug=6;electric slide=5
t9472~Name a place where you get news that's not exactly reliable.~tabloids=25;tv=22;internet=19;work=16;newspaper=10;friends=7
t9479~Name a place people drag themselves to because they think it's good for them.~to church=42;to the gym=31;movies/theater=7;doctor's/hospital=7;to a spa=4;the dentist's=4
t9482~Name something that might live in a crypt.~mummy=37;vampire=21;zombie=11;skeleton=9;bats=7;crypt keeper=6;ghost=5;spider=4
t9492~Name something you might donate.~money=35;clothes=33;blood=15;kidney=7;heart=3
t9502~Name something kids buy at a college campus store.~books=49;clothes=16;pen=11;paper=9;notebooks=6;book bag=4
t9506~Name a word or phrase used to start a toast.~attention=33;cheers=31;congratulations=16;excuse me=11;ladies and gentlemen=9
t9509~Name something people bring to a wedding.~gifts=37;camera=27;confetti=19;guest=12;cash=5
t9515~Name something you use every day.~toothbrush=39;bathroom=18;telephones=14;car=13;water=9;soap=7
t9516~Name a reason you might not answer the door if you were home.~use the bathroom=41;salesperson=20;jehovah's witness=18;sleeping=14;bill collector=7
t9518~Name a member of the British royal family.~queen elizabeth=30;prince charles=25;prince william=19;princess diana=13;prince harry=7;kate middleton=6
t9519~Name a place where it would be fun to play hide and seek, but where you aren't allowed to.~graveyard=26;shopping mall=24;church=21;schools=18;department store=11
t9522~Name a way in which parents spy on their teenagers.~room=30;emails=21;facebook=15;listen on phone=11;mobile phone=8;ask other people=6;webcam=4;baby monitor=3
t9535~Name a Caribbean island.~jamaica=43;bahamas=37;aruba=7;cuba=7;barbados=6
t9537~Name something a doctor does that a patient has to remain still for.~shot=23;check vitals=18;surgery=17;examination=17;x-rays=15;draw blood=5
t9544~Name a reason you'd congratulate someone.~married/engaged=27;job/promotion=25;birth of baby=21;graduation=12;won something=5;birthday=5
t9547~Name something you might replace after a divorce.~house=31;spouse=30;bed=22;car=11;furniture=6
t9555~Name something you may forget to turn off.~lights=37;oven=25;iron=21;television=11;heater=6
t9559~Name a food that goes off quickly.~milk=37;fish=13;chicken=10;meat=9;cheese=8;bread=7;banana=5;cream=5
t9561~Name a household chore you do standing up.~wash dishes=40;vacuuming=28;sweeping=14;mopping=7;ironing=6;cooking=5
t9567~Name a job that involves secrecy.~fbi agent=31;cia=28;lawyer=20;doctor=11;us president=9
t9570~Name something you do to pass time at work.~read=28;working=22;talk=19;internet=15;listen to music=9;text messages=7
t9572~Name something that's hidden that kids try to find.~presents=50;easter eggs=32;candy=10;cookies=2;money=2
t9578~Name something an obnoxious driver does.~cuts you off=27;obscene gesture=26;honks the horn=15;yells/hollers=7;weaves in and out=7;tail gates=6;speeds=5
t9588~Name something pirates may do when they are bored.~drink=36;sing=21;sleep=17;fight=14;play cards=12
t9594~Name a situation where you would use a map.~traveling=30;lost=27;driving=24;vacation=14;asking directions=5
t9597~Name something you would not want to happen while stuck in traffic.~need the bathroom=45;run out of gas=21;break down=18;car accident=11;flat tire=5
t9599~Now that phone booths are a thing of the past, what might Clark Kent go into to become Superman?~bathroom=52;dressing room/store=26;his car=9;subway=5;elevator=4;restaurant=3
t9604~Name something that you might find on your car windshield.~parking ticket=28;flyers/ads=22;bird droppings=16;windshield wipers=15;stickers/decals=8;insects=4
t9605~Name a title of royalty that is also a name for a dog.~prince=34;duke=23;king=17;princess=12;queen=6;duchess=5
t9606~Name something funny someone could do to ruin the family photo.~make funny face=40;stick tongue out=33;bunny ears=15;flip the bird=4;photobomb=4;costume=4
t9609~Name your favorite Beatles song.~hey jude=34;yellow submarine=27;let it be=17;yesterday=12;i want to hold your hand=10
t9620~Name an animal you might see if you visited the rain forest.~monkey=38;snake=29;parrot=20;frog=7;crocodile=6
t9621~Name an occupation in which you'd have to get used to kids being afraid of you.~clown=41;teacher=30;doctor=19;police=6;principal=4
t9626~Name something that makes a sound when you open it.~soft drink=48;car door=15;house door=10;canned food=9;refrigerator door=5;jack in the box=4;champagne=3;music box=2
t9629~Name something a construction worker often uses.~a hammer=42;hard hat=28;bulldozer=14;crane=9;drill=7
t9631~Name a job that requires using the telephone a lot.~sales=41;operator=31;receptionist=11;secretary=7;phone polling=2
t9632~Name something people do with their fingernails.~bite=35;paint=24;clip=19;polish=14;file=8
t9636~Name someone you would be embarrassed to curse in front of.~priest=42;parents=28;grandmother=19;teacher=6;a crush=5
t9637~Name a time that might be proudest moment in a person's life.~giving birth=38;graduation=37;marriage=15;new job=2;buying a house=2
t9642~Name something a woman does for beauty that a man also does.~haircut/styled=44;shaves=19;bathes/showers=14;gets facial/mask=8;uses face cream=5;manicure/pedicure=4
t9651~Name something you would expect to find in heaven.~angels=41;god=35;jesus=11;heavenly gates=8;family=5
t9660~Name something a diver might look for underwater.~marine animals=52;treasure=22;shells=10;missing person=8;sunken ship=5
t9674~Name something a child outgrows.~clothes=40;shoes=27;toys=17;being scared of the dark=9;bed wetting=6
t9688~Name something you bake.~cake=49;cookies=24;pie=12;brownies=8;bread=7
t9702~On a dating website, what activity do people often list as a pastime?~reading=45;sports=20;dancing=15;hiking=10;watching movies=5
t9722~Tell me a way that a babysitter knows the parents are nervous about leaving.~hesitate to leave=28;calling repeatedly=21;crying=19;lots of questions=12;leave phone numbers=10;lots of instructions=7
t9726~Tell me something you put in an emergency road kit.~flares=35;flashlight=33;first aid kit=12;blanket=6;car jack=5;water=5;jumper cables=4
t9731~Tell me something that can momentarily blind you.~sun=52;bright light=30;camera flash=11;pepper spray=4;love=3
t9736~Tell me who was at the door the last time you pretended not to be home.~salesperson=29;collections/landlord=19;parents/in laws=12;neighbor=12;cops=10;friend=10;postal worker=6
t9755~Tell me something a recipe instructs you to do that sounds violent.~beat=43;whip=31;pound=14;chop=4;mash=3;grind=3
t9761~Tell me a noise that would make you call the police.~gunshot=48;breaking glass=21;scream=19;car crash=6;explosion=3
t9762~Tell me a situation where it is difficult to keep your cool.~argument=31;long lines=22;car accident=17;traffic=14;break up=10;court=6
t9777~Tell me something that might distract you at work.~phone=28;coworkers=23;cute people=14;talking=14;internet=13;loud noise=8
t9788~What might you find out about a man that would make you think he wasn't ready to commit?~two timing=46;lives with parents=22;parties a lot=13;young=7;hung up on ex=5;no job=3
t9798~What might a health inspector find in a restaurant that causes it to get a poor score?~rodents=41;bugs/roaches=27;dirty dishes=16;mold=5;hair=5
t9802~Which color of car do you think gets pulled over most often?~red=49;black=28;white=11;silver=6;blue=3;green=3
t9807~Why would someone like Star Wars, but not Star Trek?~characters=40;more action=27;light sabers=13;prefer movies=11;special effects=7
t9808~Without yelling, how does a mime defend his position in an argument?~gesture=45;point finger=26;facial expression=13;battle=5;stomp=4
t9809~Which famous painter would you ask to paint your portrait?~picasso=49;van gogh=15;da vinci=12;monet=12;michelangelo=10
t9810~What topic would you see in a women's magazine that's never in a men's magazine?~makeup=37;period=29;fashion=12;cooking=10;pregnancy=10
t9811~Which spooky Halloween character would you hate to run into in a dark alley?~jason=35;dracula=23;ghost=15;witch=6;frankenstein=6;freddy krueger=6;zombie=5
t9814~What do some people refuse to go swimming without?~bathing suit=41;sunscreen=16;goggles=14;a swim cap=12;float/inner tube=7;life vest/floaties=5;a friend=5
t9816~What square object in your home could you not live without?~tv=37;computer=17;microwave=15;stove=14;table=12;washer=3
t9817~What kinds of clothes and accessories would you find in the closet of a truck driver?~trucker hat=39;jeans=22;flannel shirt=18;boots=9;t shirts=7;overalls=3
t9821~What do Santa Claus, the Easter Bunny, and the Tooth Fairy have in common?~some don't believe=33;special occasions=26;bring gifts=18;kids love them=13;visit at night=3
t9822~Where might you be if you're sitting in a cramped spot for a long time?~car=33;airplane=30;bus=19;train=5;church=4;jail=3;school=3
t9825~What might some women love more than their spouse?~children=36;money=23;shopping=12;shoes=9;pet=8;chocolate=4;jewelry=3
t9827~Who or what would you not want to meet in the middle of a hiking trail?~bear=51;snake=24;criminal=12;mountain lion=5;wolf=3;big foot=3
t9828~What item do people always keep inside their cars?~flashlight=30;map=18;umbrella=14;registration=13;sunglasses=11;tissues=8
t9829~What profession would you want your mate to have just because it'd be useful around the house?~plumber=27;carpenter=25;doctor=15;housekeeper=13;chef=7;electrician=5;mechanic=5
t9830~Which animal has the best chance of winning at the hurdles?~horse=32;kangaroo=27;cheetah=12;dog=10;giraffe=8;rabbit=5;gazelle=3
t9832~Which quality do you think a boss looks for first when hiring a new employee?~appearance=27;honesty=18;experience=14;personality=14;education=10;intelligence=9;confidence=5
t9834~What do college students do that annoys their professors the most?~talk=32;fall asleep=18;skip class=17;cheat=13;text message=9;arrive late=8;chew gum=3
t9836~What kind of bread would be horrible for making a sandwich?~banana=33;garlic=25;cinnamon raisin=19;cornbread=11;pumpkin/zucchini=6
t9838~Who do many celebrities thank after a win at an awards show?~god=51;fans=16;parents=15;partner=6;producer=5;director=3
t9840~Which kind of pants are best to wear when you're planning to overeat at Thanksgiving?~sweatpants=38;stretch pants=35;jeans=18;overalls=3;track pants=3
t9841~What is the best part of a 4th of July parade?~fireworks=41;floats=26;candy=19;music=7;costumes=3;fire trucks=3
t9844~Which part of holiday preparation do you always put off till the last minute?~shopping=42;cooking=22;cleaning=19;wrapping gifts=8;decorating=8
t9848~What do people start having more of in their car once they have kids?~toys=38;trash=28;car seats=15;food/drink=13;spills=4
t9852~When living in an apartment, name something you can often hear your neighbors doing.~fighting=51;talking=24;watching tv=12;partying=5;vacuuming=3
t9854~What should a spy avoid wearing, if he doesn't want to be identified by his profession?~sunglasses=39;hat=19;trench coat=18;wig=9;badge=5;weapon=4
t9864~When you stay in a hotel, name something you worry isn't really clean.~sheets=42;bathroom=30;bedspread=19;carpet=3;restaurant=2;pillow=2
t9878~What would you hate to learn that you did after a couple of drinks at the office party?~streaked=42;smooched co-worker=24;got sick=10;passed out=9;danced on tables=6;had an argument=4;fell asleep=4
t9881~We surveyed 100 men. Name something women are always changing.~hair=45;clothes/shoes=31;mind/opinion=18;mood=3;nail polish=2
t9882~We surveyed 100 married women. When your husband isn't home, name a place you can be sure to find him.~work=38;bar=29;friend's house=10;family's house=10;sports/event=7
t9884~What's something people arrive early for so they can get a good seat?~movie=41;play/show=26;concert=12;sporting event=7;church=5;party/wedding=3
t9885~What might a pirate do if he pulled his boat ashore?~dig up treasure=31;party=16;sleep=15;bury treasure=15;swim=11;sunbathe=7;bathe=5
t9886~What is the most common order a back-seat driver yells to the driver?~slow down=46;watch out=23;stop=16;turn here=7;speed up=6
t9888~What do you do for your dog that makes him happiest?~petting=41;feed=22;play with=19;walk=14;brush=2
t9889~When is the worst time to get sick?~vacation=25;christmas=21;holidays=18;wedding day=15;birthday=11;summer=10
t9892~What word would you use to describe the 4th of July?~freedom=42;patriotic=23;fun=13;fireworks=12;exciting=5;festive=5
t9898~What's something that can turn an ordinary bath into a romantic one?~candles=39;bubbles=34;rose petals=9;another person=7;bath oil=3;alcohol=3;music=3
t9899~Name a common rule babysitters break.~having boys over=45;curfew=35;snacks=12;smoke=5;phone=3
t9901~What is something you might do ahead of time to prepare for your high school reunion?~lose weight=33;get hair done=29;buy new clothes=18;find out who's coming=11;drink=5
`;
const QUESTIONS=RAW.trim().split('\n').map(l=>{const [id,q,a]=l.split('~');return {id,q,a:a.split(';').map(x=>{const [say,pts,syn]=x.split('=');return {say,pts:+pts,syn:syn?syn.split('|'):[]};})};});
Object.assign(exports,{QUESTIONS});
