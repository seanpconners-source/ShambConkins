// FAMILY SQUABBLE's surveys: 2666 REAL questions with the REAL number of people who gave each answer (owner, Dec 24: "use this
// ProtoQA, main part"). From ProtoQA (Boratko, Li, O'Gorman, Das, Le, McCallum 2020, https://github.com/iesl/protoqa-data), license
// CC BY 4.0, CHANGED BY US: about a quarter of its 9,762 scraped questions kept, spelling, wording and capitals fixed, repeats and
// dated ones dropped, answers that are the same thing added together. Credit: docs/CREDITS.md + the About page's art/source list.
// One line = id~question~answer=people=other words|...;answer=people (most people first). The other words are the POOL OF ACCEPTABLE
// ANSWERS for that very answer, written by hand for every question (owner, Dec 26: "sleeping pill" was turned down for "sleep aid");
// more of them: tools/gameshow/squabble-pools.mjs. t/d + number = the question's own number in the
// dataset's train / dev file. Words that mean the same everywhere are in squabbleWords.js and squabbleMeanings.js; each question is opened up when it's dealt
// (rules.js survey()). A question's voice clip goes by its id (squabbleVoice.js): change the words = make the clip again.
const RAW=String.raw`
d103~Name something tourists see while visiting Italy.~leaning tower of pisa=41=tower|tower of pisa|pisa;sistine chapel=15=vatican|church|the pope|chapel|cathedral;museums=14=art|art museum|paintings|statues|sculptures|david;rome=12=colosseum|coliseum|vatican city;gondolas=10=venice|canals|boats;architecture=8=buildings|ruins|old buildings
d123~Name an accessory that some people want in a designer brand.~purse=51=bag|handbag|coach bag|coach|gucci|louis vuitton|tote;watch=20=rolex;belt=8;sunglasses=6=ray bans|glasses;scarf=5=burberry;jewelry=5=tiffany|bracelet|necklace|ring|earrings
d143~Name something a teen wouldn't be able to go without for a day.~cell phone=50=texting|charger;tv=16=netflix|shows;snacks/food=11=junk food|pizza|soda;video games=8=gaming|xbox|playstation;computer=5=internet|facebook|social media|wifi|laptop;listening to music=3=ipod|music|headphones;a loan=3=borrowing money|money
d153~Name something that might be ruined if it had a scratch on it.~cd/record=44=dvd|vinyl|record album;furniture=16=table|wood floor|coffee table;glasses/eyeglasses=11=sunglasses|contact lenses;car=11=paint job|new car;mirror=6=window;camera lens=5=camera
d163~Name something a knight needs for a jousting match.~horse=52=steed;sword=19;armor=16=suit of armor|helmet|metal suit;lance=4=stick|pole|spear|jousting stick|long stick;shield=3
d183~Name something you're better off spending a little more on so it lasts longer.~car=44=tires;clothes=29=shoes|suit|jeans;tv=15=electronics|computer;house=7=roof;haircut=3=hair|salon
d233~Name a character from The Lord of the Rings.~frodo=37=hobbit|bilbo;gandalf=16=wizard;gollum=13=my precious|smeagol;legolas=12=elf;aragorn=9=king|strider;sam=7;gimli=3=dwarf
d283~Name something you might buy at the airport while waiting for your flight to take off.~magazines=37;newspaper=13=paper;soda=11=water|drink|bottle of water;coffee=9;snacks=8=candy|gum|chips|food|meal;souvenir=8=gift|shot glass|keychain|t shirt;book=7=novel|crossword book
d313~Name something that lives in the ocean that most people wouldn't eat.~squid=20=calamari;sharks=18;whales=16;jellyfish=15;octopus=13;eel=7;dolphins=6=porpoise|flipper
d323~Name an animal that has rough skin.~snake=39=rattlesnake;alligator/crocodile=24=gator;elephant=16=rhino|hippo;turtle=7=tortoise;lizard=6=komodo dragon|iguana;frog/toad=5
d333~Name something people might put on cottage cheese.~peaches=21;pineapple=18;oranges=15=mandarin oranges;pepper=15;blueberry=12=berries;salt=10;jelly=8=jam|preserves
d353~Name a less than tasty food you'd only eat if you were camping.~beans=34=baked beans|canned beans;hot dog=26=wieners;fish=19=trout;marshmallows=11=smores;spam=3;beef jerky=3=jerky
d383~Name an activity you might do while on a Hawaiian honeymoon.~surf=41;swim=29;snorkel/scuba dive=10=dive|explore the reef;hula dance=9=dance;luau=6=pig roast|feast
d403~Name a job title someone might have in a big company.~ceo=39=chief executive officer|cfo|chief|boss|owner;president=29;vice president=16;supervisor=8;manager=3
d433~Name the most stressful job to have on a cruise ship.~captain=52=driver|skipper;food server=18=waiter|server;cook=12=chef;housekeeper=7=maid|cleaning lady|janitor;bartender=4;lifeguard=3;entertainer=3=singer|dancer|activities director|musician
d443~Name something people brag about.~kids=30=children|grandchildren|honor student;income=22=money|how much money they make|salary|wealth;their job=14=work|promotion;bodies=12=looks|weight|muscles|weight loss;their cars=9=new car;sports ability=7=athletics|winning|trophies
d453~Name an animal you could recognize just by its nose.~elephant=32;dog=21;pig=14;anteater=11=aardvark;cat=7;horse=5;bear=2
d473~Name someone who knows a lot about you because it's their job.~doctor=41=dentist|nurse;parent=25=mom|mother;teacher=11;detective=8=private investigator|spy|police|fbi;irs auditor=7=tax man|irs|accountant|cpa;psychiatrist=4=therapist|shrink|counselor
d503~Name something that people get removed from their body.~mole=37=skin tag;tattoos=21=tats;teeth=9=wisdom teeth;tonsils=9;warts=8;hair=6=body hair|leg hair;appendix=5
d613~Name something a person might do after winning the lottery.~buy a house=31=new house|buy a mansion;quit job=28=quit work|retire|tell off their boss;scream=17=yell|shout|cry|jump up and down;go shopping=10=spend it|spend money|shopping spree;celebrate=7=party|get drunk;buy car=7=new car
d743~Name something you have to go back to get if you leave home without it.~wallet=29=id|drivers license;purse=19;mobile phone=18=cell phone;keys=14=car keys|house keys;money=10=cash|credit card;glasses=7=contacts
d773~Name something that moms say will cure any ailment.~chicken soup=26=soup|chicken noodle soup;sleep=24=rest|nap|bed rest;her kiss=23;garlic=8;tea=7=hot tea;honey=5=honey and lemon
d823~Name something that might ruin a good date.~bad weather=31=rain;bad breath=23=breath|bad smell|body odor;no money=16=forgot wallet|no cash|not paying;being late=12=showing up late|standing up;rudeness=10=bad manners|rude|cell phone;an ex=8=old boyfriend|old girlfriend|talking about ex
d833~Name something people do to avoid traffic.~alternate route=46=back roads|side roads|back streets|detour|short cut|different route|side streets;public transit=23=bus|train|subway|take the bus;leave early=19=leave late|get up early;walk=4;stay home=3=work from home;carpool=3=ride share|share a ride
d843~Name an authority figure.~police officer=44=cop;the president=20;parent=17=mom|dad|mother|father;teacher=11=principal;boss=7=supervisor|manager
d863~Name something a child can do to earn money.~lemonade stand=37=sell lemonade|lemonade;mow lawn=25=yard work|rake leaves|shovel snow;chores=21=clean|wash dishes|take out trash|clean room|wash cars;paper route=11=newspaper|deliver papers;babysitting=6=watch kids
d943~Name something a woman might ask her husband to get rid of once they have kids.~motorcycle=31=harley|bike;dog=25=pet|cat;girly magazines=15=porn|playboy|dirty magazines|pornography;gun=11=weapons;sports car=10=corvette|car|two seater;smoking habit=4=smoking|cigarettes|cigars
d953~Name something some parents have that makes other parents jealous.~good kids=49=well behaved kids|smart kids|honor student|good grades|talented kids;money=19=good job;nanny=7=babysitter|maid|help;nice car=7=minivan|car|new car;loving family=5=good marriage|happy family|great husband;big house=5=house|nice house;patience=3
d963~Name something you think of when you think of Japan.~sushi=31=fish|rice;geisha=21=kimono;world war two=16=hiroshima|atomic bomb|pearl harbor|nagasaki|bomb;electronics=15=tvs|sony|technology;cars=10=toyota|honda;godzilla=7=monsters
d1013~Name a brand of deodorant.~secret=45;degree=23;dove=14;old spice=11;sure=7
d1033~Name something you must be legally old enough to do.~drink=49=alcohol|buy beer|go to a bar;drive=20=get a license;gamble=16=play the lottery|go to a casino|lottery;get married=8=marriage;vote=7
d1073~Name a kind of target kids try to hit with snowballs.~other kids/people=33=friends|brother|sister|siblings|teacher;cars=32;buses=13;windows=9;street signs=4=stop sign|sign;snowman=4
d1093~Name a food that stains your teeth.~coffee=52;smoking=29=cigarettes|tobacco;tea=8;wine=6=red wine;blueberries=5=berries
d1103~Name a baseball player known for hitting home runs.~babe ruth=35=the babe;hank aaron=21=aaron;barry bonds=16=bonds;willie mays=14=mays;mickey mantle=9=mantle;ted williams=5=ted
d1123~Name a game people might play in their living rooms.~monopoly=32;charades=23;twister=15;video games=12=nintendo|wii|xbox;card games=7=cards|poker|go fish|uno|spades;scrabble=5
d1143~Name something in your house that children are not allowed to touch.~stove=47=oven;knives=11=sharp objects;guns=10=gun cabinet;computer=9=laptop;fine china=8=china|dishes|china cabinet|vase|figurines|knick knacks;television=8=tv|remote
d1153~Name something you climb.~trees=38;mountains=25=hills|everest;ladders=20;stairs=12=steps;rocks=5=cliffs|rock wall
d1263~Tell me something a husband is afraid to admit to his spouse.~affairs=36=cheating|infidelity|he had an affair;losing job=25=fired|got fired|unemployment;broke=18=money problems|debt|spent money|gambling|spending;admit they're wrong=14=wrong|when hes wrong;they're scared=7=scared|fears
d1303~What would you hear on the radio that would make you turn the station?~commercial=34=ads|advertisement;news=26=talk radio|talking|politics;bad songs=18=country music|rap|bad music|a song you hate|britney spears|justin bieber;static=17;cursing=4=bad language|swearing
d1383~Without speaking, tell me a way people say "thank you."~nod=32=nod head|bow|head nod;hug=22;shake hands=20=handshake;smile=15;flower=3=card|gift|thank you card
d1393~What might a man tell his girlfriend that he's waiting for before proposing marriage?~new job/promotion=38=job|good job|graduate|finish school|finish college;own a house=23=a house|buying a house;parent's blessing=15=her fathers blessing|permission|her dads permission|fathers permission|parents approval;saved enough money=14=money|more money|ring|save money|afford ring|be financially stable;really in love=5=to be sure|sure its love;the right time=4=right moment|perfect moment|perfect time|the one
d1503~Instead of magazines, name something you wish your dentist's waiting room had.~tv=37=television|movies;video games=20=computers|xbox|ipads|games;toys=13=kids toys|kids area;books=11=better books;snacks=9=food|coffee|drinks|candy;music=6=good music
d1513~If you were stranded on a tropical island, name something you might have to eat.~coconuts=35;seafood=19=fish|crab|raw fish;bananas=14;pineapples=12;bugs=7=insects|worms|grubs;berries=6=plants|fruit
d1563~Name a food that you rinse off of a dish immediately or it becomes hard as a rock.~egg=31=egg yolk;cheese sauce=29=cheese|melted cheese|mac and cheese;pasta=18=spaghetti|noodles;mashed potatoes=12;oatmeal/cereal=8
d1603~Name something that often has magical powers in fairy tales.~wand=34;witch=24;fairy godmother=18=godmother;wizard=12=magician|merlin;fairy dust=4=dust|pixie dust|magic dust;broom=4=broomstick
d1683~Name something people do with their dogs that they don't do with a pet goldfish.~walk=40=take for a walk|run;pet=31=hug|snuggle|cuddle;play fetch=16=throw a ball|play|frisbee|fetch|play catch;groom=5=brush them|brush|haircut;bathe=3=give a bath
d1693~Name a reason you might take your child out of a movie.~bad language=31=swearing|cussing;crying during movie=17=crying|scared|its scary|too scary;violence=16=violent|too violent|gore|blood;sex scene=14=sex|nudity|inappropriate|sexual content|naked people;talking=7=noisy|being loud|misbehaving|temper tantrum;got sick=7=vomit|sick
d1733~Name something that can be romantic to ride on with a partner.~horse=44;carriage=25=horse and buggy|buggy|sleigh|horse drawn carriage;motorcycle=10;boat=7=gondola|sailboat|canoe|cruise ship|yacht;bicycle=4=tandem bike|bike;ferris wheel=3
d1773~Name a place you'd get a dirty look for falling asleep.~place of worship=47=church;work=25=office|meeting|job;school=18=class|classroom;public transit=4=bus|train|subway;theater=3=movies|movie theater|play|opera|concert
d1803~Name something that might take place in a large tent.~circus=51=carnival|fair;party=17=birthday|birthday party;wedding=14=wedding reception|reception;church=11=revival|church revival;camping=7
d1843~Name something you might change when moving into a new house.~paint/wallpaper=34=color of walls|wall color|walls;carpet=23=floors;contact information=17=address|phone number|zip code;locks=16=keys;curtains=9=blinds|furniture|decor|decorations
d1853~Name a gift that a new mom is bound to get duplicates of at a baby shower.~diapers=41=wipes;clothes=25=onesies|baby clothes|outfits|booties;blankets=14=receiving blankets;bottles=7=baby bottles;bibs=6;diaper bag=3=bag
d1883~Name something teenagers stress out about.~school=38=grades|homework|tests|exams;acne/looks=23=pimples|weight|hair|appearance;dating=17=boyfriend|girlfriend|boys|girls|relationships;friends/clique=14=being popular|popularity|peer pressure;parents/rules=6
d1903~Name something you do more of when someone's taking a video of you.~smile=37;laugh=22;talk=16;hide=10=cover face|run away;wave=5=say hi;pose/show off=5=dance|flex;act silly=3=make faces|be silly|be goofy|goof off
d2033~Name something that scares people.~ghosts=38;spiders=22=bugs;snakes=11;the dark=10=darkness;clowns=8;monsters=6=horror movies|scary movies;death=5=dying
d2053~Name something you don't mind asking a complete stranger for.~for directions=43;for the time=21=what time it is;money/change=19=quarter;for a cigarette=8=a smoke;for a light=2=lighter;jump-start car=2=jumper cables|jump
d2123~Name an animal with four letters in its name.~lion=24;bear=22;fish=21;bird=18;frog=15
d2133~Name a time your face might turn red.~embarrassed=47=when embarrassed|blushing|shy|when youre embarrassed;angry=17=mad|fighting|yelling;sunburnt=12=at the beach|sunburn|in the sun;nervous=9=public speaking|scared;cold=8=cold outside|winter;hot=5=exercising|overheated|working out
d2163~Name something a really dumb bank robber might leave behind.~wallet with i.d.=44=id|wallet|drivers license;fingerprints=23=dna|prints;stolen money=19=money|bag of money;glove=4=clothes;surveillance pic=3=picture|video|camera|security video;gun/weapon=3=bullets
d2203~Name something that kids don't take very good care of.~toys=34=books;clothes=21=shoes;teeth=12=themselves|hygiene;pets=11=dog;bedroom=10=room;bicycle=4=bike
d2233~Name something you always lose on vacation.~money=44=cash;accessories=21=sunglasses|jewelry|hat|toothbrush|glasses|umbrella;clothes=9=socks|underwear|swimsuit;luggage=8=suitcase|bags;wallet=7=purse;keys=6=room key|hotel key;camera=5
d2243~Name a Hollywood tough guy.~sylvester stallone=28=rocky|rambo|stallone;arnold schwarzenegger=21=the terminator|schwarzenegger;vin diesel=19=diesel;bruce willis=17=willis;the rock=15=dwayne johnson
d2283~Name a section you might find in a bookstore.~fiction=41=novels;romance=21=love stories;mystery=9=crime;nonfiction=7=biography;horror=6=scary books|stephen king;drama=6;self help=5=how to|self improvement;history=5
d2303~Name something that might wash up on a beach.~sea shell=49=clam|conch|sand dollar;dead fish=15=fish|dead body;whale=13;bottle=11=message in a bottle|glass|trash;seaweed=7=algae|kelp;drift wood=5=wood|log
d2323~Name a part of the job that a flight attendant must get sick of.~flying/turbulence=44=travel;serving food/drinks=19=serving|pushing cart;passengers=15=rude people|people|rude passengers|complaining|whining passengers|crying babies;smiling=9=being nice|being polite;on feet all day=6=standing|walking|standing all day;being out of town=4=not being home|being away from home|time away from family
d2413~Name an occasion when you're forced to pose for a family photo.~christmas=49=holidays|xmas;family reunion=23=reunion;wedding=12=graduation;thanksgiving=6;birthday=4=party;anniversary=2
d2463~Name an athlete who has won a Heisman trophy.~oj simpson=36=oj|orenthal simpson;bo jackson=28=jackson;barry sanders=19=sanders;tim tebow=11=tebow;reggie bush=6=bush
d2543~Name something you might see on a house roof.~chimney=34;shingles=24=tiles|roof tiles;birds=16=birds nest|nest;satellite dish=13=antenna|satellite|tv antenna;leaf=8=branches;snow=5=ice|santa claus
d2633~Tell me something in a teenager's room that they wouldn't want touched.~diary=34=journal;music=25=stereo|ipod|cds;computer=20=laptop|phone;clothes=11=underwear;magazines=6=porn|playboy;tv=3=video games|xbox
d2643~Tell me something many wives encourage their husbands to do as they get older.~exercise=41=work out|go to the gym;lose weight=24=diet;eat healthier=9=eat better|eat right;go to the doctor=7=get a checkup|get a physical;dye hair=6=color their hair;retire=5=slow down|relax
d2683~Tell me something you might skip doing if you're running late for work.~breakfast=50=eating|coffee;brush hair=13=hair|fixing hair;brush teeth=10;put on deodorant=6=deodorant;shower=6=shaving|bathe;makeup=4;make the bed=3=bed
d2703~What should a man dress as if he wants to get a lot of dates on Halloween?~hustler=31=pimp;dracula=30=vampire;prince=13=prince charming;superman=12=superhero;firefighter=10=fireman
d2713~Where might a man take you on a first date that would keep him from getting a second date?~bar=33=club;strip club=28=topless bar|hooters;fast food restaurant=17=mcdonalds|fast food|burger king|taco bell;zoo=12;sports game=5=football game|baseball game|sports event|wrestling match
d2733~What might someone use while cutting their own hair?~scissors=48;mirror=24;clippers=10=razor|buzzer|trimmer|electric razor|electric clippers;comb=7=brush;bowl=3
d2823~Name something you need to bathe a baby.~bathtub=36=sink|tub|baby bathtub|baby tub;water=33;soap=18=baby wash|baby soap|body wash;baby oil=5=baby lotion|lotion|powder|baby powder;washer=3=wash cloth|sponge|towel;shampoo=3=baby shampoo
d2853~Fact or fiction, name a famous pirate.~long john silver=39=long john;blackbeard=25;captain jack sparrow=20=johnny depp|jack sparrow|sparrow;captain hook=11=hook;dread pirate roberts=5=princess bride
d2893~If you walked into a public restroom, name a reason you might walk right back out.~smell=45=stinks|stinky|its smelly;dirty=35=gross|filthy|messy;occupied=8=crowded|long line|full|no stalls|line;wrong one=4=wrong bathroom|wrong gender|wrong sex|opposite sex|mens room;toilet clogged=2=no toilet paper|overflowing toilet|clogged toilet|flooded
d2903~Name something you wouldn't want to do on a rope bridge.~jump=26=jump up and down;lose balance=22=fall|trip|slip;run=17;swing it=13=shake it|rock it;drive=7=drive a car;dance=6;look down=3=look
d2923~Name something you might find on top of a tall office building.~antenna=23=radio tower|tower;satellite dish=19=satellite;flag=19=american flag;helipad=13=helicopter|helicopter pad|landing pad;lightning rod=8=lightening rod;roof=8;bird=5=pigeons|bird nest
d2943~Name a food someone might use more than one hand to eat.~pizza=18;chicken=17=fried chicken|wings|chicken wings;hamburgers=17=burger|big mac;ribs=13;corn on the cob=11=corn;watermelon=9;sandwich=8=sub|hoagie|hot dog|burrito
d2983~Name an instance in which you'd hear applause.~performance=31=concert|play|show|theater|opera|musical;sporting event=24=football game|sports|game;speech=14=award show|after a speech|awards|award ceremony;graduation=11;wedding=8=after wedding vows|when they kiss;sit com/tv=5=game show|tv show;birthday party=3
d3053~Name something a small town may lack.~stores=45=shopping|mall|walmart|shopping mall|restaurants|grocery store;people=19=population|diversity;entertainment=13=movie theater|fun|things to do|night life|nightlife;crime=7=police;traffic=7=traffic lights|stop light;money=6=jobs
d3113~Name a type of beverage you are allowed to drink while driving.~soda pop=39=soda|coke;coffee=26;water=19;tea=7=iced tea;juice=3;milk=2=milkshake;gatorade=2=sports drink|energy drink|red bull
d3143~Name something that might happen if you had bad luck on your honeymoon.~break up=38=fight|divorce|argue;bad weather=33=rain|hurricane;don't get along=7=argument;miss flight=6=delayed flight|flight cancelled;get sick=6=get hurt|injury|food poisoning;lose luggage=5=lost luggage|lose bags
d3193~Name something a kindergarten teacher wears to work that a banker never would.~jeans=43=overalls;apron=34=smock;tennis shoes=9=sneakers;t shirt=5=tee shirt;colorful sweater=3=christmas sweater|holiday sweater|silly sweater
d3223~Name something a young man would not want to talk to a girlfriend's father about.~relationship=34=sex|their sex life|dating|intimacy;marriage=31=proposal|getting married;money=15=job;ex girlfriends=7=other girls|cheating|past relationships;maternity=6=pregnancy|she is pregnant|baby|getting her pregnant
d3243~Name something that makes a startling sound.~car horn=43=horn;gun shot=18=gun|explosion|bomb;thunder=17=thunderstorm;siren=12=ambulance|fire truck|police siren;alarm=7=alarm clock|fire alarm|smoke alarm
d3293~Name something your house is full of after Christmas.~presents=34=toys|gifts;wrapping paper=31=trash|paper|garbage;food=15=leftovers|cookies|candy;pine needles=6=pine tree|tree|christmas tree needles|christmas tree;boxes=5=empty boxes;people=4=family|relatives
d3413~Name a form of discipline that is no longer acceptable today.~spanking=28;whip=25;paddling=14;hit=14=slapping|ruler;beating=12;belt=7=belt whipping
d3443~Name a circus act that requires a net.~trapeze artist=40=trapeze|flying trapeze;tightrope=32=tight rope walker|tightrope walker;high wire=13=tight rope;human cannonball=4=cannon;acrobat=3=flips
d3463~Name something you squeeze.~toothpaste=44;lemons=27=lemonade;oranges=16=orange juice|fruit|juice;ketchup bottle=8=ketchup|mustard;pimples=5=zits
d3533~Name something babies love to throw.~toys=35=rattle|ball;food=32=cereal|baby food|spoon;bottle=24;tantrum=5=fits;pacifier=2
d3623~Name a place people like to take a road trip to.~beaches=26=ocean;grand canyon=21;florida=18=disney world|key west;las vegas=14=vegas;disneyland=12=theme park|amusement park;california=9=los angeles
d3643~Name a place you shouldn't flirt with someone.~courthouses=44=court|courtroom;doctor's office=24=hospital|doctor;funeral=17=church|funeral home;family reunion=10=family gathering;prison=5=jail
d3663~Name something a spy hides behind while on a stakeout.~tree/bushes=34;vehicle=27=car|van;building=23=wall|corner|door;telephone pole=6=pole|light pole;sunglasses=4=glasses;camera=3
d3713~Name a type of lawn ornament.~lawn gnomes=40=gnome;lawn flamingo=25=flamingo|pink flamingo;bird bath=17=fountain;bird feeder=11=birdhouse;windmill=7=pinwheel|whirligig
d3803~Name a place where a teenage girl might keep her diary.~under the bed=30;under mattress=28=mattress;under the pillow=15=pillow;dresser=8=dresser drawer;drawer=7=underwear drawer|sock drawer;desk=5=school desk;shoebox=2=box|shoe box;night stand=2=bedside table
d3893~Name something a parent tells their kid "I never did at your age."~smoke=48;drink=27=alcohol|party;drugs=11=did drugs|smoke weed|marijuana;date=7=had sex|sex|kiss|kissed a boy;talk back=4=disrespect my parents|back talk|talk back to parents|disobey;lie=3=lied|sneak out
d4033~Tell me something you avoid when you are sick.~other people=34=people|crowds|friends|family;work/school=29;eating=25=food|certain foods|dairy|milk|spicy food;alcohol=5;smoking=5=cigarettes
d4113~What traffic signs describe your life style?~stop=44=stop sign;green light=17=go;yield/slow down=13=slow;dead end=8;do not enter=7=do not enter sign|wrong way;curves ahead=6=curves|winding road|curvy road;caution=3=caution sign|yellow light|road work
d4313~In movies name an occupation that's almost always played by men.~doctor=43=surgeon;cop=24=police officer;lawyer=18;detective=5=private eye;cowboy=4=rancher;firefighter=3=fireman;president=3=president of the united states|politician
d4353~Name something you'd find in a school lost-and-found box.~jacket=33=coat|sweater|sweatshirt|clothes;hat=22;gloves=16=mittens;lunch box=7;glasses=7;book=6=notebook|homework;shoes=5=sneakers
d4373~Name a snack that's served at any party.~chips and dip=36=chips|potato chips|dip;crackers and cheese=18=cheese and crackers|cheese|crackers|cheese tray;popcorn=14;cake=14=cookies;nuts=11=peanuts;vegetables=3=veggies|vegetable tray|veggie tray
d4393~Name something people do before bed that makes it hard to sleep.~eat=46=snack|eat a snack|eat late|food;drink coffee=32=coffee|caffeine|soda;watch tv=9=tv;shower=6=take a bath;exercise=5=workout|run
d4413~Name something a kid would do after school to make an extra buck.~mow lawns=49=cut grass|rake leaves|yard work;babysit=17;paper route=10=newspaper route|deliver newspapers;sell lemonade=8=lemonade stand|lemonade;wash cars=8=car wash;chores=5=clean|wash dishes|walk dogs|clean their room
d4473~Name something you wear that covers your ears.~earmuffs=50=muffs;hat=35=ski cap|beanie|winter hat|stocking cap;headphones=5=earphones|ear phones;scarf=4;hood=3=hoodie|hooded sweatshirt
d4563~Name a drink or food that can be eaten either hot or cold.~tea=32;pizza=29;coffee=17;milk=8;soup=4=chili;cereal=3;chicken=3
d4583~Name a reason parents might want their kid to go to a particular college.~alma mater=43=they went there|parents went there|family tradition|its their college|tradition|where they went;better academics=19=good school|better education|good education|education|good program|academics;reputation of school=16=prestige|reputation|ivy league|good reputation;the cost=12=cheap|price|scholarship|money;close to home=9=location|distance|near home
d4613~Name something that left handed people need to use a special version of.~scissors=39;baseball glove=17=glove|mitt|baseball mitt;golf club=15;guitar=11;desk=7=school desk;computer mouse=6=mouse
d4653~Name something most people bring with them when they go to work.~lunch=52=food|lunch box;briefcase=14=bag|laptop|backpack|computer;cell phone=12;coffee=8=cup of coffee;purse=7=wallet;money=6
d4673~Name something people might be seen doing in their cars at a rest area along the freeway.~sleeping=38=napping;eating/drinking=17=food;kissing=14=making out|having sex|sex;use phone=11=phone|talking on phone|texting;freshening up=8=putting on makeup|brushing teeth|changing clothes|makeup|brushing hair;reading map=4=map|looking at map;smoking=3=smoking a cigarette
d4793~Name something kids must be forced to do that adults love doing.~sleeping=43=nap|go to bed|take a nap;eat supper=33=eat|eat vegetables|vegetables;taking baths=13=bathe|shower;clean=6=clean their room|chores;read=5=school
d4813~Name a way for a pirate to get his name out there.~steal=41=rob|pillage|plunder|loot|rob ships;kill someone=23=kill|fight|murder;find treasure=16=find gold|treasure|gold;advertise=11=facebook|business cards|flag|website|internet;yell=9=sing|shout|talk
d4863~Name a situation where you might be with a group of people, but are not allowed to talk to each other.~court=27=jury duty|courtroom|jury;church=20=mass|prayer|funeral;schools=17=classroom|class|detention;test=12=exam|taking a test;library=10;movie theater=9=movies|theater|play;jail=5=prison
d4953~Name a famous Matt or Matthew.~matt dillon=49=dillon;matt damon=27=damon;matt leblanc=5=joey|joey tribbiani;matthew perry=5=chandler;matthew broderick=5=ferris bueller;matt lauer=4=lauer
d4963~Name something a woman never wants to see on her face when she looks in the mirror.~pimple=44=zit|acne|blemish;wrinkles=39=crows feet|age|aging;facial hair=7=hair|mustache|beard|chin hair;food=2=food in teeth|something in teeth|spinach;bad make-up=2=smeared makeup|smeared mascara|runny makeup
d5023~Name a monthly bill that is usually less than a hundred dollars.~phone=43=cell phone;cable=23=internet|tv|netflix;water=15=sewer;power=9=electric|electricity;gas=3=heat
d5093~Name something you're afraid to do by yourself.~travel=27=vacation;walk at night=17=walk alone|walk in the dark|go out at night|walk alone at night;flying=15;skydiving=14=jump out of a plane;sleep=10=sleep alone;drive=9;swim=8
d5143~Name something a father teaches his son about.~sports=38=baseball|football|playing ball;women=33=sex|girls|dating|birds and the bees;manners=10=respect|being a gentleman;hunting=5=guns;honesty=4=morals|life|being a man;fishing=3;cars=2=how to drive|driving|fixing cars
d5183~Name a place where you try to fall asleep, but somebody usually talks your ear off.~at home=41=in bed|bedroom|slumber party|sleepover;airplane/airport=32=plane;train/subway=10;bus=7;hospital=6=hospital room
d5193~Name something you are afraid to ask your partner to do.~make love=34=sex|have sex|sexual favor;clean up=25=clean the house|do the dishes|chores|clean|laundry;lend me money=16=money|borrow money|loan;get married=13=marriage|marry me|propose;lose weight=12=go on a diet
d5203~Name something that when you get it means nothing, but when you don't you get angry.~money=31=paycheck|raise;toilet paper=24;food=18=dinner;love=12=affection|a kiss|sex;your way=9=attention|respect|what you want;clean water=6=water
d5213~Name something that parents point out to their toddlers while on a walk.~birds=39;trees=30;dogs=12=animals;flowers=8;airplane=6=plane;vehicle=5=cars|trucks
d5233~Name something you swear you're better at when no one's watching.~singing=35=karaoke;dancing=19;working/typing=15=math;sports=14=golf|basketball|bowling;video games=9;playing instrument=5=guitar|piano|playing piano
d5303~Name a common household pest.~roaches=33=cockroach;flies=25=bugs;mice=15=rats|rodent;ants=14;termites=13
d5373~Name something that you flip.~pancakes=35;coin=34=quarter;eggs=12=omelet;cards=7=pages;lid=4=pan
d5383~Other than family and friends, name a person you give a gift or tip to during the holidays.~coworker=50=employee;mail carrier=28=mailman;teacher=11;newspaper delivery=6=paper boy|newspaper boy|newspaper carrier;hairdresser=3=hair stylist|barber
d5413~To feel safer at night, name something you would go to sleep with.~weapon=47=gun|knife;teddy bear=23=stuffed animal;bat=8=baseball bat;dog=8=pet|cat;night light=6=light|lamp;partner=3=spouse|husband|wife|boyfriend|girlfriend
d5423~Tell me something that is plugged into an outlet in a hotel room.~lamp=32=light;tv=29=television;hair dryer=13=blow dryer;phone=9=charger|phone charger;clock=8=alarm clock|clock radio;coffee pot=4=coffee maker;microwave=3
d5503~What might an adult wear that has his name on it?~shirt/uniform=46=work shirt;name tag=26=badge|id badge;jewelry=11=necklace|bracelet;jersey=5=football jersey|sports jersey;belt=4;jacket=4=coat
d5513~What words do kids usually use to describe something they like?~cool=51=neat|sweet|rad|radical;awesome=18=great|amazing|wow|wicked|fantastic;yummy=14=delicious|yum|tasty;good=9=fun;nice=5=pretty
d5523~What body part is most important for a star to maintain?~face=46=teeth|smile|eyes;stomach=34=abs|waist|belly;legs=6=feet;butt=5=boobs|chest;hair=4
d5683~If your body aches, tell me what a possible cause might be.~sick=40=flu|cold|illness|fever;exercise/lifting=31=working out|overworked;tired/slept wrong=11=bad mattress|lack of sleep|slept funny|slept bad;arthritis/old age=6=old;stress=5=tension;injury=4=accident|car accident|pulled muscle|fall
d5713~Name something a puppy likes to chew on.~bone=48;shoes=39=slippers|socks;furniture=4=couch|table leg|chair;toys=4=rope;food=2=rawhide|treat;ball=2=tennis ball
d5723~Name a profession where you might be fired if you lost your voice.~singer=52=opera singer;radio host=15=dj|disc jockey|radio announcer|radio dj;teacher=10=professor|speaker;receptionist=8=secretary|operator|phone operator;telemarketer=5=salesman|salesperson;actor=3=actress
d5733~Name a food that doesn't need to be refrigerated.~bread=35=crackers;bananas=16=fruit;cookies=13;chips=10=potato chips;potatoes=8;cereal=6=oatmeal;canned goods=6=soup|canned food|canned vegetables|cans
d5743~Name something people try to recite lines from.~movies=31=star wars;poetry=22=poems;play=19=shakespeare|romeo and juliet;religious scripture=14=bible|bible verses;songs=12=song lyrics|lyrics
d5763~Name a body part that swells on a pregnant woman.~feet=35=toes;belly=33=stomach|tummy;ankles=18;face=3;hands=3=fingers
d5773~Name the best place to pick up a new joke.~bar=38=pub;internet=14=facebook|online|email;work=14=office|water cooler;tv=9=television|comedy central;comedy club=8=comedy show;party=5;friends=4
d5793~Name a fruit that you rarely see made into juice.~banana=42;pear=14;kiwi=13;watermelon=12;plum=6;strawberry=5;peach=5
d5833~Name a toy parents have to put together.~bicycle=46=bike|tricycle;doll house=12=barbie house;train set=11=train|legos;race track=11=race car track|cars|hot wheels;kite=10;jungle gym=8=swing set|monkey bars;play house=2=play kitchen
d5923~Name a topping you'd put on both a pizza and a taco.~cheese=44=mozzarella;beef/sausage=23=ground beef|meat|hamburger;tomato=20=tomato sauce;olives=6=black olives;onions=4
d5943~Name something you'd see a person do while jogging for exercise, but never if they were being chased.~wear headphones=38=headphones|listen to music|ipod;rest=18=stop|walk|stop and rest|take a break;run in place=15=jog in place;drink water=11=drink;stretch=9;check pulse=5=check heart rate|check watch
d5963~Name something in the house that you might not use when people are trying to sleep.~vacuum=36=vacuum cleaner;tv=32;stereo=14=radio|music;blender=6=mixer;phone=5=cell phone;lights=4
d5993~Name a movie featuring a horse.~black beauty=22=beauty;seabiscuit=20;black stallion=17=stallion;horse whisperer=12=horse whisper;dreamer=11;national velvet=9;my friend flicka=5=flicka
d6053~Name something you see in someone's yard as a holiday decoration.~lights=35=christmas lights;santa=28=santa claus|sleigh;snowman=17=frosty;reindeer=10=rudolph|deer;tree=7=christmas tree
d6073~Name something you need in order to go sledding.~sled=42=toboggan;snow=24=ice;hill=12=mountain|slope;mittens=10=gloves;jacket=4=coat|snowsuit|warm clothes;boots=4=snow boots
d6083~Name a reason why you wouldn't have cake on your birthday.~on a diet=43=trying to lose weight|lose weight;allergic=20=allergies|gluten free;don't celebrate=15=religion|religious reasons|no party|jehovahs witness;too old=12=age;don't like cake=5=dont like it|prefer pie|like pie better|want pie;diabetic=3=diabetes|sick|health reasons
d6253~Name something a school on a really tight budget might not have money for.~books=33=textbooks|library;computers=22=new computers|technology;sports/equipment=15=football|gym equipment|gym;music=9=band|instruments;art=7=art supplies|art class;field trips=4=trips;lunch=3=food
d6283~Name someplace a man goes where he sucks in his gut to look better.~beach=40;gym=25;bar/nightclub=25=club;party=5=reunion;restaurant=2=date
d6293~Name something you'd hate about living on a farm.~smell=35=manure|poop|cow poop;chores=30=work|hard work|milking cows|work load;waking early=13=getting up early|waking up early|early mornings;isolation=6=lonely|no people|far from town|no neighbors|being alone;animals=5=cows|pigs|roosters;bugs=3=flies
d6383~Name a place that might be really dusty.~attic=45;basement=17=cellar;desert=14=dirt road;an old house=14=abandoned house|haunted house;underneath furniture=10=under the bed|behind furniture|behind the tv
d6403~Name your favorite character on Modern Family.~jay pritchett=44=jay;phil dunphy=23=phil;gloria pritchett=15=gloria;manny delgado=8=manny;claire dunphy=5=claire;cameron tucker=5=cam|cameron
d6413~Name a place that's fun to take a date, but not to take a baby.~movie theater=52=movies;bar=24=club|nightclub;restaurant=10=fancy restaurant;amusement park=5=roller coaster|theme park;beach=4;concert=4=opera
d6423~Name something people don't want to be caught in.~traffic=28=traffic jam;rain=28=storm|rainstorm|thunderstorm;a lie=27;a scandal/affair=7=cheating|act of cheating;a trap=6
d6433~Name something people wear that is adjustable.~belt=43;bra=27;hat=12=baseball cap|cap;suspenders=6;overalls=5=pants
d6483~Name an animal that lives in the desert.~camels=36;snakes=25=rattlesnake;lizards=13;coyote=11;scorpions=9;armadillo=6
d6503~Name a sign that your date is not really into you.~on the phone=35=talking on phone|cell phone|looking at phone;yawning=26=sleeping|bored|falling asleep;not talking=18=quiet|silence|ignoring you;attention elsewhere=13=looks away|looking around|looking at other women|no eye contact|distracted|not paying attention;texting=8
d6513~Name something you might wear a pair of.~shoes=42;socks=31;pants=9;gloves=7;earrings=6;eye glasses=5
d6543~Name something people have a personal code for.~atm=37=bank|atm card|debit card|bank account|pin number;computer=36=email|internet|password;alarm=9=alarm system|security system|house alarm;lovers=7=partner|spouse|boyfriend|secret crush;phone=5=cell phone|phone lock|voicemail
d6593~Name something you want to know about a movie before you go see it.~rating=37=what its rated|rated r;cast/stars=28=actors|whos in it|who is starring in it;good review=15=if its good|is it good|reviews;plot/story=12=what its about|storyline|the ending|genre;length of movie=3=how long it is|length|time;who directed=2=director;violent=2=violence|scary|if its scary
d6623~Name something a gardener does.~plant=42=plant flowers;mow lawn=22=cut grass|mow;weed=15=pull weeds;water plants=10=water|water flowers;trim trees=7=trim bushes|prune|trim hedges|trim;dig=4=dig holes
d6633~Name something you would like to catch.~a fish=43;baseball=22=ball|home run ball|fly ball;mate=12=man|husband|boyfriend|girlfriend|girl|love;money=11=lottery|cash;bouquet=7=wedding bouquet|flowers;a break=5=rest|lucky break|luck
d6663~Name something a parent might grill their daughter's date about.~age=36=how old he is;sex=20=intentions;job=18=work|money|income;curfew=13=what time will she be home|when they will be home|time;school=7=grades|college|education;plans=6=where theyre going|where they are going|future|goals
d6673~Name something you squeeze to get more out of it.~toothpaste=39;orange=20;lemon=17;ketchup=14;mustard=3=mustard bottle
d6713~Name something in life that brings out your competitive streak.~sports=40=games|board games|winning;work=26=job|career|coworkers;dating=15=love|women|men|girlfriend;school=8=grades;becoming a parent=5=kids|children|parenting
d6763~Name the toughest part about owning an elephant as a pet.~cleaning up=33=poop|cleaning up poop|cleaning up after it;feeding=31=food|cost of food;too big=16=size|its huge;no room=11=space|where to keep it|having enough space|finding room|not enough room;bathing=9=washing it|giving it a bath
d6783~Name a song that has a dance to go with it.~macarena=41;electric slide=15;twist=13=twist and shout;chicken dance=9;hokey pokey=8=hokie pokie;ymca=7=y m c a;chacha slide=6=cha cha
d6813~Name a job that might require annual physicals.~police officer=25=cop|police;athlete=25=football player|sports|professional athlete;firefighters=15=fireman;pilot=14=airline pilot;truck driver=10=bus driver;the military=9=army|soldier
d6863~Tell me something you would never borrow from your close friend.~money=42=cash;underwear=38=bra|panties;toothbrush=8;mate=5=husband|wife|boyfriend|spouse;car=4
d6893~Tell me something you think of when you think of Ireland.~leprechauns=33;alcohol=21=beer|whiskey|guinness|drinking|irish whiskey|drunks;four leaf clover=14=clover;shamrocks=12;green=11=grass;st. patrick's day=9=saint patricks day
d6923~What might somebody do while driving that would make you think they're probably arrogant?~speed=37=drive fast;cut you off=37=cut people off|cut off people;honk=10;talk on phone=7=cell phone|text;tailgate=3=ride your bumper;apply make up=3=makeup|look in mirror|put on makeup
d6933~What does a model need in order to be successful?~good looks=49=looks|beauty|pretty face|good body|skinny|thin;height=24=long legs|be tall;agent=8=manager;stylish clothes=6=clothes|high heels|nice clothes;strut=3=good walk|walk|know how to walk;confidence=3=self confidence|self esteem|attitude
d6943~What might you do before bed if you don't want anything to wake you up in the morning?~turn off alarm=30=alarm|unplug clock|alarm clock|unplug alarm clock|dont set the alarm|not set an alarm;put in ear plugs=16=ear plugs|wear ear plugs;close bedroom door=14=door|close the door|lock the door|shut door;turn off phone=14=phone|unplug phone|cell phone;take a sleep aid=12=sleeping pill|take medicine|take a pill|take melatonin;close shades=7=blinds|curtains|pull shades|pull down shades|wear an eye mask|close curtains
d7013~When you're on the road and you look into the car next to you, what is the driver usually doing?~talking/on phone=42=texting|cell phone;looking ahead=23=driving|watching the road|looking straight ahead|paying attention;picking his nose=19=nose picking;looking at you=8=staring;music/singing=6=listening to music|dancing;eating/drinking=2=smoking
d7133~If you were dating someone 10 years older, what might you have different tastes in?~music=41;food=18=restaurants;clothes=16=fashion|style;movies=13=tv shows;showing affection=10=sex|love|romance
d7143~Name something you'd need if you wanted to play a game of water polo.~pool=49=water|swimming pool;ball=28;swimsuit=12=bathing suit;net=4=goal;goggles=2=swim cap|cap|helmet
d7193~Name a salty food that's hard to stop eating once you start.~potato chips=46=chips;peanuts=20=nuts;popcorn=15;french fries=8=fries;pretzels=8
d7203~Name something people carry on their shoulders.~backpacks=43=bags|book bag;purses=33;kids=12=children|child|baby;monkey=5;weight of the world=2=burdens|problems|stress|responsibility
d7213~Name something a slob might never clean.~bedroom=46=room|bed;bathroom=25=toilet|shower|bathtub;kitchen=8=dishes|sink|oven|refrigerator;car=7;clothes=7=laundry|socks|underwear;himself/herself=6=themselves|his body|face|teeth
d7263~Name something parents say is too short.~childhood=29=kids growing up;daughter's skirt=28=skirt|shorts|dress|daughters dress|clothes|shirt;summer/school calendar=17=summer vacation|time|school day|weekend|vacation;money=11;life=10;fuse/temper=5=patience|attention span
d7283~Name a chore people had to do during colonial times that we don't do any more.~churn butter=28=make butter;carry water=18=get water from well|fetch water|pump water|well water|water;handwash clothes=13=wash clothes|laundry|washboard|sew clothes|make clothes;milk cows=13;farm work=10=plow|plow the field|farming|harvest|crops;chop wood=10=get firewood;hunt=6=kill their food|kill dinner
d7293~Name a reason why you might not get a good night's sleep while staying at someone else's house.~not your own bed=52=uncomfortable bed|bed|different bed|hard bed|not in your bed|strange bed;noisy house=17=noise|snoring|loud|strange noises;host has pets=10=dog|allergies;house is unfamiliar=9=strange place|unfamiliar|scared|not used to it|strange house;homesick=7=miss home
d7313~Name a beverage that's not sweet.~coffee=28=black coffee;water=25=club soda|seltzer;tea=19;beer=17;milk=8
d7323~Name something you'll find on the breakfast menu no matter what kind of restaurant you're at.~eggs=35;coffee=30;pancakes=16;bacon=6;juice=4=orange juice;toast=4=bread
d7353~Name something you would allow the house sitter to use while at your place.~phone=40=cell phone;tv=35=tv remote|netflix;bathroom=12=shower|toilet;computer=8=wifi|internet;bed=3
d7363~Name something a man might try to keep covered during a first date.~tattoo=37;acne=27=pimples;bald spot=19=bald head|hair|baldness;wedding ring=7=ring;belly=5=stomach|beer belly|gut|beer gut
d7373~Name a way that a man's voice might change when talking to his love interest.~deepens=33=deeper|lower|deep|gets deeper;softer=33=soft|whisper|quieter|sweeter;nervous stutter=16=stutter|shaky|shaking;higher pitch=7=higher|high pitched|squeaky;crack=6=squeak
d7393~Name an item a company might put their logo on and give out for free.~pen=47=pencil;hat=18=cap|visor;shirt=16=t shirt;food service=7=food|candy;magnet=4=refrigerator magnet;cup=3=mug|coffee mug|water bottle|koozie;key chain=3
d7413~Name something you hope that the people you're house-sitting for have in their home.~food/drinks=42=snacks;cable tv=27=netflix|tv|satellite;hot tub/pool=11=swimming pool;alarm=7=security system;internet access=6=wifi|computer;air conditioning=3=ac
d7423~Name something risky that most people do at least once in their lifetimes.~skydive=40=jump out of a plane|parachute;fly=27=fly in a plane|fly in an airplane;get married=15=marriage;bungee jump=7=bungee;gamble=6=play the lottery|go to vegas
d7453~Name an expensive item that's often marked way down at a pre-Christmas sale.~tv=40;computer=24=laptop|ipad;jewelry=24=diamonds|ring|watch;camera=4;video game system=3=xbox|playstation|video games;article of clothing=3=coat|clothes|shoes
d7463~Name something you might drive over that would cause a bumpy ride.~bumps=39=speed bump;pothole=27=hole;gravel road=12=gravel|dirt road|cobblestone;rocks=11;railroad track=4=train tracks|tracks
d7483~Name something you do to try and wake up your leg after it has fallen asleep.~shake it=45=move it|wiggle it;walk=25=walk around|stand up|get up;hit it=12=slap it|smack it|pinch it;rub it=8=massage it;jump=5=jump up and down;stomp it=4=stomp foot
d7673~Name something every village has at least one of.~idiot=47=village idiot|crazy person|fool;homes=15=house|hut;leader=11=mayor|chief|king|elder;grocery store=10=store|market;doctor=9=witch doctor|medicine man;drunk=8=town drunk|alcoholic
d7723~Name any piece in a game of chess.~pawn=27;king=26;queen=23;knight=14=horse;castle=6=rook;bishop=4
d7753~Name a way that you can identify the school bully.~mean=38=hits people|hurts people|rude|scary look;steals lunch money=18=takes lunch money|takes money;big=17=size|tall|strong|biggest kid|muscles;always in fights=14=fights|picks fights;name-calling=4=calls people names|teasing;gives wedgies=4=pushes kids|pushes people
d7793~Name something in your house that you wouldn't see on a pirate ship.~television=36;bathroom=26=toilet|bathtub;refrigerator=13;stove=11;shower=7;microwave=7
d7813~Name something that's hard for a little kid to sit through.~class=50=school|lecture;movie=22=long movie;church=5=mass|sermon;doctor=4=dentist|shot;tv show=4=the news;opera=4=play|concert;dinner=3=eating
d7843~Name a place where you might have to stand in line.~grocery store=30=supermarket|checkout|store;concerts=21;bank=17=atm;amusement park=12=disneyland|theme park|rides;movie theater=11=movies;restaurant=9=buffet|fast food
d7883~Name something people might do when they retire.~travel=46=vacation|cruise;move=23=move to florida|florida;golf=15=play golf;relax=9=sleep|rest|nothing;get a hobby=7=garden|fish
d7893~Name something you use for company when you're home alone.~television=39=tv;pets=17=dog|cat;music=14=radio;phone=10=internet|computer;book=10=read;movies=6
d7903~Name something you'd see in someone's shopping cart that would tell you that they're a parent.~diapers=42=wipes;formula=19=baby food|baby formula;sugar cereal=13=kids cereal|cereal|sugary cereal|lucky charms;toys=10;a child=8=kid|baby;snacks=8=fruit snacks|juice boxes|candy
d8033~Name a bad job for someone who hates kids.~teacher=36=school teacher|principal;day care employee=27=daycare worker|day care|child care;the babysitter=20=nanny;pediatrician=12=childrens doctor|doctor;clown=5=santa|santa claus|party clown
d8053~Name something that would ruin a cruise.~illness=34=sick|sea sick|seasickness|getting sick;rain=30=storm|bad weather;shipwreck=12=sinking|ship sinking|iceberg|hitting an iceberg|sinking ship;hurricanes=11;bad food=7=food poisoning;rough seas=5=waves|rough water|rocky boat
d8113~Name something you keep in a garden shed.~spade=29=shovel|tools;rake=23;lawn mower=22=mower;garden hose=18=hose;fertilizer=8=weed killer
d8203~Name a staple of a college student's diet.~ramen=35=ramen noodles|noodles|top ramen|cup of noodles;pizza=22;pasta=21=spaghetti|mac and cheese|macaroni;potato chips=13=chips;hamburgers=9=fast food|burgers
d8233~Name a public place where wimpy parents let their children act up.~mall/store=39=walmart|grocery store|supermarket;park/playground=32;restaurant=17=chuck e cheese;amusement park=7=disneyland|theme park;movie theater=2=movies
d8243~Name something you might bring on a date.~cash=38=wallet|money|credit card;flower=25=roses;phone=15;breath mints=15=gum|mints;lip balm=7=lipstick|chapstick|makeup
d8293~Tell me something you overdid as a teenager that you can laugh about today.~drinking=26=drugs|alcohol|beer;hair styling=20=hair|big hair|hairspray;going out/partying=20=sneaking out;makeup=9=eye makeup;eating junk food=8=food|junk food|eating;smoking=8;dieting/exercise=4=working out
d8393~Which occupation would you expect a guy named Poindexter to have?~scientist=41=professor|chemist|inventor;accountant=22=banker;computer programmer/tech=19=computers|it|tech support|computer geek|engineer;teacher=6=librarian;lawyer=6=attorney
d8513~For what reason might you suspect that the person you're dating is in the mob?~carries a gun=44=gun;lots of money=23=rich|money|expensive car|expensive gifts|cash;italian accent=20=italian|hes italian|accent;black clothes=7=black suit|suit|nice suits|the way he dresses|clothes;secretive=4=secrets|secret phone calls|doesnt talk about work
d8533~If you went out with Santa Claus, what might you do on your first date?~sleigh ride=36;make toys=26;eat cookies=19;deliver presents=7;sit on his lap=5;go to north pole=4
d8563~If you had to be locked inside a building for a year, which place would you want it to be?~shopping center=31=mall|shopping mall|walmart|department store;restaurant=26=bar;grocery store=23=supermarket;home=12=my house;hotel=7=casino
d8583~If a bad magician yanked a tablecloth from a fully set table, name something that might hit the ground.~plate=40=dish;glass=29=wine glass|cup;silverware=20=fork|spoon|knife|silver ware;candles=4;food=3=turkey
d8603~Name an activity you wouldn't want to do in the rain.~walk=35=run|jog|hike;picnic=23=bbq|barbecue;golf=16;baseball=14=play sports;drive=7;garden=3=yard work|mow the lawn
d8633~Name something you do before party guests arrive.~clean=46=clean the house;cook=26=cook food|make food|prepare food|set the table;decorate=11=put up decorations|blow up balloons;get dressed=5=change clothes;shower=4=take a shower;have a drink=3=drink|wine;go to the bathroom=2=use the bathroom|pee
d8653~Name something people do with both hands.~drive=40;dishes=14=wash dishes;massage=12=rub;clap=11;cook=10=knead dough;eat=6=eat a burger
d8683~Name a place where a mom might go when she says, "I need peace and quiet."~her bedroom=38=her room;take a bath=30=bathroom|bathtub|bath;spa=11=salon|nail salon;place of worship=9=church;library=6;park=3=a walk|beach
d8693~Name an employee you'd find at a fancy hotel but not at a budget motel.~concierge=32=desk clerk;bellhop=22=bellboy;valet=17=valet parking;doorperson=12=doorman;room service=8;chef=6=cook
d8773~Name a takeout food a family might have for dinner.~pizza=33;chow mein=28=chinese|chinese food;chicken=25=kfc|fried chicken;hamburgers=4=burgers|mcdonalds;mexican=3=tacos|mexican food;hot dogs=3;sandwiches=2=subs|subway
d8793~Name something from her childhood that a woman might keep forever.~doll/teddy bear=52=stuffed animal|toy|barbie;diary=17=journal;pictures=13=photo|photo album|yearbook;security blanket=11=blanket|baby blanket;piece of jewelry=5=necklace|ring|locket|jewelry
d8803~Name something people spend their tax returns on.~car=33=new car|car repairs;clothes=22=shoes;bills=15=debt;vacation=12=trip|travel;food=6;furniture=4=couch;tv=3=electronics|television
d8813~Name something the doctor begins to check as you get older.~heart=34=heart rate|ekg;prostate=28;blood pressure=18=pulse;colon=5=colonoscopy|rectum;vision=4=eyes|eyesight;hearing=4=ears;cholesterol=3
d8833~Name something parents think their teenage son spends too much time doing.~playing video games=31=video games;talking on the phone=18=texting|phone;watching tv=18=tv;chasing girls=12=girls|dating;listening to music=9=music;sleeping=5
d8843~Name something from home that you wish movie theaters had.~couch/recliner=42=sofa|comfortable chairs;bed=20;remote control=15=pause button|remote;pillows=6;blanket=5;alcohol=5=beer|wine
d8863~Name the most gentle farm animal.~lamb/sheep=33;cow=25;horse=13=pony;pig=11;bunny=8=rabbit;cat=5;chick/duckling=3=chicken|duck
d8873~Name a place where it's usually not okay to wear jeans.~place of worship=45=church;work=20=office|business meeting;wedding=14;beach/pool=7;funeral=4;fine restaurant=3=fancy restaurant|restaurant
d8883~Name a reason why a celeb might refuse to sign an autograph.~busy=42=in a hurry|late|no time;bad mood=15=having a bad day|angry;stuck up=14=rude|ego|mean;tired=11;no pen=8=doesnt have a pen;with family=4=kids|eating dinner|eating
d8903~Name a reason you may get a tattoo removed.~ex's name=46=name|wrong name|old girlfriends name|ex girlfriend|ex boyfriend|breakup|divorce;it's ugly=20=dont like it|hate it|regret;got old=15=age|too old|old;occupation=12=job|work|new job;faded=7=fading|misspelled
d8923~Name a way people try to stop a bloody nose.~hold head back=51=tilt head back|lean head back|head back|tilt head|hold head up;pinch nose=31=pinch it|squeeze nose;with a tissue=6=kleenex|use a tissue|tissue in nose|napkin|stuff tissue up nose;cotton in nose=4=cotton|cotton balls|tampon;cold towel=4=wash cloth|wet towel|towel|cold rag|cold cloth;ice=2=ice pack|put ice on it
d8943~Name a public place that you can almost never park right in front of.~hospital=26=emergency room;police station=18=city hall;courthouse=12=court;shopping center=11=mall|store|walmart;post office=10;bank=10;school=7=college
d9133~Name something that might creak.~floor=49=floorboards|wood floor|old house;door=22=door hinge|gate|hinges;stairs=17=steps;bones=7=knees|joints|your back;bed=5=bed springs
d9143~Name something people do on their hands and knees.~scrub/clean=47=scrub floor|clean floor|wash floor;pray=30=beg;crawl=9;exercise=5=push ups;look for item=3=look for something|look for contact lens|find something|look for contacts|search|look for keys;play=3=play horse|give a horsie ride|ride|play with kids
d9163~Name a place where kids always complain about having to go.~school=50=summer school;church=15;doctor/dentist=10;bed/sleep=9=bedtime;bathroom=6;family gathering=4=grandmas house|relatives house|family reunion|grandparents;shopping=4=store|grocery store|mall|clothes shopping
d9203~Name something that could happen when you don't pay the IRS.~go to jail=51=prison|arrested;pay penalty/fine=14=fined|penalty|late fees|owe more money;lose home/property=13=lose your house|take your house|repossess|take your stuff;get audited=13;garnish wages=6=take your paycheck|take your money|wages garnished
d9213~Name something that might keep new parents awake at night.~dog=35=dog barking|barking dog|pets;sex=22=making love;tv=18=television|movies;worry=17=stress|fear;neighbors=8=noisy neighbors|noise|loud neighbors
d9253~Name something a firefighter might have.~fire hose=34=hose|water hose;axe=25=ax;helmet=18=hat|fire hat;fire suit=7=jacket|uniform|coat|suit|fire proof suit;fire boots=7=boots;oxygen tank=5=oxygen|air tank;oxygen masks=4=mask|gas mask
d9303~Name the hardest thing to teach a dog to do.~roll over=30=roll;housebroken=21=use bathroom outside|potty train|potty outside|go outside|house train|housetrain;fetch=12=catch;stop barking=11=not to bark|bark|be quiet;sit=10;stay=8=stop
d9363~Name something a rookie police officer would be embarrassed to admit he misplaced.~weapon=35=gun;badge=20;handcuffs=18=cuffs;evidence=13=drugs;squad car=7=police car|car|cop car;criminal=3=prisoner|suspect
d9443~Name an animal you would not want to see sitting on your car.~bear=37;elephant=27;lion=12;skunk=9;snake=6;tiger=5;cat=4
d9463~Name something someone might do to embarrass themselves at Thanksgiving.~burp=36=belch;get drunk=24=drink too much;fart=21=pass gas;overeat=15=eat too much;throw up=4=vomit|puke
d9653~Name a style of ballroom dancing.~tango=32;waltz=27;foxtrot=15;salsa=7;rumba=5;cha cha=3;latin=3
d9703~On a bright, sunny day, why would you leave the beach?~too hot=40=hot|heat;sunburn=31=getting burned|burned;shark=11=shark sighting|shark attack;tired=6=sleepy;sick=5;crowded=4=too many people|too crowded
d9733~Tell me the worst thing to have break if you're stuck in bed on doctor's orders.~television=45=tv;remote control=20=remote;phone=17;furnace/ac=10=air conditioner|heater|heat;the bed=5
d9803~What is the worst thing to forget on a camping trip?~tent=49;sleeping bag=18=blanket;food=11;water=10;matches=6=fire|lighter;bug spray=4=repellent|off|insect repellent
d9813~What might a mail carrier keep on hand to deal with unfriendly dogs?~mace=43=pepper spray;stick=23=club|bat;treats=16=dog treats|dog food|dog biscuits|milk bones;bone=8;meat=5=steak;whistle=3
d9843~What part of the school day might a kindergartener look forward to?~recess=42=playtime|play|playground;lunch=23=snack time|snack|eating|food;nap time=18=nap|sleep;going home=9=end|last bell|end of the day;art=6=coloring|arts and crafts|painting|finger painting
d9893~What do new parents spend most of their time doing?~changing diapers=51=diapers;sleeping=16=trying to sleep;feeding=13=feeding the baby;holding the baby=11=rocking baby|playing with the baby;worrying=9=stressing
d9903~What might a new parent wish their baby would learn to do quickly to make life easier?~potty train=29=use the toilet|go to the bathroom|use the bathroom|potty;talk=28=speak;walk=28=crawl;sleep through night=7=sleep;feed themselves=6=eat|hold bottle|feed itself|eat by themselves
t0~At the beach, name something that might protect you from sun.~umbrella=38=beach umbrella;sunscreen=36;sun hat=14=hat;sunglasses=5;cover up=3=towel|clothes|shirt|blanket;shade=3=tent|tree|cabana
t1~After a week of camping, what luxury of home are you most excited to have again?~bed=35;shower=25=running water|hot water|hot shower|bath;tv=13;toilet=11=bathroom|indoor plumbing;electricity=4=lights;air conditioner=4;computer=3=internet|wifi|phone
t6~Name a reason why you might be nervous while driving.~weather conditions=24=bad weather|rain|ice|snow;heavy traffic=20=traffic;new driver=19=first time|inexperience|learning;spot a police car=17=police|cops|police behind you;tailgating=11=someone following you|being followed;lost=8=dont know where you are going
t7~Aside from animals, name something people hunt for.~bargains=38=sales|deals|shopping;treasure=16=gold|buried treasure;easter eggs=14;lost keys=11=keys|lost items;job=8=work;dates=7=love|mate|women|men|spouse|boyfriend|husband
t12~"Being in hot water" is one way of saying you're in trouble. Name another.~in the doghouse=30;on thin ice=28=walking on thin ice;in a pickle=15;burned your bridges=11;up the creek without a paddle=11=up a creek|up shits creek
t29~Give me a fruit or vegetable that is purple.~eggplant=39;plum=25;grape=22;cabbage=3=red cabbage|purple cabbage;beets=3
t30~Give me a part of your body that never stops growing.~hair=52;nails=25;brain/mind=6;feet=6=toes;bottom=4=butt;stomach=2=waist|belly
t35~How can you tell that your date isn't interested in the movie?~falls asleep=42=sleep;yawning=26;more into you=12=kissing|making out|looking at you;talking a lot=9=talking;bathroom often=6=goes to the bathroom|gets up|keeps getting up|leaves;goes home=3=walks out|wants to leave
t36~How can you tell one car apart from another of the same model and year?~color=47=paint;license plate=34=license|plates|tag;dents=6=scratches|damage;bumper stickers=4=stickers;tires=3=rims|hubcaps|wheels;dirty/clean=3=how clean it is
t44~If you ordered a pizza with the works, name a topping that you'd expect.~pepperoni=33;onions=27;mushrooms=14;sausage=10=meat;olives=6;anchovies=3;peppers=3=green peppers
t46~Instead of a horse, which animal is it hard to imagine a cowboy riding?~cow=39=bull;dog=22;pig=12;donkey=10=mule;elephant=7;camel=4
t49~If men carried purses, name something you'd find inside them.~wallet/money=34;cell phone=20=phone;cigarettes=17=cigars|lighter;keys=15;tools=12=screwdriver|pocket knife
t58~If all else fails, name something people get for Dad for the holidays.~tie=48=neck tie;tools=13=power tool|wrench;socks=12=underwear;money=12=gift card|cash;cologne=4=aftershave;shirt=4=sweater;watch=2
t59~In a large family, what often gets mixed up with that of your siblings?~laundry=48=clothes|underwear|socks;names=21;toys=11;birthdays=9;food=7=lunch;toothbrush=3
t61~If you wanted to impersonate Mary Poppins, what would you do?~flying umbrella=44=fly|carry an umbrella|umbrella;sing=23=sing a song;dance=8;spoonful of sugar=7=sugar|spoon full of sugar;british accent=6=accent|english accent;babysit=4=clean|watch kids|be a nanny
t67~If an alien landed at Christmastime, name a Christmas tradition that would be hard to explain.~santa=38=santa claus|santa coming down chimney;wrap/exchange gifts=22=gifts|presents|giving gifts|wrapping presents|gift giving;tree in house=20=christmas tree|tree|why we decorate a tree;caroling=8=singing carols|christmas carols|singing;kiss under mistletoe=7=mistletoe
t71~If you could describe yourself as a shape, name the shape you would be.~triangle=33;circle=22=round;square=14;oval=9;rectangle=9;diamond=4;star=3
t81~If you were driving someone else's car, name something that would be hard to get used to.~seat=44=seat position;brakes=19=pedals;steering wheel=11=wheel;mirrors=10;stick shift=8=stick|clutch|manual transmission|gear shift;stereo=5=radio
t100~Name an accessory that might be sold with a James Bond action figure.~gun=44=weapon;car=14=aston martin;sunglasses=11;phone=10;clothes=9=suit|tuxedo|tux|bow tie;watch=5;briefcase=4
t102~Name something that would be hard to steal from a hotel room.~television=41=tv;bed=37=mattress;table=7=desk;mini bar=6=refrigerator|mini fridge|fridge;couch=5=chair|sofa;picture=4=painting
t109~Name a comfort food that has cheese in/on it.~pizza=47;mac and cheese=21=macaroni|macaroni and cheese|mac n cheese;grilled cheese=10=grilled cheese sandwich|cheeseburger;nachos=9;crackers=9=crackers and cheese
t110~Name something a really smart kid probably spends his summer doing.~reading=50=reading books;study=17;summer school=15=at school;working=5=job;camp=5=space camp|computer camp;stay on computer=2=computer|playing on computer
t111~Name a reason a husband might send his wife flowers.~anniversary=51;apology=23=sorry|he messed up|to say sorry|he did something wrong|to apologize|in trouble|he cheated;birthday=12;valentine's day=6;mother's day=4
t112~Name something people claim to have seen that others think is crazy.~ufo=38=aliens;elvis=21;ghost=15;big foot=12=sasquatch|yeti;lochness monster=9=nessie;angel=5=god|jesus
t115~Name a sign your girlfriend might be turning into a mermaid.~grows tail=39=tail|she has a tail;she swims often=20=swimming|swims a lot;getting scales=15=scales;always in water=12=always wet|in the bathtub|long baths|takes long baths;gills=8
t117~Name something that you'd find more commonly in France than in the U.S.~wine=52;cheese=19=french cheese;french people=10=frenchmen;art=8=museums|art museums|paintings;beret=8
t119~Name something you make for dinner when you're short on time.~pizza=30;spaghetti=20=pasta;tv dinners=15=frozen dinner|frozen food|microwave dinner;hot dogs=12;sandwiches=10;mac and cheese=6=macaroni and cheese|macaroni
t124~Name something about you that has not changed as you've gotten older.~personality/attitude=41;eyes=34=eye color;name=11;sense of humor=6=humor;smile=5
t125~Name an animal that's often described as "beautiful."~cat=30;deer=20;horse=19;bird=13;lion=9;swan=3
t126~Name something that's difficult to do when driving a stick shift.~eat/drink=52;talk on phone=22=text|cell phone|use phone;smoke=8;change gears=5=shift|shift gears;stop=4=stop on a hill;park=3;steer=3
t127~Name a gift that a very practical woman would not be impressed by receiving from a man.~flowers=38;jewelry=27;perfume=13;candy=12;lingerie=7
t135~Name something naughty that a grandpa might secretly let his grandson get away with.~looking at girls=26=looking at porn|porn|looking at women|playboy|looking at magazines;sipping beer=22=drinking|drink beer|beer|alcohol;eating sweets=21=candy|eating candy|sweets|eating junk food|junk food;staying up late=20=staying up;bad language=8=cursing|swearing|cussing
t137~Name a reason you might be glad to put on a few pounds.~too thin=40=skinny|too skinny|underweight;wrestler/athlete=17=sports|football player|wrestling;been sick=13=sick|had been sick|recovering from illness;pregnant=12=pregnancy|having a baby;winter/keep warm=9=cold;actor/movie role=6=acting
t139~Name something people give as a housewarming gift.~plant=27=house plant;vase with flowers=19=flowers;fruit basket=15=fruit|food|cookies|pie;linens=13=towels|sheets|blanket;bottle of wine=11=wine;toaster=10=appliance|blender;dishes=5=plates
t145~Name a food that someone with high cholesterol might give up.~eggs=36;butter=14=fried food|grease;bacon=14=red meat|meat|steak;fried chicken=12=fast food;pizza=11;french fries=10
t147~Name something people do at the dinner table even though it's considered bad manners.~burp=41=belch;elbows on table=32=elbows|put elbows on table;talk with full mouth=18=talk with mouth full|talk with food in mouth;eat with hands=3=eat with fingers|use their hands|lick fingers;chew with mouth open=3=chew loudly|smack|smack lips
t148~Name something a shy man might wear to hide his face.~hat/headband=45=baseball cap;glasses=24=sunglasses;facial hair=16=beard|mustache;scarf=9=mask|bandana;hood=4=hoodie
t157~Name something for which a mermaid may be jealous of Barbie.~legs=46=feet|she can walk|walking;hair=21;ken=16=boyfriend|barbie has ken;wears clothes=5=clothes|shoes|dresses;car=5;lives on land=3
t158~Name a place where you sit until your name is called.~doctor's office=34=doctor|dentist|hospital;dmv=30=department of motor vehicles;court=20;classroom=9=school|class;restaurant=5
t159~Name someone the groom might not want at his bachelor party.~bride=35=fiancee|his wife|fiance;ex=20=ex girlfriend;dancer=16=stripper;mom=13=his mother|mother in law;dad=7=his father;father-in-law=6=brother in law
t160~Name a situation where you wouldn't want someone looking over your shoulder.~test=46=taking a test|exam;office=20=work;in the bedroom=18=sex|having sex;atm=9=bank|pin number;bathroom=3=urinal|peeing|toilet
t162~Name a Shakespeare play which was made into a movie.~romeo & juliet=34;hamlet=24;othello=14;macbeth=9;taming of the shrew=7;a midsummer night's dream=5;much ado about nothing=4
t166~Name something you see trained monkeys doing in sitcoms and movies.~dancing=38;talking=22;eating bananas=18;smoking=15=smoking cigars;driving=5=riding a bike
t167~Name something Christopher Columbus might have worried about during his voyage to America.~weather=42=storms;running out of food=16=food|starving|starvation|no food;sickness=15=disease|scurvy|getting sick;boat sinking=13=sinking|ship sinking|boat;getting lost=8=lost|falling off the earth|falling off the edge|the earth was flat;death=6=dying|drowning
t168~Name something you need to grow a vegetable garden.~seeds=41;tools=17;dirt=16=good soil;water=10=rain;sunlight=7=sun;fertilizer=5;yard=4=space
t171~Name a piece of equipment that was once considered modern technology, but few people even own anymore.~vcr=29=video player;typewriter=25=type writer;record player=13=phonograph|8 track player|record;radio=13=cassette player;pager=11=beeper;home telephone=6=landline|rotary phone|telephone
t185~Name a kid's game a grown man would look pretty silly playing.~hopscotch=32;hide n seek=17=hide and seek;tag=15;twister=11;jump rope=9=jumprope;musical chairs=8=duck duck goose;dress up=5=playing house
t188~Name something men do today but probably didn't do years ago.~cook=50;clean=15=housework|laundry|wash dishes|do dishes;watch tv=14;change diapers=9=babysit|take care of kids|raise kids|change babies;use computer=4=computer|internet;use cell phone=3=text|cell phone;shop=3
t189~Name a reason why someone might make fun of your dance moves.~they're jealous=25=jealous;don't know steps=25=you cant dance|bad dancer|dont know how to dance|you look bad;old fashioned moves=22=old|outdated|old fashioned|out of date;clumsy/tripping=17=two left feet|fall down;no rhythm=8=no rythym|off beat|no beat
t194~Name a job in which you need to dress well in order to succeed.~lawyer=52=attorney;model=15;salesperson=9=sales|car salesman;banker=9=banking|bank teller;ceo=7=business man|executive;teacher=4=professor
t195~Name a vegetable that is not green.~carrot=32;corn=28=corn on the cob;pumpkin=12;potato=9;beet=8;cauliflower=7;egg plant=4
t196~Name a last minute problem that could make you late for work.~traffic=35;car trouble=31=flat tire|car wont start|car;lost keys=11=keys|cant find keys|lost car keys;child is sick=7=sick kid|sick child|kids;no gas=6=out of gas|need gas;bad hair=5=hair
t197~Name a type of business that has regular customers.~restaurant=30=diner;grocery store=19;bar=17=pub;coffee shop=13=starbucks|cafe;bank=9;gas station=5;salon=4=hair salon|barber|beauty salon
t199~Name someplace you'd find a water fountain.~park=52;school yard=26=school|playground;amusement park=4;beach=3;library=3;civic center=2=mall|office building|museum|zoo;medical building=2=hospital|doctors office
t201~Name a slow-moving vehicle that you hate to get stuck behind.~bus=34=school bus;semi truck=26=semi|truck|18 wheeler;tractor=23=farm tractor|combine|farm equipment;garbage truck=6=trash truck;dump truck=4
t202~Name something you'd hate to find has happened to your car while it was parked.~hit by another car=43=hit|dented|hit and run;carjacked=17=stolen;keyed=13=scratched;broken into=10=window broken|broken window;flat tire=5;towed=4;parking ticket=3=ticket|got a ticket
t205~Name a reason a person might get rid of a pet.~moving=28=moved;they attack people=21=bite|bit someone|vicious|too aggressive;not housebroken=12=not house broken|peeing in the house|wont potty train;too messy=11=messy|smell|makes a mess;chew things=10=chewing|destroys things|chewed furniture;sickness=8=illness|sick|old;they're allergic=8=allergies|allergic
t206~Name something Snoopy does that your dog would not.~talk=34;fly/pilot=27=fly a plane;sleep on house=16=sleep on roof|lay on dog house|sleep on doghouse;read/write=13=type;dance=8
t207~Name something almost every bride wants at her wedding.~flowers=29=bouquet;cake=26=wedding cake;groom=16=husband;ring=10=wedding ring;white dress=8=dress|wedding dress;family=5=friends|her dad|father;gifts=3=presents
t208~Name a pastime that's considered more respectable than watching TV.~reading=39=reading a book;exercise=22=gym;sports=12=baseball|golf|football;crafts=9=knitting|sewing|scrapbooking;playing instrument=7=piano|playing piano;cooking=3;listening to radio=3=listening to music|radio
t224~Name a famous building that's big enough to house a dinosaur.~empire state building=38=empire state;white house=28;sears tower=17=sears building|willis tower;eiffel tower=9;buckingham palace=5=the palace
t225~Name a word people use to describe someone who's in a bad mood.~grouchy=28=grouch;grumpy=21=grump;crabby=18=crab;cranky=13=crank;angry=7=bitch;moody=5
t227~Name something in a woman's purse that a man would never ask to borrow.~lipstick=43=lip gloss|makeup;tampons=36=pads;compact=7=mirror|compact mirror|blush;eyelash curler=4;perfume=4
t228~Name a kind of cat you probably wouldn't keep as a pet.~tiger=36;lion=31;bobcat=10;jaguar=6=panther;leopard=6;feral=4=feral cat|stray|wild cat
t231~Name a type of professional who might overcharge if you don't know any better.~mechanic=42=auto mechanic;lawyer=23;doctor/dentist=19;plumber=6;car salesperson=5=car salesman
t235~Name something that people use less in the summer than in the winter.~coat=43=jacket;heater=29=heat|furnace;gloves=6=mittens;shovel=6=snow shovel;boots=5=snow boots;sweater=5;blankets=3
t237~Name a word that you'd probably see in a vacation brochure for Hawaii.~beach=29;aloha=25;sunny=17=sun|sunshine;surfing=8;volcano=6;beautiful=6=paradise;tropical=5=island
t239~Name a person in your life who it would be unwise to live with.~parent=43=mom|dad|mother;boss=19;sibling=18=brother|sister;ex=10=ex husband|ex wife;best friend=5=friend;boy/girlfriend=3=boyfriend
t241~Name a kitchen item that might be used to make lava on a volcano model.~baking soda=32;ketchup=32;jell o=8;water=7;soda=5;tomato sauce=5=tomato paste;pudding=4
t242~Name something that kids make out of paper.~airplanes=41=paper airplane|planes;snowflakes=23=snow flakes;footballs=10;cards/valentines=9=hearts;paper dolls=8=dolls|hats;crane/bird=4=swan|origami
t246~Name a professional you may come in contact with but should never flirt with.~cop=37=police officer|police;boss=25=supervisor;teacher=14=professor;priest=9=minister|preacher;lawyer=8
t254~Name something you'd see on the back of a car.~license plate=32=license;bumper stickers=31=stickers;bumper=17;dirt=5=dust;tires=4;lights=3=tail lights|brake lights
t255~Name something you might worry about while on a cruise ship.~ship sinking=48=sinking;iceberg=14;overeating=9=food|gaining weight;drowning=7=falling overboard|falling off;motion sickness=6=sea sick|seasickness|getting sick|sickness;hurricane=5=bad weather|storm;fire=3
t256~Name a profession in which rain can ruin a day's work.~construction=38=construction worker|roofer;house painter=21=painter|painting;landscaper=16=gardener|landscaping|lawn mowing|gardening;farmer=12=farming;athlete=5=baseball player|baseball;postal worker=3=mailman|mail carrier;lifeguard=3
t261~Name a word that describes someone who doesn't pull their own weight.~lazy=37=lazy bum;slacker=22=slack;freeloader=13=mooch|moocher;bum=11;deadbeat=9=loser;leech=6=parasite
t265~Name something you might find under a rock.~worm=30=earthworm;ants=27=insects;spider=12;dirt=11;roly poly=9=bugs|rolly polly|pill bug;slug=4=snail
t268~Name something around the house you might keep spare batteries for.~flashlight=42;remote control=26=remote|tv remote;radio=11;toys=8;music player=6=mp3 player|cd player;portable videogame=5=gameboy|game controller
t269~Name something rude people do while you're trying to talk to them on the phone.~talk to someone else=27=talk to others|talk to other people|talk to someone;eat=21=chew|chew gum;interrupt=21=talk|talk over you;hang up=11;put you on hold=8=hold;make noises=6=cough
t271~Name the easiest household chore.~washing dishes=18=dishes;dusting=17;vacuum=16;sweeping=14;taking out trash=11=trash|taking out garbage;picking up=10=clean room;making bed=6
t272~Name something a woman's doctor might advise her not to wear.~high heels=45=heels;pantyhose=23=hose;makeup=12;girdle/corset=9=tight clothes|tight jeans;perfume=4
t275~Name a type of pet that people rarely take out of their house.~cat=28;snake=24;bird=19;fish=15;hamster/gerbil=8=guinea pig;lizard=3=iguana
t276~Name something you might see at a cowboy's yard sale.~boots=26;saddles=25;cowboy hat=19;rope=7;horse=7;spurs=5;gun=3
t278~Name something that you need silence in order to do.~read=49;sleep=19=fall asleep;study=17=homework;think=4=concentrate;meditate/pray=4=yoga;take a test=3
t279~Name something people do for fun even though it scares them.~roller coasters=51=amusement park rides;bungee jumping=12;horror movies=11;sky diving=9;fun houses=8=haunted house;driving fast=5=racing;rock climbing=4=climb mountains
t286~Name something that always makes you feel better when you're lonely.~candy=33=chocolate|food|ice cream|eating;listening to music=19=music;pet=14=dog|puppy|cat;watching a movie/tv=14=movie;friend/phone call=10=phone|talking to a friend|calling a friend;have a drink=4=wine|alcohol|drinking;reading=3=book|a good book
t287~Name something you may not be good at the first time you do it.~ride a bike=32;driving=21;cooking=14;golf=11;skiing=9;skating=8=ice skating|roller skating
t291~Name something that kids can use in a pool to help them float.~raft=32=float;inner tube=19;beach ball=14=ball;life jacket=14=life vest;water wings=12=floaties|arm floaties;noodle=7=pool noodle
t292~Name something that's currently legal that people should be banned from doing while driving.~smoking=32=smoking a cigarette;eating=23;sipping drink=20=drinking|drinking coffee|drinking pop;using cell phone=18=cell phone|talking on phone|texting;applying make up=4=makeup|putting on makeup
t294~Name something you can see at a kid's birthday party.~balloons=28;clown=26=magician;cake=22;kids=6=children;inflatable jumping=6=bounce house|bouncy house|moonwalk|jumping castle;barney=2=dinosaur;party hat=2=hats|birthday hats
t304~Name something a leprechaun would have made for himself out of gold.~necklace=21=chain;shoes=20=boots;hat=19=top hat;ring=15;clover=8=four leaf clover|shamrock;pot of gold=8=pot;teeth=5
t309~Name an occasion that a man might propose to his girlfriend.~valentine's day=31=valentines;her birthday=22;christmas=18;at a wedding=11;anniversary=8=anniversary of dating;vacation=7=trip
t310~Name something that people try to squeeze themselves into.~jeans=48=pants|tight jeans|skinny jeans;dress=21;car=17;elevator=5=crowded elevator;bus=4=subway;bathing suit=3=swimsuit|bikini
t314~Name an event a child closes their eyes for.~sleep=51=nap|bedtime;scary movie=17;shots=12=getting a shot|doctor|vaccination;making a wish=7=birthday|blowing out candles|wish|birthday wish;prayer=5=praying|church;roller coaster=3=amusement park ride|ride;hide and seek=3=hide n seek|surprise|opening presents
t316~Name something that no wedding ceremony should be without.~bride=23;minister=22=priest|preacher|pastor;rings=19=wedding rings;music=12;flowers=8;groom=7=husband;vows=3
t317~Name a musical instrument that's difficult to play.~violin=34;harp=14;piano=14=organ;guitar=11;flute=9;trumpet=9;oboe=5
t318~Name a toy that might be operated by remote control.~car=52=race car|truck;airplane=28=plane;boat=11;tractor=4;motorcycle=3=bike;robot dog=2=robot|dog
t321~Name something deep sea divers wear that you'd look silly wearing in the pool.~flippers=48=fins;oxygen tank=33=oxygen|scuba tank|scuba gear|air tank;mask=8=goggles|scuba mask;wet suit=7;snorkel=3=snorkle
t326~Name something grownups sleep with in order to feel secure.~spouse=39=husband|wife|partner;extra pillows=19=pillow;stuffed animal=14=teddy bear;blanket=10;night light=8=light;gun=3=weapon;pet=2=dog|cat
t328~Name something you might ask a house sitter to do while staying at your place.~clean=36;water plants=33=plants;feed animals=8=feed the dog|feed pets|walk the dog|feed the cat;take out trash=8;get mail=7=pick up mail
t329~Name something that parents are always telling their kids to clean.~their rooms=49;their teeth=17;their hands=13;behind their ears=10=ears;their plates=8=dishes
t330~Name a reason you'd go by a nickname instead of your full name.~shorter=44=long name|full name too long|easier|name too long;dislike full name=31=dont like name|hate your name|dont like it;friends/family insist=12=family|people call you that|its what people call you;rare name/hard to say=7=hard to pronounce|hard to spell|weird name;nickname sounds cool=5=cooler|cute|its cool
t331~Name a place where it would be rude to laugh.~funeral=48=cemetery;church=17;library=16;serious movie=5=movie theater|movies|sad movie;hospital=5;court=4
t335~Name a typical holiday casserole.~green bean=23=green bean casserole;tuna=21=tuna noodle;chicken=17;turkey=15;sweet potato=11=yams;broccoli=5;mushroom=2=cream of mushroom
t336~Name a small creature who can be very noisy.~cricket=38=grasshopper;bird=28=parrot;chihuahua=15=dog|small dog|poodle;cat=11;frog=5
t338~Name something you might hook up to your TV.~dvd=49=dvd player|vcr;cable=25=cable box;video game=9=xbox|playstation|wii|game system|game console;antenna=6=rabbit ears;satellite dish=4=satellite;entertainment center=2=stereo|speakers
t339~Name something an office worker says they could use more of.~paper=28;time=16;money=16=pay|raise;pens/pencils=12;breaks/time off=11=vacation;assistance=7=help|assistant|secretary;coffee=6
t341~Name a canned food that you'd never eat directly from the can.~tuna=25=tuna fish;soup=24;beans=18=baked beans;corn=15;spam=8=meat;pet food=4=dog food|cat food
t342~Name a room in the house where people like to read.~bedroom=40=bed;den/family room=23=study;living room=22;bathroom=9;library=4
t345~Name a type of item that might be sold fake by a street vendor.~watch=52=rolex;purse=22=handbag;jewelry=11;fur/leather coat=7=fur coat|clothes|leather jacket;dvd=4=movies;perfume=3
t346~Name something people keep near their favorite easy chair.~remote control=47=remote|tv remote;magazines=18;telephone=11=phone;newspaper=10;books=9;drink=5=table with drink|beer|snacks
t347~Name something people do to keep warm in the winter.~snuggle=28=cuddle;drink hot cocoa=25=hot chocolate|drink hot chocolate|drink coffee;build a fire=25=fire|fireplace|sit by fire|start a fire;turn up heat=7=heater|heat|turn on heat;wear a coat=7=coat|bundle up|wear a jacket|wear sweater|sweaters;exercise=4;blanket=3=wrap up in a blanket
t348~Name a sea creature you'd hate to run into while scuba diving.~shark=42;sea snake=30=snake;octopus=12=jellyfish;whale=7;electric eel=2=eel;squid=2
t351~Name something that a person might change many times throughout their life.~hair=31=hair color|hairstyle;clothes=24=underwear;careers=20=job;address=9=home|where they live|house;last name=7=name;partners=4=relationships|spouse|boyfriends
t352~Name something you keep in your pocket or purse "just in case."~money=32=cash|change;personal products=24=tampon|pads|condom;tissue=18=kleenex;mace/weapon=12=knife|pepper spray|gun;medicine=6=aspirin|tylenol|pills|band aid;gum=5=breath mints
t357~Name a hygiene product that you hope your office mate uses every day.~soap=34;deodorant=30;toothpaste=19=toothbrush;shampoo=5;mouthwash=4;hand sanitizer=4=sanitizer;perfume=3
t358~Name a profession where you might be called a shark.~loan shark=31=banker|lending|loan officer;gambler=21=card player|gambling|poker player;pool player=15=pool;lawyer=14;car dealer=8=car salesman|salesman;agent=6=real estate agent;politician=5
t364~Name the worst thing to have to share with a sibling.~clothes=33;bedroom=25=room;bed=20;toys=10;food=4=dessert;bathroom=3;car=3
t365~Name a reason why a baby may be more fussy than usual.~hungry=32;teething=22=teeth coming in|teeth;tired=14=sleepy|no sleep|needs a nap;sickness=13=sick|illness;wet diaper=10=diaper|dirty diaper|wet;colic=3=gas|stomach ache
t366~Name something you'd expect to see a lot of in Hawaii.~beaches=25=sand;flower necklace=25=leis|lei|flowers;palm trees=15;water=9=ocean;hula dancers=7=hula girls;girls in bikinis=7=bikinis|women in bikinis|girls;pineapples=7
t368~Name something you wave in the air.~hands=39;flag=24;sign/banner=13;kite=11=streamer;lighter=6
t369~Name something kids use for fun, but adults use for exercise.~bike=48=bicycle;ball=24;jumprope=18=jump rope;trampoline=6;swimming pool=3=swimming
t374~Name a place you wait where it could be awkward to make too much small talk with others.~hospital=33=doctors office|waiting room;bathroom=29=public bathroom|restroom;bus stop=15=bus;jail=13=police station;voting booth=4;court/lawyer=4=courtroom|lawyers office
t376~Name an occasion for which people return to their hometown.~reunion=37=class reunion|high school reunion|family reunion;christmas=27=holiday;wedding=21=marriage;funeral=10;birthday=3
t385~Name a good occupation for a woman who was head cheerleader.~dancer=33=stripper;coach/teacher=28=gym teacher|cheer coach;model=16;motivational speaker=12=public speaker;fitness instructor=9=aerobics instructor|personal trainer|aerobics teacher|fitness trainer
t391~Name an ingredient that you use in baking but would not eat on its own.~flour=43;salt=20;butter=11;sugar=9;baking soda=7;vanilla=4=vanilla extract;oil=3=vegetable oil
t394~Name a personality trait you hope people use when talking about you.~kind=38;funny=25;friendly=10;smart=9;honest=7;happy=4;fun=3
t395~Name a gift that's great to give to children if you don't live with them.~drum=30=drum set|instrument;candy=22=chocolate;dog=16=puppy|pet;horn=12=trumpet|whistle|loud toy;guitar=10;toy gun=7=bb gun
t396~Name something parents worry that their kids do too much of.~watch tv=48=tv|watch television;eat=14=eat junk food;sleep=12;party=10=drink|drugs;play video games=5=video games|computer games;text=4=cell phone|talk on the phone|phone
t397~Name something you see on the set of every game show.~host=42=game show host;contestants=24;lights=12=camera;people=6=audience;podiums=5;announcer=4=microphone
t398~Name something people do in the woods that probably annoys the animals living there.~hunt=36=shoot|shoot guns;relieve themselves=33=pee|poop|go to the bathroom|use the bathroom;camp=16;cut down trees=7=cut trees|chop trees;litter=4=leave trash|throw trash
t399~Name a fruit that people might add to jello.~strawberry=20;apple=18;pineapple=16;peach=16;banana=14;grape=7;cherry=5
t402~No matter what your age, name something that can make you feel like a kid again.~eating sweets=29=candy|ice cream|eating candy|eating ice cream;falling in love=27=love;playing games/sports=13=playing|games|playing sports;being around kids=8=playing with children|playing with kids|kids|having kids;disney/theme park=7=disneyland|amusement park|disney world|roller coaster;riding a bike=6=bike;dancing=4=swinging|playing on a swing
t405~Name an appliance you avoid using when people are sleeping.~vacuum=34;blender=32;tv=10;dishwasher=7;washer/dryer=6=washing machine;microwave=5
t406~Name a breakfast food you could prepare using just one hand.~toast=39;eggs=28=scrambled eggs;cereal=23=bowl of cereal;waffle/pop tart=3;bacon=3
t411~Name a reason why you might want to hide from someone at work.~don't like them=39=dislike|annoying|hate them;late=29=late work;owe them money=19=owe money;it's your ex=8=ex boyfriend|dated them|old boyfriend|slept with them;in trouble=4=boss|got in trouble
t417~Name something you carry with you just in case but hate to get stuck carrying.~jacket=31=sweater|coat;purse/wallet=19;cell phone=17;camera=14;umbrella=12;water bottle=6=water
t418~Name something about money that's hard to explain to a kid.~taxes=37;credit=25=credit cards|debt;interest=12;budget=8=saving|saving money|bills;stocks=7=stock market|investing;mortgage=6;loans=5=borrowing
t419~Name something you would rent, but probably not buy.~limo/vehicle=37=car;dvd=23=movie|video;vacation home=22=house|beach house|cabin|vacation house;carpet cleaner=7=rug doctor|steam cleaner|carpet shampooer;tuxedo/gown=5=tux|suit|dress;storage unit=3=storage
t429~Name an ingredient in a casserole.~noodles=28=pasta;meat/fish=25=chicken|tuna|beef|hamburger|ground beef;cheese=23;green beans=11=vegetables;cream=9=cream of mushroom soup|soup|milk|cream of mushroom;eggs=4
t434~Name a breakfast item that you'd find on the menu of a fancy restaurant, but not your local diner.~eggs benedict=35=benedict;crepes=21;belgian waffles=15=waffles;bagel=13=bagel and lox|lox;quiche=8;croissant=4
t438~Name something that celebrities and young children have in common.~spoiled=45=spoiled brats;crave attention=15=attention|want attention|love attention|seek attention;have lots of toys=11=toys|money;immature=10=childish|tantrums|throw tantrums|whine|immaturity;no privacy=7;they pretend=5=play pretend|imagination|like to dress up|play dress up
t439~Name an instance when a parent might try to distract a child.~getting a shot=34=shot|at the doctor|doctors office;violent movie=20=violence|sex on tv|bad movie|inappropriate movie|sex scene;upset/hurt=15=crying|when crying|temper tantrum|when they are hurt;tooth pulled=12=dentist|pulling a tooth|loose tooth;shopping trip=8=shopping|grocery store|store;hiding a gift=8=christmas|hiding presents|buying a gift|santa|surprise party
t441~Name something a person might reach for at the dinner table.~salt and pepper=43=salt|pepper|salt shaker;glass=15=cup|drink;silverware=14=fork|spoon;bread=9=rolls;napkins=8;butter=6;food=5=potatoes|meat
t444~Name an activity people commonly take up after retirement.~golf=47;gardening=17;traveling=16;fishing=10;playing an instrument=3=piano|playing piano;knitting=3=crocheting
t447~Name something a bachelor might buy for his bedroom to make it more romantic.~candles=35;mirrors=25;colored lights=16=lights|lamp|dim lights|mood lighting;silk sheets=11=sheets|satin sheets|new sheets|bed;stereo system=6=stereo|music
t448~Name something kids do over their summer vacation.~swim=32;play=24=play outside;go to camp=17=summer camp;sleep in=12;travel=5=vacation|go to the beach;watch tv=3=tv;read=3
t451~Name a reason why someone might be able to retire at 40.~high paying job=33=good job|rich|good investments|made a lot of money|saved money;military veteran=20=military|army|soldier;won the lottery=20=lottery|win lottery;inheritance/family=10=rich family|rich parents|inherited money;pro athlete=9=athlete|professional athlete;started work early=7=worked since young|saved
t454~Name something that you would buy at a bakery for Christmas.~cookies=40;cake=17=christmas cake|cheesecake;pie=16;fruit cake=10;bread/rolls=10
t455~Name something you need when you're moving.~moving truck=44=truck|van|u haul;boxes=33;dolly=12=cart|hand truck;friends to help=6=friends|help|family;movers=4=moving company
t462~Name something that a circus performer's parents would cringe at seeing him perform.~tightrope=43=tight rope walking|high wire;trapeze=28=flying|swinging;taming lion=12=lions|lion tamer;sword swallowing=9=swallowing swords|sword swallower;eating fire=7=fire breathing|fire
t467~Name a movie that has become a cult classic.~rocky horror=31=rocky horror picture show;pulp fiction=20;a clockwork orange=15;breakfast club=12;napoleon dynamite=11=napolean dynamite;blair witch project=6=blair witch
t468~Name a tourist attraction that offers a great view.~grand canyon=30;empire state building=15;space needle=14;eiffel tower=12;washington monument=9;niagara falls=7;st. louis arch=5=gateway arch|the arch|saint louis arch
t470~Name a part of grooming that you'd spend more time on before a big date.~fixing hair=39=hair;applying makeup=21=makeup;shaving=18;dressing=7=clothes|getting dressed|picking out clothes;showering=6=washing;brushing teeth=6=teeth
t474~Name a food that would be disgusting to be fed romantically.~fish=28=sushi|sardines|oysters;soup=19;pizza=16;noodles=12=spaghetti|ramen;hot dog=8;ribs=7=barbecue ribs;chicken=6=wings|chicken wings
t477~Name an occupation where women are often portrayed as sexy.~nurse=33;dancer=25=stripper;model=17;waitress=13=bartender|hooters girl;secretary=7=receptionist
t478~Name something a deejay needs to play a gig.~music=34=records|cds;turntable=23=record player;microphone=16=mic;laptop/ipod=12=computer;sound system=9=speakers|stereo
t479~Name something a pirate has to take off before he goes to bed.~eye patch=32=patch;hook=24;hat=21;wooden leg=7=peg leg|leg;sword=6=weapon;parrot=5=bird
t480~Name a vegetable that people like to steam.~broccoli=52;carrots=24;corn=7;cabbage=5;cauliflower=4;asparagus=4;green beans=3
t482~Name something restaurants have in them to appear fancier.~table linens=33=table cloth|tablecloths|cloth napkins|linen napkins|nice tablecloths;fancy food=28=good food|lobster|caviar;candles=20=flowers;wine list=9=wine;chandelier=8=dim lighting|lights
t484~Name something you can buy at a western store that you probably can't buy in a regular clothing store.~cowboy boots=41=boots;cowboy hat=34=hat;chaps=7;spurs=6;rope=3=lasso;saddle=3
t584~Name something a gladiator might take into battle.~sword=44;shield=29;helmet=13=armor;axe=8=ax;trident=6=spear
t585~Name something you do in front of the mirror that you might not want anyone else to see.~dance=32;singing=30;flexing=12=flex muscles;popping a zit=10=squeeze pimples|pop pimples;nose picking=9=pick nose;be nude=7=look at yourself naked|naked|undress
t591~Name a canned food you always have in your cupboard.~baked beans=43=beans;tomatoes=15=tomato sauce;spaghetti=12=ravioli|spaghettios|chef boyardee;soup=12;tuna=6=tuna fish;corn=4
t594~Name something you wish people would do more often.~be polite=31=manners|be nice|be kind|be courteous;smile=22=laugh;say thank you=18=thank you;shower=12=bathe|wash;pray=11=go to church;help others=6=help|volunteer|donate
t596~Name something that is dangerous for children to play with.~knives=30=sharp objects;matches=25;fires=16;guns=12;scissors=12;electrical socket=5
t598~Name something kids want to do over and over when they first learn it.~ride bike=33;talk=25=say words;walk=16=crawl;swim=11;tie shoes=8;read=7
t601~Name something a stay-at-home parent does while the kids are napping.~clean=46=clean house|laundry;sleep=25=nap|take a nap|rest;watch tv=13=tv|soap operas;cook=10;read=6
t604~Name something you should always point out to a friend even though it's embarrassing.~food in teeth=29=something in teeth;need a kleenex=24=booger|something on nose|boogers in nose;bad breath=21;zipper down=16=zipper|fly open|fly down|open fly|unzipped pants;body odor=6=they smell;behaving badly=3=bad behavior|rude|drunk
t616~Name something kids love to drink.~soft drink=37=soda|pop|coke;kool-aid=27;juice=21=apple juice|juice box;milk=9=chocolate milk;hot chocolate=4=hot cocoa
t625~Name something you see on the cover of a Christmas card.~santa=40=santa claus|sleigh;christmas tree=22=tree;snow=14;nativity scene=12=jesus|manger|nativity|baby jesus|manger scene;family photos=6=family|family picture|picture of family;snowman=6
t627~Name something dogs like to chase.~cats=47=squirrels|rabbits;cars=19;tails=16=own tail;balls=13=frisbee;mailman=5=people
t630~Name something people might skip.~breakfast=38;class=30=school;jump ropes=11=rope|rocks;lunch=10=meals|dinner;work=6;church=5
t636~Name a command people give their dogs that they might wish they could give to their teenagers.~sit=32;stay=24=stay home;come here=16=come|come when called;fetch=14;speak=9=speak when spoken to;quiet=5=shut up
t637~Name something a really lazy guy might teach his dog to fetch for him.~beer=34=beer from the fridge|drink;remote=26;newspaper=19=paper;clothes/shoes=18=slippers;cigarettes=2
t638~Name something that people in the military use all the time.~uniforms=39;combat boots=24=boots;helmets=19;camouflage=13=camo;dog tags=5
t639~Name something people hate being interrupted while doing.~eating=25=dinner;talking=24=talking on the phone|conversation;sleeping=19=a nap;reading=16;bathing=15=shower|using the bathroom|going to the bathroom
t640~Name something on her body that a woman might try to cover up.~stomach=26=belly fat|belly;cleavage=20=breasts|chest|boobs;pimple=18=acne|zit;tattoo=17;mole=12=birthmark;wrinkles=5=cellulite|stretch marks
t645~Name someone that people have to hire if they decide to build a house.~contractor=40=builder|construction worker|construction company;carpenter=22=roofer|framer;architect=16;electrician=14;plumber=3
t648~Name something you buy by the roll.~toilet paper=37=tp;paper towels=27;tape=10=duct tape;bread=8=dough|cookie dough|rolls|biscuits;wrapping paper=7=christmas paper|gift wrap;film=6=camera film;carpet=5=rug
t654~Name a movie about robots.~i robot=43;robocop=21;terminator=13;transformers=12;short circuit=5=johnny five;wall-e=5=walle
t656~Name something you would put in a smoothie.~strawberry=42=berries;banana=28;blueberry=12;chocolate=10=yogurt;mango=8
t657~Name a movie with talking animals.~dr. dolittle=30=doctor dolittle;madagascar=23;babe=21;shrek=13;lion king=12
t658~Name something the U.S. government spends too much money on.~wars=43=iraq|iraq war;foreign aid=23=other countries|helping other countries;welfare=17=food stamps|welfare programs;politicians=9=government salaries|politicians salaries|themselves|congress;defense=8=military|weapons|army
t662~Name a sport that shouldn't be played in high school.~football=34;hockey=21;boxing=15;wrestling=13;golf=9;rugby=8
t670~Name something people do to relax.~read=34=read a book;bathe=26=take a bath|hot bath;watch tv=16=tv;sleep=10=nap;listen to music=9;spa=5=massage|hot tub
t674~Name something that usually happens in September.~school begins=37=school|back to school|school starts;labor day=35;leaves turn color=12=leaves fall|leaves change color|leaves changing;fall=6=autumn;football season=3=football
t677~Name a holiday that people wear special colors for.~christmas=51;st. patrick's day=28=saint patricks day;fourth of july=12=4th of july|july 4th;easter=3;halloween=2
t686~Name something that never lasts as long as you hope it would.~money=46=paycheck;love=20=relationship|marriage;vacation=17=weekend|holiday;making love=7=sex;food=5=dessert|ice cream
t691~Name a sound kids make when they sing "Old MacDonald."~oink=32;moo=31;quack=29;e-i-e-i-o=6=eieio|eeii o;cluck=2
t695~Name a type of receipt that a wife might find in her cheating husband's pocket.~hotel/motel=50=hotel receipt;jewelry store=21=jewelry|ring|necklace;florist=10=flowers|flower shop;restaurant=9=dinner;lingerie/clothes=4=victorias secret;bar=2=drinks|strip club;perfume=2
t696~Name something you might buy used.~cars=50;clothes=20;furniture=15;book=8;electronics=6
t698~Name something you see on a roulette table.~chips=33=poker chips;ball=20;numbers=17=red and black|red|black;money=8;wheel=7;dice=7;cards=5
t710~Name something you might do when your hair is a mess.~wear hat=34=hat|put on a hat|baseball cap;comb it=33=brush it|brush hair;wash it=11=wash hair|shampoo|shower;hairdresser=9=go to salon|get it cut;scarf=4=cover it;ponytail=2=put it up|pull it back|bun
t712~Name something you should read the manual before using but most people don't.~car=33;tv=32;computer=17;cell phone=5=phone;microwave=4=appliance;dvd player=3=vcr
t716~Name something you would applaud.~concerts=49=singer|music;plays=21=performance|musical;graduation=12=graduates;game show=10=winner;speaker=8=speech
t717~Name a place that has a lot of exits.~movie theater=36=theater;hospital=24;shopping mall=17=mall;school=14;freeway=9=highway|interstate
t720~Name something you would give up if you were training for a marathon.~candy=44=sweets|chocolate|desserts;fast food=19=junk food|mcdonalds;smoking=15=cigarettes;soda=11=pop;alcohol=10=drinking|beer
t721~Name something pregnant women have trouble getting out of.~car=31;bed=19;chair=12=couch|sofa|recliner;clothes=11=pants|shoes;weight=10;labor=8;bathtub=5=tub|bath
t727~Name something people often buy on credit.~car=52;house=16;clothes=11=shoes;furniture=9;appliances=7=tv|electronics;gasoline=5=gas
t734~Name something you might keep within arm's reach while on a road trip.~phone=38=cell phone;map=33=gps;water=15=drink|soda|snacks|coffee;money=8=wallet|change;purse=6
t740~Name something that both infants and adults find soothing.~music=48;affection=15=hugs|cuddling|being held;bathing=15=warm bath;sleeping=8=nap;milk=5=warm milk;rocking=3=rocking chair
t742~Name something you might do while stuck in traffic.~listen to radio=43=radio|listen to music|music;sing=20;talk on the phone=17=phone|call someone;text=11=text message;read=9=read a book
t744~Name something you hate cleaning.~bathroom=38=shower|bathtub;the toilet=30;stove=14=oven;refrigerator=7;windows=6;dirty dishes=5=dishes
t748~Name a type of ball you would be surprised to see a golfer tee off with.~basketball=30;football=23;baseball=20;tennis ball=6;bowling ball=5;soccer ball=5;beach ball=3;ping pong ball=2
t750~Name something you might find in a freezer.~meat=33=chicken|beef;ice=31=ice cubes;ice cream=22;popsicles=4;pizza=2=frozen dinners
t751~Name something a waitress should never be without.~pen=51;pencil=25;pad=8=order pad|notepad|paper|notebook;apron=3;good hearing=3;broom=2;car=2;comfortable shoes=2=good shoes|comfy shoes|shoes
t760~Name something that goes around the world.~plane=45=airplane;sun=30;moon=16;satellite=3=space station|space shuttle;ship=3=boat|cruise ship
t761~Name a way to prepare eggs.~scrambled=41;fried=23=fry;hard boiled=18=boil;over easy=7;poached eggs=6=poached;sunny side up=5=sunny side|sunnyside up
t764~Name something you might find on a deserted island.~palm tree=41=coconut tree|trees;sand=33;water=6=ocean;dirt=4;land=2;wild animals=2=animals|monkeys;fruit=2=coconuts;cactus=2
t767~Name a way that you can tell your dog is sick.~lays around/mopes=44=tired|lethargic|sleeps a lot|sleeping|no energy;throws up=17=vomits;nose is hot/dry=12=hot nose|dry nose|warm nose|nose is warm|nose;won't eat=11=not eating|doesnt eat;whines/yelps=4=whimpers|crying;coughs=3;doesn't bark=3=quiet
t769~Name a food that is commonly served as an appetizer.~cheese=34=cheese sticks|mozzarella sticks|cheese and crackers;chicken wings=30=wings|buffalo wings;shrimp=16=shrimp cocktail;chips=13=chips and dip|chips and salsa|nachos;salad=7
t771~Name a place children are sent when they misbehave.~bedroom=47=their room|bed;corner/time-out=31;principal's office=8=principal|the office;juvenile detention=7=juvenile hall|juvie|detention|detention center|jail;boarding school=3=military school|boot camp
t774~Name something a first-time knitter makes.~scarf=27;blanket=24;sweater=22;hat=10;socks/slippers=5=booties;potholder=3;mittens=3=gloves
t779~Name something Switzerland is famous for.~chocolate=29;alps=24=mountains|swiss alps;swiss cheese=23=cheese;skiing=12;watches=7=clocks|swiss watches;bank accounts=5=banks|swiss bank accounts
t781~Name a place that offers senior citizen discounts.~restaurant=50=dennys;movie theater=14=movies;department store=10=store|clothing store;hotel=10;grocery store=5;drug store=4=pharmacy;airline=2=airplane
t787~Name something parents do for their children long after the children could do it themselves.~feed them=43=cook|cook for them|make food|make lunch;laundry=25=wash clothes;dress them=9=dress|get them dressed;clean their rooms=7=clean|clean up after them;pay bills=6=give them money|money;tie their shoes=5
t789~Name a ride at Disneyland.~space mountain=34;teacups=23;matterhorn bobsled=18;small world=14;splash mountain=6;tower of terror=5
t790~Name something that always comes in pairs.~shoes=48;socks=35;twins=6;eyes=2;gloves=2;jeans=2=pants
t792~Name the most famous person alive.~barack obama=52=the president|obama;oprah=32;bill gates=6;will smith=5;madonna=5
t802~Name an instance when a teenager would be reminded to use their head.~school/test=46=taking a test|exam;driving=18;at a party=12=drinking|drugs;on a date=11;in a fight=8
t820~Name something a parent would not want their kid doing in his school picture.~frowning=29=not smiling;picking his nose=26;crying=18;making a funny face=10=silly face|making faces|funny face;sticking out tongue=6=sticking tongue out|tongue out;blinking=4=closed eyes|eyes closed
t825~Name a job that doesn't allow you to be very creative.~police officer=30=cop;accountant=28=accounting;secretary=15=receptionist|data entry;fast food worker=15=mcdonalds|cook;cashier=10
t831~Name something guys like to shoot.~guns/target=29=rifles;animals/birds=24=deer|ducks;pool=19=billiards;basketball/hoops=16;the breeze=5
t834~Name something great about being an adult.~freedom=31=independence|being independent|no rules|no parents|do what you want;no curfew=23=no bedtime|stay up late;allowed to drink=13=drinking|can drink|drinking alcohol;make decisions=12=own decisions|make own rules|make your own decisions;driving=11=can drive|car;making money=10=money|having money|job
t835~Name a job where networking is key.~sales=46=salesman|salesperson;lawyer=17;realtor=14=real estate|real estate agent;finance=14=stockbroker|banker;politician=9=politics
t839~Name something you might see at a grocery check out counter.~magazines=40=tabloids;cash register=23=register|credit card machine;candy=22=gum;clerk=7=cashier|bagger;paper bags=2=bags|plastic bags;scales=2
t849~Name something people often open their mouth to do.~talk/yell=42=speak|scream;eat/drink=41;yawn=8;sing=4;dental work/clean=3=dentist|brush teeth
t851~Name something that kids who are home schooled would have a hard time getting used to in public school.~classmates=47=other students|other kids|students|kids|crowds|bullies;different teachers=21=teachers;cafeteria food=16=lunch|cafeteria|lunch room;bells/schedules=10=changing classes;gym class=6=pe|recess
t855~Name something you might scratch.~head=39;your back=22;lottery tickets=18=lotto ticket|scratch off;bug bites=10=itch|mosquito bite;buttocks=6=butt;car=5
t857~Name something everyone complains about.~weather=25;work=21=their job|boss;money=17;bills=14;taxes=12;traffic=6;gas prices=5=gas|price of gas
t866~Name something that comes in packs of six or twelve.~soda=36=pop;beer=35;eggs=9;hot dogs=4=hot dog buns|buns;toilet tissue=3=toilet paper;gum=3;donuts=3=doughnuts
t869~Name a pet that isn't much work, but also isn't much fun.~fish=46=goldfish;reptile=21=snake|turtle|lizard;bird=5;cat=4;rat=4=mouse;hermit crab=4;dog=4;pet rock=4
t874~Name something a childless couple does more than a couple with kids.~traveling=41=vacation;going out=30;eat out=17=dinner out|go out to eat|dine out;relax=7=sleep|rest;shopping=5
t875~Name a video game console.~xbox=37;playstation=30;wii=16;sega genesis=12=sega;atari=5
t881~Name an exotic animal you would like to eat.~snake=23;tiger=23;alligator=18;monkey=13;zebras=13;ostrich=10
t882~Name a breakfast cereal that adults hate but children don't.~raisin bran=27=bran;cheerios=25;wheaties=20;corn flakes=16;special k=12
t887~Name something you buy that has to be weighed first.~fruit=47=apples|produce|bananas;meat=27=lunch meat|deli meat|beef;vegetables=8=potatoes;fish=7=seafood;cheese=3
t891~Name something that's really, really hairy.~ape=38=gorilla|monkey;dog=27;human=15=man|back|chest;cat=7;bear=5;skunk=3
t901~Name a flower that can also be a woman's name.~rose=40;lily=26;daisy=21;poppy=7;violet=6
t906~Name a famous cop from TV or movies.~robocop=37;frank poncherello=17=ponch|poncherello|erik estrada|chips;dirty harry=16=clint eastwood;baretta=12;kojak=11;magnum pi=7=tom selleck|magnum
t909~Name an event where you might find ticket scalpers.~concert=47;basketball=23=basketball game;baseball=9=baseball game;football=9=football game|super bowl;hockey=7=hockey game;race track=5=race
t937~Name something a man might charge on a credit card that would make his wife suspect he's cheating on her.~hotel/motel=41=hotel room;lingerie/clothes=25=underwear;jewelry=14=ring|necklace;flowers=12=roses;perfume=3
t941~Name a food you might eat on a stick.~corn dog=50=hot dog;popsicle=23=ice cream;chicken=11;shish kebab=9=kabob|kebab|shish kabob|meat;candy apple=7=caramel apple
t946~Name something a woman wears when she's feeling fat.~girdle=26=spanx|corset;sweats=22=sweatpants|sweatshirt;big shirt=18=baggy clothes|baggy shirt|loose clothes|big clothes|t shirt;black clothes=13=black|black dress;muumuu=13=moo moo
t955~Name a type of machine that requires coins.~vending machine=44=pop machine|soda machine|candy machine;slot machine=28;payphone=12=pay phone|phone;washer=6=washing machine|laundry|dryer;parking meter=3=parking
t960~Name something that happens in the royal family that usually makes the news.~affairs/scandals=47=cheating|divorce;weddings=33=marriage;deaths/funerals=13;family feuds=2=fights;births=2=babies|birth of a baby|pregnancy
t967~Name an event that wives get more excited about than their husbands.~wedding=50;sale=21=shopping;valentine's day=13=valentines;mother's day=5;anniversary=4
t969~Name the coldest room in the house.~bedroom=34;bathroom=33;basement=14;living room=8;dining room=3;garage=2
t970~Name a place you might ride your bicycle to.~the park=47;the store=21=grocery store;school=18;work=6;friend's house=4=friends;the beach=4
t972~Name something that just about everybody has a jar of in their refrigerator.~jam=32=jelly;mayonnaise=25=mayo;pickles=18;mustard=13;peanut butter=5;ketchup=4
t974~Name something that people's bodies tell them it's time to do.~go to sleep=34=rest;go to bathroom=33=pee|poop|use the bathroom;eat/drink=13;take a bath=12=shower|bathe;exercise=3=lose weight|diet
t982~Name somewhere children love to go but adults don't.~park=42=playground;amusement park=22;chuck e cheese=20=chuckie cheese;petting zoo=11=zoo;arcades=5
t984~Name something people store in a cupboard.~dishes=33=plates;canned food=25=food|cans;flour=20;cups=9=glasses|mugs;sugar=7;cereal=6
t985~Name something pregnant women are warned not to do.~drink alcohol=45=drink;smoke=36;lift heavy things=6=heavy lifting|lift|lift heavy objects;run=4=exercise;drugs=3=take drugs
t989~Name something that people want to do early in life.~have children=32=have kids|get pregnant;travel=22=vacation;getting married=17=get married|find love;retire=13;go to college=11=education;get rich=5
t992~Name something you close.~door=39;window=27;mouth=17;eyes=10;book=7
t995~Name something that can make a long flight seem even longer.~crying baby=51=babies crying|screaming kids|screaming baby|kids;turbulence=23;bad weather=11=storm;no leg room=11=legroom|small seats|uncomfortable seats|cramped seats;delays=4=layover
t996~Name something you'd have at a Hawaiian theme party.~food/luau=33=pig|roast pig;leis/flowers=31=lei;grass/hula skirts=13=grass skirts;hula dancers=7=hula|dancers|hula girls|dancing;island cocktails=4=drinks|cocktails|pina coladas;hawaiian music=4=music
t998~Name a place where you would find a vending machine.~hotel=27=motel;hospital=23;airport=18;cafeteria=13=lunchroom;schools=12;break room=7=work|office
t1004~Name a type of repairman whom you suspect is out to cheat you.~plumber=36;mechanic=35=car mechanic;roofer=8;electrician=5;cableman=4=cable man|cable guy;tv repairman=2=tv repair;builder=2=contractor|construction
t1011~Name someone famous with the first name of Michael.~michael jackson=42;michael jordan=31;michael douglas=15;michael landon=6;michael j. fox=4
t1014~Name something you do at a concert.~dance=31;sing=31=sing along;scream=19=yell;drink=11;clap=8=cheer
t1015~Name something that your kids might do before asking you for a favor.~do chores=25=clean their room|clean;say i love you=19=say i love you mom;hug/kiss you=16;compliment/suck up=15=flatter;behave/act sweet=13=act nice|be good|be nice;make plans=12
t1024~Name something you might do to celebrate during the summer.~party=49;at the beach=27=swim;barbecue=14=bbq|cookout|grill;picnic=6;fireworks=4=fourth of july
t1028~Name something you might see at a carnival.~ferris wheel=36;rides=26;clowns=25;elephants=8=animals;children=5=kids
t1030~Name something people do with their mouth.~talk=41=speak;chew=35=eat;kiss=11;whistle=8;smile=5
t1031~Name something a person might do as part of spring cleaning.~clean window=41=windows|wash windows;dusting=24;clean closet=19=closet|organize closet|clean out closet;garage sale=10=yard sale;clean garage=6=garage
t1034~Name a movie monster you think could take Dracula in a fight.~godzilla=43;frankenstein=26;king kong=13;wolfman/werewolf=10;freddy krueger=5=freddy;jason=2=jason voorhees|friday the 13th
t1039~Name an excuse for lateness that bosses get sick of hearing.~overslept/alarm=27=alarm didnt go off|alarm clock didnt go off|alarm clock|slept in;traffic jam=26=traffic;car trouble=20=flat tire|car broke down|car wouldnt start;missed bus/train=17=late bus|bus was late;sick kids=4=sick child|kids;not feeling well=3=sick|feeling sick
t1045~Name something every husband wants to come home to.~cooked meal=51=dinner|food|hot meal|dinner on the table;loving wife/kids=31=wife|family|happy wife;clean home=11=clean house;hot lovin'/sex=4=naked wife;peace & quiet=2=quiet
t1047~Name a member of the wedding party.~bride=45;bridesmaid=15;maid of honor=15;groom=13;best man=12
t1050~Name something that comes in a box.~cereal=38;shoes=35;chocolate=14;candy=8;jewelry=5=ring
t1051~Name something you would like to see when traveling through Europe.~eiffel tower=43=paris;big ben=27=london;stonehenge=16;alps=8=mountains;rome=6=colosseum|italy
t1052~Name a reason why a person might be jumping.~for joy/good news=34=happy|excited|won the lottery;jumping jacks/exercise=21;playing jump rope=21=jump rope|playing jumprope;sky diving=11;on a trampoline=7;to reach something=3=trying to reach something|to get something
t1054~Name an animal that might be described as majestic.~lion=52;horse=19;eagle=13=bald eagle;tiger=9;unicorn=7
t1057~Name something you might brush.~hair=37;teeth=32;pets=16=dog|cat;paint=10;your shoulders off=5=shoulders|dust off your shoulder
t1064~Name a snack that's sold at sporting events.~hot dogs=45;popcorn=25;peanuts=15;nachos=5;pretzels=3
t1074~Name a legendary baseball player.~babe ruth=24;jackie robinson=19;joe dimaggio=18;hank aaron=17;mickey mantle=14;nolan ryan=8
t1075~Name something people buy that comes in "stick" form.~gum=40=chewing gum|stick of gum;deodorant=31;butter=16;lipstick=6=chapstick;glue=2=glue stick
t1080~Name a junk item lying around in your house.~newspapers=22=old newspapers;magazines=20;mail=20=junk mail|papers;car=13=broken car|car parts;tires=13=old tires;televisions=11=old tv|broken tv
t1104~Name something that has a manager.~store=33;restaurant=24;sports=14=sports team|baseball team|team|baseball;employee=8;actor=6=celebrity|actress;rockband=5=band|singer;me=2
t1106~Name an occupation in which you are on duty.~police officer=31=cop;soldier=22=military|army;doctor=18;nurse=17;firefighter=12=fireman
t1111~Name something you'd find in a ring.~gems=51=diamond|stone;boxer=19=wrestlers|boxing;inscriptions=10=engraving|name;dirt=7;circus act=6=circus|lion|clown|circus animals
t1119~Name something people might bring to a gym.~towel=40;water bottle=25=water;change of clothes=9=clothes;gym bag=7=bag;sneakers=7=shoes|tennis shoes;gym clothes=7=workout clothes|gym shorts
t1125~Name an annual event that you do not look forward to.~birthday=27;tax time=24=taxes|tax day|doing taxes|income tax;family reunion=22=reunion;christmas=18=holidays;doctor's appointment=9=physical|doctor visit|checkup|annual physical
t1131~Name a furry creature that would not make a good pet.~bear=39;skunks=26;lions=16;raccoons=7;rat=6;tiger=6
t1134~Name something you do while you soak in the bathtub.~read=51=read a book;relax=25=sleep;listen to music=11=music;sing=8;drink wine=5=wine|drink
t1136~Name a reason why you might close your eyes.~sleep=39=tired;scared=23=fear|scary movie;bright light=16=sunlight|sun;kiss=9;sneezing=8;praying=5
t1141~Name something that loses its elasticity.~clothes=46=pants|sweatpants|elastic waistband|underwear;skin=31=face;elastic bands=13=rubber band|elastic;balloon=4;pantyhose=2
t1145~Name something you think of when you think of China.~chinese food=40=rice;great wall of china=17=the great wall;exports=14=made in china|cheap products|toys;population=13=overpopulated|lots of people|crowded;chopsticks=10;pandas=6
t1165~Name something you would not want to wake up next to.~corpse=33=dead body|dead person;bear=21;snake=17;spider=11=bugs;stranger=10;an ex=8=ex husband
t1166~Name something that is never there when you need it.~money=40;pen/pencil=14;significant other=13=husband|spouse|boyfriend;police officer=11=police|cop;keys=9=car keys;friends=7;remote control=6=remote
t1167~Name a sport for which athletes wear special shoes.~american football=25=football;bowling=19;soccer=17;golf=15;baseball=10;basketball=7
t1169~Name a place where people like to go skiing.~colorado=29;aspen=23;mountains=22;the alps=12=swiss alps;tahoe=7=lake tahoe;the poconos=7
t1170~Name something that might be served at a poolside snack bar.~soft drinks=44=soda|pop;ice cream=15;hot dogs=14;chips=13;fruit=8=fruit salad;beer=6
t1174~Name something you might make someone do while they are hypnotized.~bark=38=bark like a dog;talk=23=tell the truth;act like a chicken=17=cluck like a chicken|act like an animal|chicken;dance=15;sing=7
t1184~Name something a tall person might say is too short for them.~pants/clothing=35=jeans;doorway/ceiling=20=door;bed=14;a partner=11=date|girlfriend;sink=9=counter|kitchen counter;shower head=7=shower
t1205~Tell me something you'd hear on the radio that would lead you to believe that the host is inexperienced.~stuttering=39=um|saying um|ums;dead air=31=silence|long pauses|pause|quiet;profanity=12=cursing|swearing|cussing|cuss words;belch/cough=10=burp;wrong song=6=wrong name|mistakes
t1206~Tell me a popular type of homemade candy served during the holidays.~fudge=44;chocolates=21=chocolate covered cherries;peanut brittle=14=brittle;toffee=9=caramel;taffy=7
t1207~Tell me an activity you might do to prove you aren't afraid of heights.~sky dive=43=jump out of a plane;bungee jump=26;rock climb=12=climb a mountain|mountain climbing;climb a ladder=6=climb|climb a tree|ladder;paraglide=5=hang glide|parasailing
t1212~Tell me a slang word for "underwear."~drawers=31;panties=29;undies=12;boxer shorts=9=boxers;skivvies=7=skivies;briefs=5=tighty whities;knickers=3
t1214~Tell me a way you warm up your hands when they're cold.~rub them together=39=rub them|rub hands together|rub together;breathe on them=21=blow on them|breathe on hands|blow;gloves/mittens=16=wear gloves|put on gloves;under warm water=10=warm water|hot water|run under hot water;use pockets=6=pockets|put in pockets|put them in your pockets;fire place/heater=5=fire|fireplace|hold over a fire
t1215~Tell me a situation that makes just about everyone nervous.~wedding=27=getting married;dating=21=first date;job interview=16=interview;doctor's appt=13=doctor|dentist|surgery;public speaking=12=speech|giving a speech|speaking in public;taking a test=6=test|exam
t1216~Tell me something that makes you mad when you're watching TV.~commercials=30;background noise=28=noise|people talking|talking|kids;phone rings=18=phone|phone calls;bad reception=15=no signal|cable goes out|static|losing signal;violence=7=sad news|news
t1218~Tell me something kids fight over on a long car ride.~toys=46=games;radio=23=music|radio station|song;space=18=seat|leg room;window seat=7=window|front seat|who gets the window;snack=4=food
t1220~Tell me an excuse you'd use to avoid singing at a karaoke club.~sore throat/sick=49;can't sing=24=bad singer|cant carry a tune|bad voice;lost voice=13=no voice|laryngitis;too much to drink=7=drunk|too drunk;stage fright=5=shy|scared|nervous
t1222~Tell me a breakfast item that only tastes good if it's crispy.~bacon=46;french toast=29;cereal=18;waffles=3;hash browns=3=potatoes
t1226~Tell me a place where you feel the need to get up and stretch your legs.~airplane=28=plane|flight;work=28;car/bus trip=15=bus|road trip|car ride|long car ride;place of worship=10=church;school=7=class;movie theater=6=movies|theater
t1227~Tell me a profession that works long hours.~doctor=38=surgeon;police=17;firefighter=15=fireman;lawyer=12;teachers=11;nurse=7
t1229~Name something you might find in a nurse's pocket.~pen=45=pencil|paper;thermometer=18;syringe=11=needle|shot;watch=9;stethoscope=7=stethescope;gloves=5=bandaids;pills=3=medicine
t1236~Tell me the title of a movie that used claymotion or puppets.~muppet movie=36=muppets;gumby the movie=16=gumby;wallace and gromit=13;dark crystal=12;chicken run=9;team america=6;nightmare before christmas=5=tim burton
t1244~Tell me something you might keep under your sink.~cleaning supplies=43=cleaner|bleach|windex|cleaning products;dish soap=37=soap|dish detergent|detergent;drain cleaner=9=drano|liquid plumber;plunger=6;toilet paper=5=paper towels
t1247~Tell me something that people have a hard time remembering.~phone numbers=30=numbers;birthdays=26;names=24=peoples names;anniversaries=11;passwords=7
t1249~Tell me something people often keep in their attic.~christmas decorations=35=christmas tree|decorations|holiday decorations|ornaments|christmas lights;old clothes=25=clothes;furniture=15;boxes=9;junk=8=old stuff|antiques;pictures=8=photos|photo albums
t1251~Tell me something you might want to make disappear.~bills=43;debt=18=credit card debt;a family member=17=husband|in laws|mother in law|brother|ex husband;extra weight=13=weight|fat|belly;pimples=9=acne
t1257~Tell me something you might order in an Italian restaurant.~spaghetti=52=pasta;lasagna=29;pizza=8;cannoli=6;eggplant parmesan=5=eggplant|chicken parmesan
t1261~Tell me something you might dig up.~treasure=33=buried treasure|gold;plants=26=flowers|potatoes|weeds|carrots;bones=23=dinosaur bones|body|fossils|dead body;information=12=dirt on someone|dirt;worms=6
t1266~Tell me something that looks terrible when it's wet.~dogs/pets=43=cat;hair=36;clothes/shoes=12=suede;bread=4=cake;newspaper=2=paper|book
t1267~Tell me one fact about John Lennon.~was a Beatle=33=beatles|band;singer=25=musician|songwriter;shot=25=murdered|killed|dead|assassinated|he died;married yoko=8=yoko ono|married to yoko ono|yoko;wore glasses=5=glasses;has sons=2=two sons|son|father;believed in peace=2=peace|peace activist|hippie
t1270~Tell me something a kid might try to hide from their parents.~report card=44=homework;bad grades=33=grades;candy=10;secrets=8=diary;money=5
t1274~Tell me something you would hate to be on when it breaks down.~roller coaster=38;airplanes=19=plane;elevator=14;ferris wheel=13=ride;car=10;train=6=subway
t1278~Tell me something you might forget to put on in the morning and then feel weird all day.~deodorant=39;underwear=19=bra;watch/jewelry=12=wedding ring|ring;makeup=11=lipstick;socks=10;belt=4;false teeth=2=dentures|teeth
t1286~What are some things truckers might take with them on a trip?~food=27=snacks;map=21=gps;change of clothes=17=clothes;coffee=15=water|soda;companion=9=dog|wife|friend|pet;music=5=radio|cds;cell phone=4
t1287~What's the first thing new parents buy after finding out they're having a baby?~crib=48=baby bed;clothes=30=baby clothes;diapers=10;stroller=4;bottles=3=baby bottles;car seat=3
t1288~What are some things that people send by email that they used to send through the mail?~letter=37=mail;pictures=23=photos|photographs;cards=16=birthday cards|christmas cards|greeting cards;invitations=10=party invitations;bills=8=pay bills|payments
t1290~What kind of a weather event makes the front page of the news?~hurricane=32;snow/blizzard=31=snow storm;tornado=28;flood=4=tsunami;earthquake=3
t1295~Name a popular type of flower used in a wedding.~roses=44;tulips=23;lilies=18;carnations=11;daisies=3
t1296~What one thing would you most hate to forget to pack on a trip?~clothes=34=underwear;toothbrush=30;money=21;camera=9;passport=4=id
t1298~Which show might you see a man on that would cause you to cancel your date with him immediately?~cops=31;cheaters=27;america's most wanted=21;jerry springer=13;the bachelor=5
t1299~Which orchestra instrument would be most effective if you wanted to wake someone up?~trumpet=40;tuba=23;french horn=17;drums=7;cymbals=5;xylophone=3;trombone=3
t1304~What might a washing machine do that would make you get rid of it?~stop working=34=break|not work|stop|quit working|not wash clothes|break down;leak=28=flood;ruin clothes=11=rip clothes|tear clothes|eat clothes;make noise=9=loud|loud noise;overflow=8;shake=3=shake loudly|walk across the floor
t1306~What occupation might someone have if they carry a folder marked "top secret"?~private investigator=28=spy|secret agent|private eye|detective;police officer=25=cop|fbi|fbi agent|cia;lawyer=17;politician=12=president|senator|government;soldier=8=military|army;irs=3;doctor=3
t1314~Which style of music would be least effective to sing when putting your baby to sleep?~rock=38=rock and roll|rock music;hip hop=35=rap;heavy metal=17;classical=4;jazz=3;opera=3
t1316~What line of work should you get into if your hairstyle is stiff and plastered with hairspray?~politician=30;model=25;newscaster=20=news anchor|tv news|news|news reporter;actor=15=actress;hairdresser=4=hair stylist|barber
t1317~Why might someone who doesn't like reading go to the library?~use computer=36=computer|internet;study=31;meet people=13=meet someone|meet friends|see someone|pick up women;research=10=homework;it's quiet=5=sleep|peace and quiet
t1318~What type of product has commercials that make you want what they're selling?~food=30=fast food|pizza|candy;beer=24;car=18;hair care products=12=shampoo|hair products;toys=7;makeup=7=cosmetics|perfume
t1321~Which Olympic sport would be most fun to watch live?~swimming=39;gymnastics=21;basketball=15;hockey=9;track=8=running|track and field|relay;ice skating=5=figure skating
t1322~What might you find out about a house that would make you back out of buying it?~haunted=38=murder|ghosts|someone died there;termites=28=bugs;mold=18=water damage;price went up=6=price|cost|too expensive;leaky roof=5=leaks|roof|leaking roof;bad foundation=3=foundation|cracked foundation
t1325~What would you hate to live next to, because the noise would prevent you from sleeping?~airport=31=airplanes;train=24=train tracks|railroad|train station|railroad tracks;bar=19=night club;fire station=9=fire house|police station;highway=7=freeway|busy street|road;dog=6=barking dog|dog kennel
t1328~Which physical characteristics would tell you that someone was part alien?~big eyes=29=big black eyes|eyes|large eyes;green skin=26=green|skin color|green color;big head=18=large head|head shape|head;small/pointy ears=17=ears|big ears;antenna=7
t1329~Why might you have to stop the car during a long ride?~use bathroom=40=bathroom|bathroom break|pee|potty break;get gas=18=fill up|need gas;eat=15=food|hungry;car trouble=11=flat tire|car broke down;need rest=7=rest|sleep|tired|stretch|stretch legs;car sick=5=vomit|throw up|sick;kids fighting=4=kids|fighting|to yell at kids
t1332~When sitting close to a date, what clue might they give that they like you?~holds your hand=28=touch your hand|hand holding;kisses you=25;smiling=21=wink|laugh;arm around you=12=put arm around you|hug;move closer=7=lean in|get closer|scoot closer|touch you;looking at you=5=eye contact|look in your eyes
t1334~While vacationing, what might a cheapskate buy as a souvenir for her friends?~postcard=32;keychain=28;t shirt=10;magnet=9=refrigerator magnet;shot glass=9;pen=4;mug=4=cup|coffee mug
t1335~What can you find out about a person by reading their bumper stickers?~religion=37=if they are religious|beliefs;politics=15=political views|political party|political beliefs|who they voted for;sense of humor=13=humor;age=12=how old they are;if they have kids=9=kids|honor student|if they have children|family;male/female=9=gender;where they live=3=what state they are from|where they are from|school|college
t1337~What would you do in a job interview that would guarantee you don't get the job?~chew gum/candy=28;lie=20;pass gas=20=fart;swear=11=cuss|curse;smoke=9=smoke a cigarette;sleep=5=fall asleep;arrive late=4=late|show up late
t1340~What kind of gift would you get somebody that spends a lot of time at the beach?~towel=45=beach towel;bathing suit=17=swimsuit|bikini;sunscreen=10=suntan lotion;umbrella=10;sunglasses=8;beach chair=7=chair
t1341~What might a date do in the first minutes that tells you they have bad manners?~burp=40=belch|fart;leave=15=walk out;spit=14;try to kiss you=11=grope you|kiss;swear=7=cuss|curse;not open door=7=doesnt open door|not holding the door|doesnt hold door open;talk on phone=3=cell phone|answer phone|text
t1342~When it gets chilly outside, but you don't want to turn on the heat, what do you do?~wear extra clothes=31=put on more clothes|sweater|put on a sweater|layers|wear a sweater|wear layers|wear a jacket|sweatshirt|clothes;wrap in a blanket=20=blanket|use a blanket|cover up|get under blankets;light a fire=16=fire|fireplace|start a fire|build a fire;cuddle up=14=cuddle|snuggle;take a bath=9=bath|hot shower|hot bath;drink something hot=8=hot chocolate|drink hot chocolate|hot coffee|coffee
t1345~Who or what might enter a house without using the front door?~burglar=35=robber|thief;pet=29=cat|dog;santa claus=18=santa;kid/teen=10=teenager;police officer=5=swat team|cops
t1365~Where might you be if someone asks, "Room for one more?"~taxi/car=26=cab;elevator=21;public transit=18=bus|subway|train;restaurant=17=table;bar=15=party
t1367~While the rich get richer, name something everyone else is having trouble affording.~housing=33=home|rent|mortgage;food=16;car=15;gas=13=gasoline;taxes=8=bills;television=6=tv|cable;schooling=3=college|education
t1368~We surveyed 100 married women. If you didn't cook for your husband, what would he do?~cook for himself=40=cook|make his own food|make a sandwich|make his own dinner;order out=35=order pizza|go out to eat|go out|eat out|take out|pizza|fast food;complain/get mad=10=cry|whine;starve=10=not eat|go hungry;go to his mom's=3=go to his mothers|go to his mothers house|go to moms house
t1371~While in flight, what would you hate to see the pilot doing instead of flying the plane?~napping=50=sleeping;drinking=25=drinking alcohol;using phone=8=texting|on the phone|talking on phone;reading=7=reading a book|reading a magazine;snacking=5=eating;socializing in cabin=3=walking around|talking to passengers|walking in the cabin|sitting in the cabin|talking to flight attendants|flirting
t1376~When you sneak out of work and get caught, name the reason you give for leaving.~felt sick=49=sick|not feeling well;family/emergency=30=sick child;dr./dentist appt=7=doctors appointment|dentist|doctor|appointment;get a bite/lunch=4=food|hungry;went to smoke=3=smoke break|smoke|needed fresh air
t1380~What would you do if you saw a ghost?~scream=42=yell;talk to it=24=say hello;run=18=run away;pray=4;faint=3=pass out;pinch myself=3=rub eyes
t1390~We surveyed 100 men. If you wanted to be a ladies' man, name something you would need.~big bucks=42=money|cash|wealth;flashy car=12=car|nice car|sports car;charm/gift of gab=10=charisma|confidence|personality|good personality|sense of humor;have buff bod=8=good body|muscles;have a good job=8=job;handsome face=7=good looks|looks|handsome;fine threads=5=clothes|nice clothes|suit
t1396~What is one of the first things a pirate learns to do?~sailing=42=sail a ship|steer the ship;fighting=22=sword fight|use a sword;stealing=18=plunder|pillage|rob;saying arr=11=arr|talk like a pirate|say arg|say argh;swimming=7
t1399~We surveyed 100 married men. Which of the seven dwarfs describes your wife in bed?~happy=50;sleepy=27;bashful=8;grumpy=7;dopey=4
t1406~What do you do to help out the less fortunate at the holidays?~give money=44=donate money|money|charity|give to charity;donate canned goods=24=give food|donate food|food|canned food|food drive|food bank;serve meals=12=soup kitchen|feed them|serve food|volunteer|cook;donate toys=8=give toys|toys for tots|toys|buy toys|gifts;invite to dinner=4=have them for dinner|dinner
t1411~Where is the last place you would want to spend your weekend?~work=36=office;jail=29=prison;hospital=17;home=13=in laws;church=5
t1415~We surveyed 100 women. What do you do when you discover there's a mouse in the house?~set trap=43=trap|mouse trap|buy mouse traps;scream=24=yell;get a cat=10;run/leave house=10=leave|run away|move;call someone/exterminator=9=call husband|call exterminator|tell husband|husband;jump on chair/bed=3=stand on a chair|get on a chair|jump on table
t1416~What is the first thing you do when you get off a long airplane flight?~stretch=40=stretch legs;find bathroom=19=bathroom|use bathroom|use the restroom|pee|restroom;get luggage=15=get bags|get baggage|find luggage|baggage claim;thank god=9=kiss the ground|pray;smoke=4=smoke a cigarette;find family/friend=3=hug family|call family|call home|call someone;have a drink=3=eat|drink|get food
t1420~When kids complain that they're bored, name something parents tell them to do.~play=37=go outside|play outside|go outside and play;chores=27=clean|clean your room;read book=24=read;homework=7;watch tv=3=tv
t1422~We surveyed 100 married men. Name something you get every single Valentine's Day.~card=42;kiss/love=18=sex;flowers=15;candy/chocolate=9;dinner=4;cologne=3=aftershave;tie=3
t1425~What are some things that parents do to care for a sick child?~give medicine=40=medicine;make soup=26=soup|feed them soup|chicken soup;take them to the doctor=15=doctor|take to doctor;take temp=13=check temperature|take temperature;cuddle=6=hold them|hug|hold|hug them
t1431~We surveyed 100 women. Name something you compliment a man on just to feed his ego.~his looks=37=appearance|handsome;his clothes=22=outfit|shirt;good body/strong=20=muscles|body|strength;great personality=7=personality|sense of humor;he smells good=4=smell|cologne;his brain=3=smarts|intelligence;his job=3=work|success
t1437~At a rock concert, name something people do when a song is over.~clap=47=applaud|cheer;scream=29;go home=12=leave;call for encore=6=ask for another song|encore|chant|yell for more;sit down=4=sit
t1439~At the end of a work day, name something you're usually tired of.~paperwork=40=work;people=30=coworkers|customers;standing/sitting=10=on your feet|feet hurt;boss=8;talking=4;computer=4=looking at computer screen
t1444~As Harry Potter gets older, name a part of his body that gets more hairy.~face=38=beard|chin|upper lip;chest=35;arm=8;ears=5;head=3;back=3
t1479~During an argument, what might a teen do that makes their parents really angry?~yell=27=scream|shout;swear=20=cuss|curse;slam doors=18;talk back=13=back talk;walk away=10=leave|walk out|ignore them;say i hate you=5=i hate you;roll eyes=5
t1485~Finish this sentence: since I got married, I have more...~money=29;romance=24=sex|love;kids=20=children;stress=11=problems|headaches|gray hair;bills=5=debt;fun=4;weight=4
t1492~Give me a reason why friends might have a falling out.~money=33=borrowed money;children=27=kids;marriage=22=boyfriend|girlfriend|a guy|dating|relationships|boy;move away=11=moving|moved away;fighting=7=argument|disagreement
t1498~Give me something that you would hate to see when you return to your parked car.~ticket=40=parking ticket;flat tire=18;broken glass=11=broken window|broken windshield;dent/car hit=11=hit;scratches=10;bird poop=4=bird droppings;not there=2=stolen|car gone|no car|its gone|missing car
t1505~If you had a box in the attic labeled "wedding," name something that would be in it.~dress=37=wedding dress;photos=24=pictures|wedding pictures|photo album;cake topper=15=cake top;veil=13;invitations=5;video tape=4
t1506~If there was a school for beauty queens, name a skill that would be taught there.~pageant walk=30=walking|how to walk|modeling;winning smile=16=smile|how to smile;make up application=16=makeup|how to apply makeup;pageant wave=14=waving|how to wave;hair styling=9=hair|doing hair;singing=6=talent;correct posture=6=posture|balance
t1508~If there were no clean plates, what might you eat over?~napkin=35=paper towel|paper plate;sink=25;table=15=counter;bowl=13;hand=7
t1509~If Barbie and Ken broke up, what might Barbie do with all the extra time?~shop=36;date=23=date other men|find a new boyfriend|date gi joe|find a new man;model/get a job=15=work;party=12=dance;go to the beach=8;cruise in corvette=3=drive|drive her car|travel
t1511~If you lived on Sesame Street, name somebody you might be friends with.~big bird=31;elmo=18;grover=14;ernie and bert=12=bert|ernie|bert and ernie;kermit=10=kermit the frog;cookie monster=9;oscar the grouch=5=oscar
t1512~If Superman got old like the rest of us, name a sign that it might be time for him to retire.~can't fly=33=cant fly anymore|trouble flying;getting weak=26=weak|lose strength|not strong|no strength|not as strong|weakness;slowing down=18=slow|slower|cant run fast|tired|flying slower;no x ray vision=7=cant see|bad eyesight|glasses|poor vision;gray hair=5=grey hair;memory loss=4=forgetful|forgets things
t1515~If your company was saving money, name something that might not be at the holiday party.~food=42=ham|turkey|shrimp;alcohol=40=drinks|booze|beer|open bar;gifts=9;music=4=band|dj;decorations=3
t1516~In which profession do you often find people with wacky hair?~hair stylist=45=hairdresser;musician=26=rock star|singer|rocker|music;clown=15;scientist=5;model=3;comedian=3
t1518~In the heat of the moment, what might happen that could ruin it?~phone call=37=phone rings|phone;pass gas=20=fart;family member=12=kids|parents|kids walking in|child|mom|someone walks in|parents walk in;weather=11=rain;sneeze/cough=8;door bell=6=doorbell rings|knock at the door;bad breath=3
t1520~If you needed some fast cash, name a possession you might sell.~jewelry=49=ring|diamond;car=24;tv=11=electronics;watch/clock=5;stocks=4;furniture=4;clothes=3
t1528~If Santa got the flu on Christmas Eve, who might he ask to fill in for him?~mrs. claus=47=mrs santa|his wife;elves=21;rudolph/reindeer=13;tooth fairy=8;easter bunny=6;kids' parents=4
t1529~If a teen gets his moves from Grandpa, what dance might he do at the prom?~waltz=26;the twist=22;swing/charleston=17=jitterbug;polka=13;square-dance=11;tango=5
t1535~If you criticize a chef's cooking, name something he might hit you with.~pot/pan=46=frying pan;spatula=17;rolling pin=14=rollin pin;food=9;knife=3;cleaver=2=meat cleaver;spoon=2=ladle
t1536~If you were the world's biggest slob, name something you might go an entire year without washing.~hair=45=body|yourself;clothes=34=socks|underwear;sheets=9=bed sheets;dishes=6;car=4;bathroom=2=toilet|shower
t1538~If bulls went on strike, name another animal that people would pay to see a matador fight.~horse=45;cow=24;lion=12;elephant=8;pig=4;tiger=4
t1549~Many hunters wear camouflage. Name a pattern you'd be surprised to see a hunter wear.~polka dots=36;stripes=33;floral=12=flowers|floral print|flowery;paisley=11;tie dye=5=tie dyed
t1550~Name something that's often brought into a pawn shop.~jewelry=36;tv=24;watch=17;gun=11;musical instrument=5=guitar;stereo=4
t1554~Name something on your body that you want to be shiny.~hair=39=head;teeth=22;nails=17=fingernails|toenails;lips=8;eyes=6
t1555~Name something women wear that becomes uncomfortable after a while.~brassiere=50=bra;high heels=21=shoes;underwear=15=thong|panties;girdle=9;nylons=3=pantyhose|stockings
t1556~Name a hair color that isn't natural.~green=27;bright red=20=red;blue=17;purple=13;orange=8;pink=8;yellow=3
t1557~Name a place where beverages are always overpriced.~bar/club=32=nightclub;movie theater=19;concert=17;sporting event=14=baseball game|stadium|football game|ball game;airport=7;fair=6=amusement park|carnival;coffee shop=3=starbucks
t1558~Name something a little kid might tell you about Santa Claus.~he's plump=33=fat|hes fat|big belly;is jolly=14=happy|nice|he laughs;has a beard=14=beard|white beard;wears a red suit=12=red suit|he wears red|red;he's real=11=he is real|not real;brings presents=9=brings toys|brings gifts|presents|gives presents|toys;lives at north pole=3=north pole
t1560~Name something Hawaii is known for.~beaches=37;luau=15;volcanos=13;hula dancers=11=hula;leis=9=flowers;pineapples=8;islands=6=ocean
t1561~Name a food that it's hard to keep your face clean while eating.~ice cream=26=ice cream cone;ribs=25=bbq|bbq ribs;spaghetti=25;sloppy joe=10;pizza=5;watermelon=4
t1566~Name a food that's baked in the oven but can't be cooked in the microwave.~cake=46;chicken=15;bread=14;cookies=11;pie=8;roast=3=roast beef|pot roast
t1567~Name something you try to avoid doing when posing for a photo.~closing eyes=35=blinking;smiling=22;laughing=12;sneezing=10;frowning=8=making a face;moving=6=blurry;slouching=5
t1568~Name a reason why a child can't wait to grow up.~drive=35=drivers license|car;move out=22=live alone;have a job=14=job|money|make money;no rules=12=independence|freedom|do what they want|stay up late|no parents;romance=7=dating|get married|kiss;no school=3=no more school|out of school|no homework
t1574~Name something that a very thrifty person would re-use after a birthday party.~candles=48;wrapping paper=26=gift bags|paper|wrapping|bows;paper plates=9=plates;plastic cups=6=cups;decorations=4=balloons|streamers;tablecloth/napkins=3=table cloth
t1575~Name something you'd need if you were going to be a private eye.~binoculars=23;camera=18;gun=16;car=13;clients=11;pen and paper=11=notebook|pen|paper|notepad
t1576~Name something kids love to eat that adults like too.~ice cream=30;candy=18;pizza=16;cookies=9;hot dog=8;french fries=7;popsicle=7
t1578~Name a job you would only do at night.~night watch=48=security guard|security|night watchman|guard;bartender=16;entertainer=14=stripper|singer|comedian;janitor=12;bouncer=7
t1581~Name a place that gets crowded at the end of a work day.~bar=26=happy hour;highway=20=road|freeway|street;bank=18;public transit=9=bus|subway|train|bus stop;shopping center=9=mall|store;grocery store=7=supermarket;restaurant=6
t1584~Name something people think rich folks do all day instead of working.~shop=33=spend money;sleep=23;play golf=21=golf|sports;lay around=15=nothing|relax|lounge|lounge around|lay by the pool;travel=5=vacation;have parties=3=party|drink
t1586~Name something a camper does while camping that he wouldn't do at home.~build a fire=35=campfire|make a fire|start a fire|cook over a fire;hike=18;sing campfire songs=17=sing songs|tell ghost stories|sing;sleep in a tent=14=sleep outside|sleep on the ground|tent;use a latrine=10=poop outside|pee outside|pee in the woods|go to the bathroom outside|use the bathroom outside|poop in the woods
t1589~Name a hidden cost when buying a car.~title=38=title fee|registration|fees|license;interest=22=finance charge;tax=20;air conditioner=8;stereo=7=radio
t1590~Name a place where you would not want to get into an argument with your partner.~place of worship=35=church;restaurant=25;in-laws/parents=12=in laws house|parents house;work=10;movie theatre=7=movies|theater|movie theater;supermarket=4=grocery store|store
t1592~Name a household chore you do while sitting.~dusting=33;folding laundry=32=laundry|fold clothes;ironing=17;mending clothes=10=sewing|mending;paying bills=5=bills
t1596~Name something that both a dental office and a spa might have.~chair=29=recliner;water=29;magazines=14;towels=9;waiting room=9=lobby|receptionist;music=8=soft music|radio
t1597~Name something you can't wear to work at an office job.~shorts=33;jeans=32=ripped jeans;mini skirt=12=short skirt|tube top;bathing suit=12=swimsuit|bikini;cap=5=hat|baseball cap;sneakers=4=tennis shoes
t1602~Name the thing you most fear doing during an important job interview.~sounding stupid=32=saying something stupid|saying the wrong thing|sounding dumb|wrong answer|looking stupid;not being hired=18=not getting the job|rejection|not getting it;tongue tied=13=stuttering|mumbling|forgetting what to say|not knowing what to say;sweating=12;appearance=12=clothes|not dressed right;being nervous=5;forgetting name=4
t1605~Name something you can do during a car trip that you can't do during a plane ride.~pit stop=45=stop|stop and stretch|make a stop|pull over|stop at rest area|get out;smoke=23=smoke cigarettes;drive=10=open window|roll down the windows;talk on phone=8=use cell phone|cell phone|phone|text;sing=8=listen to the radio
t1608~Name a winter activity that makes you sweat.~skiing=29;ice skating/hockey=16=skating;snowboarding=15;shoveling=14=shoveling snow;sledding=14;snowball fight=8=building a snowman
t1612~Name something kids love to ride on.~bicycle=30=bike|tricycle;pony/horse=25;carousel=14=merry go round;dad's shoulders=12=shoulders|dads back|piggyback;riding mower=9=lawn mower|tractor;school bus=5=bus
t1616~Name something you can buy at a rock concert.~t shirt=35=shirt|tee shirt;alcohol=24=beer|drinks;album=18=cd|cds|music|record;poster=10;snacks=5=food|popcorn;cap=4=hat
t1620~Name something a professional baseball player might have a nightmare about.~striking out=31=missing the ball;getting hurt=16=injury|getting injured|breaking an arm|broken arm;getting hit by a ball=15=getting hit with ball|hit by a ball|hit by a pitch;drug testing=12=steroids|getting caught with steroids;losing a game=11=losing|losing the world series;dropping ball=8=missing a catch
t1626~Name a reason why a woman wouldn't change her last name after marrying.~famous=34=shes famous|celebrity|actress;business reasons=28=career|job|work|professional reasons|professional|business;family connection=13=family name|keep family name|last of her family|family pride;believes in keeping=8=independent|feminist|independence|wants to keep her name|likes her name|feminism;dislikes husband's=4=doesnt like his name|ugly last name|doesnt like his last name|hates his last name|hard to pronounce|doesnt like it;too much paperwork=4=paperwork|too much hassle|too much work|hassle;shares it with child=3=kids|children
t1627~Name something you need in order to be happy.~money=47;love=34;family=7;friends=5;health=3;food=3
t1628~Name something a woman would be foolish to apply makeup before doing.~swimming=34;showering=28=taking a shower;going to sleep=14=going to bed;washing her face=12;aerobics=7=working out|exercise
t1629~Name a board game that you wouldn't play if you only had an hour.~monopoly=50;life=16=game of life;scrabble=11;risk=9;chess=5;checkers=4
t1631~Name something commercial pilots can't fly without.~license=34=pilots license;airplane=21=plane;radar=14=navigation|air traffic control;flight attendant=11=co pilot;gas=9=fuel;passengers=7;uniforms=4=hat
t1634~Name a type of person who might wear goggles.~swimmer=34=swimming;divers=25=scuba diver;lifeguard=14;welder=8=construction worker;skier=7=skiing;pilot=6
t1636~Name something a housekeeper uses as part of her job.~vacuum=38=vacuum cleaner;broom=21;mop=21;dust cloth=9=rag|duster|feather duster|dust rag;cleaner=5=windex|cleaning supplies|cleaning products|bleach
t1639~Name a reason you'd stay inside on a Saturday.~bad weather=46=rain|snow|cold|storm;sick=38=hangover|hungover|ill;tired=6=sleeping|lazy;watching tv=5=football|football game|cartoons|movies;housework=4=cleaning|chores|clean the house
t1646~Name something people say they'll have time to do once they've retired.~travel=37=vacation;get more rest=18=sleep|rest|relax;golf=16;fish=13;read=6=read more;garden=3=hobbies
t1654~Name something you wonder about an ex you haven't spoken to in years.~single=38=if they are married|are they married|relationship status|did they get married;who they're with=23=who they are dating|who they are dating now|who theyre dating;still look good=14=what they look like|if theyre fat|looks|did they get fat|how they look;still think of me=10=do they miss me|do they think about me|if they miss you|do they still love me|if they still think of you;have kids=7=kids|children|if they have kids;doing well=5=how they are doing|job|where they live|how they are|what theyre doing now|if they are happy
t1655~Name an animal people set traps for.~mice=32;bears=18;beavers=14;raccoons=9;rats=9;opossums=6=possum;coyotes=5
t1657~Name something men probably lie about most.~age=42;being single=20=marital status|being married|relationship status;income=19=money|how much they make|how much money they make;success with women=6=how many women theyve slept with|women|number of partners|sex|sex life;job title=5=job;weight=5=size|penis size|height
t1659~Name a type of profession where you'd be the most surprised to see someone with a tattoo.~doctor=44=surgeon|dentist;religious leader=32=priest|pastor|preacher|nun|minister|clergy;lawyer=8;teacher=7=principal;model/actor=6
t1660~Name something in an office that makes a lot of noise.~telephones=40=phones;copier=26=copy machine|copier machine;fax machine=13=fax;printer=10;shredder=5=paper shredder
t1664~Name something from home you might miss on vacation.~pet=38=dog|cat;bed=30=your own bed|pillow;family=11=kids|spouse;tv=9;computer=7=internet
t1675~Name something you see cheerleaders do that would look strange to see people doing otherwise.~splits=31;shouting=27=cheer|yell|chanting;cartwheel=15=back flips;pyramid=13=human pyramid;use pom poms=11=pom poms|wave pom poms|shake pom poms
t1678~Name something you would do in front of children, but would be embarrassed to do in front of other adults.~sing=33=sing songs;pass gas/burp=26=fart;dance=20;play=13=play with toys|act silly|make faces;baby talk=6=talk baby talk|baby voice
t1680~Name something you should always carry extra of when flying by plane.~money=38=cash;change of clothes=23=clothes|extra clothes|underwear;snacks=17=food|water;gum=10;tissue=7=kleenex
t1681~Name a place where people don't want to end up.~jail=52=prison;dead=22=cemetery|grave|morgue|graveyard|coffin;hell=17;homeless=2=on the street|homeless shelter;dumpster=2=trash|garbage
t1684~Name a place where it's always rainy.~seattle=50;rainforest=22;london=14;florida everglades=4=everglades;oregon=4
t1689~Name something you can't do until you're a certain age.~drink alcohol=44=drink|go to a bar|buy alcohol|buy beer;drive=31=get a license;vote=9;smoke=7=buy cigarettes;gamble=4=play the lottery|go to a casino;retire=3=collect social security|retirement
t1690~Name something people do in an engagement photo, that they don't do in a mug shot.~smile=50;kiss=32;pose=5;hold hands=3;dress up=3=wear nice clothes;embrace=3=hug|put arms around each other
t1691~Name something that makes you feel better when you're having a bad day.~food=46=chocolate|ice cream|eating|candy;drink=29=alcohol|wine|beer;hug=7;friend=5=talking to a friend;music=4=listening to music;watching tv=3=tv|movie;taking bath=3=bath|hot bath
t1692~Name something a male rock star might do to make himself look more rebellious.~tattoos=28;get body pierced=26=piercings|earring|nose ring;dye hair=17=mohawk|color hair;paint face=8=makeup|eyeliner|wear makeup;shave head=8;long hair=6=grow hair long|grow his hair;facial hair=3=grow a beard|beard
t1697~Name a book you'd like to get as a gift.~harry potter=29;bible=19;chronicles of narnia=16=narnia;willy wonka=14=charlie and the chocolate factory;lord of the rings=7;catcher in the rye=7
t1699~Name something found on the bottom of a shoe.~gum=52=chewing gum;sole=26=rubber|tread;lint=12;taps=3;heel=3;dog poo=3=poop|dog poop|dirt|mud
t1700~Name an occasion for which people often end up overspending.~christmas=48;wedding=20;birthday=11;vacation=8;shopping trip=6=shopping;night out=4=date
t1704~Name something people often buy in large quantities at the department store.~toilet paper=35=tp|paper towels;socks=35=underwear;food=12;soap=7;soda=4=water|pop
t1706~Name a reason why a particular kid might be popular in school.~good looking=29=looks|pretty|attractive|beauty|cute;good athlete=28=athlete|sports|athletic|plays sports|football player;rich=18=money;nicely dressed=16=clothes|nice clothes|good clothes;friendly=3=nice|funny|personality|sense of humor
t1707~Name a prop you might hold in an old-time photo at the fair.~gun=46=rifle;parasol=17=umbrella;pitchfork=12;cane=8;fan=7;hat=4=cowboy hat
t1709~Name something a job ad should tell you about the job.~pay=45=salary|wage|benefits;title=25=job title;hours=16=schedule;duties=9=what you do|description|responsibilities|job description|requirements;location=3
t1718~Name a small space where you feel compelled to make small talk with a stranger.~elevator=37;airplane=31=plane;restroom=16=bathroom|public bathroom;waiting room=9=doctors office;train station=5=subway|bus|train
t1724~Name a phrase that begins with the word "jump."~jump rope=25;jumpstart=23;jump up=15;jumping jacks=14;jump for joy=9;jump the broom=6;jump the gun=4
t1727~Name a profession where you get to wear boots all day.~construction=32=construction worker;cowboy=21;firefighter=18=fireman;army=16=military|soldier;farmer=4=farming|rancher;police officer=3=cop
t1729~Name an occupation where you might wear suspenders.~firefighter=40=fireman;clown=15;farmer=14;construction=13=construction worker;fisherman=7=fishing;barber=6;lumberjack=5=logger
t1730~Name something you'd never wear to work out at the gym.~high heels=24=heels;jeans=23;dress/skirt=21;bathing suit=12=bikini|swimsuit;business suit=11=suit|tuxedo;boots=5
t1732~Name an article of clothing that only a neat freak would iron.~underwear=47=boxers|panties;socks=29;jeans=14;tie=5;nightgown=3=pajamas
t1737~Name something a student might turn on when they're studying.~radio=44=music|stereo;light=23=lamp;tv=12;computer=11;calculator=5
t1738~Name a class offered at gyms now that wasn't offered years ago.~yoga=44;spinning=28=spin class|cycling;pilates=18;dance workout=6=zumba|dance|hip hop;tae bo=3=kickboxing
t1740~Name someplace people go to help them think.~library=39;place of worship=16=church;parking=14=walk in the park;bedroom=12=bed|room;bathroom=11=shower;by the ocean=6=beach|ocean
t1741~Name something that grows quickly.~weeds=45;kids=21=children|babies;grass=15;hair=7;plants=4=bamboo|flowers;animals=2=puppies|rabbits
t1745~Name something people use pins for.~clothes=35=fabric;sewing=34=cloth;hold papers=10=bulletin board|cork board|notes;hair=8=hold hair;diapers=5=cloth diapers
t1749~Name a place on your body that you can't scratch when it itches.~back=44=middle of back;bottom=24=butt;foot=13=foot in a cast;throat=10;eyes=8=eyeball
t1750~Name something that fast food rarely comes without.~fries=47=french fries;ketchup=14;grease=9;salt=8;fat=7=calories;beverage=6=drink|soda;napkins=5
t1752~Name a meal you'd never serve at a fancy party.~pizza=40;hot dog=32;hamburger=11=mcdonalds;spaghetti=6;meatloaf=5;sloppy joe=4
t1755~Name a grown-up activity kids do when they're playing pretend.~play teacher/go to job=22=work|teacher;dress up/make up=21=put on makeup;go to doctor=18=play doctor;cook=12;have a wedding=12=getting married|get married|wedding|marriage;act like mom/dad=8=house|play house|have kids|mommy|play mom|being parents|take care of baby
t1760~Name a pizza topping a vegetarian would never order.~sausage=39;pepperoni=29;ground beef=12=hamburger|beef|meat;bacon=8;ham=5=canadian bacon;chicken=4
t1761~Name an activity that's often described in Christmas songs, though people seldom do it in real life.~carol=35=christmas caroling|sing carols;deck the halls=24;sleigh ride=18=riding in a sleigh|dashing through the snow;roast chestnuts=16=chestnuts roasting|chestnuts;walk/play in snow=6=building a snowman|walk in the snow|walking in a winter wonderland|build a snowman
t1764~Name something a nervous skydiver might do to distract himself before a jump.~pray=35=say a prayer;sing=31=hum;close eyes=17;count=9=count down|count to ten;talk=5=talk to someone|joke;look outside=3=look out the window|look down
t1765~Name something you can't be afraid of if you want to become a fisherman.~water=49=the ocean|drowning;fish=21;hooks=15;boats=8;worms=7=bait
t1768~Name something that makes an otherwise average person seem very attractive.~makeup=26=lipstick;nice haircut=23=hair|haircut|nice hair;great smile=13=smile;personality=12=confidence|sense of humor|good personality;clothes=8=nice clothes;money=7=rich|nice car;alcohol=6=beer|drinking|being drunk
t1770~Name something that even a very small town usually has one of.~gas station=25=gas;post office=21;bank=15;church=14;grocery store=9=store|market;bar=8;police station=4=police|police officer|sheriff
t1771~Name something that gets stripped.~paint/wall paper=29;wood/furniture=22=wood floor;used/stolen car=15=car;bedding=14=sheets;clothes/people=12=person|strippers;screw=5=bolt
t1774~Name something you might be asked to do at the doctor's office.~undress=30=take off clothes|take clothes off|wear a gown;cough=25;wait=20;open mouth=9=say ah|open wide;bend over=7=turn your head and cough;urine sample=6=pee in a cup|pee|give a urine sample|urinate
t1777~Name something a college student might hide before his parents came to visit.~beer=46=alcohol|liquor;dirty clothes=28=laundry;grades=9=bad grades|report card;sweetheart=5=boyfriend|girlfriend;cigarettes=4;dirty dishes=4
t1780~Name an article of clothing you can't wash in the wash machine.~shoes=29;brassiere=21=bra;hat=16;coat=13=leather jacket;sweater=9=wool sweater;suit=7;gown=3=dress|wedding dress
t1782~Name something you see a lot of in the summer.~flowers=29;sun=22=sunshine;swimming suit=15=bathing suits|bikinis|bikini;people in shorts=10=shorts;bugs=9=mosquitoes|insects;kids playing=8=children|kids
t1784~Name something you'd wear to a Roaring '20s party.~hat/headband=34;flapper dress=25=flapper outfit|dress;beads=16=pearls|necklace;wig/bob=14;feather/boa=9
t1785~Name a room that you'd find in a mansion, but not a regular house.~library/study=40=den;game room=22=bowling alley;pool room=18=billiard room|indoor pool;parlor=9=ballroom;home theatre=8=theater|movie theater|home theater|movie room
t1790~Name an article of clothing a restaurant might require its customers to wear.~shirt=36;shoes=19;tie=17=neck tie;sports coat=15=jacket|suit jacket|coat|suit|dinner jacket;pants=8=slacks
t1792~Name something an employee sitting in the cubicle next to you might do that annoys you.~talks too loud=35=talk loud|talk|talking on the phone|talk loudly|talk too much;tap pen/pencil=29=tapping|tap pencil;sings=14=hum|play music|whistle|loud music;cough=10;chew gum=6=smack gum|chew loudly|eat
t1798~Name a place that might be dimly lit.~restaurant=42;bar=31;movie theater=11=theater;basement=5;alley=4=street|parking lot
t1801~Name a dangerous hobby you wouldn't want your partner to have.~skydiving=48=jumping out of planes;hunting=16=shooting guns;flying=16=flying planes;rock climbing=14=mountain climbing;car racing=3=racing|drag racing|race car driving;motorcycling=3=riding motorcycles
t1804~Name a professional football team that's named for an animal.~bears=39;dolphins=13;lions=12;eagles=11;panthers=7;colts=6;rams=5
t1805~Name something that's fake on WWF wrestling.~blood=41;wrestling=34=moves|fights|hits|punches;bodies=10=muscles|boobs;names=7=characters;injuries=3=pain;tan=3
t1811~Name a dessert you'd find in every cafeteria.~jello=39;pudding=18;cake=17;pie=14;ice cream=7;brownies=5
t1812~Name something you would hate to find under your bed.~monster=43;snake=16;rotting food=12=old food|food;spider=10=bugs;rodent=8=mouse|rat;dust=4=dirt|dust bunnies;person=3=a man|stranger|murderer|burglar|intruder
t1815~Name a reason a person might wear a disguise.~halloween party=41=halloween|costume party;robber/on the run=27=robbery|rob a bank|criminal|hiding from police|wanted by police;undercover spy=12=spy|undercover|undercover cop;celebrity=10=famous;witness protection=7=hiding|hiding from someone|avoid someone
t1819~Name something in your house that's been passed down for generations.~furniture=23=table;jewelry=19=ring;clock=17=grandfather clock;china=16=dishes|silverware;photo=15=pictures|photo album;clothes=8
t1821~Name something you are embarrassed to do in front of people at the gym.~change clothes=33=undress|get naked|change;shower=25;pass gas=16=fart;run=11;stretch/bend over=6=squats;dance=3
t1827~Name something people are often chased by in movies.~monsters=32=zombies;police officer=25=cops|police;killers=13=murderers|serial killers;cars=10;bad guys=9=villains|robbers|criminals;aliens=6;dogs=5=animals
t1830~Name something new parents have to agree on before their baby is born.~name=52=babys name;religion=29=godparents;room color=8=color of room|nursery color|room;childcare=5=babysitter|who will stay home|day care;discipline=3=parenting style
t1832~Name the part of the wedding that the bride and groom might do more out of tradition than choice.~vows=36;kiss on command=23=kiss|kiss when glasses clink;dance=17=first dance;cut the cake=10=cake;throw the bouquet=6=bouquet|garter toss|garter;bridal song=5=wedding march|here comes the bride|music
t1841~Name a part of the body where people sprinkle powder.~feet=28;bottom=23=butt;chest=22=breasts;underarms=10=armpits;back=7;legs=5
t1842~Name someplace you might be where it would be inappropriate to laugh out loud.~place of worship=46=church;funeral=37;class=4=school;library=4;symphony=3=opera|theater;morgue=2=funeral home;court=2=courtroom
t1846~Name something stressful that couples do together.~argue/counseling=29=fight|therapy;manage money=27=money|pay bills|finances|bills;raise kids=21=raise children|have kids|kids|parenting;plan a wedding=12=wedding|get married;buy a house=8=move
t1849~Name something a school might forbid students from wearing.~hat=36;shorts=25;mini skirt=15=short skirts;tank top=15;jewelry=3;makeup=3
t1851~Name an activity people do on Christmas Eve.~sing carols=29=caroling;go to church=21;party=15=have a party|family party;eat=9=eat dinner|cook|dinner;trim the tree=7=decorate the tree|decorate;visit family=6=family time|spend time with family;wrap presents=6=wrap gifts|open presents
t1857~Name something you'd expect to find on a pirate's ship.~pirates=36;treasure=26=gold;parrot=16=bird;pirate flag=7=skull and crossbones|flag|skull flag;sword=5;plank=4;rum=3=alcohol
t1860~Name something they give away free to attract fans at a baseball game.~caps=47=hats|baseball caps;baseball=12=ball;t shirts=9=shirts;free tickets=8=tickets;baseball cards=8=cards;stickers=5;autographs=4
t1864~Name something that college students get stolen from them on campus.~computer=30=laptop;money=27=wallet;book=24=textbooks;car=5;bike=4=bicycle;phone=4=cell phone;ipod=3=mp3 player
t1866~Name something everyone knows about the TV dog Lassie.~collie=34=shes a collie;rescues people=21=saves people|saves timmy|saves lives|rescues|helps people|saved timmy;smart=16=intelligent;always comes home=9;owned by timmy=8=timmy|owner was timmy|timmys dog;girl dog=6=female|shes a girl|played by a male
t1867~Name someone you wish wouldn't call so often.~telemarketers=30=sales people;in-laws=23;bill collectors=16=debt collectors|creditors;mother=10=mom;girlfriend=5;crank callers=5=prank callers|wrong number;boyfriend=5
t1868~Name something that would cause you to quit your job on your first day.~rude boss=44=mean boss|boss|bad boss;too stressfull=27=stress|too much stress|too much work|too hard|hard work;bad pay=14=low pay|money|pay;long hours/schedule=8=hours|bad hours|bad schedule;dangerous=5=danger|injury
t1871~Name something a cowboy wears that's made of leather.~chaps=42;boots=27;gloves=13;belt=8;vest=5;jacket=3=coat
t1875~Name something you wouldn't want your children to do as you do.~smoke=33;drink alcohol=26=drinking;swear=18=curse|cuss;eat=8=eat junk food;drive=5;work=4;gossip=3
t1877~Name something a patient might do that would make a dentist complain.~bite=26=bite the dentist;move a lot=15=move|squirm;scream=12=cry;not brushing=11=not brushing teeth|not floss|bad breath|dont brush;talk=11;spit=11;close mouth=10=not open mouth
t1878~Name something you might find in a person's shopping cart if they're planning a romantic dinner.~bottle of wine=45=wine;candles=26;whipped cream=5;strawberries=5=chocolate;champagne=5;oysters=3;flowers=3
t1879~Name something that people believe will tell you a lot about a person.~eyes=51;clothes=16=shoes;hands=12=handshake|palms;smile=11=face|teeth;horoscope sign=4=sign|zodiac sign|horoscope
t1884~Name a store that's always open even on Christmas day.~discount=27=walmart|target|kmart|dollar store;convenience store=25=7 eleven|quick stop;grocery store=16;drugstore=11=cvs|walgreens|pharmacy|rite aid;gas station=10;department store=4=macys|sears;toy store=3=toys r us
t1894~Name something a person with extra long arms would be good at.~sports=51=basketball|baseball|swimming;reaching=26=reaching things|reaching high things|reaching high|getting things off high shelves;hugging=6;rock climbing=6=climbing;paint ceilings=5=painting;change lightbulbs=3
t1896~Name a popular Elvis Presley movie.~jailhouse rock=34;viva las vegas=23;blue hawaii=16;love me tender=9;girls girls girls=7=girls girls;king creole=5
t1899~Name something you do at home, but not while staying in a hotel.~cook=51;clean=12=make bed|clean house;smoke inside=11=smoke;play loud music=9=loud music|play music loud;walk around naked=7=be naked|walk naked|walk around in underwear;laundry=5=wash clothes
t1901~Name a place where everyone seems to be in a good mood.~place of worship=25=church;bar=24;amusement park=22=disneyland|disney world;party=15;beach=8
t1906~Name a place where many people would feel uncomfortable going without a date.~movie theatre=32=movies|movie theater;dance=27=prom|school dance;wedding=19;restaurant=17=fancy restaurant|dinner;bar=3=club
t1907~Name something you should always keep secret even from your partner.~weight=35;affairs=25;dating history=12=how many people youve slept with|past|ex;spending=12=how much money you spend|spending money|purchases;real age=5;passwords=4;diary=4
t1908~Name a subject you count on your partner to give you advice on.~money=31;romance/relationships=27;work=24;fashion=7;parenting=5
t1909~Name something that gets knocked over when it's really windy.~trees=43;trash can=19=garbage can;plants=16=flower pots|flowers;swing set=5=swings;umbrella=5=patio umbrella;chairs=5=lawn chairs|patio furniture|lawn furniture
t1911~Name something you do to a chicken before you cook it.~clean it=42=wash it|rinse it;season it=19=marinate it;cut it=11=cut it up;kill it=9;pluck it=5=pluck feathers|take off feathers;skin it=4;stuff it=4
t1912~Name a comic strip you see in almost every newspaper.~peanuts=40=charlie brown|snoopy;doonesbury=13;garfield=13;blondie=12;boondocks=9;beetle bailey=7
t1915~Name something a cat would probably do if it felt threatened.~hiss=33;scratch=20=claw;run=15=run away|hide;jump=14;attack=7=bite;arch its back=6=hair stands up|puff up
t1917~Name a punishment that a misbehaving kid might get at school.~detention=51=after school detention;stand in corner=26=corner|time out;suspension=9=suspended|expelled|expulsion;write lines=6=write sentences|writing;principal's office=4=principal|sent to the principals office;no recess=3=miss recess
t1919~Name something in your kitchen that you'd use as a musical instrument.~pots and pans=44=pots|pans;spoons=25=wooden spoon;glasses=11=cups;wire whisk=6=whisk;broom=4;blender=3
t1921~Name a term you'd use for someone who has a lot of money.~rich=48;wealthy=17;millionaire=12;loaded=8;high roller=4;billionaire=4
t1927~Name something you see a candidate doing in TV campaign commercials.~talking=35=speeches|giving speech|speaking;making promises=19=lying|promises|making false promises;shaking hands=18=handshakes|shaking peoples hands;smiling=14;kissing babies=6=holding babies;insulting opponent=3=insulting others|badmouthing opponent|bashing other candidates|attacking opponent|bad mouthing others|criticizing opponents;waving=3
t2031~Name the first thing you think of doing on a rainy day.~sleep/nap=39=stay in bed;read=25=read a book;watch tv/movie=21=tv|watch a movie;go to mall=3=shopping;make love=3=sex;housework=2=clean|laundry|clean house
t2035~Name something you might put in a box marked fragile.~glasses=40=wine glasses;vases=27=crystal;jewelry=17;chinaware=10=china|dishes|plates;bottles=6
t2037~Name a popular word to describe your spouse.~honey=25;loving=24=lover|sweetheart;hubby=18=husband;wife=15;babe=10=baby|sweetie;handsome=8=sexy|cute
t2041~Name a type of business where you might drop something off and pick it up later.~auto mechanic=35=mechanic|car repair|auto repair|car shop|garage;dry cleaner=31=cleaners|laundry|laundromat;photos=23=photo lab|photo shop|film developing;copy place=8=kinkos|copy shop|printer;storage=2
t2051~Name a food that kids want their own of even if they can't finish the whole thing.~pizza=52;hamburger=23;steak=12;ice cream=9;hot dog=4
t2058~Name a wood that's used for making furniture.~oak=38;pine=17;cherry=13;maple=11;cedar=9;mahogany=7
t2062~Name something that might be found in a summer salad.~tomatoes=34;strawberries=27=berries;lettuce=14;watermelons=11;cucumbers=10;apples=4
t2065~Name something a real cowboy might like to be buried with when he dies.~his boots=45;his gun=25=pistol;his hat=14=cowboy hat;his horse=7;his spurs=6
t2067~Name something that spins.~spinning top=32=top|dreidel;washing machine=27=washer;earth=16=world|globe;dryer=15;wheels=10=tires
t2076~Name something a parent tells their kids they should care more about.~school=52=grades|education|homework|schoolwork;money=18;hygiene=13=clean room|brushing teeth|cleanliness;appearance=5=looks|clothes;health=5;family=4=siblings
t2081~Name a quality that is important in a spouse.~trustworthy=48=honesty|honest|trust;loyalty=24=faithful|faithfulness;loving=13=kindness|caring;personality=8=sense of humor;respectful=7=respect
t2084~Name a common New Year's resolution.~lose weight=36=diet|exercise;learn instrument=30=play guitar|learn to play an instrument|learn guitar;learn language=20=learn a new language|learn spanish;quit smoking=10=stop smoking;new career=4=new job|find a new job
t2089~Name a reason why people might honk their horn at you.~driving slow=39=too slow|driving too slow|slow;green light=18=light is green|didnt go at green light|not moving at green light|light turned green;cut them off=16=cut off;saying hello=16=to say hi|hello|hi|youre hot|they know you;in the road=11=crossing the road|walking in the road|in the way|standing in the road|youre in the way
t2090~Name something tacky pirates wear.~eyepatch=50;hat=21;bandana=17=head scarf|scarf;boots=6;pegleg=6=wooden leg|hook
t2091~Name something you might see if you were in the Amazon forest.~trees=42;snakes=16;flowers=13;monkey=12;exotic birds=8=birds|parrot|macaw;alligators=6=crocodiles
t2094~Name a food you can deep fry.~potatoes=40=french fries|fries;chicken=28;fish=14;turkey=7;cheese=6=cheese sticks;pickles=5
t2104~Name something a house can be infested with.~roaches=29=cockroaches;termites=26;bedbugs=19;mice=13=rats;ants=12
t2105~Name a place where you're sometimes bothered by the person behind you.~movies=48=movie theater|theater;bus=21=car|traffic;restaurant=11;airplane=6=plane;church=5;office=3
t2106~Name an activity that might leave you with a sunburn.~swimming=44=going to the beach;tanning=27=sunbathing|laying out|laying in the sun;volleyball=19=beach volleyball;yard work=5=gardening|mowing the lawn;boating=5=fishing
t2114~Name something people hate getting sand in.~shoes=43;swimsuit=17=bathing suit|bikini;hair=12;eyes=10;buttocks=8=butt|butt crack|crotch|crack;shorts=5;underwear=5
t2116~Name something both adults and kids do to get into trouble with their parents.~lie=48;swear=23=cuss|curse;talk back=18=disrespect|disobey;drink=4;smoke=4;steal=3
t2118~Name something that siblings accuse one another of "hogging."~tv/remote=32=remote control;bathroom=27;toys=14;dinner/dessert=11=food;computer=6=video games|phone;bed/covers=5=blankets;parents' attention=3=attention|mom
t2119~Name something a kid might have to do to earn their allowance.~wash dishes=31=dishes;mow lawn=22=cut grass|yard work;clean bedroom=17=clean room|make bed|clean house|clean;take out garbage=17=trash|take out the trash;care for pets=13=feed the dog|walk the dog|feed pets
t2127~Name something of yours that costs a lot of money to keep looking good.~car=35;house=35;hair=15;face=3=skin|makeup;body=2=teeth|weight;clothing=2;yard=2=lawn
t2132~Name a way to make bathing a sexy experience.~bring a friend=45=with a partner|bathe together|with someone|do it together|add a partner|bathe with someone;bubbles/bath oil=24=bubble bath|bath salts|oils;light candles=21=candles;rose petals=3=roses|rose petals in water|flowers;drink wine=3=wine|champagne;eat fruit=3=strawberries|chocolate
t2135~Name a service people cancel when they move.~electricity=42=electric|power|utilities;phone=26=telephone|internet;cable=13=tv|cable tv;newspaper=9=newspaper delivery;mail=4
t2138~Name something a teenage girl might do if she met Leonardo DiCaprio in person.~scream=43;faint=27=pass out;kiss him=9=kiss;cry=5;ask for an autograph=5=autograph|take a picture;smile=3;giggle a lot=3=giggle
t2141~Name an animal people wish didn't exist.~snakes=42;skunks=15;rats=13=mice;spiders=9;alligators=8;mosquitoes=7;roaches=6=cockroaches
t2146~Name an insect that really bugs you.~mosquito=32;roach=26=cockroach;fly=21;spider=8;ant=6;bee=5=wasp
t2147~Name a fruit that can fit in your mouth whole.~grapes=41;strawberries=27;cherries=18;blueberries=9;plums=5
t2148~Name something that would be a good gift for a pirate.~gold=39=treasure|treasure chest|gold coins|treasure map;alcohol=33=rum|bottle of rum;sword=16;eyepatch=7=patch;parrot=5=bird
t2151~Name a body part that gets wrinkled.~fingers=36=hands;eyes=24=around eyes|eyelids;foreheads=19=face;noses=12;neck=9
t2152~Name something you shouldn't do in front of the Queen.~curse=35=swear|cuss;fart=25=pass gas;burp=20=belch;pick your nose=7;laugh=6;smoke=5
t2156~Name a sport with rowdy spectators.~football=30;hockey=28;soccer=23;wrestling=12;rodeo=3
t2161~Name a famous video game character.~super mario=40=mario|mario brothers;sonic=29=sonic the hedgehog;lara croft=17=tomb raider;luigi=9;pac-man=5
t2162~Name something you think is okay to do in public, but others frown upon.~kiss=52=make out|pda;breastfeeding=18;fart=13=pass gas;belch=12=burp;pee=5=pee outside|urinate
t2164~Name a food that is easy to eat while driving.~french fries=41=fries;hamburgers=23;chips=12;candy bar=11=candy;sandwiches=7;hot dog=6
t2165~Name something most parents can't wait until their child starts doing on his or her own.~walking=38;driving=24;bathroom=14;eating=8;paying bills=6;dressing=5;laundry=5
t2167~Name something you would need to wash a pet elephant.~hose=37=water hose;broom=17;ladder=13;brush=13=scrub brush|big brush;water=11=lots of water;sponge=5
t2168~Name a place you go where you turn your cell phone off.~church=33=funeral;movie=29=movie theater|theater;hospital=20=doctors office;home=7;court=4=courtroom;airplane=2=plane
t2171~Name something you might see in a baby's room.~crib=45=baby;diapers=22;teddy bears=15=stuffed animals|toys;changing table=10;mobile=8
t2174~Name an excuse kids use for not doing their homework.~dog ate it=38=dog ate my homework;forgot=24;illness=17=sick;tired=16;left at school=5=left it at home|lost it|forgot it at school
t2176~Name something you might find in your car's glovebox.~registration=34=car registration;insurance card=33=insurance;owner's manual=16=manual|car manual;map=9=gps;flashlight=8
t2177~Name something a biker dude would look silly riding.~tricycle=29=trike;bicycle=26=bike|bicycle with training wheels;scooter=20=vespa|moped;horse=16;skateboard=5
t2182~Name a bird people don't usually eat.~pigeon=26;crows=25;eagle=18=bald eagle;parrot=18;penguins=13
t2191~Name someone you might boss around.~parents=41=mom|mother|kids;spouses=21=husband|wife;boss=19;sibling=14=brother|sister|little brother;coach=5
t2192~Name something you refill.~prescription=44=medicine|medication;bottle=21=water bottle|water;gas tank=19=gas|car;soda=10=drink|cup|soft drink;cup of coffee=6=coffee|coffee cup
t2197~Name something they sell at concerts that is too expensive.~shirts=39=t shirts;food=27;alcohol=24=beer|drinks;tickets=6;cds=4=cd|music
t2198~Name something people all over the world might travel to see.~olympics=45;super bowl=26;world cup=14;the ball drop=8=new years eve|times square;mardi gras=7=carnival
t2204~Name something that can be called "vintage."~car=40;wine=34;clothing=13=dress;cheese=6;grandparents=4=grandma|old people
t2210~Name your favorite flavor of canned soup.~chicken noodle=45=chicken;tomato=22;beef=9;chicken and rice=8;cream of mushroom=4=mushroom;vegetable=4=vegetable beef
t2217~Name something you might see at the dentist.~drill=46;toothbrush=19=toothpaste|floss;dentist=15=hygienist;teeth=11=false teeth|cavities;dentist chair=9=chair
t2220~Name something you find on a cricket ground.~pitch=28;grass=24;stumps=20=wickets;players=14=people;ball=4;bat=3=cricket bat
t2222~Name something a younger sister might hide if she didn't want her older sister to go out on a date.~outfit=35=clothes|shoes|dress;makeup=21;purse=16=wallet|money;keys=9=car keys;cell phone=7=phone;perfume=6
t2224~Name a character from the South Park series.~kenny mccormick=34=kenny;eric cartman=26=cartman;chef=12;timmy burch=10=timmy;stan marsh=7=stan;butters=6
t2227~Name something people practice in a mirror.~singing=26=karaoke;dancing=20=dance moves;speaking=17=talking|speech|giving a speech;smiling=13;modeling=6=walking|posing;greeting=5;kissing=4;flexing=4
t2228~Name something you would trade for fame and fortune.~job=37;nothing=19;love=16;family=11=kids|husband|children;house=10;health=7
t2231~Name something people remove glasses to do.~clean them=27;sleep=24;wash face/shower=15;read=14;rub/wipe eyes=8;play sports=2;kiss=2;watch television=2
t2232~Name a place in front of which people double park for a minute.~post office=50;store=14;bank=9;hospital=7;dry cleaners=6;airport=5;school=5
t2234~Name something you need when you give your dog a bath.~shampoo=32;soap=28=dog soap;water=14=hose;brush=10;gloves=6;towel=4;tub=2=bathtub
t2236~Name a sport that needs ice.~hockey=51;figure skating=27=ice skating|skating;curling=11;bobsled=6=bobsledding;luge=5
t2237~Name something that makes it harder for a mailman to deliver the mail.~dog=47=barking dog;bad weather=37=snow|rain|weather|ice;carrying packages=5=heavy packages|big packages|packages|too much mail;nobody home=3=not home|no one home;locked fence=2=gate|fence|locked gate|locked door
t2239~Name something found on a computer.~keyboards=36=keys;monitor=22=screen;internet=21;video games=13=games;windows=8
t2244~Name something a college student might do all night instead of sleep.~study=37=homework|study for exams;party=34=drink;internet/chat=10=surf the web|facebook;videogames=9=play video games|video games;work=5;watch tv=4
t2254~Name a place where cowboys hang out.~saloon=39=bar;ranch=33;rodeo=21;texas=5;range=2=prairie|farm
t2257~Name a hobby people take up when they retire.~golfing=48;fishing=19;travel=15=travelling;knitting=11=sewing;gardening=7
t2258~Name something you wish you had been born with.~money=30=rich|wealth;super powers=20=ability to fly;different hair=14=blonde hair|curly hair|straight hair|better hair|hair;good looks=14=beauty|better looks|looks;different eyes=12=blue eyes|green eyes;intelligence=10=brains|smarts|talent
t2264~Name something a short person might have difficulty doing with a tall person.~dancing=51=slow dancing;kissing=28;walking/running=7=keep up;play basketball=6=basketball;boxing/fighting=3=wrestling;making love=3=sex
t2274~Name a talent that it's painful to watch an amateur do.~sing=33;box/fight=21;magic/circus tricks=19=juggling|magic tricks;dance=15;comedy=7=stand up comedy|tell jokes|comedian;play instrument=3=play piano|play violin|playing guitar
t2275~Name a strong female public figure.~hillary clinton=35=clinton|hillary;oprah winfrey=24=oprah;michelle obama=23;sarah palin=12=palin;angelina jolie=6
t2287~Name something a hairdresser uses.~scissors=36;blow dryer=23=hair dryer|dryer;brush=23=comb|hair brush;curling iron=7;hair spray=6;shampoo=5
t2289~Name a hockey team that has a huge following.~detroit red wings=37=red wings;new york rangers=20=rangers;chicago blackhawks=17=blackhawks;pittsburgh penguins=14=penguins;boston bruins=12=bruins
t2291~Name a child's toy that a dad might wish he had.~remote control car=43=rc car|remote car|car;toy train set=19=train set|train;bike=14;action figure=10=gi joe;video game system=8=video games|xbox|playstation
t2292~Name something that flies but doesn't have an engine.~birds=49;kite=27;bees=11=insects|bugs;hang glider=7=glider;hot air balloon=6=balloon
t2296~Name something people deliver for a living.~pizza=36;mail=29=packages;paper=11=newspaper;milk=6;food=5=groceries|chinese food;furniture=5;flowers=3
t2304~Name an animal you might see at an aquarium.~sharks=37;dolphins=28;turtles=10;seals=7=sea lions;whales=7;stingrays=6;penguins=5
t2311~Name something you can do to fish to get picky eaters to like it.~fry it=51=deep fry it;season it=31=add spices|spices|lemon|add lemon;bread it=7=batter it;hide it=6=call it chicken|disguise it;sauce=5=tartar sauce|add sauce|put sauce on it|ketchup
t2316~Name a food that is often found at a barbecue.~ribs=35;chicken=18;hamburgers=14=burger;hot dog=11;potato salad=9=potatoes;steak=8;baked beans=5=beans
t2329~Name the most important person in American history.~george washington=45=washington;abraham lincoln=28=lincoln;martin luther king jr=16=mlk;thomas jefferson=6=jefferson;christopher columbus=5=columbus
t2332~Name something a man might wear to disguise himself.~moustache=25=mustache|fake mustache;hat=19=cap;glasses=14=sunglasses;mask=13;beard=12=fake beard;wig=9;balaclava=4=ski mask
t2338~Name something you might turn down.~job offer=43=job;television=20=tv|tv volume;meals=15=dessert|food;radio=13=stereo|music;proposal=9=marriage proposal|date
t2339~Name something you leave to chance.~pregnancy=35=having a baby|sex of baby|having children;love=27;job=20=career;lottery=13=gambling|winning the lottery|winning the lotto;retirement=5
t2341~Name something that might go wrong on a date.~car broke down=32=car trouble|flat tire|car breaks down|car problems;no money=29=forgot wallet|cant pay;getting stood up=16=stood up|date doesnt show up|late|no show;an argument=13=argue|fight;spilled drink=10=spill something|spill food
t2344~Name an accessory almost every woman wears.~earrings=37;rings=18;bra=9;watch=9;necklace=7;bracelet=5;purse=4;lipstick=3=makeup
t2345~Name something you might be hired to do for a wedding.~cater=35=cook|cook food;play music=19=dj|sing|band|play the piano;take pictures=15=photographer|photography|photos|video;provide flowers=12=florist|flowers|arrange flowers;plan it=8=wedding planner;make the cake=4=bake cake|cake;decorate=4=decorations
t2348~Name something people get nostalgic about.~childhood=27=youth;school=24=high school|school days|college;music=15=songs|old songs|old music;holidays=13=christmas;past loves=11=love|old boyfriends|first love;weddings=10
t2354~Name an occupation that might get the attention of a bored housewife.~plumber=31;cable guy=22=cable man|cable repairman;mailman=18=postman|ups man;pool cleaner=16=pool boy|pool guy|pool man;maid=13=gardener|landscaper
t2355~Name a subject in which a 5th grader may be smarter than you are.~math=40=fractions;history=18=social studies;science=17;geography=12;english=5=grammar|spelling;computers=2
t2356~Name a part of a car that thieves often steal.~stereo=50=radio|cd player|car stereo;wheels=33=tires|rims;badge=6=emblem|logo|hood ornament;hubcaps=4;engine=3
t2358~Name a professional that everyone consults sooner or later.~doctor=48;lawyer=23;teacher=13;dentist=8;accountant=5
t2359~Name something people do in their backyard.~barbecue=48=bbq|grill|cook out;frisbee=24=play catch|play frisbee|play with dog;yard work=15=gardening|mow the lawn;play sports=8=play ball|play football;tanning=5=sunbathe|swim|relax
t2372~Name something grown men still ask their mommy to do for them.~cook for them=47=cook|make food|cook food|make dinner|food;laundry/ironing=39=wash clothes;loan them money=7=borrow money|money|loan|give them money;shop for them=2=buy clothes|shop|shop for clothes|buy underwear;sing to them=2=sing;give ride in car=2=ride|drive them|give them a ride
t2376~Name something you think of when you think of France.~eiffel tower=42;paris=22;romance=16=love;the food=14=cheese|bread|croissants|french food;wine=6
t2380~Name a monster that would have been hunted by Sinbad.~kraken=37=squid|giant squid|octopus;sea serpent=20=sea monster|serpent|snake;cyclops=16;whale=15=shark|moby dick;dragon=12
t2392~Name something that flies.~birds=38;airplanes=22=plane;butterfly=12;fly=10;bees=7;kite=6
t2396~Name something people do at a movie.~eat popcorn=37=eat|popcorn;watch a movie=23;kiss=18=make out;sleep=9;talk=7=whisper|talk on phone;laugh=6=cry
t2397~Name something that firemen carry that regular people don't.~fire hose=41=hose;axe=25=ax;oxygen tank=12;badge=9;ladder=8;extinguisher=5
t2401~Name something people keep in the basement.~washer and dryer=39=washer|dryer|washing machine|laundry;furnace=19=water heater;furniture=14;boxes=13=junk|storage;bicycle=8=bikes;christmas decorations=7=decorations|christmas tree|holiday decorations
t2406~Name something in your house with four legs.~table=49=desk;pet=21=dog|cat;chair=19;bed=5;insect=3=bug|spider;couch=2=sofa
t2408~Name something dogs do while riding in a car.~head out window=51=stick head out window|hang head out window|put head out the window|look out the window;bark=20;sleep=8;pant=7=drool|stick tongue out;throw up=6=vomit|get sick
t2412~Name something gorillas do all day.~scratch=26=scratch themselves;eat/bananas=25;beat their chests=19=pound chest;grunt/make noise=14=growl|yell;groom each other=6=groom|pick bugs|pick bugs off each other|groom themselves|pick fleas;jump around=6=jump|swing|climb trees|play|swing from trees
t2416~Name something that accidentally gets stuck on the roof.~frisbee=34;ball=33;cat=10;kite=10;leaves=4;newspaper=3=paper
t2420~Name a former British colony that is not The United States of America.~canada=36;india=25;australia=20;jamaica=10;hong kong=9
t2422~Name a place that kids beg their parents to take them to.~park=36=playground;zoo=22;amusement park=13=disneyland|six flags|disney world|theme park;movie theatre=7=movies;mall=7=toy store|store;fast food restaurant=7=mcdonalds|chuck e cheese;beach=4
t2428~Name something you might watch through binoculars.~bird=34=bird watching;sporting event=23=football game|baseball game|sports|football|horse race;neighbors=17;the stars=12=moon;concert=6=opera|play
t2448~Name a reason it might hurt to smile.~dental work=49=root canal|braces|tooth pulled|dentist|toothache|surgery;chapped lips=14=cracked lips|dry lips;hurt=11=injury|broken jaw|hit in the face|got hit|bruise|punched;canker=9=canker sore|cold sore|sore;feeling sad=6=sad|depressed|death|unhappy;sunburn=5=sunburned face
t2458~Name a part of her clothing that a woman would hate to have break while on a date.~bra strap=37=bra|strap;zipper/fly=20;button=18;high heels=18=heels|shoes;jewelry clasp=5=necklace
t2464~Name something you blow on.~hot food=45=food|soup|hot soup|coffee;candles=29=birthday candles;whistle=15=horn;dandelions=6;balloons=5=bubbles
t2465~Name something a pregnant woman does to make sure her baby is healthy.~take vitamins=27=vitamins|take prenatal vitamins|prenatal vitamins;no smoking=26=not smoke|quit smoking|dont smoke|doesnt smoke;visit doctor=17=go to the doctor|doctor visits|ultrasound|check ups;eat well=11=eat healthy|eat right|eat;no drinking=10=not drink|dont drink|doesnt drink;exercise=6
t2468~Name something many people have that's fake.~jewelry/watch=38=diamonds|rolex;hair=21=hair color|wig;teeth=12;bustline=11=boobs|breasts|chest;fur=8=fur coat;flowers=5=plants;fingernails=3=nails|fake nails
t2471~Name a way that your friends would begin greeting you if you became a member of the royal family.~bow=39;your highness=30;sir/ma'am=16=my lord|sire;your majesty=9;curtsy=6=curtsey
t2476~Name something that might make you nervous.~interviews=40=job interview;tests=18=exams;public speaking=13=speech|speaking in public;doctors=11=dentist;heights=10=flying;needles=6=shots
t2477~Name something that gets adjusted.~belt/waistband=35=pants;brassiere=18=bra|bra straps;tv antennae=16=antenna|tv;seat belt=15;seat=6=chair|car seat;spine=4=back|neck;insurance=3
t2479~Name something you fill with water.~bathtub=34=tub|sink;water pitcher=26=pitcher|bottle;swimming pool=25=pool;cup=9=glass;balloon=6=water balloon
t2482~Name a place you always spend more time at than you planned to.~mall=34=shopping mall|store;grocery store=24=walmart;work=13=the office;parent's house=9=parents|moms house;party=8;doctor's office=7;friend's house=5=friends
t2484~Name something that changes color.~chameleon=37=lizard;leaves=24;sky=24=sunset;eyes=8;hair=7
t2485~Name something people consider a snack food.~chips=51=potato chips;nuts=13;popcorn=12;pretzels=10;apples=8=fruit
t2491~Name something people might do to pass time while traveling.~read=49=read a book;sleep=20;listen to music=12=music|ipod;play games=11=car games|video games|i spy;sing=8
t2496~Name something people do every day to show their patriotism.~pledge of allegiance=47=say the pledge of allegiance|say the pledge|pledge;fly the flag=26=flag|put up flag|raise flag|salute the flag;pray=12;work=9;sing anthem=6=national anthem|sing the national anthem
t2500~Name a place where you might keep a spare key.~doormat=45=under the mat|under doormat|welcome mat;under a rock=20=rock|fake rock;flower pot=15=under flower pot|plant|planter|under plant;next door=12=neighbors|neighbors house;drawer=7
t2506~Name something you eat by the slice.~pizza=35;bread=22;pie=16;cheese=13;cake=8;watermelon=6
t2508~Name something kids can do that adults can't.~play=45=act silly|be silly;fit in small places=16=crawl through small spaces|hide in small spaces|fit in small spaces|hide|crawl in small spaces;cartwheel=15=gymnastics;nap=14=take naps|sleep in;throw tantrums=9=cry|tantrums
t2510~Name a tradesperson who helps build a house.~carpenter=38;builder=32;plumber=10;bricklayer=10=mason;electrician=7
t2514~Name a word you'd use to describe your mattress that could also describe someone's body.~firm=29;soft=28=comfortable|squishy;lumpy=24=bumpy;hard=12=stiff;flat=4
t2519~Name something found in every home.~television=51;refrigerator=16;bathroom=14;kitchen=11;bed=8
t2531~Name a place where you would not want to keep your toothbrush.~toilet=46=by the toilet;on the floor=18=ground;in the kitchen=15=kitchen sink;purse=8;pocket=7;garage=6
t2538~Name something a parent might try to convince their child to try in the summer.~swimming=47=swim lessons;camping=23;sports=13=baseball|soccer;reading=9=books;working=8=job
t2544~Name something that people spread.~butter=46=margarine;rumors=15=gossip|news;germs=14=colds|disease|flu|illness;peanut butter=10;jam=5=jelly;cream cheese=2;lies=2;mayonnaise=2=mayo|mustard
t2546~Name a quality you find desirable in people.~compassion=35=kind|nice|love|generosity;beauty=29=looks|attractive;humor=19;educated=10=brains|smarts;honesty=7=trust|loyalty
t2554~Name a sea creature a pirate might make friends with.~octopus=25=squid;whale=23;dolphin=23=porpoise;shark=20;mermaid=9
t2557~Name a type of vehicle that you'd hate to have to parallel park.~bus=33=school bus;semi/tractor trailer=28=truck|18 wheeler;limo=16=limousine;van=8;suv=7;rv=5=motorhome|camper|motor home
t2564~Name something you would see at a bullfight.~bull=47;matador=22=bull fighter;red cape=19=cape|red flag|flag;blood=5;crowd=3=people|fans
t2567~Name another way of saying "goodbye."~see ya=41;adios=22;so long=14;later=8=see you later;waving=7;bye bye=6=bye|good bye
t2571~Name something you'd hate to land on after skydiving.~water=44=ocean|lake;manure=22=cow poop|poop|cow pie|cow manure|cow;trees=9;mud=8;cactus=7;rocks=5=mountain;sand=3
t2572~Name something that vampires hate.~sunlight=41=sun|light|daylight;garlic=30;crucifix=9=cross|church;wooden stakes=8=stakes;holy water=7;mirrors=5
t2575~Name a piece of kid's playground equipment that parents would probably hurt themselves using.~monkey bars=35=jungle gym;slide=28;swing=27;merry-go-round=5;seesaw=3=teeter totter
t2578~Name something you might see on a sign on the highway.~speed limits=26=speed;fast food restaurants=22=food|mcdonalds|restaurants;gas station=19=gas;public restrooms=18=rest area|rest stop|restrooms|bathroom;exits=10=exit number|exit only;hotels=5=motels
t2588~Name something you check every day.~email=39=computer;mailbox=30=mail;time=14=clock|watch;weather forecast=10=weather;facebook=7=social media
t2591~Name a snack you might keep at your work desk.~popcorn=42;cookies=29;pretzels=17;chocolate bar=8=candy bar|candy|chocolate;peanuts=4=nuts|trail mix
t2597~Name something Jim Carrey is good at making.~faces=37=funny faces|silly faces;movies=31;jokes=16=comedy;people laugh=8=making people laugh|laugh|people smile;funny sounds=5=noises|funny noises|weird noises;impressions=3=voices
t2619~Tell me something that kids ride with ease, but an adult would be afraid to ride.~bicycle=35=bike|tricycle;roller coaster=33;skate board=15;horse=9=pony;sled=6
t2620~They've cloned a sheep. Name a creature they should never clone because we already have too many.~snake=16;cat=15;rat=15=mice;pigeon=15=bird;human=13=people|person;dog=12;deer=10
t2624~Tell me a part of a bicycle that would be tough to ride without.~pedals=25;seat=23;wheels=21=tires;handlebars=12=handle bars;chain=12;bell=3;brakes=3
t2626~Tell me something you try to avoid hitting while sledding down a hill.~tree=44;rock=28;bump=10;people=9=person|another person|another sledder|other people;wall/fence=4;parked car=3=car
t2628~Tell me something a man teaches his son to do.~play ball=34=play sports|sports|play catch|throw a ball|play baseball|baseball;fish/hunt=23;shave=15;drive=13;ride a bike=8;use a bathroom=4=pee|go to the bathroom|pee standing up|use the toilet|potty
t2629~Tell me something a child might complain about on a road trip.~sitting too long=36=length|sitting|how long it takes|are we there yet|too long;need a bathroom=30=bathroom|has to pee|need to pee|bathroom breaks|having to pee|have to use the bathroom;hungry=22=food|hunger;bored=6=boredom|nothing to do;temperature=4=too hot|hot|cold|the heat
t2632~Tell me something you've accidentally dropped in the toilet.~phone=37=cell phone;jewelry/watch=22=ring|earring;toothbrush=13;comb/hairbrush=9=brush;keys=8;glasses=5=contact lens;money=3
t2635~Tell me something you would let your dog do, but not your child.~pee outside=31=pee|go to the bathroom outside|poop outside|use the bathroom outside|go outside|pee on tree;lick=24=lick face|lick their butt|lick himself;drink from toilet=17=drink out of the toilet;eat scraps=15=eat off floor|eat food off the floor|eat on the floor|eat from floor;run loose=9=run around|run outside|roam|bark|run free
t2638~Tell me something you feel before you buy it.~fruit/vegetables=44=produce|cantaloupe|avocado|tomatoes|melon;clothes=23=shirt|sweater|fabric;bread=13;pillow=11=bed|mattress;linens=7=sheets|blanket|towels
t2640~Tell me a creature that you'd hate to hear in your room at night.~rodent=39=mouse|rat;cricket=18;snake=15;monster=14=ghost|boogeyman;fly=4;mosquito=3
t2642~Tell me an activity that some people are told to do more of, and others are told to do less.~exercise=44=diet;eat=35;talk=8;work=8;sleep=3
t2659~Tell me something parents blame for their kids' bad behavior.~tv/movie video=35=movies|television|video games;friends=30=peers;school/daycare=8=teacher;other parents=8=spouse|husband|dad|father;not feeling well=7=sick|tired|sugar|hungry;music/music video=4
t2661~Tell me an occupation where you have to touch your customers.~doctor/dentist=37;hairdresser/barber=23=hair stylist;masseuse=20=massage therapist|massager|masseur;nurse=6;tailor=4;manicurist=4=nail tech|nail technician
t2662~Tell me something you hate about roommates.~being loud=45=noise|noisy|too loud|loud music;messy=36=mess|dirty|not cleaning|dishes;snoring=8;talkative=6=talk too much|talking;throws parties=5=parties
t2664~Tell me something you might do if you're feeling blue.~cry=31;sleep=22=stay in bed;eat=21=eat chocolate|eat ice cream;listen to music=14;call a friend=12=call someone|call mom|talk to a friend|phone a friend|talk to someone
t2671~Tell me someone who always seems to be present whenever you make a fool out of yourself.~spouse=36=husband|wife|boyfriend;friend=18=best friend;children=11=kids;mother=11=mom|parents;worst enemy=7=enemy;brother=6=sibling|sister;boss=6;in-laws=3=mother in law
t2672~Tell me a famous person named Jackie.~kennedy onassis=52=jackie kennedy|jackie onassis|jackie o|kennedy;robinson=17=jackie robinson;chan=16=jackie chan;wilson=4=jackie wilson;gleason=4=jackie gleason;joyner-kersee=4=jackie joyner kersee
t2681~Tell me something a lot of your friends have trouble keeping.~secrets=30;money=30;spouse=16=husband|boyfriend|relationship|men;promises=6;job=5;track of time=5=time
t2682~Tell me something the human body has lots of.~hair=25;blood=20;bones=20;cells=18;water=17
t2686~They say money isn't everything. Tell me something that's definitely worth more to you than cash.~family=50=kids|children|husband|wife;love=26;health=10;faith/religion=5=god;jewelry=4=diamond|gold;friends=3
t2687~Tell me a pet that requires very little maintenance.~fish=49=goldfish;cats=20;birds=9;turtle=6;hamster=5;snake=3
t2692~Tell me the worst place to celebrate Valentine's Day.~jail=29=prison;at home=26=your house;at work=17=office;hospital=15=funeral|cemetery;bars=13
t2696~Where do many people go to get advice on love?~friends=38;parents=21=mom|mother;therapist=12=counselor|psychologist;pastor=8=church|priest;psychic=8=fortune teller;internet=6=online|magazine
t2698~What would a pirate need to do in order to look presentable for a job interview?~shave=34=shave beard;remove eye patch=21=take off eye patch|remove patch;cut hair=19=haircut|comb hair|brush hair;change clothes=8=put on a suit|wear a suit|wear nice clothes|get dressed|suit;shower=7=bathe|take a bath|take a shower;leave parrot home=4=lose the parrot|get rid of parrot|leave the parrot|parrot
t2700~Which of Santa's reindeer has a name that sounds like a nickname for a ladies' man?~prancer=25;dasher=21;cupid=16;vixen=14;dancer=14;blitzen=7
t2705~Which movie should only be watched on a giant screen?~lord of the rings=21;star wars=20;titanic=19;jaws=14;king kong=12;jurassic park=6;the matrix=5
t2706~Which class do students take in college thinking it would be an easy A?~art=33=art appreciation;english=26;gym=24=pe|physical education|bowling;music=5;psychology=5=sociology;cooking=4=home ec;drama=3=theater
t2708~What do you do if you're eating at a friend's house, and don't like the food?~eat it anyway=33=eat it|eat a little|just eat it|suck it up;pretend to eat it=28=pretend|feed it to the dog|give it to dog|hide it|move it around plate|spit it in napkin;excuse yourself=14=leave|go to bathroom;say "not hungry"=10=not hungry|say youre not hungry|say you are full|im full;be honest=9=tell them|tell the truth
t2716~What might someone do when they walk into their surprise party?~scream=34=yell;cry=20;jump=16;smile=8;faint=7=pass out;laugh=6;gasp=6=look surprised|act surprised|look shocked
t2722~Which foods are you most likely to grab for a late night snack?~chips=39;cookies=24;ice cream=11;pizza=10;sandwich=8;cereal=5;popcorn=3
t2724~What's the first symptom you get when starting a cold?~runny nose=43=stuffy nose|sniffles;cough=31;sneeze=12;sore throat=7=scratchy throat;fever=4;drowsiness=3=tired|fatigue|sleepy
t2731~What might an overboard soccer mom do at a game that causes her to be thrown out?~scream=45=yell|yell at ref;get into fight=21=fight|hit someone|start a fight;argue with ref=17=yell at referee|argue with referee|fight with ref|hit the referee;swear=7=cuss|curse;insult players=3=yell at the kids|yell at other team|yell at players;bother coach=3=yell at the coach|argue with coach
t2732~What might you do to avoid being approached by a pushy salesperson at a car lot?~walk away=35=ignore|ignore them|avoid them|run;leave store=24=leave|drive away|shop online|go at night;no eye contact=13=avoid eye contact|dont look at them|not make eye contact|look down;use cell phone=11=talk on phone|talk on cell phone|pretend to talk on phone|pretend youre on the phone;hide=7=hide behind a car;ask to be alone=4=say no thanks|say just looking|tell them youre just looking|say youre just looking
t2735~Which profession is least likely to have a wild night life after work?~doctor=36;police=15=cop|police officer;teacher=11;lawyer=11;accountant=9;librarian=7;clergy=6=priest|preacher|pastor
t2740~What complaints do people make about the Christmas holiday?~expense=27=cost|too expensive|money|cost of gifts|too commercial|expensive|too much money;nosey/pesky relatives=24=family|relatives|in laws;traffic/traveling=20;crowds=13=shopping|lines|busy stores|crowded stores;holiday food=10=food|gaining weight|fruitcake|overeating
t2741~Where do you go to find peace and quiet?~library=36;bedroom=26=bed|room;bathroom=15=bathtub|bath;park=9=woods|outside;church=7;beach=3;spa=3
t2744~What might you see out your airplane window?~sky/clouds=46;birds=20;body of water=9=ocean|water|lake;land=8=ground|mountains|city|houses|buildings;wings=8;another plane=3=other planes|plane
t2750~While looking for a new home, what would you be surprised to find that a house didn't have?~bathroom=51=toilet;kitchen=15;roof=10;garage=9;doors=5=windows;basement=4
t2778~What do you like best about Sundays?~church=41;sleeping=30;watching tv=9=football|watching football;family time=8=family|family dinner;no work=7=no school|not working|relaxing|day off
t2782~What can you have layers of?~clothing=36=shirts;skin=20;cake=17;fat=14;hair=5;blankets=3=bedding|paint
t2790~What might your cell phone say to you if it could talk?~get off me=23=stop using me|leave me alone|get off the phone;charge me=22=charge my battery|plug me in|low battery|im dying|battery low;hello=17=hi;answer me=15=answer|you have a call|youre getting a call|ring;stop texting=13=you text too much|text;shut up=10=stop talking|you talk too much|be quiet
t2791~When toddlers feed themselves, where does most of the food go?~on the floor=37;clothes/bibs=28=shirt;on their faces=18=mouth;on laps/bodies=8=hands;high chair/tray=4;in their hair=2
t2795~When you're on a plane flight, name something you worry the pilot is doing in the cockpit.~sleeping=51;drinking=29;daydreaming=8=not paying attention;reading=5;smoking=4
t2802~What is hell to you?~hot=37=hot place;fire=24=flames;work=17=my job;the devil=13=satan;bad=9=bad place|scary
t2812~Which of your bills seems to keep going up for no reason at all?~gas=39=gas bill|heat;telephone=29=phone|cell phone;cable=12=tv;credit cards=10;food=3=groceries
t2818~We surveyed 100 married women. Name something you wish your husband was an expert at doing.~fixing things/car=36=fixing car|home repair|car repair|handyman;housework/laundry=16=cleaning|cleaning the house|doing laundry;cooking=13;making money=10=money|budgeting;making love=7=sex;driving=4;take care of kids=3=kids|babysitting|changing diapers|raising kids;yard work=3=mowing lawn|gardening
t2824~We surveyed 100 single men. Name something you hate women giving you advice about.~women=39=dating|relationships|girls|love;marriage=21=getting married;clothes=16=fashion|what to wear;money=9=finances;parenting=6=kids;driving=3=cars
t2832~How might a woman announce that she's pregnant?~over dinner=29=dinner;with a party=21=surprise party;in an email=16=facebook;send out announcements=13=card|announcement;by phone=9=phone|telephone|phone call|call;in person=6=tell them|verbally
t2846~Complete this sentence: Most girls would love to go out with a guy who has a great...~personality=37=sense of humor|attitude;body=23=butt|abs|muscles;job/big wallet=17=wallet|money|career;car=17=nice car;smile=5=looks|face|teeth
t2856~Give me a word or phrase beginning with the word "mouth."~mouthwash=45;mouth off=15;mouth-to-mouth=13;mouthpiece=10;mouth of a river=3;mouthguard=3;mouthwatering=3
t2866~If water became as expensive as gas, name something you'd do a lot less of.~shower=31;drink=18;water lawn=17;laundry/wash=14;swim=11;flush=5
t2867~If your car could talk, name something it might complain about.~driving too fast=26=speed|too fast|driving fast|the driver;wash me=25=dirty|needs a wash;not enough gas=14=needs gas|gas|low gas|no gas|hungry;being run too much=10=tired|too many miles|overworked|driven too much;irregular oil change=8=oil|oil change|needs oil|needs an oil change;too much weight=5=weight;left in the rain=4=being cold|weather|being left outside
t2872~If Fred Flintstone was your neighbor, name something you wouldn't ask to borrow.~car=45;clothes/shoes=24;food=15=dinosaur ribs|ribs|sugar;lawn mower=8=tools;phone=3
t2874~If you were friends with Nancy Drew, what might you buy for her birthday?~magnifying glass=42=magnifier;book=38=mystery book|mystery novel|novel;notebook=5=note pad|journal;pen=5;flashlight=4;detectives hat=4=hat
t2878~If your license has expired, how do you get to the DMV to renew it?~bus=25=public transportation;drive anyway=23=drive|car;walk=19=on foot;ask a friend=16=friend|friend drives|get a ride|have someone drive me|ride with friend;take a cab=11=taxi|cab;bike=4=bicycle
t2879~If your blind date walked in and you didn't feel a spark, what would you do?~sneak out=42=leave|run|go home|walk out|leave out the back;finish the date=23=go through with it|be polite|go anyway|stay|be nice|eat;make up an excuse=18=make an excuse|lie|fake an illness|say im sick|pretend to be sick|excuse;be honest=10=tell them|be friends;hide=3
t2897~If you were told to evacuate your house immediately, what would be the first thing you would grab?~purse/money=32=wallet;family=29=kids|children;pet=10=dog|cat;photographs/album=9=photos|pictures|photo album;clothes=7;documents/papers=5=important papers
t2898~If Doc were to examine the other six dwarfs, who might he write a prescription for?~sneezy=31;sleepy=24;grumpy=22;dopey=12;bashful=9
t2901~Name something people do to let you know they're bored.~yawn=45;sigh=22;sleep=10=fall asleep|close eyes;roll their eyes=9;twiddle thumbs=4=fidget;tap fingers=3=tap foot;look at watch=3=check watch|check the time|look at clock
t2905~Name a place where it's okay to be loud.~concert=48=rock concert;outdoors=16=outside|park;bar=14;party=11;athletic event=9=football game|sporting event|baseball game|stadium
t2906~Name something a teen might cover up so her parents don't see it.~hickey=46;tattoo=24;piercing=15=belly ring|belly button ring;revealing clothes=6=clothes|skimpy clothes|short skirt|cleavage;makeup=5;diary=3
t2909~Name a school supply that you haven't used since you were young.~crayon=38;ruler=25;pencil/eraser=18=pencil box;paste/glue=11=glue stick;compass=5=protractor
t2912~Name the worst thing about being on Noah's ark.~crowded=33=too many people|no privacy|no space;smell=23=stench|poop;animals=19=snakes|wild animals;cleaning up=6=cleaning|cleaning up after animals|cleaning up poop|scooping poop;storms=6=rain|flood|seasick|sea sickness;boredom=5
t2915~Name a kind of place where you see people killing time.~mall/store=31;train/bus stop=23=train station;airport=12=waiting room;bar=11=pub;work job=9=work|job|office;restaurant=8=coffee shop
t2916~Name a piece of information that can be found on a prescription bottle.~patient name=33=name;directions=30=dosage|instructions|how to take|how much to take;date/expiration=16=expiration date|refills;drug/ingredients=11=drug name|name of drug|name of medicine|medicine name;doctor/contact=8=doctors name|phone number|pharmacy
t2917~Name something that is harder to do when you have too many roommates.~sleep=36;be intimate=19=have sex|be alone|have privacy|sex|make love;shower=14;keep house clean=13=clean|keep clean|clean house;cook=5;use bathroom=4=go to bathroom;read/study=4=do homework
t2919~Name a creature that, until it moves, you don't know its head from its tail.~snake=33;worm=26=earthworm;turtle=16;ant=13;caterpillar=5
t2920~Name a character that shows up in every church Christmas play.~jesus=52=baby jesus;mary=21=virgin mary;angel=10;joseph=4;wise men=3=three wise men|wisemen;donkey=3
t2925~Name a baby farm animal that a child would probably want to keep as a pet.~piglet=37=pig|baby pig;lamb=24=sheep|baby lamb;chick=19=chicken|baby chicken;kid/goat=9=baby goat;bunny=8=rabbit
t2927~Name something a child might never do if they weren't forced to.~brush teeth=27;eat vegetable=18=vegetables|eat their veggies;school/homework=17;bathe=11=shower|wash|take a bath;go to bed=10=sleep;clean=10=chores|clean room
t2929~Name a job from which you would come home smelling really good.~baker=41=bakery;perfume seller=32=perfume counter|perfume salesperson|perfume lady;florist=14=flower shop;chef=9=cook;spa employee=3=massage therapist|spa
t2932~Name something that tastes better plain than fruit-flavored.~water=43;yogurt=25;gum=11;milk=10;tea=3;medicine=3;soda=3
t2934~Name a color you see a lot of in mobster movies.~black=41;red=19;green=16;blue=9;grey=8=gray;white=6
t2941~Name something you do at least twice in the course of a long car ride with the family.~sing=27=sing songs;fall asleep=26=sleep;make a pit stop=22=stop|use the bathroom|bathroom|bathroom break|stop for bathroom;get food=14=eat|stop to eat|snack;fight=5=argue|yell|fight with siblings;hear are we there yet=3=are we there yet|ask are we there yet
t2942~Name something that a secretary never wants to run out of at the office.~paper=41=printer paper;pens/ink=23=printer ink;coffee=12;staples=11=paper clips;time=7
t2949~Name something a child might carry along everywhere.~blanket=27;toy=26;teddy bear=22;doll=15;bottle=5;pacifier=3
t2955~Name a movie about baseball players.~angels in the outfield=29;league of their own=18;field of dreams=17;the natural=16;bull durham=14
t2961~Name a type of work vehicle that's often seen as a child's toy.~dump truck=43;fire engine=34=fire truck;tractor=10;police car=6;bulldozer=3=backhoe|digger|excavator
t2965~Name something you don't want to have happen during a moment of silence.~pass gas=25=fart;cough=20;caught talking=15=talk|someone talking|laughing;get the giggles=14;baby cries=13=crying|crying baby;phone rings=11=cell phone ringing|cell phone|phone
t2967~Name an item you'd expect to find in a bathroom cabinet.~towels=32;toilet paper=24;medicine=21;toothpaste=9=toothbrush;soap/shampoo=6;makeup=4
t2968~Name something people do after they've eaten too much.~sleep=40=nap|take a nap;burp=17;unbutton pants=13=loosen belt|unbuckle belt|undo pants;go to bathroom=10=poop|use the bathroom;smoke cigarettes=7=smoke;take antacid=7=take tums|tums|take medicine
t2969~Name something you do constantly when you have a cold.~sneeze=42;cough=30;blow nose=14=wipe nose;sleep=5;sniffle=4
t2970~Name something people do with a deck of cards.~shuffle=43=shuffle them;play poker=24=play|play cards|play a game;play solitaire=10=solitaire;deal=7;do tricks=6=magic tricks|magic;gamble=3=bet
t2974~Name a food served in an elementary school cafeteria.~pizza=46;meatloaf=21;jell o=10=pudding;fries=7;chicken nuggets=4=chicken;hot dogs=3;hamburgers=3
t2975~Name a food you eat with your fingers.~french fries=48;chicken wings=25;pizza=13;hamburger=8;hot dog=6
t2977~Name a fruit that you might accidentally swallow the seeds of.~watermelon=47;grape=24;cherry=15;orange=8;apple=4
t2978~Name an expensive food that you wouldn't serve at a kid's birthday party.~caviar=31;filet mignon=27=steak;lobster=24;shrimp=8;sushi=7=raw fish
t2982~Name a type of business that's convenient to have in your neighborhood.~market/convenience store=48=grocery store|7 eleven;gas station=33;bank=8;restaurant=4;laundromat=3=laundry mat|dry cleaner
t2987~Name something about which many people have phobias.~spiders=37=bugs;heights=25;snakes=14;water=7;darkness=6=dark;flying=4=airplanes;small spaces=3=tight spaces|elevators|enclosed spaces|closed spaces|being closed in
t2989~Name something a teen might take off before going to grandma's house for dinner.~makeup=38;hat=32;piercing=13=earring|jewelry|nose ring|belly ring;shoes=9;hoodie=3=jacket
t2995~Name an animal that children are excited by at the zoo.~monkey=27;lion=25;tiger=22;elephant=11;giraffe=6;bear=5
t2998~Name something at a rock concert that you don't pay to see, but see anyway.~fights=31;drinking/drugs=29=pot|drunk people|people smoking pot;crowds=19=people|fans;skimpy outfits=13=naked people|nudity|boobs|naked women|clothes;opening band=6=opening act
t3000~Name something that you don't want your dog to chew on over the holidays.~the tree=31=christmas tree;gifts/gift wrap=20=presents|wrapping paper;ornaments/figurines=18;lights=11=christmas lights;turkey/bones=10=ham bone;stockings=6
t3005~Name something from childhood that many people save.~photos=44=pictures|yearbook;toys=19;blanket=11;baby teeth=7=teeth;clothes=7=baby clothes;doll=6
t3006~Name a slender animal that wouldn't make a very good piggy bank.~snake=35;giraffe=33;cat=14;deer=5;pony=5;lizard=3;monkey=3
t3009~Name something you might do to make yourself feel cozy after playing in the snow all day.~hot chocolate=49=drink hot chocolate|cocoa;hot bath=15=take a hot bath|bath|hot shower|take a bath;sit by fire=13=fire|build a fire|start a fire|fireplace;change clothes=9=pajamas|put on pajamas|put on warm clothes|dry clothes|put on pjs;blanket=8=wrap up in a blanket|snuggle|cuddle|get under blankets;soup=3=eat soup|drink soup
t3010~Name something every UPS driver should have.~truck=19=brown truck;uniform=18;clipboard=18;driver's license=16=license;packages=11;pen=11
t3015~Name something a baby doesn't have that most adults do.~teeth=49;hair=34;car=7;money=4;job=3
t3016~Name something a kid might do at the dinner table that would probably get him in trouble.~throw food=21=food fight;burp=20=fart;play with food=14;not finish food=14=not eat|refuse to eat;spit out food=9=spit|spit food out;spill something=9=spill milk|spill drink;eat with hands=7=eat with fingers
t3019~Name an extra you might pay more for at the gym.~personal trainer=28=trainer;massage=18;laundry service=15=towels|laundry;food/drink=14=water;pool access=9=pool|sauna;tanning bed=7=tanning;locker room use=3=lockers
t3021~Name something you might see next to the cash register at a restaurant.~toothpicks=39;mints=30=candy|gum;chocolates=15;credit card machine=4=credit card reader|pen;menu=3=menus;penny jar=3=pennies|tip jar|take a penny
t3027~Name something that might be grape-flavored.~juice=33=kool aid;bubblegum=23=bubble gum|gum;soda=12=pop;jelly=9=jam;medicine=8;lollipop=6=candy|sucker;ice cream=5=popsicle
t3029~Name something you wouldn't want to discover in a hotel bed when checking into your room.~bugs/rodents=46=bed bugs|rat|mice;other peoples' stuff=32=used condom|condom|underwear|clothes;dirty sheets=10=stains|blood|sheets|dirt;hair=6;a person=3=dead body|people|somebody
t3031~Name something that might come out of your nose when you laugh.~snot=48=booger|mucus;milk=38;water=5;soda=4=pop;breath=3=air
t3032~Name something people need change in order to pay for.~laundry=31=laundromat|washing machine;tolls=24=toll booth;parking=15=parking meter;soda/snacks=13=candy|vending machine|pop|gum;pay phone calls=6=phone call|pay phone;car wash=4
t3034~Name an animal that's usually not dangerous, but many people are afraid to touch.~dog=45;snake=36;skunk=6;frog=5=toad;mouse=5=rat
t3040~Name something a person might accidentally leave behind in a taxicab.~purse/wallet=36;cell phone=17;coat=13;keys=9;briefcase/suitcase=9=luggage;umbrella=9;shopping bags=3=bags
t3045~Name a place a baby sticks his fingers that he's not supposed to.~socket=39=electrical outlet|outlet|electric socket|light socket|plug;nose=21;mouth=18;light switch=9;ear=8
t3048~Name a way a kid might get around town.~bike=42=bicycle;bus=15;parents=14=mom|parents car|car|mom drives|mom drives them;walking=13=on foot;scooter=9;skateboard=7
t3055~Name a reason why basements are often less cozy than the rest of a house.~cold=33=cooler|chilly;dark=23=darkness|no windows|no light|poor lighting;cement floors=17=concrete|concrete floors|no carpet;damp=14=dampness|musty|smell|moisture|wet;creatures live there=8=bugs|spiders|scary|monsters
t3061~Name something you'd find in a scientist's lab.~test tubes=26;beakers=23;microscope=18;chemicals=12=potions;bunsen burners=8;lab coat=6=coat;goggles=4=safety goggles
t3066~Name something adults buy that can be very small or very large.~tv=36=television;car/vehicle=29=truck;house=21=home;oven=5;stereo/speakers=4;refrigerator=3
t3067~Name something that keeps you from finishing a jigsaw puzzle.~missing piece=46=lost piece;time=33=lack of time|no time|time it takes;difficulty=7=too hard|too difficult|hard|too many pieces;kids=6;boredom=5=bored
t3071~Name a word for someone who never does anything wrong.~perfectionist=34=perfect;saint=25;angel=21;do gooder=10;goody two shoes=8=goody goody
t3072~Name something you might bring to your kid's high school football game.~blanket=26;snacks/drink=21=food|water;warm clothes=16=jacket|coat|sweater|hat;sign/banner=14=pom poms|flag;chair/cushion=10=seat cushion|lawn chair;horn=6=noise maker|megaphone;camera=4=video camera
t3074~Name a type of professional that you seldom see joking around.~lawyer=31;doctor=27;politician=19;judge=9;teacher=4;police=4;accountant=3
t3079~Name something that changes every year for a kid in elementary school.~teacher=48;grade=19;uniform/dress code=9;age=8;friends=6;textbooks=4
t3081~Name an occupation where you work in a studio.~photographer=41=photography;director=14=producer;artist=13=painter;actor=13=acting;musician=10=singer|dancer|dj;screenwriter=4=writer
t3082~Name a job you might have if you worked at Disney World.~costume character=35=mickey mouse|mickey|character|cinderella;ride operator=26=ride attendant|rides;stage performer=14=performer|actor|dancer|singer;ticket seller/taker=10=ticket taker|tickets|cashier;food vendor=8=food service|cook|vendor|food server
t3087~Name an occupation you'd want just for the car.~limo driver=32=chauffeur;police officer=25=police;racecar driver=22;taxi driver=11=taxi;pizza driver=8
t3088~Name an animal or person who might spend time in a tree.~tarzan=22;bird watcher=21=bird watching;monkey=15;tree trimmer=12=tree cutter|lumberjack;bird=9=owl;firefighter=9=fireman;child=7=kid|children|boy
t3089~Name something a family uses in their home that a robot family wouldn't need.~food=30=refrigerator;television=28;bathroom=8=toilet;dishwasher=8=dishes;microwave=8=stove;drinks=8;bed=6
t3090~Name a place where you may have to stand for a long time.~bank=23;dmv=21=department of motor vehicles;concert=15;bus stop=14;amusement park=8=theme park;work=7;grocery checkout=7=grocery store|checkout|supermarket
t3094~Name a big expense that some parents plan for years in advance.~child's education=41=college|college tuition|education|college education;child's wedding=18=wedding|daughters wedding;retirement=13;buying a house=13=house|home;family vacation=12=vacation
t3096~Name something pregnant women do a lot of when they're in labor.~scream=49=yell;breathe=19;cry=15;sweat=7;clench hands=5=squeeze hand|push|squeeze husbands hand|squeeze;curse=4=cuss|swear
t3104~Name a weather condition you hate to drive in.~snow=46;rain=26;icy roads=9=ice|black ice;sleet/hail=8;fog=5
t3105~Name someone you'd hate to show up late at your wedding.~groom=36=husband;bride=35;clergy=17=minister|priest|preacher|pastor;best man=6;father=5=dad|parents
t3107~Name something that gets activated by water.~soap=40=shampoo;yeast=26;coffee/tea=13;kool-aid=8;sea monkeys=5
t3108~Name a word that people use to avoid swearing.~darn=38;shoot=29;dang=15;fudge=8;gosh=5
t3112~Name something a bad golfer often runs out of.~golf balls=40=balls;tees=24;patience=21=temper;clubs=11;energy=3
t3114~Name a reason why a man might seem too immature to date.~younger man=35=younger|too young|age;lives with parents=23=lives with mom|lives at home;no job=17=unemployed;no car=8;goofs around=8=childish|silly|acts silly|jokes|jokes too much|plays video games|video games|acts childish;no money=4;baby face=4=looks young|young looking
t3115~Name a person you wouldn't want to get tipsy in front of.~parent=42=mom|dad;boss=41;pastor=7=priest|minister;police officer=4=cop|police;in-laws=4=mother in law|father in law
t3116~Name something that a germaphobe would hate to share.~food/drink=41;bathroom=16=toilet;lip balm/makeup=12=lipstick|chapstick;tooth brush=12;towel/washcloth=9;comb/brush=5=hair brush;headphones=3
t3117~Name something that politicians would be better off without.~big promises=29=promises|lies;money/donors=27;scandal=25=affairs|mistress;media=8=tv|press|reporters;power/control=5
t3119~Name a place where there's often a line for the women's restroom.~bar=29;concert=26;mall=19;restaurant=13=fast food;movie theatre=11=movies
t3120~Name something you do at the library.~read=41;study=24;check out books=15=borrow books|get books;research=9;use a computer=7=computer|internet;make photocopies=4=copy|make copies
t3126~Name a gift that adults often give to each other that would be weird to give a kid.~flowers=32=roses;alcohol=24=wine;money=18;jewelry=17;perfume=6
t3132~Name something you squeeze before you buy it.~tomatoes=24;melon=19=cantaloupe|watermelon;bread=18;orange=13;toilet paper=10=charmin;lemon=9
t3136~Name something you do on Christmas and your birthday.~gifts=41=open presents|open gifts|presents;eat sweets=21=eat|eat cake|cake|eat dinner|eat a lot;party=15=celebrate;time with family=13=family|spend time with family|see family;sing=5=sing songs
t3139~Name something you do to keep yourself from laughing.~hold breath=34;cover mouth=24=put hand over mouth;bite lip=21=bite tongue|bite cheek;think of something sad=7=think of sad things|think sad thoughts|think about something else;look away=6=leave|walk away|leave room|turn away|look down;pinch yourself=6=pinch self|pinch arm
t3146~Name something you may have once worn with a work uniform but wouldn't wear for a night on the town.~bowtie=28=bow tie|tie;name tag/badge=19;cap/visor=17=hat;apron=11;work boots=10=boots;hard hat=8;hairnet=4
t3148~Name an activity that you wear comfortable shoes for.~running=29;walking=27;dancing=25;sports=10;exercise=5;shopping=3
t3151~Name something an amusement park has a lot of.~rides=43;people=24=crowds;games/prizes=15;junk food=8=food|cotton candy;restrooms=4=bathrooms;lines=3=long lines
t3155~Name something a baby does that would be considered flirting if an adult did it.~blow kisses=32=kiss;smile=29;bat eyelashes=17=wink|blink;giggle=13=laugh;coo=7=stare
t3159~Name something you might see at a crime scene.~blood=22;police=20;body=19=dead body;yellow tape=14=crime scene tape|caution tape|police tape;chalk outline=8=chalk;dog=6=police dog;police car=6=cop car
t3161~Name something that gets in your eye and irritates it.~dust/dirt=66;eyelash=14;bug=6;soap=5;smoke=3
t3162~Name something kids look forward to.~vacation=41=summer vacation|summer|summer break;christmas=29=holidays;birthday=13;gifts=5=toys|presents;recess=5
t3171~Name an occupation where the workdays are made worse by nasty weather.~construction=41=construction worker|roofer|roofing;mail carrier=27=mailman;traffic cop=16=police officer|police|traffic police|crossing guard;bus/truck driver=11=bus driver|trucking;pilot=3
t3172~Name something you have to do sometimes that a billionaire has probably never done.~low end job=30=work|mcdonalds|fast food|cook;clean/laundry=26=clean house|wash clothes|do dishes|clean toilet;borrow money=17=borrow|loan|pay bills;fly economy=8=fly coach|coach;buy used=8=buy used clothes|buy used car|thrift store|shop at thrift store|shop at goodwill;clip coupons=6=coupons|use coupons|budget
t3176~Name a salad that's not green.~pasta salad=47=macaroni salad;potato salad=33=potato;fruit salad=9=fruit;taco salad=5=taco;egg salad=4=tuna salad|chicken salad
t3181~Name something a parent might miss about their younger years.~freedom/time alone=33=alone time|being alone|free time;dating=19=going out|partying;youthful appearance=17=looks|looking young|body|looking good;more friends=10=friends|going out with friends;going to school=9=college;having energy=8=energy;fewer bills=3=having money|money|no bills
t3185~Name something people put on the outside of their car.~wax=29;sticker=28=bumper stickers|decals;license plate=15;cover=15=car cover;antenna=5=antenna ball
t3186~Name a complaint a pregnant woman might have.~clothes don't fit=24=clothes too small|nothing fits|pants dont fit|clothes too tight|being fat;back pain=16=back hurts|backache;hungry=14=hunger;tired=14;morning sickness=12=nausea;swollen feet=10=swollen ankles|feet hurt|swelling;cramps=7=pain
t3187~Name an image that's often used in ads at Thanksgiving.~turkey=44;family dinner=24;pilgrims=17;native americans=10;cornucopia=5
t3188~Name a drink you get at a cafe that most people can't make at home.~latte=36;cappuccino=30;espresso=15;frappe=8=frappuccino;mocha=6;coffee=5
t3189~Name a reason why a dog barks.~stranger at door=43=stranger|intruder|doorbell|someone at the door|people;hungry=18;sees a cat=16=cat|squirrel;hears a loud noise=10=noise|hears a noise|hears something|siren;sees another dog=7=other dogs|another dog
t3192~Name someone you wouldn't want to see you nude.~mom=39;dad=31;boss=12;grandma=9=grandparents;kids=5=children;sibling=3=brother|sister
t3194~Name a food almost everyone knows how to make.~eggs=32;hamburger=15;spaghetti=14;macaroni & cheese=9=mac and cheese|macaroni;peanut butter & jelly=9=pbj|sandwich|peanut butter and jelly sandwich;chicken=8;cereal=8
t3195~Name something you see on a Christmas wreath.~bow=34=ribbon;holly/berries=32;lights=14;bells=12;pine cones=5
t3197~Name something the government knows about you but you wouldn't talk to a coworker about.~income=31=salary;tax information=26=taxes;social security=21=social security number|ssn;criminal record=15=criminal history|arrest record;debt=5
t3201~Name your favorite type of Girl Scout cookie.~thin mint=36=mint;peanut butter patty=22=tagalongs|peanut butter;chocolate chip=14;short bread=9=trefoils;caramel delight=7=samoas|coconut;lemon chalet creme=5=lemon
t3205~Name something your parents look for in your date although you may not.~money=33;social graces=22=manners|respect|good manners;good job=19=job;appearance=13=looks;maturity=6=age|responsibility;well dressed=3=clothes|nice clothes;education=3=smart|intelligence
t3206~Name a food that smells good when it's cooking.~cake=26;cookies=23;bread=14;chicken=11;pie=9;beef=5;ribs=4
t3208~Name something you might see in a beauty shop.~hair dryer=39;scissors=26;makeup=14=nail polish;salon chairs=8=chair;shampoo=5;women=3
t3210~Name a breed of dog that everyone has heard of.~poodle=31;pit bull=21;german shepherd=15;labrador=12=lab|golden retriever;collie=10;dalmatian=8
t3212~Name something very old that you find at many museums.~dinosaur bones=41=dinosaurs|bones;mummy=25;paintings=20=art;statues=6=sculpture;fossils=6
t3215~Name a good job for someone who asks a lot of questions.~lawyer=27;reporter=21;telemarketer=17=telemarketing;doctor=11;detective=10=police|private investigator;teacher=6;therapist=4=counselor|psychiatrist
t3217~Name something a girl would need if she wanted to impersonate an elderly woman.~grey wig=46=gray wig|wig|gray hair|grey hair;cane=18=walker;glasses=13;old dress=9=dress|grandmas clothes|old clothes;shawl/scarf=8;handbag=4=purse
t3218~Name something a family might do on vacation at a winter lodge.~ski=52;sled=21;ice skate=9;snowboard=8;sit by fire=5=build a fire|drink hot chocolate|fire
t3224~Name a vegetable that has an unmistakable smell when cooking.~onion=29;cabbage=25;broccoli=21;garlic=11;asparagus=7;corn=5
t3225~Name something you find on a fast food burger.~beef=27=meat|beef patty;ketchup=24;mustard=16;lettuce=15;grease=7;pickles=6;onions=5
t3226~Name a milestone for most teenagers.~driver's license=46=driving|getting drivers license|license|turning 16;graduation=34=graduating;first kiss/date=7=first date|sex|kiss;prom=6;college=4
t3227~Name a movie character who always wears a hat.~cat in the hat=29;indiana jones=16;sherlock holmes=13;willy wonka=12;dick tracy=11;zorro=9;peter pan=7
t3229~Name something kids say they'd do if they were an adult, but that adults rarely do.~stay up late=34=stay up all night|stay up;party=20;become rich=13=rich;sleep in=10=sleep all day;no house rules=8=no rules|do whatever they want;eat junk food=6=eat candy|eat ice cream|eat dessert first;travel=5
t3230~Name something embarrassing that might happen while you're laughing.~pass gas=23=fart;pee=20=pee your pants|wet your pants|wet yourself;snort=18;spit=15=spit out drink|spit on someone|spit out food;teeth fall out=7;cry=7;burp=3
t3231~Name something you might put on top of a salad.~dressing=45=salad dressing|ranch;croutons=24;cheese=22;fruit=5=strawberries;bacon=4=bacon bits
t3232~Name something no Christmas party should be without.~egg nog=23;tree=19=christmas tree;gifts=17=presents;santa claus=14=santa;drinks=9=alcohol;food=9;mistletoe=5
t3234~Name something a person might change after breaking up with a partner.~phone number=37=number;hair=21=hair color|hairstyle;name=18=last name;locks=12=locks on doors;address=6=house|home|apartment
t3235~Name something a child might cry over losing.~toy=24;blanket=20;pet=18;teddy bear=13;tooth=10;game=9
t3239~Name something you dreaded talking to your parents about as a teen, and still do.~birds and the bees=50=sex;drinking=15=alcohol;relationships=14=dating|boyfriend|love|marriage;money=12;smoking=3;politics=3
t3240~Name a sound that causes dogs to bark.~siren=23=fire truck;doorbell=20=knocking;passing car=18=car;whistle=17;cat's meow=14=cat|meow;other dogs=5=dog|barking|another dog barking
t3241~Name an occupation that would never drive a small car.~bus driver=35;trucker=34=truck driver;limo driver=13;fireman=5=firefighter;postal delivery=4=ups|mailman|ups driver;construction worker=3=construction
t3251~Name something a writer uses to work.~pen=35;computer=33;pencil=10;paper=8;internet=2;lamp=2;typewriter=2
t3252~Name a kid's toy your parents might have played with that's still around.~barbie doll=45=barbie;yo yo=15;baby doll=15=doll;top=11=spinning top;hula hoop=9
t3255~Name an extracurricular activity that parents say is good for a child.~team sports=36=sports|soccer;music lessons=22=band|music|piano lessons|piano;dance class=21=dance|ballet;theater=12=drama;martial arts=3=karate
t3259~Name something that costs twice as much as it is worth.~car=34;house=26;clothes=15=shoes;jewelry=13;tv=7;computer=3
t3260~Name a reason a game show host might get fired.~cursing=30=swearing|cussing;intoxicated=25=drunk|drinking|drugs;rude=19=mean;cheating=15=giving answers|giving out answers;not funny=8=boring
t3261~Name a job which is busiest in the summer time.~lifeguard=31=pool;gardening=26=landscaping|gardener|landscaper|lawn care;theme park employees=15=amusement park|amusement park worker;ice cream vendor=9=ice cream|ice cream man|ice cream truck driver;construction=7=construction worker;painter=5=painting
t3265~Name a piece of information that might be on a dog's tag.~name=42=dogs name;address=22;phone number=21;owner's name=11=owner;reward=2
t3267~Name a fish that tastes good grilled.~salmon=38;trout=17;flounder=12;swordfish=9;red fish=6=red snapper;bass=5;catfish=5
t3268~Name something that might break a couple up if they disagreed about it.~finances=44=money;having kids=31=children|kids|having children;showing affection=8=sex;religion=6;fidelity=5=cheating|affair;parenting=4=raising kids
t3270~Name something your wife asks you to do that your mom also asks you to do.~clean up mess=34=clean|clean up|clean house|clean your room;take out trash=22=trash|take out garbage;dishes=14=wash dishes;laundry=12=pick up clothes|pick up laundry;make bed=6;eat better=5=eat healthy|eat|eat vegetables
t3272~Name a reason why it's harder to get out of bed on some days than on others.~tired=37=no sleep|not enough sleep;sick=27;bad weather=17=cold|rain|weather;going to work/school=12=have to work;stayed up late=3=stayed up too late|late night|hangover|up late;it's monday=3
t3276~Name something many people would love to live next to.~swimming area=52=beach|lake|water|ocean|pool;park=16;shopping district=15=mall|store|shopping mall;bar=6;celebrity's home=5=celebrity|movie star;school=3
t3278~Name a food or drink that you smell outside a restaurant in the morning.~bacon=35;coffee=35;eggs=16;bread=5;doughnut=5
t3281~Name something an underage teen needs their parents' permission to do.~drive=39;go out=28;date=11;stay out late=7;move out=4;get a tattoo=3;get married=3
t3285~Name a bad job for someone who's afraid of dogs.~dog catcher=34;mail carrier=29;veterinarian=13;dog walker=6;pet shop manager=5=pet store;shelter worker=4=animal shelter|dog pound;dog trainer=3
t3290~Name a reason why some TV commercials are more irritating than others.~loud sounds=38=loud|noisy|too loud|volume;played too much=22=play too often|repetitive|they play all the time|shown too often|repetition;too long=15=length|they are longer;catchy song=15=songs|annoying song|jingles|music;too boring=6=boring|dumb|stupid
t3292~Name something a hotel guest calls the front desk to ask about.~room service=32=food;getting more towels=26=towels|more towels|extra towels;wake up call=23;check out time=9=checkout;noise=4=loud noise|noisy neighbors|complaint;phone message=3=messages
t3294~Name something models and wrestlers both do.~pose=35;work out=30=exercise|lift weights;act=13;dress up=8=wear costumes|wear tight clothes|wear makeup|makeup|costumes;fight=7;strut=4=walk|show off
t3330~Name a food you lick off your fingers.~chicken=29;sauce=27;chocolate=14;icing=9;pizza=5;ice cream=5;donuts=2;nachos=2
t3389~Name something people can ride.~horse=43;bicycle=36=bike;bus=10;roller coaster=6;train=5=subway
t3409~Name something it is impossible to do without a thumb.~write=29;hitchhike=16=hitch hike|thumbs up;tie shoes=16;use scissors=15=cut|scissors;use a lighter=7=light a lighter|lighter;snap your fingers=7=snap;knit=5=text|hold things|grip
t3411~Name something people sometimes bang on when it's not working.~tv/remote=33=television;computer=20;car=15;vending machine=12=pop machine|soda machine|candy machine;radio=12
t3415~Name something parents do to their children to embarrass them.~kiss them=35=kiss|kiss them in public|hug them;show baby pictures=25=baby pictures|show embarrassing pictures|show pictures;yell at them=18=yell|scream;brag=13=tell stories|tell embarrassing stories|talk about them;dance=9=sing
t3420~Name a type of cheese Americans like the best.~cheddar=40;american=39;swiss=15;mozzarella=2;provolone=2
t3424~Name a book that could knock you out if you were hit over the head with it.~dictionary=39;encyclopedia=25;bible=14;phonebook=14;war and peace=6
t3432~Name a game you might play in a casino.~blackjack=41;slot machine=25=slots;poker=19;roulette=10;craps=5
t3455~Name a food that goes great with potato chips.~dips=44=ranch dip|onion dip|salsa;hamburgers=28;hot dog=12;sandwiches=8;casserole=3
t3456~Name something a hotel will give you for free.~shampoo=29;soap=27=toiletries;breakfast=15;towels=14;internet=8=wifi;coffee=7
t3457~Name something you might be embarrassed to throw out.~underwear=50;feminine products=14=tampons|pads;adult items=13=condoms|porn|sex toys|dirty magazines;food=12;furniture=11
t3466~Name a reason why a pirate might be lost at sea.~storm=33=bad weather;no compass=29=compass|broken compass|compass broke|lost compass;no map=27=lost map|map|bad map;shipwreck=6=sunk ship|lost ship|ship sank;too drunk=5=drunk|drinking|rum
t3467~Name a comfort food.~chocolate=24;ice cream=22;mac and cheese=16=macaroni and cheese;soup=12=chicken soup;mashed potato=11;fried chicken=7;pizza=6
t3475~Name an Olympic event in which speed is not important.~gymnastics=47;diving=13;volleyball=13;shot put=12;archery=7=bow and arrow;long jump=5
t3476~Name something a college student might eat on the run.~apple=20;sandwich=19;pizza=18;hamburger=15;granola bar=11=protein bar|energy bar;potato chips=10=chips;pop tart=7
t3477~Name something Marilyn Monroe will always be remembered for.~blonde bombshell=37=blonde hair|blonde|beauty|looks|her hair;dress in air=28=white dress|dress blowing up|dress blowing|dress over grate|skirt blowing up|dress;sang happy birthday=14=singing to the president|happy birthday mr president|singing|happy birthday;acting/movies=8=actress;kennedy brothers=7=jfk|affair with jfk|kennedy|john f kennedy|affair with president|sleeping with president;her mole=3=beauty mark
t3479~Name something from Thanksgiving dinner you couldn't carry on a plane.~turkey=46;carving knife=24=knife|turkey knife;alcohol=17=wine;gravy=8;cranberry sauce=5
t3480~Name an animal in the park people like to feed.~birds=42;squirrels=27;ducks=16;monkeys=5;goats=2;horses=2
t3489~Name something you would take with you if you were forced to evacuate your home.~family photos=36=pictures|photos|photo album;pet=33=dog;clothes=18;kids=7;computers=6=laptop
t3492~Name a gift that a guest might bring to dinner.~bottle of wine=46=wine;flowers=30;cake=11;pie=8;bread rolls=5=bread|rolls
t3511~Name something you put on a sandwich.~bread=51;ham=22;turkey=14;mayonnaise=8=mayo|mustard;peanut butter=5
t3517~Name a feature of a kangaroo.~tail=36;pouch=34;jumps=11=hopping;feet=4=big feet|legs;australian=3=australia;paws=3;joey=3=baby
t3519~Name a beverage that is served at a kid's birthday party.~kool-aid=36=juice;punch=34;soda=16;lemonade=10;milk=2
t3522~Name something that has passengers.~bus=37;airplane=29=plane;car=17;train=12;boat=5=cruise ship|ship
t3524~Name a spice used in cooking.~pepper=34;salt=30;oregano=22;cinnamon=8;basil=5
t3530~Name something you would like to have named after you.~child=35=baby|kid|son|daughter|children;scholarship=30;street=20=road|town;hospital=10=building|school;award=5
t3531~Name something that would keep you from going back to a restaurant if it was bad.~food=47=bad food|food poisoning;service=40=bad service|waitress;bug problem=6=bugs|roaches;sanitary condition=3=dirty|dirty restaurant|cleanliness|dirty bathroom|hair in food;price=3=price of food|cost
t3534~Name something a pirate might use to distract a guard.~parrot=40;sword=32;hook=11;lady=9=woman|wench;treasure=8=gold
t3540~Name a job that is dangerous.~police officer=35=cop;firefighter=25;construction worker=23;miner=9=mining|coal miner;window washer=8=window washing
t3560~Name a kind of place where you're embarrassed when you doze off.~church=25;bus=18;work=17;classroom=15=school|class;movie/theater=9;subway/train=4;doctor's office=3;restaurant=3=dinner
t3567~Name something you might accidentally leave on a bus.~purse=31;backpack=15;cell phone=13;jacket=11;books=10;umbrella=9;gloves=6;wallet=5
t3571~Name something that might get passed around.~balls=31=football|basketball;illness=24=cold|germs|disease|cold virus|flu;food=19;cigarettes=10=joint|weed;gossip=9=rumors;baby=7
t3576~Name something Canada is famous for.~hockey=43;the cold=15=snow|cold weather;niagara falls=14;mounties=11;beer=9;bacon=8=canadian bacon
t3579~Name something people do when they are happy.~smile=51;laugh=24;sing=12;dance=7;jump up and down=6=jump
t3581~Name something that might cause your car not to start.~dead battery=39=battery|no battery;no gas=28=out of gas|gas;cold weather=17=cold;engine trouble=9=engine|starter|alternator;no water=7=overheated
t3590~Name something that you would see around a fireplace.~firewood=40=wood|logs;fireplace tools=31=poker|tools;fire screen=16=screen;matches=3;andirons=2;mantel=2=mantle|stockings
t3594~Name a fruit you never buy just one of.~grapes=44;apple=14;orange=13;banana=12;strawberry=8;cherry=5
t3595~Name something people are afraid of.~spiders=31=bugs;the dark=22=darkness;snakes=15;ghosts=13;heights=11;death=8=dying
t3596~Name something a mom might ask her daughter to turn off because it's time for bed.~tv=35;lights=21=lamp;computer=17=video games|tablet;radio=12;mobile phone=7=cell phone|phone;ipod=4=music
t3597~Name something you might find a kid "buried" in.~sand=50;snow=20;toys=13;leaves=9=leaf pile;homework=3=books
t3602~Name something people like to take photos of.~children=43=kids|babies|grandchildren;nature=25=flowers|scenery|landscape|mountains|animals;family=13;sunsets=9;themselves=8=selfies|self
t3604~Name something people expect to see in Beverly Hills.~celeb/rich people=41=celebrities|movie stars|stars;rodeo drive/shops=18=stores;fancy cars=15=expensive cars|nice cars|limos;mansions=15=big houses|nice houses;palm trees=7
t3607~Name a type of ticket stub that you might keep for sentimental reasons.~concert=38=play;movie=22;sporting event=19=baseball game|football game|ball game;prom/dance=10;airplane=9=plane ticket
t3614~Name something pirates would use as target practice.~bird=26=parrot|seagull;ship=19=other ships;bottles=16;another pirate=15=people|prisoners;barrels=15;fish=9=shark
t3617~Name a pet that doesn't live very long.~fish=45=goldfish;birds=24;hamsters=21=gerbil|guinea pig;housefly=3=bug|fly;mouse=2=rat;turtle=2
t3618~Name something that might get you detention.~fighting=39;talking=18=talking in class|talking back;cutting class=15=skipping class|cutting school|skipping|ditching;swearing=11=cussing;being late=10=tardy;not doing homework=7=no homework|not turning in homework
t3626~Name something department stores don't allow you to do in them.~smoke=41;eat/drink=32=food;shoplift/steal=15;try on underwear=3;open things=2=open packages;undress in aisles=2=get naked|undress|change clothes
t3630~Name a type of fish people like to eat.~salmon=33;catfish=24;tuna fish=20=tuna;tilapia=10;trout=7;cod fish=6=cod|fish sticks
t3637~Name a famous college located in California.~ucla=43;usc=28;stanford=18;berkeley=8;cal tech=2
t3638~Name a movie Keanu Reeves starred in.~matrix series=46=the matrix;speed=39;bill & ted movies=5=bill and ted|bill and teds excellent adventure;the devil's advocate=4;point break=3;replacements=2
t3639~Name a chain of gas stations.~texaco=27;arco=22;shell=14;mobil=14;chevron=8;conoco=8
t3648~Name something people buy to prepare for hurricanes.~wood=39=plywood|boards;water=22=bottled water;food=15=canned food|canned goods;flashlights=8;tape=4=duct tape;batteries=4;candles=3
t3649~Name something you might buy at a flea market.~furniture=28;jewelry=25;clothes=19;antiques=17=old stuff;tools=11
t3655~Name a place where you see adults carrying sleeping children.~mall=41=store;fair=14=carnival;church=13;movie=11=theater;airport=7;zoo=7
t3660~Name a beverage you drink to cool off.~water=34=ice water;iced tea=28;soda=17=pop|coke;lemonade=9;beer=5;gatorade=4
t3662~Name something you accumulate through life.~wisdom=28=knowledge|experience;money=23=wealth|debt;memories=14;clothes=13=stuff|junk;photographs=12=photos|pictures;friends=10
t3666~Name something that gets in your eyes and stings them.~soap=40;smoke=21;onion fumes=12=onions|onion juice;dust=10=dirt;chlorine=3;salt water=3=ocean water|salt;sweat=3
t3669~Name something a police officer might carry.~gun=48;billy club=25=baton|night stick|stick;badge=13;handcuffs=8=cuffs;flashlight=5
t3672~Name something that's better to do in the dark.~sleep=49;make love/kiss=29=sex|make out;watch tv/movie=13=tv|watch movies;tell ghost story=3=ghost stories|telling scary stories|scary stories;cry=2
t3679~Name a game you might play at a 4th of July party.~horseshoes=29;baseball=23=softball;volleyball=16;tag=10;football=8;bean bag toss=5=corn hole|cornhole|bags|bean bags;frisbee=5;hide and seek=4
t3681~Name an animal that is known for being black and white.~zebra=47;panda=21=panda bear;skunk=19;dalmatian/dog=5;cat=4;cow=2
t3690~Name a horror movie that's had a lot of sequels.~scream=27;halloween=23=michael myers;friday the 13th=21=friday the thirteenth|jason;nightmare on elm street=15=freddy krueger|nightmare on elm st;frankenstein=4;jaws=3
t3694~Name something you would have to get used to if you joined the military.~discipline=42=taking orders|following orders|orders|rules;early mornings=27=getting up early|early hours|waking up early;hairstyle=11=haircut|short hair|shaved head|buzz cut|bald head|crew cut;running=9=exercise|working out|push ups;food=6
t3698~Name something you might step on at the beach.~seashells=33=shells;jellyfish=22;crabs=14;rocks=12;towels=11;broken glass=8=glass
t3706~Name something that a child would touch but an adult would not.~bugs=33=insects|spider;dirt=19=mud;worms=18;poop=16=dog poop;hot stove=9=stove|fire;boogers=5=snot
t3711~Name something that kids get more of from their mom than they get from their dad.~love/affection=40=hugs|kisses|hugs and kisses;attention/time=22;money=14;discipline=9=yelling|nagging;food/snacks=5;toys=2
t3712~Name an article of clothing that you don't need a dressing room to try on.~jacket=46=coat;footwear=20=shoes;hat=19;scarf/tie=7;belt=5
t3714~Name something neighbors might have a dispute about.~loud noise=35=noise|loud music|music|barking|noise level|parties;property line=27=fence|land|yard|boundaries|property;dogs=24=barking dog|pets|dog poop;trees=9=tree branches|leaves|tree limbs;kids=5
t3715~Name a U.S. tourist attraction everyone wants to visit.~statue of liberty=36;disney=30=disney world|disneyland;grand canyon=22;white house=7;yellowstone=5=yellowstone national park
t3716~Name the most boring way to spend your summer.~stay at home=30=at home|do nothing|inside;working=26=job;summer school=14=school;reading=13;sleeping=9;watching tv=8=tv
t3718~Name something you wouldn't like to receive as a birthday gift.~clothes=43=socks|underwear;cash=13=money;appliances=12=blender|toaster|iron;bills=10;nothing=9;vacuum cleaner=7=vacuum;books=6
t3721~Name something you're never too tired to do before going to bed.~use bathroom=22=go to bathroom|pee;watch tv=20;brush teeth=19;eat=13=snack;pray=10=say prayers;reading=8
t3727~Name an occupation that uses a drill.~builder=38;carpenter=31;electrician=14;dentist=9;plumber=6
t3749~Name something kids play in the street during summer.~baseball=34=stickball;kick ball=22;basketball=14;hopscotch=12;tag=11;football=7
t3756~Name someone you would hate calling you during a date.~an ex=37=ex boyfriend|ex girlfriend;parents=31=mom|your mother;children=12=your kids;partner=8=spouse|husband|wife|girlfriend;work=7=boss;babysitter=5
t3758~Name a profession that pays too much.~pro athlete=32=football player|baseball player|sports|athlete;lawyer=30;doctor=17;politician=9=president;actor=7=acting;ceo=5=banker|executive
t3764~Name the busiest month of the year for a hotel.~july=45;december=18;june=18;august=7;november=5;may=3;january=2
t3765~Name something that might be spiky.~cactus=36;hedgehog=29;porcupine=18;hairstyle=10=hair|mohawk;high heels=7=heels|shoes
t3766~Name something you shouldn't photocopy, but do anyway.~id=39=drivers license|id card;pictures=31=photos;buttocks=20=butt;books=5;money=5=dollar bill
t3774~Name an activity kids usually do with their grandparents rather than parents.~toy shopping=35=toys|go shopping;cook/bake=26=bake cookies;zoo=18;board games=13=games|puzzles|play games|cards|bingo;fishing=8
t3775~Name a slimy animal.~snake=25;eel=21;snail=15;slug=15;frog=9=toad;worm=8;fish=4
t3777~Name a manufacturer of men's cologne.~ralph lauren=33;calvin klein=27;old spice=25;stetson=6;tommy hilfiger=5;brut=4
t3782~Name a Disney movie that always makes you cry.~bambi=42;lion king=27;beauty and the beast=11;cinderella=9;old yeller=6;snow white=5
t3788~Name an occasion when a woman might be especially nervous and excited.~wedding day=49=her wedding|getting married;first date=19;pregnant=17=giving birth|having a baby;proposal=6=getting engaged|engagement;job interview=4
t3792~Name a happy event that can also be stressful.~wedding=51=marriage;birthday=16=birthday party;giving birth=11=having a baby|birth;vacation=5;anniversary=3;sporting event=3=game|super bowl;christmas=3=holidays
t3794~Name something most homes have multiples of.~bedrooms=39;closets=30;television=17=tvs;bathroom=9=toilet;windows=5=doors
t3797~Name an image that might accompany an article about teachers.~apple=40;books=24;blackboard/chalk=21=chalkboard;classroom/desks=9=school;map/globe=5
t3799~Name something you might see at a playground.~swing set=36=swings;slide=25;children=18=kids;monkey bars=10;merry go round=6;sandbox=5=sand
t3801~Name a kid's Halloween costume that you can make at the very last minute.~ghost=52=sheet;witch=28;clown=6;mummy=5=toilet paper;vampire=3=dracula;cat=3;pumpkin=3
t3802~Name something a woman might consider trading with her best friend for one day.~clothes/shoes=48;husband/partner=14=boyfriend;car=13;jewelry=11;kids=11=children;secrets=2
t3806~Name something you would not want to be caught doing by someone you just started dating.~cheating=31=cheating on them;nose picking=27=picking your nose;farting=19=passing gas;using the bathroom=15=pooping|peeing|bathroom;lying=8
t3809~Name something you might see on your Thanksgiving table that is green.~green beans=35;salad=22;peas=14;lima beans=12;broccoli=10;spinach=7
t3829~Name a place you would hate to get a phone call.~church=33;bathroom=32;at work=20;movie theater=8;doctor's office=7
t3830~Name a food you never see in a vending machine.~steak=30=meat;pizza=20;fruit=18;vegetables=12=broccoli;salad=11;pasta=9
t3831~Name something people do while they're jogging on a treadmill.~listen to music=52=music;watch tv=19=tv;sweat=10;read=7=read a book;sing=5;daydream=2;pant=2=breathe hard|breathe heavy
t3846~Name something a lifeguard can do that someone with an office job can't.~swim=43;tan=25=work on tan;wear a swimsuit=14=wear bathing suit|wear a bikini|go shirtless;save a life=12=save lives|rescue people;cpr=6
t3848~Name a place a student might go on a field trip.~museum=48=art museum;zoo=28;white house=11=washington dc;state capitol=7=capital|state capital|the capitol;theater=6=play
t3851~Name an animal that is mentioned in the bible.~sheep=24=lamb;donkeys=22;snakes=17=serpent;camels=14;lions=13;doves=5;goats=5
t3870~Name something of their husband's that wives check regularly.~wallet=43;pockets=21=pants pockets;clothes=11=laundry|collar;bank account=7=bank statement|checkbook;health=5=blood pressure;mobile phone=4=cell phone|phone|text messages;credit card bill=2=credit cards
t3877~Name something you teach children to be careful with.~scissors=29;knives=20=sharp objects;fire=19=matches|stove;crossing the street=10=street|roads|crossing the road;glass=9;money=7;pets=5=dogs|animals
t3880~Name a way you'd know a dog is mad at you.~growl=52;barking=16;bites you=15=tries to bite you;shows teeth=7=bares teeth|teeth;snarling=6
t3886~Name a physical characteristic of the Frankenstein monster.~bolts in neck=31=bolts|neck bolts|screws in neck;flat head=24=flat top|square head;tall=13=height|big;scars=7=stitches;green skin=6=green;large forehead=6=big forehead|big head|forehead;big hands=3;big feet=2
t3902~Name something that some people seem to need more of than other people.~money=45;love/attention=36=affection|sex;sleep=6;friends=5=friendship;candy/food=2=sugar
t3906~Name a reason you might suspect a Little Leaguer is more than 12 years old.~facial hair=45=beard|mustache|he has a mustache;he's big=31=tall|big|height|his size|muscles;can hit=7=hits home runs|too good|good player|plays well;deep voice=6;looks older=3=looks|wrinkles;drives to game=2=drives
t3909~Name a place where you press buttons.~elevator=42;work=21=computer|office|keyboard;atm=17=bank;arcade=10;casinos=8=slot machine
t3920~Name a domestic pet.~dog=36;cat=26;hamster=21;guinea pig=10;goldfish=7=fish|bird
t3926~Name a snack food that has cream in the middle.~twinkie=49;oreo=26;donuts=8=cream filled donut;ding dong=5=ho ho;cupcake=3=cream puff;bonbon=2
t3929~Name something you might eat at Thanksgiving dinner.~turkey=44;mashed potatoes=23=potatoes;stuffing=16=dressing;cranberries=12=cranberry sauce;sweet potatoes=5=yams
t3932~Name a yellow fruit.~bananas=50;lemons=26;pineapples=10;pears=8;apples=6
t3938~Name something you would not want to see in a school cafeteria.~bugs=41=roaches|cockroaches|flies;rats=25;mice=17;hair=13;finger=4
t3942~Name a common gift kids receive when their grandparents visit.~cash=40=money;clothes=25;candy=15=cookies|chocolate;toys=13;books=7
t3949~Name something that might not look right if you got ready without looking in the mirror.~hair=50=hairdo;makeup=35=lipstick;clothing=9=shirt|outfit;tie=4;toupee=2=wig
t3951~Name something a person who loses 100 pounds suddenly has more of.~excess skin=50=loose skin|skin|saggy skin|extra skin;friends=15=dates|boyfriends;energy=12;nice clothes=8=clothes|new clothes;self-esteem=5=confidence|self confidence;shape=3=good looks|better body
t3956~Name someone you see only once a year.~santa=46=santa claus;grandparent=21=grandma;doctor=12=eye doctor;aunt=8;dentist=7;cousin=6
t3961~Name something with a flame.~lighter=31;candle=27;fire=21;torch=5;stove=4=gas stove;matches=4
t3962~Name an activity that might take place during a slumber party.~pillow fight=45;play games=21=truth or dare|games;tell ghost stories=9=ghost stories;watch movie=9=movies|watch scary movies;makeover=6=do hair|do makeup|paint nails;dancing=5
t3964~Name something you don't have to be intelligent to win.~lottery=27;card game=22=cards|poker;bingo=20;sports game=14=sports|football;race=7=running;game show=4;eating contest=3=hot dog eating contest
t3967~Name something you might do on a date.~kiss=33;go out for dinner=22=dinner|eat|go out to eat;talk=17;watch a movie=15=movie;pay=13=pay for dinner|pay the bill
t3984~Name something you check under the hood of your car.~oil=45=oil level;water=28=water level|washer fluid|coolant;engine=13;battery=6;radiator=5
t3986~Name a profession that requires really good balance.~tightrope walker=29=tight rope walker;acrobat=25;gymnast=17=gymnastics;trapeze artist=13;ballerina=11=dancer|ballet dancer
t3992~Name an activity for which people wear boots.~hiking=39;ski/snowboarding=17;hunting=15;fishing=9;sledding=8;shoveling=8=shoveling snow;horseback riding=3=riding horses|horse riding
t3999~Name a reason you might want to change seats on a plane.~want window or aisle=34=window seat|want window seat|want the window|aisle seat|want aisle|window;annoying person=32=person next to you|annoying neighbor|rude person|talkative person;crying baby=11=screaming baby|baby|crying child;cramped=9=leg room|more leg room|more room|cramped seats|small seats|not enough room;bad hygiene=8=smelly person|person smells|bad smell|body odor|smell;turbulence=6=bumpy
t4000~Name a kind of place where you hate to be seated next to a screaming baby.~movie/theater=27;restaurant=23;airplane=17=plane;church=11;bus=9;doctor's office=4=waiting room;concert=3
t4006~Once a baby can crawl, name something you make sure is baby-proofed in your house.~stairs=34;outlets=24=electrical outlets|plugs|electrical sockets|sockets;cabinets/bleach=22=cleaning supplies|cupboards;table corners=11=table|coffee table|corners|sharp corners;medication=3=medicine cabinet|medicine;stove/oven=3
t4028~Name something in a woman's purse that's not in a man's wallet.~makeup=47=lipstick;feminine products=24=tampons|pads;perfume=9;brush=6=hairbrush|comb;lotion=4;mirror=3=compact
t4034~Tell me something you only do when you're sick.~nap=37=sleep|sleep all day|rest|stay in bed;vomit=34=throw up;take medicine=14;eat soup=8=eat chicken soup|chicken soup|soup;home from work=3=stay home from work|call in sick|miss work|stay home;go to doctor=3=see a doctor
t4036~Tell me a food that has "hot" in its name.~hot dog=44;hot sauce=20;hot tamale=13;hot wings=9;hot pocket=7;hot peppers=4
t4037~Tell me a question that twins are often asked.~are you twins=29=are you two twins;identical/fraternal=23=are you identical twins;who's older=20=which one is older|who was born first;who's who=16=which one are you|which is which;similar names=4=what are your names|do your names rhyme;think alike=3=can you read each others minds|can you feel each others pain;dress alike=3
t4039~Tell me something you'd be reluctant to buy from a rummage sale.~underwear=51=bras;shoes=12;tv=10=electronics;food=9;car=6;bed=5=mattress;computer=4
t4041~Tell me a word people use to describe female babies but not male babies.~pretty=35;cute=29;beautiful=12;princess=7;precious=6;adorable=4;doll=3
t4045~Tell me a place where it's easy to make friends.~work=30=job;school=23=college;bar=20=party;place of worship=15=church;internet=6=online|facebook;summer camp=4=camp
t4046~Tell me something that is impossible to do with freshly painted nails.~eat=26=eat with fingers;type=23=text;write=10;cook=10;get dressed=10=put on clothes|put on pants;wash dishes=9=do dishes|wash hair|wash hands;scratch an itch=9=scratch|itch
t4047~Tell me a reason you exit the freeway.~traffic jam=33=traffic|heavy traffic;get gas=27=need gas;your destination=17=to get home|arrived at destination|youre there;accident=9=car accident|wreck;restroom=7=bathroom|use the restroom|use bathroom|rest area|have to pee;to eat=4=food|hungry
t4049~Tell me a name people use to describe someone who talks too much.~blabbermouth=39=loud mouth;big mouth=31;motormouth=23;chatterbox=4;gossip=3=gossiper
t4051~Tell me an emotion that gets stronger after you have children.~love=38;fear/worry=16=anxiety|protectiveness;anger=12=frustration|stress;happy=11=joy;distrustful=10=paranoia;compassion=7=empathy|caring|patience;pride=3
t4065~Tell me where you store all your spare change.~jar=49=cup|bowl|can|change jar;piggy bank=21=bank;pocket=13=wallet;car=7=ashtray|cup holder;purse=4;drawer=3=couch|dresser
t4067~Tell me something two people can ride at the same time.~tandem bicycles=45=tandem bike|bike|bicycle;car=18;motorcycles=14;horse=10;amusement ride=5=roller coaster|ferris wheel;jet ski=3;bus=2
t4070~Tell me the age when a kid gets braces.~twelve=41;ten=31;thirteen=9=13;fourteen=4=14;eight=3;eleven=3;nine=3;six=3
t4072~Tell me an animal that people usually don't like to eat.~dog=34;deer=29;cats=14;skunks=13;snakes=10
t4074~Tell me something you'd love to be able to hypnotize your children to do.~clean up/room=49=clean|clean their room|chores;listen/behave=27=obey|be good;homework/good grades=14=study;go to bed/sleep=3;say no to drugs=2=not do drugs|no drugs|stay off drugs;cook for me=2=cook|cook dinner
t4076~Tell me a word you'd use to describe someone who is mean.~bully=35=jerk;horrible=27=nasty;bossy=21;wicked=11=evil;cruel=6
t4077~Tell me something kids are always complaining about.~homework=36;going to school=23=teachers;chores=16=cleaning|cleaning their room;they're bored=14=being bored|nothing to do;bed time=9=bedtime|going to bed
t4078~Tell me a person children often learn about in school.~abraham lincoln=40=lincoln;john f. kennedy=25=jfk|kennedy;benjamin franklin=20=ben franklin;martin luther king jr=10=mlk|martin luther king;rosa parks=5
t4082~Tell me something that would make an unlikely weapon.~spoon=27;forks=15;pen=13=pencil;keys=12;shoes=11;pillows=10;bananas=7;feathers=5
t4089~Tell me a dance that a guy might do at his prom if his grandparents taught him how to dance.~waltz=29;the twist=25;swing=17;polka=13;square dance=11;tango=5
t4091~Tell me something that reminds you of winter.~snow=38;cold=31;christmas=17;snowman=9;hot chocolate=5
t4096~Tell me a lullaby that always works on babies.~rock-a-bye baby=43;hush little baby=26=hush little baby dont say a word;twinkle, twinkle=17=twinkle twinkle little star;go to sleep little baby=9=go to sleep;brahms lullaby=5=lullaby
t4099~Tell me a form of transportation you wouldn't want to use in a rainstorm.~motorcycle=44;bicycle=23=bike;airplane=20=plane;boat=8;walking=5
t4101~Tell me a kind of place where it's acceptable to scream.~amusement park=33=theme park|roller coaster;sports event=26=football game|baseball game|stadium;home=15;movie/theater=12=scary movie;concert=6;dr./delivery room=3=hospital
t4102~Tell me a dream job that you wanted as a kid and still want today.~doctor=27;astronaut=21;performer=19=actor|singer|rock star|dancer;athlete=12=baseball player|football player;pilot=10;lawyer=5
t4105~Tell me a person you call sir or ma'am.~teacher=44=principal;boss=27;parent=14=mom|dad|father;judge=7;police officer=4=cop|police;server=3=waiter|waitress
t4106~Tell me a place where you often have to pay for parking.~mall=28;hospital=18;concert=16;airport=15;work/downtown=14=city;sporting event=6=baseball game|football game|stadium
t4107~Unlike "honey bun," name a breakfast food that doesn't make a good pet name.~cereal=27;eggs=22;bacon=15;toast=11;pancake=10;donut=6;bagel=5
t4110~What do parents do as part of their children's bedtime routine?~read=43=read a story|bedtime story|read a book|story;tuck them in=17=tuck in|tuck into bed;brush teeth=10;give bath=9=bath|give them a bath;pray=6=say prayers;sing=6=sing a song|lullaby;kiss goodnight=5=kiss|kiss them goodnight
t4111~Which of your usual bills goes up over the holidays?~credit card=31=visa;electric/lights=23=electricity|light bill;food=19=groceries;phone=11=cell phone;transportation/gas=8=gasoline;heat=5=gas bill
t4117~What might a kid take along if he's planning to run away from home?~clothes=36;food=25=snacks;money=15;bedding=7=blanket|pillow|sleeping bag;toys=6=teddy bear;backpack=5=bag|suitcase;bike=3=bicycle
t4119~What might a cowboy have hidden under his hat?~gun=45;money=20=cash;hair=19=bald spot|no hair;cigarettes=7;whiskey=4=bottle;bandana=3=bandanna
t4121~What do you think a high school mascot wears under his costume?~nothing=48=naked|nothing at all;shorts=21;underwear=21=boxers;tights=5=leotard;t shirt=3=shirt
t4125~What animal would you see at a farm, but never consider keeping for a pet?~cow=47;pig=34;goat=6;chicken=5;horse=3;sheep=3
t4126~What do you see at the Olympics that you might also see at a spelling bee?~judges=44;prize=20=medals|trophy|winner|award;audience=19=crowd|fans|people;competition=8=competitors|contestants;timer=3=clock|time;scores=3=scoreboard
t4127~When you have a headache, name something it hurts to do.~talk/yell=36=loud noise|noise;think=32;laugh=10;bend over=7=move head|move;cough=5;look at light=5=light|open eyes|bright lights|read
t4130~What was your worst nightmare about?~death=29=dying|death of a loved one;monster=26;falling=24=falling off a cliff;ghosts=9;spiders=4;clowns=4;witches=3
t4137~What would you need if you wanted to dress as Rocky Balboa for Halloween?~boxing gloves=32=gloves;muscles=29;shorts=18=boxing shorts|american flag shorts;wig=9=hair;black eye=4
t4141~What might you find in a briefcase that would make you think it belonged to a spy?~weapon=44=gun;camera=18;money=13;binoculars=10;magnifying glass=8;tape recorder=4
t4142~When you don't want to get out of bed in the morning, name something that gets you up anyway.~alarm=35=alarm clock;kids=31=children|baby;work=16=job|school;pet=5=dog|cat;hunger=4=hungry|smell of breakfast;sunlight=4=sun|sunrise;phone=3=phone ringing
t4145~Where in your house do you look for something that's been packed away for winter?~attic=41;closet=32=storage;basement=15;garage=6;under bed=4
t4148~Which Christmas movie is played most often over the holidays?~a christmas story=35;rudolph=19=red nosed reindeer|rudolph the red nosed reindeer;the grinch=16=the grinch who stole christmas;home alone=11;white christmas=5;it's a wonderful life=5;frosty the snowman=4=frosty
t4159~What hobby or activity could cause a man to have missing teeth?~boxing=45=fighting|fist fight;hockey=33;football=6;drugs=5=meth;baseball=3;wrestling=3;rugby=3
t4162~What food do you want to avoid before kissing someone?~garlic bread=29=garlic;pizza=24;tuna=22=fish|tuna fish|anchovies;onion rings=13=onions;eggs=6;chili=4
t4167~What might you encounter on the freeway that would make you pull off for a while?~accident=37=car accident|wreck;traffic jam=17=traffic;animal=16=deer|dog|dead animal;flat tire=12=blowout;rain/snow=11=bad weather|storm;police activity=5=police|police car|cops
t4189~What might a teenager do to cause their parents to forbid them from using the family car?~crash it=51=wreck the car|crash the car|wreck|get in an accident;drink=17=drink and drive|drink alcohol|drunk driving;bad grades=11=fail;speed=10=drive too fast;stay out=6=stay out late|stay out too late|come home late|break curfew|miss curfew;get ticket=5=speeding ticket
t4204~What do you imagine is the biggest disadvantage to being tall?~bump head/ceiling=45=hitting your head|doorways|low ceilings;small cars=14=car|fitting in cars|leg room|airplane seats;clothes/shoes=13=finding clothes|pants|buying clothes;finding partners=13=dating|finding a date|finding a mate;short beds=9=bed|bed too short|bed too small
t4210~What part of people's bodies do dogs bite most?~legs=52=calf;hands=17=fingers;ankles=17;feet=5;bottom=4=butt;arms=3
t4212~What's your favorite thing to do when you're home alone?~watch tv=39=tv;veg out=20=relax|sleep|lay around;read=19;listen=10=listen to music|music;computer=4=internet|play on computer;puzzles=2=play games
t4215~When someone gets a case of the giggles, name something they blame it on.~another person=39=friend|someone else;joke=25=funny joke;being sleepy=11=tired|lack of sleep;alcohol=9=drinking|being drunk|wine;nervousness=8=nerves|being nervous;sugar=5
t4216~What might you see at a baseball game?~players=40=baseball player;hot dog=22;home runs=15;fans=14=people;strikes=9=strikeouts
t4222~What is a surefire way to liven up a dull party?~music/karaoke=36=loud music;alcohol=28=alcoholic drinks|drinks|beer;play games=13=games;exotic dancer=10=stripper;tell jokes=5=jokes;dance=5
t4231~When going on vacation, what's the worst thing to forget to pack?~toiletries=29=toothbrush|toothpaste|deodorant;clothes/shoes=28=underwear;money/credit card=20=wallet;medication=9=medicine;camera=6
t4232~What type of healthy lunchbox foods would kids most want to trade for junk food?~fruit=39=orange|grapes;vegetables=31=celery;sandwich=21;apple=5;carrots=4
t4234~When your car is in the repair shop, name a place you ask your neighbor to drive you.~store=52=grocery store|shopping|walmart;work=22;doctor=10;auto shop=10=repair shop|mechanic;home=3;bus stop=2
t4235~What would be the worst thing that you could be turned down for?~loan=27;job/promotion=24;date/prom=15;credit card=12;house/mortgage=12=home loan;nookie=5=sex
t4240~Which scary movie character would be the hardest to turn into a sexy Halloween costume?~frankenstein=33;godzilla=21=swamp monster;king kong=15;dracula/vampire=12;jason=10=jason voorhees;freddy krueger=6=freddy
t4244~As a house guest, name something in the host's bathroom that you assume you can use.~toilet paper=32;towels=29;soap=18;toothpaste=7;shampoo=5;lotion=3
t4245~At a party where you don't know anyone, how might you pass the time?~drink=42;dance=22;eat=20;watch tv=7;introduce yourself=3=introduce myself|meet new people|talk|talk to people|mingle|make friends|meet people;listen to music=3=play on phone
t4275~Give me a word Frankenstein would use to describe himself in a personal ad.~tall=40;strong=15=muscular;ugly=15=green;big=10;terrifying=10=scary;monstrous=4=monster
t4279~Give me a word that might complete the phrase "The three..."~three stooges=22=stooges;three musketeers=22=musketeers;three little pigs=17=little pigs;three bears=15=bears;three blind mice=12=blind mice;three wise men=6=wise men|kings
t4282~Give me a movie that was based on a book.~harry potter series=38=harry potter;twilight saga=26=twilight;gone with the wind=18;the help=10;the hunger games=8
t4296~If your husband could get one quality from James Bond what would you want it to be?~looks=49=good looks|handsome;charm=20=charisma|confidence|romance;wealth=10=money|rich;sophistication=9=suave|manners|class;british accent=4=accent;fashion sense=3=clothes;intelligence=3=smarts|brains
t4302~If you were designing an airport, name something you'd make sure there was a lot of.~bathrooms=30=restrooms;runways=24=planes;chairs=22=seating|space|places to sit;computers=10;smoking areas=8
t4306~If someone is talking too much, what might you offer them in the hope of keeping them quiet?~food=41=candy;gum=26;money=17;drink=6=alcohol|water;reading material=5=book|magazine
t4316~In order to solve a crime, what does an investigator need to find?~fingerprints=36=evidence|clues;weapon=34=murder weapon|gun;dna=17=hair;suspect=5=criminal|killer|motive|witness;blood=5
t4317~If a movie was really terrible, name something you might do in the theater to pass the time.~sleep=38;play on phone=24=text|phone|play games on phone;visit snackbar=19=eat|eat popcorn|get popcorn|get snacks|buy snacks;whisper=9=talk;kiss=5=make out;read=3=read a book
t4319~If there were prizes for good boyfriends, what categories would they be rated on?~appearance=29=looks;kissing ability=25=kissing;romance=18=romantic|gifts;kind personality=10=personality|kindness|sense of humor|nice;communication=9=listening;honesty=7
t4321~In order to seem like a "regular guy," name a place where a politician might hang out.~bar=38;bowling alley=27;diner=23=restaurant|cafe|mcdonalds;rock concert=6=concert;pool hall=5=pool
t4326~If you were wearing a swimsuit, name a place you might not be allowed into.~restaurant=52;church=20;mall=15=store|grocery store;bar=7;school=6
t4335~In art class, name something a kid might use cotton balls to make.~snowman=47;clouds=30;rabbit=9=bunny|easter bunny|rabbit tail;sheep=5;santa's beard=3=santa|santa claus|beard
t4341~If you got mad like the Incredible Hulk, what part of your day would turn you into a monster?~shopping/lines=30=waiting in line|grocery store;work=25=my job;driving=19=traffic|rush hour|driving to work;cleaning=14=cleaning the house|doing dishes;paying bills=9=bills
t4347~Name a weather condition that is 4 letters long.~snow=41;rain=35;cold=13;wind=6;hail=3
t4350~Name an animal that a person with large teeth looks like.~beaver=34;horse=22;rabbit=18=bunny;tiger/lion=14;donkey=10
t4356~Name something people get trapped in.~relationship=27=marriage|bad relationship;elevator=16;lies=15;car=14;debt=11;traffic=5;cave=4
t4357~Name something you might bite, but wouldn't eat.~fingernail/finger=32=nails;tongue/lip=23;partner's neck=20=neck|person|ear;pen/pencil=11;plastic/wrapper=6;glasses=5
t4359~Name a store or type of store that sells expensive merchandise.~jewelry store=44=jewelry|tiffanys;macy's=27;neiman marcus=8;bloomingdales=8;department store=3;lord & taylor=3
t4360~Name an appliance you have only one of.~toaster=27;stove=24;microwave=23;refrigerator=16;dishwasher=8
t4365~Name something that gets delivered by trucks.~package=23;mail=21;furniture=17;cars=14;appliances=9;milk=8;food=8
t4370~Name a food that usually comes with a particular sauce.~pasta=37=spaghetti;pizza=18;chicken strips=11=chicken nuggets|chicken wings|chicken;shrimp=9=shrimp cocktail;steak=9;fish=7;french fries=5=fries
t4372~Name an animal with a terrifying bite.~snake=23;dog=18;shark=18;lion=17;tiger=11;alligator=5;bear=5
t4374~Name something you'd hate to forget to do during a job interview.~smile=22;talk/answer questions=20=ask questions;say thank you=14=thank you|thank the interviewer;introduce yourself=12=say your name|introduce myself;bring resume=11=resume;shake hands=10=shake the interviewers hand;ask about salary=9=ask about pay|salary
t4376~Name a job where employees must get tired arms.~construction=29=construction worker|painter;movers=24;parcel delivery=18=ups|mail carrier;hairdresser=12=hair stylist;traffic cop=5=crossing guard|police officer;food server=4=waitress|waiter
t4377~Name something about her infant son that a new mother talks about often.~sleep schedule=37=sleeping|sleeping habits|naps;crying=18;how cute=14=cute|looks|smile;feeding=13=eating|eating habits|breastfeeding|nursing;changing diapers=11=diapers|poop;weight=3=size|how much he weighs|how big he is|how fast he grows
t4378~Name something ugly that can grow on your feet.~corn=38=callus;athlete's foot=30=fungus|toe fungus|toenail fungus;wart=19;bunion=7;ingrown toenail=6=ingrown nail|toenails
t4382~Name a reason a mailman might have a bad day on his route.~dogs=52=dog bite;rain=16;heat=12=hot weather|hot;bad weather=8=snow;too much mail=4=heavy mail|packages
t4386~Name a reason why a kid might not go trick-or-treating.~scared=46=fear;sick=24=illness;too old/young=23=too young;no costume=3=religion|no money;bad weather=3
t4387~Name a public place where you undress.~dressing room/store=32;beach/pool=29;restroom=15;locker room=13;doctor's office=8
t4388~Name something you might have to wait a while for on an airplane.~food=39=meal|snack;drink=28;bathroom=15=restroom;take off=9;landing=3;late passenger=3=passengers
t4389~Name a drink people put ice in.~tea=47=iced tea;soda=24=coke;alcohol=14=cocktail|whiskey;water=8;juice=7
t4397~Name something a man might do if he nicks himself while shaving.~put toilet paper on it=44=toilet paper|put tissue on it|tissue;curse=19=cuss|swear;put bandaid on it=12=bandaid;says ouch=11=yell|scream|ouch;let it bleed=7=bleed;put alcohol on it=5=alcohol|aftershave
t4398~Name a legendary creature that would be a huge hit if featured at the zoo.~big foot=34=sasquatch|yeti;king kong=17;godzilla=14;dragon=14;unicorn=11;loch ness monster=8=loch ness|nessie
t4401~Name something you can do in a van that you can't do in a sports car.~lay down=42=sleep|lie down|take a nap;make love=31=have sex|sex;stand up=10=stand;fit more people=9=seat more people|carry more people|room for more people|have more people;haul stuff=5=haul things|carry things|move furniture|haul;watch tv=3=tv
t4404~Name something red in the pizza parlor of a mafia movie.~blood=24;tomato sauce=23=sauce;pizza=13;table cloth=12=tablecloth;pepperoni=11;wine=9
t4407~Name something you might do after a bad restaurant experience.~complain=40=complain to manager;get sick=18=throw up|food poisoning;never return=14=not go back|not return|never go back|dont go back;bad tip=13=not tip|no tip|leave no tip;tell friends=8=tell others|tell people;bad review=4=write a bad review|write a review|review
t4408~Name something a king would hate to be without.~queen=31;crown=24;his kingdom=14=castle|power|land;throne=9;servants=8=slaves;fool=7=jester;subjects=6=people
t4411~Name something a parent might put a lock or gate on once their baby learns to walk.~stairs=40=stairway|staircase;door=26;swimming pool=11=pool;cabinets=10=cupboards;crib=6
t4412~Name something a gardener might use on the job.~lawn mower=42;hoe=26;shovel=8=trowel;hose=7;rake=6;edger=4=hedge trimmers|weed eater|pruning shears
t4414~Name something warm served at an all-you-can-eat buffet.~soup=48;meat=22=chicken|roast beef;bread=9=rolls;pizza=8;pasta=5;coffee/tea=4
t4416~Name a cliche people say about beauty.~only skin deep=30=skin deep|beauty is only skin deep;in eye of beholder=23=beauty is in the eye of the beholder;it fades=18=it fades with time|beauty fades|it doesnt last;it's on the inside=14=its whats on the inside|whats on the inside counts;all beauty no brains=8=dumb blonde|no brains;gets you further=3=opens doors|beauty is pain
t4417~Name something a man might do in the beginning of a relationship that he won't do after about a year.~buy flowers=47=flowers|give flowers|bring flowers|buy gifts;open doors=29=open car door|hold the door;kiss=9=have sex;hold hands=7;be nice=5=dates|compliments|romance|take her out|listen|shower
t4418~Name a kind of ticket people wait in line to buy.~concert=45;movie=43;amusement park=3=disneyland|roller coaster;sports=3=baseball game|football game|football;theater=2=play
t4419~Name something you wish for while waiting for the doctor in an exam room.~short wait=31=to be quick|doctor to hurry|shorter wait;good news=26=good health|not sick;tv=17=television;magazine=11=book;food/drink=9=water;pain meds=4=medicine|drugs
t4421~Name an occupation that thinks their time is more important than yours.~doctor=47;lawyer=25;c.e.o.=13=business man|boss;banker=6;police officer=3=police|cop
t4424~Name something you might eat for breakfast in the car on your way to work.~donut=25;bagel=19;granola bar=18;toast=10;pop tart=9;muffin=7;fruit=4
t4425~Name a bad job for someone who's accident-prone.~driver=33=bus driver|truck driver|taxi driver|race car driver;construction=20=construction worker;police officer=11;food service=10=waitress|waiter|cook;glass maker=9=glass blower;window washer=7;surgeon=6=doctor
t4428~Name something that a Las Vegas entertainer's outfit would have sewn on.~sequins=52=rhinestones|glitter;feathers=16;name=11;beads=9;jewels=9=diamonds|jewelry
t4429~Name a word or phrase that has the word "key" in it.~key chain=28;keyhole=19;keyboard=12;house key=10;door key=9;keystone=9;keynote=9
t4431~Name a heavy animal that a china shop owner wouldn't let into the store.~bull=47;elephant=24;bear=16;lion=6;giraffe=5
t4436~Name something about his job that Santa Claus might brag about.~flying reindeer=36=reindeer;generosity=21=giving gifts|giving presents|making kids happy|making children happy;works once a year=12=one day a year|only works one day a year|works one day a year;world travel=11=travel|sees the world;paid in cookies=8=cookies|free cookies|gets cookies;fancy sleigh=6=sleigh;efficiency=4=fast|delivering presents in one night|speed
t4437~Name a food many people have in their freezer right now.~ice cream=24;beef=20=meat|ground beef;chicken=18;pizza=15=frozen pizza;hot dogs=12;vegetables=8=frozen vegetables
t4439~Name something about babies that makes you think twice about becoming a parent.~crying=43=crying babies;diapers=22=changing diapers|dirty diapers|poop|diaper changing;expensive=11=cost|money;sleepless nights=9=no sleep|lack of sleep;college tuition=4=college;kids grow up=4=growing up|teenagers
t4441~Name an ice cream topping that every ice cream shop should have.~chocolate/fudge=33=hot fudge|chocolate syrup|chocolate sauce;sprinkles=27;strawberry=13;nuts=9=peanuts;cherry=8;caramel=4;whipped cream=3
t4442~Name something guests do at a wedding.~dance=37;drink=21;eat=17;cry=11;chat=5=talk|mingle;throw rice=4=throw rice at bride and groom|throw birdseed;toast the couple=4=toast|make toasts
t4445~Name something that is personalized.~license plate=47;watch/jewelry=23=ring|necklace;polo/work shirt=19=shirt|clothes;towel set=6=towels|robe;luggage tag=3=luggage
t4452~Name someplace you might hear an echo.~cave=39;canyon=37=the grand canyon;hallway=10=hall|empty room;phone booth=4;mountain=4;bathroom=2
t4460~Name something football players wear for protection.~helmet=43;cup=25=jock strap;shoulder pads=19=pads;knee pads=5=leg pads;mouth guard=3=mouth piece
t4462~Name a fruit that you squeeze to see if it's ripe.~orange=48=grapefruit;peach=16;melon=16=cantaloupe|watermelon|avocado;tomato=9;lemon=8
t4464~Name something a teenager has a lot of.~friends=34;clothes=33=shoes;free time=9=time;acne=9=pimples|zits;music=7;emotions=5=attitude|hormones|drama
t4467~Name something about Winnie the Pooh that is different from real bears.~can talk=40=he talks;wears a shirt=23=wears clothes|his shirt|red shirt;he's yellow/orange=11=yellow|his color;has 'hunny' jar=10=honey|eats honey|honey jar;friends with people=8=friends with piglet|has friends|has human friends;gentle=3=nice|friendly|hes nice|not mean
t4468~Name an animal that travels in groups.~birds=37=geese;wolves=19;fish=17;lions=12;elephant=9;deer=4
t4469~Name a time when you should not send a text message to your love interest.~at work=41=during work;midnight=22=late at night|middle of the night|night|3am;while driving=13=driving;when mad=12=angry|when youre mad|during a fight|mad;after drinking=10=drunk|when drunk|when youre drunk
t4471~Name a public place where you might be spotted wearing less clothing than usual.~beach=43;pool=31=swimming pool;nightclub=10=club;spa=6;gym=5
t4474~Name a reason why a man might delay proposing to his girlfriend.~nervous=38=scared|fear|cold feet;no money=33=no ring|cant afford ring|money;not ready=17=not ready to commit|not ready for marriage|commitment issues|too young;unsure=6=not sure|unsure of answer|isnt sure;someone else=5=cheating|other woman|another woman|seeing someone else
t4475~Name someone who wears white clothes.~nurse=45;doctor=27;bride=8;chef=6=cook|baker;dentist=3;painter=2;ice cream vendor=2=ice cream man
t4477~Name something your mom told you was the key to a happy marriage.~love=39;trust=33;healthy love life=11=sex;communication=10=talking|honesty;compromise=3=patience|never go to bed angry
t4481~Name something that expands in the microwave.~popcorn bag=48=popcorn;bread=13;hot dog=13;plastic=13=plastic wrap;marshmallow=11=peeps
t4484~Name something annoying that cats do.~meow=42=cry;scratch=41=scratching furniture|claw;lick themselves=8=lick;shed=4=hair|shedding hair;bite=3
t4485~Name an extra something you add to your mac and cheese to make it more satisfying.~ketchup=33;salt=19;extra cheese=14=cheese;pepper=11;hot dogs=7;tuna=6;ham=4
t4490~Name something cats can chase all day.~mice=38;tail=25;ball of yarn=12=yarn|string|yarn ball;birds=10;toy/ball=9=laser|toy mouse
t4491~Name an occupation in which one spends his day cutting.~barber=41=hair stylist|hair dresser;butcher=26;gardener=13=landscaper;tailor=9=seamstress;lumberjack=5;carpenter=3
t4492~Name a food that a parent might hide their child's pill in to get them to swallow it.~ice cream=38;applesauce=22;pudding=15;peanut butter=9;jell o=8;mashed potatoes=3;yogurt=3
t4498~Name something people need good posture to do.~model=35;dance=28=ballet;walk confidently=13=walk;type=13;play piano=5=piano;yoga=4
t4499~Name something that has a tip.~pen/pencil=36;restaurant server=20=waitress|waiter;finger=15;nose=10;needle/pin=7;q tip=4=cotton swab;dart/arrow=4=spear
t4500~Name the best part of the grocery store to pick up a date.~produce=34=fruit|vegetables|fruits and vegetables|fruit section;meat=23=meat department|deli;frozen food=14;bakery=9=bread;check out=8=register|checkout line;dairy section=5=dairy|milk
t4501~Name something parents photograph their baby doing for the first time.~walking=37;smiling=20;eating=18;taking a bath=10;crawling=8;sleeping=4
t4505~Name something that's hard to get over.~breakup=44=relationship|divorce|love|heartbreak|ex|first love;death=35=death of loved one;fence=8;virus=7=flu|illness;mountain=5=hill
t4516~Name a job where it would be okay to yell at work.~construction=43=construction worker;sports=31=coach|football coach|referee;teacher=8;police=6=military|army|drill sergeant;stock broker=5=stock market|wall street;auctioneer=4
t4518~Name something teachers give their students.~homework=40;grades=32;tests=9;knowledge=3=advice|education;stickers=3=gold stars|stars;encouragement=3=praise|help;candy=2
t4527~Name the first bill you pay each month.~rent=41;mortgage=20;utilities=11;car payment=9;phone=7;credit=5
t4531~Name something a kid might do to get out of taking a bath.~cry/tantrum=40=throw tantrum|throw fit|kick and scream;go to bed=21=sleep|fall asleep;fake sickness=15=pretend to be sick|say sick|fake sick|act sick|say theyre sick|lie;run=12=run away;hide=9
t4532~Name something that would be annoying for your roommate to forget to do.~clean=26=clean up|dishes|wash dishes|clean the bathroom;lock door=18;pay rent=17=rent|pay their share|pay bills;flush toilet=11=flush;turn off lights=9=lights;shower/bathe=7;take out the trash=4=trash
t4536~Name something at your company holiday party that could lead you to embarrass yourself.~open bar=45=alcohol|drinking;dance floor=22=dancing;karaoke=12;mistletoe=9;free food=7
t4538~Name something you might do with your fingers but not your toes.~eat=33;write/type=22=text;snap/clap=15;bite nails=9=bite;count=8=count to ten;cross them=5=cross;point=4
t4540~Name a place where most Americans go at least once for vacation.~disneyland/world=45=disney world|disney|florida;hawaii=35;las vegas=6=vegas;mexico=5;grand canyon=4;new york city=4=new york
t4542~Name something you are always tempted to steal from the doctor's office.~gloves=39=latex gloves;magazine=26;band aids=12;pen=11;medicine=7=drugs
t4546~Name something many people would be scared to do alone at night.~walk home=47=walk;sleep=35=sleep in the dark;drive=7=drive home;watch scary movie=5=scary movie|watch horror movies;go for a jog=4=run
t4547~Name something from the ocean that you'd never find on a restaurant menu.~whale=23;sand/rocks=21;starfish=17;coral=16;sea shells=11=shells;seahorse=6
t4548~Name something in a casino that may give you a headache.~noise=39=loud noise|bells;smoke=28=cigarette smoke|cigarettes;flashing lights=15=lights|bright lights;slot machines=13=slots;alcohol=3
t4549~Name something that plugs into your computer.~printer=41;mouse=21;keyboard=14;phone=9=cell phone|ipod;router=9=modem|internet;monitor=6
t4550~Name something you were afraid to do for the first time.~drive=42;kiss/intimacy=27=sex|have sex;swim=11;ride a bike=6=bike;go to school=5;get on a plane=4=fly
t4551~Name someone whose orders should be followed.~boss=23=supervisor;police=21=police officer|cop;parents=19=mom|mother;president=14;judge=10;doctor=9
t4556~Name something in a woman's purse that she might lend out and not get back.~money=33;pen=19;lipstick=18;hygiene product=15;tissue=8;gum/candy=5
t4559~Name something that love gets compared to in pop songs.~flower=24=rose;candy=23=sugar;battlefield=19=war;river=18=ocean;music=10
t4561~Name someone who might be on your roof.~santa claus=28=santa;roofer=27;chimney sweep=23=chimney;burglar=11=thief|robber;electrician=3;a fiddler=2=fiddler on the roof
t4564~Name a reason you may leave a blind date without saying goodbye.~not attracted=35=not interested|ugly|unattractive|dont like them|theyre ugly;rude=29=rudeness|bad manners|jerk;no sparks=16=no chemistry|no connection;bad breath=14=smells bad|body odor;boring=4=bored|boring person
t4565~Name a public place where you're likely to catch a cold or flu bug.~school=41=daycare;hospital=21;airplane=10=plane;doctor's office=9;public transit=6=bus|subway;shopping center=6=mall;work=5
t4566~Name someone who might tell you to lose weight.~spouse=36=husband|wife;doctor=34;parents=13=mom|mother;boy/girl friend=5=boyfriend;friend=3;children=3=kids
t4567~Name an instance when you fake a smile.~having a photo taken=34=pictures|taking a picture|photo|having your picture taken;hear a bad joke=18=bad joke|joke isnt funny;job interview=13=interview;upset=12=sad|angry|bad day|mad;meeting new people=12=meeting someone|meeting in laws|meeting people;nervous=4
t4575~Name something you need to bake a cake.~flour=34;eggs=31;cake mix=9=mix;baking pan=8=pan|cake pan;oven=6;spatula=3;milk=2
t4576~Name something a housekeeper should not open.~mail=30=letters;safe/lock box=21;dresser drawers=16=drawers|dresser|underwear drawer;jewelry box=13=jewelry;purse/wallet=11;diary/journal=7
t4579~Name something you might sign up for if you like to receive mail.~magazine=49;coupons=19;credit card=8;catalogs=8;sweepstakes=6=contests;newspaper=4;fan club=3
t4582~Name something that people go through a lot of obstacles in order to get.~job=38=dream job;money=23;love/married=18;degree=8=education|diploma|college degree;driver's license=5=license;house=4
t4584~Name an animal you'd find on a cereal box.~tiger=31=tony the tiger;rabbit=22=bunny|trix rabbit;parrot=13=toucan|bird;bear=13;monkey=11;kangaroo=5;lion=5
t4587~Name something a hairdresser might complain about in a customer.~dirty hair=31=dirty|greasy hair|lice|smell|bad hair;the tip=27=bad tipper|no tip|bad tip;always moving=14=moving|wont sit still|moving too much|not sitting still;late=13=no show;too picky=9=picky|indecisive
t4589~Name another stringed instrument that a guitarist would probably be good at right away.~banjo=42;bass=20=bass guitar;fiddle/violin=12;ukulele=10;harp=7;mandolin=6
t4590~Name something that has strings on it.~guitar=39;puppet=19=marionette;violin=16;kite=7;yo yo=6;balloon=4;cello=2
t4596~Name someplace where you'd see a lot of people gossiping.~party=24;mall=20;place of worship=18=church;work=14;school=10=high school;hair salon=5=beauty salon|salon|beauty shop;coffee shop=4
t4597~Name something you might pay someone to do while you're away on vacation.~care for pets=28=feed pets|feed the dog|watch dog|watch pets|feed animals|walk dog|take care of dog|dog sit;house sit=27=housesit|watch house;water plants=20;babysit=15;collect mail=4=get mail|pick up mail
t4598~Name something that comes in a bottle.~soda=29=pop|water;beer=24;perfume=20;milk=12=baby milk;shampoo=9
t4599~Name something a kid might use to slide down the stairs.~pillow=29=couch cushion;cardboard box=22=box|sled;blanket=21;behind=8=butt|bottom;mattress=8;towel=8
t4600~Name a food that people get fed in a romantic situation.~strawberries=38;chocolate=17;grapes=10;steak=9;oysters=9;lobster=8;pasta=7
t4605~Name a sign that you might be turning into a dog.~barking=51;grow a tail=14=tail|wagging tail;growing fur=12=fur|hairy|body hair|getting hairy;need to scratch=7=scratching|scratching ear;fetch=6=playing fetch|chase ball;floppy ears=2=ears|big ears
t4607~Name something in your home that you'd need to reset after the power went out.~clock=35=alarm clock;microwave=32;tv=12;computer=10=internet|router;stove=5=oven;vcr/dvd player=4
t4608~Name a design you often see on socks, but not on sneakers.~stripes=32;animals=17=cartoon characters;argyle=14;flowers=12;polka dots=10=dots;hearts=9
t4611~Name a piece of information you'd be surprised to find on someone's business card.~age=49=birthday;home address=14=address;weight=10=height;social security=9=social security number;home phone=7=home phone number|cell phone;marital status=6=married|single;religion=5
t4614~Name something you can only hear in your house when everyone's sleeping.~snoring=32;ticking clock=28=clock|clock ticking;furnace/ac=14=heater|air conditioner|heat;crickets/mice=8;creaks=7=house creaking|house settling|floor creaking;leaky faucet=4=dripping water|dripping faucet|faucet;refrigerator=4=fridge|refrigerator running
t4618~Name Santa's biggest problem.~weight=31=fat|hes fat|overweight;time=23=lack of time|running out of time|not enough time;going down the chimney=18=chimney|getting stuck in chimney|fitting down chimney|stuck in chimney;weather=14=snow|fog;not enough elves=4=elves;naughty kids=4=bad kids|kids
t4626~Name something you might want to buy if you're hosting a Halloween party.~costume=35;candy=18;decorations=17=cobwebs;music=11=halloween music;pumpkin=8;drinks=6=alcohol|punch;apples=5
t4629~Name something that even adults hate to share.~money=39;food=34;bed=15=covers;bathroom=4;clothes=4=shoes;secrets=3
t4632~Name something you might use a flashlight while doing.~camping=42;searching for something=27=looking for something;reading=11=reading in bed;hiking=11=walking at night|walking;fixing a car=7=working on car|car repair
t4634~Name something a man wouldn't want to have happen to him while he's giving a speech.~fly is open=25=fly down|zipper down|zipper is open|pants fall down;burp=15;get laughed at=14=people laugh;break wind=14=fart|pass gas;being heckled=10=heckler|booed;stutter=8=forget his words|forget;coughing=8
t4636~Name something a guy might do when he's with his girlfriend that his buddies might tease him about.~kissing=25;holding hands=23;crying at a movie=21=cry;go shopping=16=hold her purse;hold door open=11=hold the door|open door
t4637~Name a hobby whose participants are also called geeks.~chess=42;computer=35=computer programming;video games=9=gaming;math=7;band=5=marching band
t4638~Name something you wouldn't leave in your car on a hot day.~dog=31=pet|animal;child=24=kids|children|baby;chocolate=18=candy|candy bar;ice cream=18;milk=6
t4640~Name something in your car that can be turned on and off.~radio=28;engine=26=car|ignition;lights=23=headlights;heater/ac=13=air conditioner|air conditioning|heat;wipers=5=windshield wipers
t4644~Name something a criminal might do to avoid being recognized in a police line-up.~shave=32=shave beard|grow a beard;look down=16=hide face|look away;cut hair=14=haircut;smile=12=make funny face|make a face;dye hair=12=change hair color|color hair;wear a disguise=9=wear a hat|disguise|wear a wig|wear sunglasses
t4645~Name something you'd see a lot of in California.~beaches=28;palm trees=24;sun=11=sunshine;movie stars=11=celebrities|actors|stars;artists=9;cars=6=traffic;blondes=6=blonde hair
t4646~Name an occupation in which you'd probably go through a lot of sunscreen.~lifeguard=45;road construction=20=road worker|construction worker|construction;landscaper/gardener=14=landscaping;farmer=11;roofer=8=roofing
t4649~Name something that might be hard to do while pregnant.~run=29;bend over=22=bending;tie shoes=15;sleep=13;exercise=9;walk=9
t4656~Name a reason you might be driving more cautiously than normal.~rain=35=wet road|bad weather;children on board=24=kids in the car|baby in car|children in car|baby on board;snow=15=ice|icy roads;accident ahead=13=accident;driver's test=9=driving test|police|police behind you|cop behind you
t4658~Name something parents always seem to be buying for their kids.~clothes=35;shoes=29;toys=22=video games;school supplies=4=pencils;candy=2;food=2=snacks
t4661~Name an animal that's known for eating garbage.~raccoon=44=racoon;rat=21;dog=13;pig=6=hog;bear=5;goat=4
t4664~Name a profession where an engaged woman might remove her extravagant ring before work.~cook/baker=29=chef;doctor=25=nurse|surgeon;exotic dancer=13=stripper;hair stylist=11=hairdresser;actor/model=11=actress;dishwasher=8
t4666~Name something a telemarketer probably hates about their job.~people hanging up=51=hanging up|getting hung up on|hang ups|being hung up on;rude people=22=rude customers|angry people|being yelled at|getting yelled at|getting cussed out;getting rejected=12=rejection|being rejected;making phone calls=4=calling people|talking on phone|making calls;asking questions=2=the script;boring=2=boredom
t4669~Name a complaint a door-to-door salesperson might have.~doors slammed in face=35=slamming doors|getting door slammed in face;no sales=14=no one buys|not enough sales|nobody buys;too much walking=14=walking|feet hurt|sore feet;feel hurt=10;no one answers door=8=no one home|nobody home|no answer;rude people=7=rudeness|mean people;rejection=5
t4674~Name a sport whose athletes wear hats.~baseball=45;golf=30=golfer;tennis=12;swimming=8=swim cap;skiing=3
t4677~Name a word or phrase that's often followed up with an exclamation point.~wow=30;hey/hi=22=hello;stop/no=19;what=8;help=7;oh my=7=oh my god|omg;yes/yeah=5=yay
t4678~Name something that kids and some adults both collect.~coins=37;baseball cards=22=cards|sports cards|trading cards;stamps=19;comic books=9=comics;toys=7=dolls|action figures;records=3
t4680~Name something you wouldn't miss about daily life if you were stranded on a desert island.~work=27=job;tv=20=television;traffic=12;bills=12=paying bills;telephone=10=phone|cell phone;people=8=annoying people;housework=5=cleaning|laundry|chores|dishes
t4685~Name a reason you might need change for a dollar.~make a phone call=47=phone call|pay phone|payphone;vending machine=38=soda|candy machine|soda machine|buy a soda;parking meter=5=parking;bus fare=4=bus;newspaper machine=3=newspaper
t4686~Name something people trade.~cars=29;trading cards=28=baseball cards|cards|pokemon cards;phone numbers=13=numbers;dance partners=8=partners;stocks=8;secrets=7
t4688~Name something people buy, and then don't know how to use.~computer=39=laptop;cell phone=18=phone|smart phone;tv=17=television|remote;camera=9=camcorder;dvd player=6=dvd|vcr;car=4
t4689~Name something some kids need to have in order to sleep.~blanket=32=blankie;teddy bear=23=stuffed animal|teddy;night light=16=light on;milk=11=bottle|bottle of milk;bedtime story=8=story|book;pacifier=3
t4691~Name a kitchen item that a man generally does not own until he is married.~blender=40;toaster=22;mixer=15;dishwasher=11;pan=4=pots and pans|pot|frying pan;knife=4;spatula=3
t4697~Name something that kids play in but an adult would not.~mud/dirt=43=mud puddle;sandbox=21=sand;kiddie pool=13=wading pool|baby pool;ball pit=8=balls;tree/playhouse=5=tree house|treehouse|fort;bath tub=3=tub
t4699~Name a place where you'd least expect to see a superhero.~jail=27=prison;place of worship=25=church;mall=19;bar=19;grocery store=8=store|walmart
t4701~Name a type of business in which you might have to work over the holidays.~retail=33=store|department store;police officer=26=police;medical profession=15=hospital|medical|nursing|doctor;postal work=13=post office|mail|ups;hotel industry=8=hotel
t4797~Name the age when a woman goes from being a "babe" to a "ma'am."~thirty=47=30;twenty-five=26=25;twenty-seven=15=27;twenty-nine=4=29;twenty-eight=3=28;twenty-six=2=26
t4801~Name something a guy saves money on if he's bald.~shampoo=49;haircut=25=barber;comb=6=brush;hair gel=3=gel|hair products;hair spray=3;hat=3;transplant=3=hair transplant;rogaine=3
t4810~Name something people do on Facebook.~upload content=36=post pictures|post|upload pictures|update status|share photos;chat=31=talk|talk to friends|message;play games=14=games|farmville;stalk=11=stalk people;find people=8=find friends|look for friends|meet people
t4811~Name a reason you might go without TV for a week.~broken tv=31=tv is broken|tv broke|broke tv;cable/power out=16=no cable|power outage|cable is out|no electricity|no power;punishment=16=grounded|being punished;on vacation=15=camping;unpaid elec. bill=6=didnt pay bill|cant pay bill|unpaid bill|no money;nothing good on=4=nothing on|nothing to watch;gave up for lent=4=lent
t4812~Name something you need to set a table.~cutlery=37=forks|silverware|knives|spoons|utensils;tablecloth=35=table cloth;plates=17=dishes;placemats=6;a table=3
t4825~Name a slang word for "stomach."~gut=41;belly=36;tummy=19;abs=2=six pack;bread basket=2
t4827~Name something a cowboy might ride if he lost his horse.~donkey=40=mule;bull=30;motorcycle=11;truck=8=pickup truck;train=4;another horse=2=another persons horse|friends horse;bicycle=2=bike
t4829~Name an industry where a workers' strike would be inconvenient.~health care=39=hospital|nursing|medical;teacher=18=school|education;sanitation=12=garbage|garbage collectors|trash;airline=11=airport|airplane;transit=10=bus|transportation|trucking;automotive=9=auto|car
t4831~Name something people put in their front yard.~flowers=52;trees=14;bird bath=11;lawn gnomes=9=gnomes;lawn ornaments=8=flamingo|pink flamingos|statues;flagpole=6=flag
t4837~Name a place that is usually very loud.~concert=34;bars=21;sports stadium=18=stadium|football game|sports event|baseball game;night club=13=club|dance club;mall=8;airport=6
t4851~Name an event on a cruise ship.~music=34=karaoke;dance=29;casino=16=gambling|bingo;movies=8;shuffle board=7=shuffleboard;comedy show=6=comedian|shows
t4856~Name a cereal kids love to eat.~lucky charms=23;fruit loops=22=froot loops;cheerios=21;frosted flakes=15;trix=12;cap'n crunch=7
t4868~Name something you would need if you were exploring the jungle.~knife=28=machete;binoculars=18;bug repellent=12=bug spray|insect repellent;gun=10=rifle;boots=9;guide=9=map|tour guide;compass=8;jeep=6
t4874~Name a sign of their child growing up that parents may have a hard time accepting.~going on dates=49=boyfriend|girlfriend;puberty=21=getting their period|period;learning to drive=12=driving|drivers license|getting drivers license;moving out/college=9=leaving home;graduation=4=graduating;wearing make-up=3=makeup
t4876~Name someone who usually wears a cape.~batman=48;superman=35=super hero;zorro=6;witch=2;dracula=2=vampire;magician=2
t4880~Name something you can count.~money=36;numbers=20;fingers=19;sheep=11;stars=3;people=3
t4890~Name an excuse men use for not calling.~lost number=28=lost phone number;work=26=had to work;too busy=22=busy;fell asleep=10=sleeping;forgot=8=forgot to call;broken phone=6=phone died|dead phone|lost phone|phone broken|dead battery
t4899~Name a household chore that you would want a robot to do.~dishes=35=wash dishes|doing the dishes;laundry=31=wash clothes;clean bathroom=10=bathroom|clean toilet|toilet;vacuum=10;cook=9;sweeping=5=mopping
t4900~Name something people do to exercise.~running=35=walk|jog;martial arts=27=karate|kick boxing;sit ups=22=push ups|crunches|jumping jacks;lift weights=10=weight lifting|weights;yoga=6
t4915~Name something that people "pull down."~shades=52=blinds|curtains;trousers=33=pants;windows=4;sheets=2=covers;zipper=2
t4920~Name a way people warm up their cold feet in bed.~put on socks=42=socks|wear socks;put on spouse=26=put them on spouse|rub on partner|put on partner|rub against spouse|warm on partner;rub them=14=rub feet together|rub together|rub feet;cover with blanket=14=blanket|cover up|electric blanket;hot water bottle=3=heating pad
t4922~Name something you might buy for a cat.~catnip=33;litter box=31=litter|cat litter|kitty litter;cat food=22=food;yarn=9=ball of yarn;ball=5=toy|toy mouse
t4937~Name an American sweetheart.~julia roberts=39;marilyn monroe=17;reese witherspoon=14;shirley temple=12;jennifer aniston=10;annette funicello=8
t4944~Name something you know about Russia.~the cold=36;communism=26=communist;snow=17;vodka=13;hockey=8
t4950~Name something you can see a lot of in a Las Vegas casino.~slot machines=41=slots;patrons=24=people|gamblers|drunk people;chips=15=poker chips|money;lights=9=bright lights;showgirls=4=dancers
t4952~Name something that a person might have a phobia about.~bugs=40=spiders|insects;heights=25=flying;enclosed areas=13=small spaces|tight spaces|closed spaces|elevators|enclosed spaces;the dark=6;snakes=6;water=5
t4957~Name a dangerous water sport.~waterskiing=45;surfing=16;boating=12;jetskiing=8;diving=7=scuba diving|cliff diving|snorkeling;waterpolo=6;rafting=2=white water rafting|kayaking
t4960~Name something your spouse might do that ticks you off.~snores=32;nagging=24;makes a mess=20=messy|not clean up|leave clothes on floor|leave a mess|leaves dirty clothes on floor;spends too much money=16=spend money|overspend;lying=8=cheat
t4966~Name a quality that makes a person a good family doctor.~good listener=44=listening|listener;caring=40=kindness|compassion|compassionate|kind|friendly|nice;intelligent=6=smart|intelligence|knowledge|knowledgeable;patience=5=patient;honest=3=honesty|trustworthy
t4975~Name something people do to keep from getting sick.~vitamins=45=take vitamins|vitamin c;eat=14=eat healthy|eat well|eat right;exercise=9;visit doctor=9=go to the doctor|get a shot|get a flu shot;take medicine=9;dress warmly=6=wear a coat|dress warm|bundle up
t4976~Name something some women do with their little babies, that other women do with their little dogs.~dress them=40=dress them up|dress up|put clothes on them;hold=15=hold them|cuddle|hug;baby talk=14=talk to them|talk baby talk;stroller=10=push in stroller|put in stroller|walk;carry=7=carry them|carry in purse|carry around;kiss them=7=kiss
t4978~Name something you cannot live without.~air=30=oxygen;food=25;water=22;money=11;cell phone=7=phone;love=5=family
t4979~Name something students do when they forget to study for a test.~cheat=48;cram=19=study last minute|study fast;fail=14;play sick=12=pretend to be sick|fake sick|call in sick;cut school=4=skip|skip class|skip school|stay home
t4982~Name something a really cheap airline might make passengers do for themselves.~get food/drinks=35=get own food|make food|serve food|get their own drinks;load luggage=30=carry luggage|load their own luggage|luggage|load bags;find own seat=17=find a seat|seat themselves;blanket/pillows=7=bring pillow|bring own pillow|bring blanket;fly the plane=5=fly
t4984~Name a decoration people put outside their house at Christmas.~lights=36=christmas lights;wreath=33;santa=14=santa claus|reindeer;nativity scene=6=nativity|manger;snowman=5;tree=2=christmas tree
t4991~Name a gift your partner might not appreciate.~vacuum=27=vacuum cleaner;socks=24;appliances=18=toaster|iron;underwear=14;divorce papers=9=divorce;new clothes=8=clothes
t4997~Name something you'd do at work if you really wanted to get fired.~disrespect boss=28=yell at boss|cuss out boss|hit boss|curse at boss|punch boss|insult the boss;steal=20=steal money;don't work/sleep=16=not work|fall asleep;not show up=14=dont show up|no show|not go;in late/out early=12=come in late|leave early;alcohol/drunk=4=drink|drugs
t5004~Name something that's difficult to do on a turbulent air flight.~drink=37;eat=21;read=11;sleep=11;write=8;go to bathroom=6=pee|use the bathroom|use restroom;relax=4
t5011~Name a place where you listen to music.~car=32;nightclub=24=club;concert=13;bedroom=11;home=9;music shop=4=music store
t5014~Name a reason you'd avoid going to a certain restaurant even if their food is good.~bad service=29=service|poor service|bad waitress|rude staff|rude waiters;expensive=24=prices|too expensive|cost;dirty/infested=21=roaches|cleanliness|bugs|not clean;crowded=15=long wait|wait|long lines;location=4=bad neighborhood|bad location|too far
t5022~Name a place where you'd go through a turnstile.~subway=39=subway station|train station;amusement park=21=theme park|disneyland;stadium=16=baseball game|arena|sports event;grocery store=6=supermarket;department store=4;movie theater=4=movies|theater;drugstore=3;zoo=3
t5024~Name something or someone with fangs.~vampire=43;dracula=25;snakes=12;wolves=11=werewolf;bats=9
t5027~Name something you would expect to see at a gym.~weights=48;treadmill=30;people=9;mirrors=7;towels=6
t5038~Name something you might put on your armpits if you ran out of deodorant.~perfume=37=cologne;baby powder=25=powder|talcum powder;baking soda=15;soap=12;lotion=3;lemon=2=lemon juice
t5045~Name something a parent might tell their child not to put in their mouth.~fingers=33=hands|thumb;toys=25;money=24=coins|penny;dirt=13=mud;paper=5
t5047~Name something you see in a courtroom.~judge=36;lawyers=28=attorney;jury=21;bailiff=8;gavel=7
t5051~Name a food that has an acquired taste.~caviar=33;sushi=26;brussels sprouts=13;oysters=12;fish=9=anchovies;pizza=7
t5052~Name something that teeth do.~chew=49=chew food;chatter=20;bite=10;grind=6;rot=4;hurt=3
t5054~Name something you donate to charity.~clothes=29;money=24=cash;car=20;your time=16=volunteer;canned goods=11=food|canned food
t5058~Name the top things children tend to lie about.~homework=43=doing their homework|finishing homework;grades=28=bad grades|school;breaking things=16=breaking something|broken things;stealing=7;brushing teeth=4;house chores=2=chores|cleaning room
t5062~Name something you'd hate to drop if you were holding it.~glass=38=glass of water;baby=28;food=20;hot water=3=boiling water|hot coffee;telephone=3=cell phone|phone
t5065~Name something you find in the waiting room of a doctor's office.~magazines=51=books;patients=23=sick people|people;chairs=12;water cooler=8=water;hand sanitizer=6
t5068~Name something that squeaks.~mouse=46;door=28;floors=8=stairs;dog toy=7=toy;bed=6=bed springs;brakes=5
t5072~Name something that you need gloves to handle.~hot dish=27=hot pan|hot food;poop=24;blood=16;food=14;chemicals=12=acid|bleach;snow=7
t5077~Name a profession in which you'd often go into strangers' houses.~plumber=29;salesperson=24=sales|salesman;housekeeper=16=maid|cleaning lady|cleaner;police officer=10=cop|police;real estate agent=5=realtor;electrician=5;cable installer=4=cable guy|cable man
t5079~Name a Disney movie that does not have a female villain.~aladdin=40;peter pan=17;bambi=15;toy story=12;pinocchio=10;princess and the frog=6
t5080~Name something that might take blood from you.~mosquito=37;doctor=22=nurse;leech=12;vampire=11;needle=10;snake=3
t5084~Name something that changes as kids get older.~height=28=size|weight;voice=25;looks=12=appearance;attitude=11=personality|behavior;hair=9=hair color;age=8;clothes=7
t5095~Name something that's fluffy.~pillows=41;bunnies=16=rabbit;cotton=15=cotton balls|cotton candy;teddy bears=11=stuffed animal;clouds=9;dogs=8
t5098~Name a character in one of Shakespeare's plays.~hamlet=25;romeo=23;macbeth=19;othello=17;juliet=7;julius caesar=4=caesar
t5107~Name a reason you might stand up a date.~illness=37=sick|youre sick;don't like=29=not interested|dont like them|they are ugly;family emergency=10=emergency|death in family;changed mind=8=cold feet|scared|nervous;accidents=6=car trouble|car accident|car broke down;on another date=5=other date|better date|found someone else
t5108~Name something you might see at a luau.~food=41=pig|roast pig;dancers=25=hula dancers|hula girls;lei=22=leis|flowers;grass skirts=7=hula skirts;bonfire=5=fire|torches
t5111~Name something an office summer retreat might include.~barbecue=31=bbq|cookout|picnic;swimming=18;meetings=14;hiking=11;camping=10;team building=9=games|trust falls|team building exercises;fishing=7
t5112~Name something you would have to sacrifice if you hosted Thanksgiving.~time=27;space=15;peace and quiet=15=peace|quiet|sanity;sleep=13;seats=8=chairs;football=8=football game|watching football;bed=7;clean house=7=cleanliness
t5117~Name something you might order in a French restaurant.~escargot=42=snails;wine=18;crepes=16;baguette=13=bread|french bread;croissants=11
t5118~Name a clever animal.~cat=37;owl=30;elephant=18;fox=9;squirrel=6
t5119~Name a hygiene product a man might not use when on a camping trip.~deodorant=45;cologne/aftershave=14;shaving cream=11;soap/shampoo=10;toothpaste/brush=9=toothbrush;razor=4;toilet paper=3
t5121~Name something Dorothy and her friends asked the Wizard of Oz for.~for a heart=43;to go home=31=way home|help getting home;for courage=10;for a brain=8;where the road goes=4=directions
t5128~Name something people do to "get smart."~read=43=read books;study=27;go to school=20=go to college|take classes;crossword puzzle=3=puzzles;smart pills=2
t5132~Name a term often used in golf.~fore=46;par=26;hole in one=9;birdie=7;tee=7;bogey=5
t5136~Name something that squirts.~water gun=42=squirt gun|water pistol|super soaker;hose=32=water hose;ketchup=15;lemon=6;squid=5
t5142~Name a subject some people consider "personal."~love life=49=sex|relationships|dating|sex life;finances=24=money|income|salary;religion=11;weight=5=age;health=5=medical history
t5169~Name something about his appearance that a man checks before he approaches an attractive woman.~his hair=40;clothes/zipper=28=fly;face/shave=14=facial hair;his breath=9;his teeth=4
t5170~Name something people "bask in."~the sun=50=sunlight|sunshine;their glory=24;their wealth=12=money;the glow=8;the spotlight=3=fame
t5171~Name a sign that two people are in love.~kissing=40;hold hands=36;married=11=getting married|wedding ring|marriage;smiling=8;always together=5=together all the time|spending time together
t5177~Name an occupation whose members should be very clean.~doctor=40=surgeon|dentist;nurse=25;cook=25=chef;house keeper=4=maid|cleaner;police officer=3
t5178~Name a famous female pop star.~britney spears=44=brittany spears;madonna=16;miley cyrus=14;beyonce=13;lady gaga=8;katy perry=5
t5180~Name something people do right after they eat.~relax=24=rest|nap|sleep;belch=21=burp;brush teeth=20;dishes=10=wash dishes|clean up;use bathroom=9=go to bathroom|poop;loosen belt=8=unbutton pants
t5181~Name something a child learns slowly how to do.~walk=42;read=28;talk=14=speak;tie their shoes=10;write=6
t5184~Name something that might be against the rules at a public pool.~running=32;diving=27;pee=18=peeing in the pool;be nude=14=nudity|being naked|skinny dipping|swim naked|no swimsuit;horse play=5=horseplay|fighting|rough housing|pushing;drinking=4=eating|alcohol|food
t5185~Name an Olympic event that has a judge.~skating=39=ice skating|figure skating;gymnastics=27;swimming=11;diving=6;boxing=5;skiing=4;tennis=2
t5189~Name a way you can tell that a fruit has gone bad.~color=36=brown|turns brown|brown spots;mushy=28=soft|squishy|mushiness;smells=22;shriveled=6=wrinkled;moldy=4=mold
t5190~Name something a kid might draw on their bedroom walls.~people=32=stick people|stick figures;names=27;animals=19=dog;celestial objects=12=stars|sun|moon;family=10
t5191~Name a place where people hide things.~under mattress=35=mattress|under the bed;closet=24;drawers=16=underwear drawer;safe=12;freezer=8;attic=5
t5192~Name something people take inside during bad weather.~clothes=38=laundry;pets=36=dogs|cat;umbrella=6;furniture=6=patio furniture|lawn furniture;shoes=3=boots;bicycle=3=bikes
t5196~Name something you need to sew a dress.~needle=33;sewing machine=28;thread=23;fabric=11=material|cloth;pin=3
t5202~Name a reason why someone might quit their job.~the pay=24=low pay|money|not enough money|not enough pay;hate the boss=24=bad boss|boss;better job=22=found a better job|got a better job|new job;won the lottery=15=win the lottery;moving=13=relocation
t5206~Name something you prepare for but hope never happens.~death=43=dying;earthquake=17;tornados=13;fire=11=house fire;hurricane=9;divorce=7
t5207~Name something women might leave lipstick marks on.~face=27=cheek|a mans face;letter=21=love letter|envelope;collar=18=shirt|shirt collar;cup=15=glass|wine glass;straw=8;pillow=5
t5208~Name the heaviest thing in your house.~fridge=27=refrigerator;couch=23=sofa;television=16=tv;piano=11;bed=9;dresser=7
t5210~Name someone you might offer a ride to.~friends=41;neighbors=18;coworkers=16;hitch hiker=13;elderly person=7=old lady|old person|elderly;family=5=mother
t5211~Name a mistake that little children make when getting dressed.~shoes on wrong=42=wrong feet|shoes on wrong feet;clothes backwards=35=backwards|shirt on backwards;wrong button=8=buttons|buttoning wrong|misbutton;inside out=5=clothes inside out|shirt inside out;tie shoes wrong=4=not tying shoes|shoes untied
t5216~Name a movie you might watch on Valentine's Day.~the notebook=37;valentine's day=15;pretty woman=14;sleepless in seattle=12;titanic=11;love story=10
t5224~Name the profession that a woman's "dream man" would have.~doctor=39;president=13;ceo=13=executive;entrepreneur=8=business owner|businessman;actor=7;lawyer=5;football player=5=athlete|pro athlete;carpenter=3
t5227~Name something that birds do.~they fly=51;they chirp/sing=21;they poop=7;they peck=7;they build nests=6=make nests|nest
t5235~Name something robbers of the Wild West stole.~money=43;gold=29;horses=13;cattle=4=cows;loot=3=bank
t5256~Name something kids might throw at each other.~snowballs=36=snow;water balloons=29;rocks=20=stones;pillows=11;mud=4=dirt
t5259~Name something you would never want someone to see you wearing.~underwear=51=bra|thong;bikini=20=bathing suit|swimsuit;birthday suit=13=naked|nothing;pajamas=9;wig=7
t5260~Name something a person might steal from your car that would make it impossible to drive.~tires=36=wheels;steering wheel=22;battery=17;keys=12;engine=4;gas=3=gasoline;distributor cap=2;wires=2
t5262~Name a fruit pirates might eat in order to avoid getting scurvy.~orange=38;apple=28;pineapple=17;lemon=10;grapes=7
t5265~Name something on your car that you need to check often.~tires=37=tire pressure|air in tires;brakes=36;wipers=11=windshield wipers;the oil=10=oil level;engine=6
t5266~Name something you see in a restaurant that tells you its health standards are below par.~roaches/bugs=35=cockroaches|flies;dirty dishes/silverware=16=dirty silverware|dirty plates|dirty forks|dirty tables;health rating=14=rating|health inspection|health department rating;rats/mice=9;dirty floors=9;hair in food=7=hair;dirty bathroom=3=bathroom|dirty restroom
t5268~Name something you might have to get a credit check for.~buying a house=31=house|mortgage|home;applying for a loan=26=loan;buying a car=25=car;credit application=10=credit card;rent apartment=5=apartment
t5271~Name something you might do on Sunday.~church=48;relax=21=rest;watch football=16=football;sleep in=11;watch tv=4=tv
t5274~Name a part of the body that moves a lot.~hands=26;legs=23;eyes=16;arms=15;mouth=12;head=8
t5287~Name an instance when you should greet someone with a handshake instead of a hug.~interview/work=44=job interview|business meeting|meeting boss;introduction=34=meeting for the first time|first time meeting|when you first meet|being introduced;place of worship=8=church;family reunion=5;first date=3=date
t5288~Name something people often take for granted.~money=34;family=27=parents|spouse|friends;house=15=home;electricity=12;love=8;water=4
t5294~Name a place that does its best business in the morning.~coffee shop=45=cafe|starbucks|coffee house;fast food=26=mcdonalds|fast food restaurant;bakery=16=donut shop|doughnut shop;pancake house=3=breakfast place|ihop|diner;newsstand=2=newspaper stand
t5297~Name something that many families have exactly two of.~vehicles=50=cars;children=35=kids;bathrooms=6;tv sets=4=tvs|televisions;pets=3=dogs
t5304~Name something a recruit in the military might spend a lot of time doing.~pushups=36=push ups;marching=21;running=18=exercising;yelling=11;drills=9=training;make beds=5
t5310~Name something people snack on between meals.~chips=35;fruit=21;chocolate=14=candy;biscuits=14=cookies|crackers;nuts=6;bread=3
t5312~Name a part of a watch.~hands=47=hour hand|minute hand;band=23=strap|wristband;face=15;battery=6;dial=5;numbers=3
t5314~Name something on your car that might break but wouldn't stop you from driving it.~mirrors=25=rear view mirror;radio=23=stereo;windows=23;headlights=15=light|tail light;air conditioner=7=ac|air conditioning|heater;wipers=7=windshield wipers
t5318~Name a type of bird that you wouldn't want to eat.~pigeon=28;crows=24;robin=15;parrot=14;vulture=11;buzzard=8
t5319~Name a place where teenagers would be embarrassed to have their parents show up.~cafeteria/school=41;party=26;prom=13;date=9;mall=8
t5321~Name a sport where people wear gloves.~boxing=44;baseball=30;football=10;golf=8;hockey=6
t5327~Name something commonly found in fairy tales.~princess=49;prince charming=19=prince|handsome prince;fairies=14;happy ending=11=happily ever after;witches=7=wicked witch
t5329~Name a kind of boat that does not have an engine.~sailboat=32;canoe=27;rowboat=18;paddleboat=10=paddle boat;raft=3=inner tube;kayak=3;barge=2
t5335~Name a reason a parent might not get their teenager a cell phone.~bad grades=34=grades;bill=31;too expensive=16=cost|money;too young=12=age;boys=4=boyfriend;irresponsible=3=not responsible|irresponsibility
t5339~Name something people might turn their basement into.~game room=29=rec room|play room;living room=26=family room;bedroom=22;man cave=14;home theater=7=theater|movie room
t5351~Name an Olympic event that you'd be too terrified to try.~downhill skiing=35=skiing|ski jump;diving=21=high dive;gymnastics=19;pole vault=12;bobsledding=8=bobsled|luge
t5358~Name something you hate to use if it's not clean.~towel=35;silverware=21=utensils|fork;dishes=16=plate|glass;bathroom=15=toilet|public restroom|bathtub;socks=7=underwear|clothes
t5361~Name something your parents still don't seem to understand about you as an adult.~personality=30;love life=28=dating|relationships;career=17=job;tastes=16=music|clothes|style;grown up=9=independence|im an adult
t5362~Name something people ask for when they wake up with a hangover.~aspirin/tylenol=49=advil;coffee=18;cold water=15=water;hair of the dog=8=alcohol|beer;tomato juice=4;alka-seltzer=4
t5365~Name a long running reality TV series.~the bachelor=28;survivor=21;american idol=21;big brother=17;the real world=13
t5370~Name a kind of person who might use a megaphone.~cheerleader=47;police=19=police officer;coach=8;lifeguard=6;auctioneer=4=announcer;referee=4;singer=4
t5371~Name something a doctor recommends for people who are run-down.~vitamins=40;sleep=33=rest;exercise=9;vacation=8;healthy foods=5=eat healthy|food;relax=3
t5406~Name something people always run out of when having a party.~drinks/alcohol=45=beer|soda;ice=31;food=9=snacks|chips;cups/glasses=4;toilet paper=3=tp;napkins=3
t5417~Tell me an article of clothing that people who live in warm climates are likely to have several of.~shorts=48;swim suits=30=bathing suits|bikini;flip flops=9=sandals;tank tops=7;t shirts=4
t5418~Tell me something you close your mouth to try to keep from doing.~talking=22;yawning=20;laughing=18;coughing=11;sneezing=10;snacking=9=eat;snoring=5
t5420~Tell me something that causes skin to turn red.~sunburn=37=the sun;rash/allergy=25=poison ivy|itching;embarrassment=18=blushing|being embarrassed;alcohol=11=drinking;exercise=6=running
t5424~Tell me the worst way for someone to wake you up.~scream=39=yell;splash with water=37=cold water|splash water on face|throw water on you|pour water on you;shake you=10=shake them;jump on bed=6=jump on them;use the alarm=5=alarm|alarm clock
t5432~Tell me a slang word or phrase used to refer to husbands.~old man=35;better half=24;hubby=19=hub;big daddy=9;poppy=7=pops;spouse=2
t5434~Tell me something people often break.~glass=50;promises=13;dishes=13=plates;hearts=10;bones=8=arm|leg;phones=6
t5441~Tell me something you would hate to see in a restaurant.~hair in food=41=hair;cockroach=27=roach|bugs;ants=18;mice=9=rat;dirty=5=dirt|filth|dirty dishes
t5444~Tell me something people postpone doing for as long as they can.~new car=43=buying a car|car;going to the doctor=26=dentist|doctor visit;diets=17;marriage=9=getting married;waking up=5=getting up|getting out of bed
t5457~Tell me one thing you see in every movie about King Kong.~king kong/gorilla=35=ape;empire state building=23=building|skyscraper;girl=22=woman|blonde woman|damsel in distress|pretty girl;jungle/tribe=8=island;destruction=5=buildings destroyed|planes
t5458~Tell me something that might ruin a fancy dinner party.~an argument=32=fight;alcohol=25=too much alcohol|drunk guest|drunk people|drunk;burnt food=25=bad food|burning the food;kids=10=children|crying baby;power outage=8=power goes out|no power
t5470~Tell me something that makes someone a bad house guest.~messy=50=mess|not cleaning up;outstays their welcome=24=stays too long|overstays|wont leave;rudeness=13=rude;they steal=8;eats all of your food=5=eating too much
t5476~Which animal makes a sound a lot like crying?~cat=35;dolphin=13;monkey=11;bird=11;dog=11;whale=10;hyena=5
t5478~Where does a woman try to avoid leaving lipstick marks?~teeth=38;shirt=22=collar;glass=13=cup;someone's cheek=13=cheek|mens cheeks;around lips=11
t5479~When shopping for a new pair of jeans, name something that never fits quite right.~waist=34;length=28=legs|leg length;backside=20=butt|bottom|rear;hips=7;thighs=6
t5481~What is the first thing you would do if you won a million dollars?~buy a house=48=house;buy a car=18=car|new car;vacation=11=travel;shopping spree=8=shop;pay bills=7=pay off bills|pay off debt|pay debts;quit job=5
t5482~What is the best way to spend a snow day?~sleeping=41=in bed;sledding=28=play in snow;skiing=16;watching tv/movies=6=tv|watching movies;reading=6=read a book
t5485~Why might a person drink tea instead of coffee?~less caffeine=52=caffeine;taste=21=dont like coffee|likes the taste|tastes better|better taste;healthier=10=health|better for you;have a cold=8=sick|sore throat;they're english=5=english|british
t5487~While driving, name something you have to keep an eye on.~road=33=lane;other cars=27=cars|traffic|other drivers;speed limit=16=speed|speedometer;traffic signs=7=signs|traffic lights|stop signs|street signs;gas gauge=6=gas;pedestrians=4=people|kids
t5490~What would get you to call customer service about a food product?~stale food=52=expired food|expired|bad taste|spoiled;hair in food=17=hair;bugs in food=13=bugs;food poisoning=10=got sick|sick;broken seal=5
t5491~What do people miss about their youth?~energy=29;looks=28=good looks|looking young|appearance;fun=19=having fun|playing;going to school=12;freedom=10=no responsibility|no bills
t5492~What do fast food employees have to do that five-star waiters don't?~cook=34=flip burgers;clean=31=mop|mop floors|clean bathrooms|clean up;work drive thru=20=drive thru|drive through;use cash register=6=cash register|run a cash register|cashier;wear uniform=4=uniform
t5494~What sport would become disastrous if the regular ball was replaced with a bowling ball?~baseball=29;football=27;basketball=14;soccer=11;tennis=8;dodgeball=4=dodge ball;volleyball=3
t5495~When you're stressed out, name the part of your body where you feel it most.~head=40;neck=23;back=18;shoulders=10;feet=2;chest=2
t5496~What might you hear in a weather forecast that would keep you from going outside?~rain=47;blizzard=21=snow|snow storm;thunderstorm=12=storm|lightning;tornado=9;hurricane=4;cold temperature=3=cold|very cold
t5497~What might a date do on your answering machine that would keep you from calling them back?~say i love you=28=i love you;ramble=19=talk too much|talk too long;shout=14=yell|scream|cuss;cry=10;beg for a date=9=beg;say wrong name=8=wrong name|call you the wrong name;sing=6
t5501~What item might a person who can't cook be asked to bring to Thanksgiving?~drinks=25=soda|wine;salad=20;dessert=20=pie;rolls=17=bread;cranberry sauce=15
t5506~Where do people often go for their honeymoons?~hawaii=37=hawaiian islands;bahamas=15;niagara falls=11;mexico=11;las vegas=8=vegas;paris=8;jamaica=7
t5515~What could your computer run without but it would be a bummer not to have?~internet=31;mouse=30;printer=16;speakers=12=sound;keyboard=8
t5516~Why would you call the doctor if you're not sick?~ask a question=36=question;check up=24=physical|make appointment|appointment;prescription refill=14=prescription|refill;doctor's excuse=12=note|doctors note;someone else sick=8=sick child|child is sick|kids sick;vaccination=4=shot|flu shot
t5519~What Thanksgiving dish would do the least damage if thrown at you in a food fight?~turkey=41;stuffing=22=dressing;mashed potatoes=19=potatoes;pie=8;cranberry sauce=7
t5520~What do we now do online that we didn't years ago?~banking=34;paying bills=28=bills;shopping=10=buy things;emailing=7=chat;doing taxes=6=taxes|file taxes;education=4=school|take classes|college;working=4
t5522~What might you find out about a job that would keep you from accepting it?~low pay=37=pay|salary|money;hours are bad=27=hours|bad hours|long hours;mean boss=11=bad boss|boss;location=10=too far|distance;no benefits=5=no insurance|no health insurance|benefits;dangerous=4=danger;travel a lot=3=travel
t5539~We surveyed 100 men. Tell me a snack that goes well with beer.~pretzels=42;peanuts=22=nuts;potato chips=17=chips;chicken wings=6=hot wings|wings;pizza=3;popcorn=2
t5548~Why might kids want to stay up late on a hot summer night?~watching tv=28=tv|watch a movie;playing=19=play outside|play games;can't sleep=18=too hot|too hot to sleep|not tired;no school=14=school is out|no school tomorrow;swimming=12;camping=9
t5552~Who is the greatest female tennis player ever?~serena williams=28=serena;billie jean king=25;martina navratilova=21;venus williams=18;chris evert=6
t5555~What should you always be on the lookout for when you're driving?~pedestrians=46=people|kids;other drivers=33=other cars|cars|drivers;police officers=7=police|cops;animals=6=deer;red lights=2=stop signs|traffic lights|stop lights;potholes=2=pot holes;bicycles=2=bikes
t5571~Where do many teenagers have their first kiss?~car=35;school dance=30=dance|prom|school;movies=26=movie theater;park=5;front door=3=porch|front porch|home
t5580~What would a bank robber want to have plenty of while making his getaway?~money=37=cash;gas=32=full tank;time=22;ammunition=3=bullets|guns|ammo;speed=3=fast car
t5588~What do many people think will change about their partner once they get married?~weight=31=gain weight|get fat;looks=24;physical affection=17=sex|sex life|affection|love;attitude=17=personality|mood;habits=6=bad habits;financial status=3=money
t5600~You live to be 100. Name something you hope is still with you.~your mind=37=memory|brain;spouse=29=husband|wife;eyesight=11=eyes|sight|vision;health=9;my teeth=8;children=6=kids|family
t5602~According to commercials, what product should a man buy in order to have women flock to him?~cologne/aftershave=42=axe|after shave|body spray;car=22=sports car|fast car;deodorant=17;shampoo=7;hair growth cream=4=rogaine|hair products;beer=4
t5605~At a public pool, what might you pay extra to rent?~locker=35;towel=26;chair=16=lounge chair;inner tube/float=12=tube|raft|floaties;umbrella=9=cabana
t5646~During your morning routine, name something you'd hate to discover wasn't working.~shower=38=hot water;coffeemaker=26=coffee maker|coffee pot;car=18;hair dryer=6=blow dryer;alarm clock=5=alarm
t5647~Duct tape can fix a lot of things, but name an expensive item it would probably be useless on.~car/tires=37;tv/electronics=26=computer|phone;ring/jewelry=16=watch;fridge/appliance=13=refrigerator|washing machine;glass/window=6=mirror
t5649~For which occasion would you hate to forget to buy a gift?~birthday=31;anniversary=20;wedding=19;christmas=17;valentine's day=5;mother's day=3
t5664~Husbands and wives share many things. What is something that a husband and wife should never share?~toothbrush=51;underwear=22=undergarments;money=9=bank account;razor=8;secrets=5;a bathroom=3
t5666~If a woman had a midlife crisis, what might she do?~buy new car=45=buy a car|buy sports car|sports car;have an affair=21=affair|cheat|cheat on husband;plastic surgery=17=botox|boob job|face lift;shopping spree=8=shop;cut/dye hair=8=cut hair|change hair|color hair
t5667~If a woman was to marry Tarzan, name something she would have to get used to.~living in jungle=38=jungle|living in trees|tree house;his yelling=17=screaming;his swinging=17=swinging from trees|swinging on vines;apes=13=monkeys|animals|cheetah|living with apes;his outfit=9=loin cloth|his clothes|no clothes|nudity;his odor=5=smell
t5670~If you had no teeth, tell me a food you couldn't eat anymore.~corn on the cob=35=corn;apples=23;steak=18=meat;candy=12;ribs=10
t5671~If you go to sleep with the windows open, name a sound that might wake you up.~birds=40=birds chirping;wind=23;traffic=13=cars|sirens|car horn;crickets=11;storm=5=thunder|rain;dog=4=dog barking|barking dog|barking
t5679~If adults had fights like toddlers do, what might your spouse do the next time you disagreed?~cry=30;bite=24=bite me;pull hair=19;pout=8=stop talking;throw something=6=throw things;scream=6=yell;tantrum=4=throw a tantrum
t5681~If they offered a class on how to be a rock star, name something they might teach you to do.~play guitar=41=guitar;sing=14=scream;piano=13=play piano;dance=10;record=8;dress=6=dress cool;be crazy=5
t5682~If Santa's reindeer couldn't fly on Christmas Eve, what mode of transportation might he use instead?~airplane=41=plane|jet;car=26=truck;bus=10;train=9;helicopter=8;sled=6=sleigh|snowmobile
t5689~If apple pie lost its title as the food defining America, what dessert might take its place?~chocolate cake=32=cake;cheesecake=19;cherry pie=15;pumpkin pie=13;ice cream/float=10=sundae|root beer float;chocolate chip cookie=6=cookies
t5704~If an angry dog was chasing you, what would you do?~run=44=run away;stop/stand still=24=freeze;jump on something=14=climb a tree|climb on something|jump on car;kick/attack it=9;scream/yell=6=yell for help;pray=2
t5712~Name something dogs get more excited about than people.~bones=27;food=21;people=11;treats=11;other dogs=11=dogs;going for a walk=7=taking a walk;toys=7=balls
t5714~Name a kid's movie that most adults have seen too.~shrek=23;toy story=22;lion king=20;E.T.=10;bambi=9;cinderella=8;finding nemo=6=nemo
t5715~Name something given to both spoiled dogs and spoiled children.~treats=50=candy;toys=33;attention=5=love;clothes=4=outfits;praise=3
t5717~Name a term or phrase with the word "control" in it.~control freak=38;remote control=26;out of control=12;control panel=7;self control=7;mind control=4
t5721~Name a job that you'd need a license to do.~doctor=33;truck driver=17=trucker;nurse=12;taxi driver=12=taxi;bus driver=9;electrician=7;teacher=5=teaching
t5726~Name a way you can tell that someone was just at the beach.~suntan=47=tan;sunburn=26;sand=12=sandy feet|sand on feet|sand in shoes|sandy;wet=4=wet hair|wet clothes;beach smell=3=smell|smell like the beach|smell like sunscreen;swim suit=2=bathing suit
t5727~Name something you might cut out of your morning routine if you were in a big hurry.~breakfast=42=eating breakfast;makeup=14;shower=14=bath;doing dishes=11=dishes;coffee=6;exercise=5=working out
t5731~Name something you've come to realize you're too old to put up with.~kids=34=children|crying babies;drama/gossip=29;dating=15;noise=12=loud music;nightlife=8=partying|clubs|staying out late
t5732~Name something you'd find washed up on the beach.~sea shells=38=shells;whale=20=dead whale;message in a bottle=13=bottle;fish=12=dead fish;seaweed=11;trash=4=garbage
t5736~Name something in a hotel room that's smaller than usual.~fridge=33=refrigerator|mini fridge;tv=24;soap/shampoo=14;bathroom=12=toilet|sink;shower=9;table=5
t5740~Name a worker you hold to a higher driving standard than anyone else.~truck driver=30=truckers;bus driver=26;police officers=20=police|cops;taxi driver=9=cab driver;ambulance driver=7;chauffeur=5=limo driver
t5741~Name something you'd see if you were trapped in a dungeon.~chains/bars=29=shackles;dragons=26;bones=24=skeletons|dead body;bats=6;candles/darkness=6=dark|torch;rats/mice=5
t5742~Name a recreational activity traditionally done in hot weather.~swimming=44;basketball=18;volleyball=17;surfing=11;boating=7
t5744~Name a print you'd find on a woman's dress but not on a country's flag.~floral=43=flowers;plaid=26;polka dots=17;paisley=7;leopard print=5=leopard|animal print|cheetah print
t5746~Name something a kid might not be allowed to go in a swimming pool without.~supervision=38=adult|parent|adult supervision|lifeguard;life jacket=20=life vest;swimsuit=16=bathing suit;inner tube=14=float;water wings=9=arm floaties|floaties;swimming cap=3
t5751~Name something you might do on a first date that ruins it.~pass gas=42=fart|burp;throw up/get sick=18=vomit;talk too much=11=talk about themselves;go home together=9=have sex|sex;get drunk=7=drink too much;talk about ex=6=talk about exes|talk about ex girlfriend
t5757~Name something that might be lying on a teenager's floor.~clothes=39=dirty clothes|underwear;shoes=18;books=15;food=12=pizza;magazines=4;cd's=4;trash=4=garbage
t5760~Name something that a woman might wear in bright colors.~shirt=35=blouse|top;dress=26;shoes=13;hat=10;lipstick=6;swimsuit=6=bikini|bathing suit
t5762~Name something that's hard to do on a particularly hot summer day.~run=50=exercise|jog;go in to work=18;yard work=15=mow the lawn|gardening;sleep=10;breathe=5
t5764~Name a vehicle that you can hear coming before you see it.~semi truck=33=semi|truck|18 wheeler;train=29;motorcycle=12;police car=10;ice cream truck=6;bus=4;ambulance=3
t5766~Name an occupation where you have to wake up early in the morning.~nurse=22;paperboy=22=newspaper delivery;doctor=21;construction worker=11=construction;bus driver=7;farmer=7;baker=6=donut maker
t5767~Name a type of sauce that you'd never put on pasta.~applesauce=30=apple sauce;hot sauce=26;ketchup=16;bbq=13=barbecue sauce|bbq sauce;chocolate sauce=12=chocolate|chocolate syrup
t5768~Name a food people serve on a bed of rice.~chicken=39;chow mein=19;chop suey=11;fish=10;mu shu pork=9;beans=5=red beans
t5771~Name a physical characteristic a store might look at when hiring a Santa.~big belly=48=belly|fat|big stomach|weight|fat belly;facial hair=35=beard|white beard;age=6=old;jolly face=5=rosy cheeks|smile|face;white hair=3=hair color
t5772~Name something people always want to give you their opinion about.~politics=39;dating/marriage=24=relationships|love life;parenting=16=kids|raising kids;finances=10=money;religion=7;weight/appearance=3=clothes|looks
t5774~Name a fruit put in margaritas.~lime=46;strawberries=31;lemon=10;pineapple=4;peach=2;papaya=2;tomatoes=2
t5777~Name an excuse someone might give to get ahead of you in the checkout line.~in a hurry=42=late;not feeling well=15=sick;late for work/appt=11=late for appointment;emergency=10=family emergency;few items=7=only one item|one item|only have a few items|only have one item;kids with them=6=crying baby|kids in car|baby;need to use bathroom=5=have to pee|need to pee|bathroom|have to use the bathroom
t5778~Name a phrase on a traffic sign that you could imagine seeing on your in-laws' house.~stop=33;yield/caution=23;do not enter=20=no trespassing|keep out;no turns=12=no u turn;one way=9;dead end=3
t5779~Name something you want to know when you run into a friend you haven't seen in years.~married=31=if they are married;how are you=29=how they have been;your name again=16=their name;have kids=12=kids|if they have kids|children;what do you do=9=job|where do you work|career
t5782~Name a class that parents enroll their kids in before they turn 3 years old.~swimming=40;dance=34=ballet;art=10;gymnastics=8=tumbling;music=3
t5784~Name a place where the average person wouldn't last a day.~jail=43=prison;desert=24=sahara desert;military=13=boot camp;frozen tundra=11=antarctica|north pole|arctic;outer space=6=moon|space
t5786~Name something your dog might do that would make you think he was part cat.~meow=43;catch mice=16=chase mice;climb tree=10=climb;eat cat food=8;purr=8=purring;scratching=8=use litter box
t5787~Name a household appliance you would actually enjoy receiving as a gift.~blender=24;dishwasher=17;coffee maker=17=coffee pot;tv=16=television;microwave=11;fridge=9=refrigerator
t5788~Name something you need to check for if you're buying a dress used.~stains=39;fit=26=size;holes=15=tears|rips|ripped seams;price=9;missing buttons=3=buttons;broken zipper=3=zipper
t5792~Name one thing about yourself that you wish would stay the same as you age.~face/skin=39=looks|no wrinkles;weight=27;hair=23=hair color;health=4;personality=3;amount of energy=3=energy
t5794~Name something moms tell their children not to climb on.~furniture=38=table|couch;trees=23;countertop=17=counter;ladders=8;their parents=5=me;roof=5
t5796~Name a way you might know your neighbors are on vacation.~papers in driveway=41=newspapers|newspapers piling up|newspaper in driveway;cars are gone=16=no cars;they told you=11=they told me|they tell you;don't pick up phone=9=not answering phone;mail pile up=9=mail|full mailbox;lights off at night=7=no lights|lights are off
t5798~Name something you're supposed to do with both hands but people often use just one.~drive=49;eat=24;type=17;clap=5;ride a bike=3=bike
t5804~Name a place you wouldn't want to be alone at night.~alley=37=dark alley;graveyard=16=cemetery;woods=16=forest;park=16;home=12
t5806~Name something many people learned to do from their Dad.~drive=33;fish/hunt=21;shave=19;ride bike=16;curse=3=cuss|swear;fix things=3=fix car|change tire
t5807~Name a profession that would be most difficult to perform while 8 months pregnant.~dancer=30=stripper;police officer=24=cop;doctor/nurse=23=surgeon;waitress=10;athlete=7=football player;fitness instructor=4=trainer|personal trainer|aerobics instructor
t5809~Name a type of bread people order sandwiches on at a deli.~wheat=33=whole wheat;rye=22;sourdough=14;french roll=9=french bread|sub roll|hoagie;white bread=8=white;onion roll=3;pumpernickel=3
t5811~Name something people daydream about.~money=38;making love=22=sex;vacation/travel=21;new house=5=house;love/marriage=5;new car=3=car
t5812~Name a public place where you take off your shoes.~beach/park=35;pool=24=swimming pool;shoe store=15;gym=11;place of worship=6=church|temple;bowling alley=4
t5816~Name something politicians always say they'll improve.~tax system=25=taxes;budget deficit=21=economy|budget|deficit;health care=17=healthcare;schools=14=education;war=9;welfare=7;roads=4
t5819~Name something people supposedly do differently than animals.~eat=43;walk=25=walk upright|walk on two feet;communicate=19=talk;think=8=reason|use brain;keep clean=3=use toilet|use the bathroom|shower|bathe
t5821~Name a reason why you might not take part in take-your-child-to-work day.~no kids=39=dont have kids|no children|dont have children;job's not suitable=18=dangerous job|job is dangerous|its dangerous;no job=18=unemployed|not working|no work;naughty kid=11=bad kids|kids are bad|child misbehaves;too busy at work=7=busy|too busy;boring job=5=boring
t5825~Name a fruit that people drink juice from in the morning.~orange=47=orange juice;apple=26;lemon=9;cranberry=5;tomato=3;grapefruit=3
t5828~Name something you'd put on your table when having a dinner party.~candles=28;centerpiece/flowers=23;tablecloth=16=table cloth;food=12;dishes=10=plates;napkins=5
t5830~Name something you know about the Easter Bunny.~carries eggs=45=eggs|brings eggs|delivers eggs|hides eggs;hops=15;some don't believe=15=not real|hes not real|fake;white=15=hes white;brings candy=6=candy|basket|chocolate
t5831~Name a holiday food people plan to avoid but end up eating anyway.~pie=28;turkey=22;cake=17;cookies=11;fruitcake=10;ham=4;candy=4
t5832~Name an animal that would be an appropriate mascot for a team of marathon runners.~cheetah/cat=44=leopard|jaguar;road runner=25;rabbit=15=hare;gazelle=6=antelope|deer;greyhound=5;horse=3
t5835~Name a job many husbands pretend they don't know how to do, just to get out of doing it.~laundry=36=washing clothes;dishes=22=wash dishes;cooking=19;fixing car=8=car repair;mowing lawn=5=yard work;fixing toilet=3=plumbing|cleaning toilet
t5836~Name an animal with a long tail.~monkey=32;dog=18;cat=16;horse=11;tiger=9;kangaroo=7
t5837~Name something you might do on a date in the park.~kiss=38=make out;picnic=35=have a picnic;walk=16=take a walk;hold hands=6;use playground=3=swing|play on swings|swing on swings
t5839~Name something you dread having done while at your dentist appointment.~filling=49=cavity filled|drilling;root canal=25;teeth pulled=9=pulling teeth;teeth cleaned=6=cleaning;teeth flossed=4=flossing;shot=4=needle
t5842~Name an appetizer you might find served at a bar.~peanuts=36=nuts;chicken wings=21=wings|hot wings;pretzels=19;popcorn=9;nachos=9=chips|chips and salsa
t5848~Name something that's forbidden in most swimming pools.~peeing=41=peeing in pool|urinating;diving=21;street clothes=12=clothes|shoes|jeans;nudity=9=being naked|skinny dipping|nude;eating=7=food|drinking;rafts=5=floats
t5855~Name a profession where you'd have to smile a lot.~model=41;salesperson=24=sales|salesman|car salesman;flight attendant=15=stewardess;receptionist=8;news reporter=5=tv anchor|news anchor|newscaster;photographer=4;host=3=hostess|tv host
t5856~Name a creature that eats bugs.~frog=27=toad;spider=23;anteater=21;bird=12;lizard=9;bat=5
t5858~Name a place where kids go after school.~home=39;park=19=playground;childcare=13=daycare|babysitter|after school program;mall=11;friend's house=6=friends;library=6
t5859~Name something a college student would write down on a calendar.~exam/due dates=41=exam dates|tests|test dates|assignments|homework;days off=23=holidays|vacation|spring break;graduation=11=graduation date;parties=8;a date=7;class schedule=6=classes|class times|schedule
t5860~Name a job where you'd need great vision.~pilot=31;doctor=25=surgeon|eye doctor;driver=21=bus driver|truck driver;umpire=16=referee;police officer=7=cop|sniper
t5867~Name something a germophobe would refuse to do on a date.~kiss=51;hold hands=23;shake hands=13;share a drink=4=share food|drink from same glass;hug=3
t5871~Name something that's expensive even when it's in used condition.~car=50;house=18=home;tv=12;jewelry=8;computer=6;name brand clothes=5=purse|designer clothes|designer purse|shoes
t5872~Name something you'd probably see in New York's Central Park.~benches=37=park bench;joggers=21=runners;muggers=15=criminals|robbers;pigeons=8=birds|ducks;people=7;trees=6;homeless people=6=homeless|bums|hobos
t5874~Name something you do after returning home from a long vacation.~sleep=32=rest|nap|go to bed;unpack=21=unpack suitcase|unpack your bags;eating sweets=18;laundry=10=wash clothes;shower=6=take a shower|bath;check mail=5=get mail
t5875~Name a food you find raisins in.~cold cereal=33=cereal|raisin bran;cookies=16=oatmeal cookies;oatmeal=14;salad=13;bread=11=raisin bread;bagels=7
t5876~Name something people do while riding a rollercoaster.~scream=43=yell;raise arms=32=raise hands|put hands up|hands in air|put arms up;get sick=13=throw up|vomit;laugh=4;close their eyes=4
t5877~Name someone who owes you a big apology.~friend=20=best friend;romantic interest=18=boyfriend|girlfriend|husband|wife|spouse;ex=17=ex husband|ex boyfriend|ex wife;sibling=16=brother|sister;child=13=kids|son|daughter;parent=11=mother|mom|dad|father
t5878~Name something a kid passes out to all of his classmates.~sweets=45=candy|gum|cupcakes|cookies;valentines=18=valentines cards;notes=11;schoolwork=10=papers|tests|homework;germs=5=colds|flu;invitations=4=birthday invitations|party invitations
t5880~Name a type of wave that you can't ride on.~tidal=39=tidal wave|tsunami;hand=24=hand wave|hello;sound=16=sound waves;radio=11=radio waves;heat=4=heat wave
t5882~Name something an experienced parent does automatically when they pick up a crying baby.~rock them=32=rock;pat back=21=pat them on the back|rub back;sing lullaby=11=sing;feed=11=feed them|give bottle;hug/cuddle=9=hold;bounce them=7=bounce;change diaper=4=check diaper
t5889~Name something that begins with the word "great."~great expectations=36;great dane=24;great wall of china=12;great day=6;great grandparents=5;great buy=5;great scott=4
t5892~Name something you really only need one of, but most households have more.~tv=51=tvs|television;car=25;pets=10=dog;phone=4=telephone|cell phone;bathroom=4=toilet;property/house=4
t5895~Name a food or drink you'd buy if you were having a Super Bowl party.~beer=44;chips=34=potato chips;popcorn=8;pizza=8;soda=3=pop;wings=3=chicken wings|hot wings
t5896~Name something that people often write on the back of postcards.~name=30;address=26;with love=16;miss you=14=wish you were here;hi/hello=11=having fun
t5899~Name something you might do with your days off around Christmas.~shop=43;sleep=35=rest|relax;vacation=11=travel;cook=5=bake;decorate=4=decorate tree
t5901~Name a type of tree that looks pretty in the fall.~oak=33=oak tree;maple=22=maple tree;pine=15=pine tree;apple=14;evergreen=6;spruce=5;elm=4
t5902~Name something on TV that causes people to yell at their screens.~ball game=46=football|football game|sports|baseball|game;commercials=17;boxing match=12=boxing;news=10;politics=5=politicians|president|debate;horror movie=5=scary movie;game show=3=jeopardy
t5904~Name something your partner might do first thing in the morning that wakes you up.~shower=42=take shower;kiss me=26=kiss;brush teeth=12;ignore alarm=9=alarm|alarm clock;turn on light=6=light
t5907~Name something a house needs in order to be considered a mansion.~lots of rooms=33=rooms|many rooms|lots of bathrooms|bedrooms;pool=28=swimming pool;staff=22=maid|butler|servants;elevator=8;gate=4=columns
t5908~Name the month with the nicest weather.~may=21;june=19;april=18;july=12;october=12;september=10;march=6
t5910~Name something you buy in a larger size if you have a large family.~groceries=29=food|cereal|milk;toilet paper=27=tp;car=20=van|minivan;house=15;couch=4=sofa
t5911~Name the vegetable that tastes the worst when it comes from a can.~peas=35;spinach=22;carrots=17;corn=11;green beans=7=beans;asparagus=6
t5912~Name something you find in a little boy's pocket.~rocks=26;marbles=19;frog=18=toad;dirt=10=sand;worms=8=bugs|insects;candy=7=gum;toy car=7
t5918~Name something a boy scout wouldn't need to start a fire but you do.~matches=46;lighter=25;gasoline=12=lighter fluid;kindling=11=wood;newspaper=4=paper
t5919~Name something a beauty queen and a figure skater have in common.~pretty=36=beautiful|beauty|good looks;graceful=23=grace;skinny=11=thin|nice legs;costumes=9=pretty dress|clothes|nice outfits;makeup=7;in shape=6=athletic|nice body;talent=4
t5920~Name an excuse people give for not seeing their dentist.~cost/no insurance=34=too expensive|no money|money;scared=26=fear|afraid|scared of dentist;pain=15=it hurts;can't get off work=8=work|have to work;sick=6;no time=5=dont have time|busy|too busy;no bad teeth=3=teeth dont hurt|teeth are fine|nothing wrong|dont need to
t5922~Name a place it would be strange to go if you didn't have kids.~park/playground=33;chuck e cheese=22;zoo=14;school/daycare=12;disney/amusement park=12=disneyland|disney world|theme park
t5925~Name an item that usually comes with a lot of packaging in the box.~glass/dishes=43=china|vase;tv=33=television;computer=10=electronics;toys=6;stereo=5=stereo equipment
t5926~Name something both men and women use to keep their hair in place.~hairspray=46;gel=18=hair gel;mousse=11;rubber band=9=hair ties;comb=5;brush=4=hairbrush
t5927~Name something you might accidentally leave in a department store fitting room.~purse=51;clothes=25=shirt|jacket;hat=9;keys=6=car keys;hangers=5;shopping bags=3=bags
t5929~Name something Tarzan might do that could get him thrown out of a nice restaurant.~scream=42=yell|scream loudly|pound his chest;swing from ceiling=27=swing|swing from chandelier;eat with fingers=8=eat with his hands;wear a loin cloth=8=loin cloth|be naked|not wear clothes;grunt=4;stand on the table=4=jump on table|climb on the table
t5930~Name something that is folded.~clothes=32=shirt|laundry;napkin=16;origami/paper=14=letter|map;towels=13;sheet=9;newspaper=8;blanket=2
t5931~Name the room in your house that's used the least.~living room=38=livingroom;dining room=26;extra bedroom=9=guest room|guest bedroom|spare bedroom|spare room;attic=6;bedroom=5;storage room=4=storage|laundry room|closet;den=4=office
t5935~Name something an employee might be scolded about that isn't directly related to job performance.~attire=38=dress code|clothes|dress;lateness=21=being late|tardiness;personal calls=15=cell phone use|using phone|phone|phone calls;office gossip=11=gossip|talking;attitude/behavior=8;hygiene=3=body odor|smell
t5936~Name a place where you wish people wouldn't answer their cell phones.~movie theater=27=movies;place of worship=27=church;restaurant=13;car=11=while driving|driving;library=9;at work=7;in the bathroom=4=restroom
t5939~Name a form of technology that some people refuse to use.~computer=33=internet;cell phone=27=smart phone|phone;tv=17=television;microwave=9;car=7;gps=4
t5941~Name something a craft lover would have a lot of.~glue=38;yarn=22;construction paper=13=paper;paint=12;beads=8;fabric=3=cloth
t5942~Name a place where you don't want front row seats.~movie theater=34=movies;place of worship=23=church;concert=12;funeral=10;seaworld=7;circus=4;school=3=class
t5945~Name something many people spend a lot of money on just to impress others.~clothes=41=shoes;car=40;house=10;hair cut=3=hair;jewelry=3=diamonds
t5947~Name something you'd never forget to do on Christmas day.~exchange gifts=39=give gifts|open presents|presents|open gifts|unwrap presents|gifts;eat=20;wake up=14=get up;cook=12=cook dinner;sing=4;go to church=3;say merry christmas=3=merry christmas|say merry xmas
t5949~Name something you might need if you're eating a lobster.~butter=30=melted butter;bib=29;fork=19;napkin=8;cracking tool=8=claw cracker|lobster crackers|crackers|shell cracker|nutcracker
t5952~Name a type of makeup that most women don't wear on a regular basis.~lipstick=31;blush=20=rouge;foundation=14;eye shadow=13;mascara=11=fake eyelashes;eyeliner=7
t5958~Name a reason why kids might have a weekday off of school.~public holiday=38=holiday|labor day|martin luther king day|memorial day;snow day=27=snow|bad weather;sick=26=theyre sick|illness;teacher conference=4=teacher in service|parent teacher conference|teachers meeting;on vacation=3
t5966~Name a type of book that you're not expected to read all of.~bible=36;dictionary=28;encyclopedia=15;text book=10=school book|history book;phone book=8
t5968~Name something you might build in the backyard.~treehouse=26=tree house;fence=22;swing set/playground=20=swing;deck/patio=12=porch;doghouse=7;bird feeder=6=birdhouse
t5970~Name something two people on a date might share.~kiss=33;drink=24=milkshake;food=20=dinner|meal;bill=9=check;conversation=5=stories;car=3=taxi|ride;interests=3
t5976~Name something found at the bottom of the ocean.~sand=35;fish=21;seashells=12=shells;rock=10;sunken ship/treasure=9=shipwreck|ships|sunken treasure;coral=5;seaweed=5
t5989~Name an instrument that can sound whiny.~violin=40;flute=28;clarinet=19;guitar=6;saxophone=4
t5992~Name something many people buy with credit card instead of cash.~clothes=30;car=22;gas=18=gasoline;food=16=groceries;furniture=7;tv=4=television|electronics
t5995~Name a furry critter that kids keep in aquariums as pets.~hamster=37;gerbil=26;mouse=11=rat;rabbit=10;ferret=5;guinea pig=5;tarantula=4=spider
t6000~Name something that gets described as festive.~party=45;holiday=36=christmas|cinco de mayo;food=9;carnival=4=parade|fair|mardi gras;decorations=3
t6001~Name something some people do by hand, while others use a machine.~sew=44=knit;wash clothes=19=laundry;wash dishes=10=dishes;write=10;saw=5;math=4=add|count
t6004~Name something an airline passenger might find there isn't enough of on the plane.~food=39=peanuts|snacks;leg room=25=space|room;seats=16;pillows/blankets=12;drinks=8
t6007~Name a food that some people prefer to eat burnt.~toast=39=bread;marshmallow=18;popcorn=13;steak=11=meat;bacon=10;hot dogs=6
t6008~Name a complaint a circus clown might have about his job.~bad kids=29=kids|mean kids;too many kids=13;low pay=13=pay|bad pay;smells bad=10=smells;no one laughs=10=not funny|no laughs|no one thinks hes funny;costumes are hot=10=hot costume|too hot|hot;gets tired=7=tired
t6010~Name something you order at McDonald's that you'd never order at a fancy French restaurant.~hamburger=45=big mac|cheeseburger;french fries=27=fries;chicken nuggets=10=chicken mcnuggets|nuggets;milkshake=8;filet o fish=5=fish sandwich|filet of fish
t6012~Name something that a person from a warm climate wouldn't know how to do in the snow.~drive=42=drive a car;ski=26;walk through it=14=walk;shovel=5=shovel snow;sled=5;dress=3=dress warm;make a snowman=3=build a snowman
t6014~Name something of yours that you'd be angry to find a partner snooped into.~diary=44=journal;purse/wallet=25;cell phone=9=phone|text messages;underwear drawer=5=underwear|drawers;online accounts=4=email|facebook|computer;bank account=4;mail=3
t6016~Name something that would make you suspicious if your date said he didn't have any.~money=47;friends=21;family=15=parents;exes=8=ex|past relationships|ex girlfriends|past girlfriends;identification=6=id|drivers license
t6017~Name a type of fish a restaurant might feature as "catch of the day."~catfish=24;salmon=22;trout=18;red snapper=13;perch=6;halibut=5;swordfish=4
t6018~Name a professional who you hate to call because the bill is too expensive.~plumber=35;lawyer=29=attorney;doctor=24;electrician=5;mechanic=4=car mechanic
t6025~Name something a person sits next to on a hot day.~fan/air conditioner=45=ac;swimming pool=20=pool;ocean/lake=12=water;tree/shade=11;cold drink=9=drink|ice water|ice|cooler
t6026~Name a reason a person might wear their pajamas outside.~get mail/newspaper=37=get the paper;emergency/fire=24=house fire|fire drill;they're cold=18=cold;they're lazy=13=lazy;pajama party=5=slumber party|pajama day;take out trash=3=garbage
t6027~Name something people hate to find on their windshield.~ticket=31=parking ticket;bugs=24;bird droppings=21=bird poop;snow=8=ice|frost;a crack=7=chip;fliers=6=flyer|advertisements|ads
t6030~Name something that causes people to change seats at the movies.~want better view=41=better view|cant see|view;noisy neighbors=30=noise|people talking|talking|loud people|noisy people|talkers|loud talkers;tall person in front=18=tall person|big head in front|tall people|someone tall in front;dirty/sticky seat=6=gum on seat|broken seat|dirty seat;affectionate couple=4=couple making out|people making out|couples kissing
t6035~Name an activity you'd never do without wearing a helmet.~ride a bicycle=35=bike riding|bicycling|biking|ride a bike;play football=22=football;ride a motorcycle=16=motorcycle;rock climb=10;skydive=10;skateboard=4
t6039~Name something that your boyfriend does that makes you question why you're still with him.~cheat=33;lie=26;drink=20;has gas in public=9=farts|burp;smokes=4;snore=4
t6040~Name something people enjoy doing under a tree.~picnic=46=have a picnic;sleeping=19=nap|take a nap;reading a book=17=read;sitting=6;relaxing=6=rest;kissing=2=making out
t6041~Name a type of online site that asks you to log in.~email=31=gmail;social network=26=facebook|myspace;movies/tv=13=netflix;games=11;dating site=9=dating|match com;blog=4
t6042~Name a food you may find in someone's home garden.~tomatoes=34;carrots=33;lettuce=14;corn=8;potatoes=4;cucumber=4
t6044~Name something a person might do with chewing gum that other people think is rude.~pop it=47;smack=19=chew loudly|chew with mouth open;blow bubbles=13;put under table=8=stick under table|put under desk|stick under desk;spit it out=8=spit|spit on ground
t6045~Name something people might buy for their new goldfish.~food=46=fish food;tank=26=fish bowl|bowl|aquarium;some rocks=14=gravel|pebbles;castle=5;another goldfish=4=another fish|friend|fish
t6046~Name a way to use leftover turkey.~sandwiches=38=turkey sandwich;soup=20=turkey soup;turkey salad=16=salad;turkey pot pie=14=pot pie;casserole=7;turkey a la king=3;turkey hash=2=hash
t6047~Name something in your house you could not live without.~tv=27=television;bed=18;telephone=17=phone;kitchen=16=refrigerator|stove;running water=9=water|shower|toilet;family=6
t6049~Name an article of clothing that you wouldn't wear to bed.~shoes=31=boots;jeans=23=pants;hat=14;bra=9;dress=8;jacket=8=coat;socks=4
t6050~Name a magazine teenagers buy.~seventeen=37;teen=26;tiger beat=17;teen people=8;cosmogirl=7
t6051~Name a muscle that a body builder would show off.~upper arm=40=biceps|arm;chest=27=pecs;stomach=20=abs|six pack;calf=6=legs|thigh;butt=3=glutes
t6052~Name a place where it'd be rude for a man to go without wearing a suit/tuxedo.~wedding=48;funeral=21;prom=12;place of worship=11=church;job interview=3=interview
t6054~Name a place where it'd be smart for a lawyer to advertise.~jail=35=prison;court=31=courthouse;tv=11=television;billboard=9=bus;hospital=7=emergency room
t6057~Name something you keep in your car's glove compartment.~registration=35=car registration;map=23;insurance card=13=insurance;flashlight=12;gloves=8;tissues=4=kleenex|napkins;car manual=3=manual|owners manual
t6062~Name something a boy might wear that is likely to get him kicked out of prep school.~hat=27=baseball cap;dress/skirt=23;blue jeans=18=jeans;piercing=17=earrings;shorts=9
t6066~Name something a person might worry about when speaking in front of a large group.~lack of preparation=28=forgetting|forgetting what to say|forgetting words|forgetting lines|forgetting speech|not prepared;stuttering=24=studdering;mispronunciation=15=messing up|mistakes|mess up words;sweating=8;impression=7=looking stupid|saying the wrong thing|sounding dumb|appearance|what people think;volume of voice=6=voice;hair=6=how they look
t6068~Name a place where a woman would hate for her husband to be when she went into labor.~at the bar=38;at work=28=the office;out of town=11=out of state|business trip|away on business;at a strip club=9;stuck in traffic=6=traffic;in an airplane=4=plane;in jail=3
t6069~Name something people do when they've lost a pet.~post signs=33=put up signs|put up posters|post fliers|put up flyers|make signs|posters;look for him=28=look for it|search|look for them;be sad/cry=27;call humane society=5=call animal shelter|call the pound|check pound;call police=4;place an ad=3=put ad in paper|newspaper ad|offer reward
t6070~Name something embarrassing that you don't want to do while asleep on a plane ride.~snore=44;drool=29;pass gas=12=fart;jerk/fall over=9=lean on someone|fall on someone;talk in sleep=3=talking|sleep talk
t6071~Name something about Rapunzel's hair she might have worried about.~length=28=too long;tangles=17=getting tangled|knots;falling out=17=hair loss|losing her hair|going bald;split ends=10;lice=9=bugs;combing it=8=brushing it|washing it;cutting it=6=getting it cut
t6075~Name a place you see a lot of green grass.~golf course=45;park=21;farm=15;suburbs=7=yard|lawn|neighborhood;country=6=ireland
t6077~Name something people do to cure an aching back.~pain reliever=26=aspirin|pain medicine|take aspirin|tylenol|take medicine;lay down=22=lie down|rest|lay on back;massage=16;heating pad=14=heat|ice pack;chiropractor=10=see a chiropractor;bengay=6=icy hot
t6079~Name something a mobster might have a tattoo of.~gun=45;mom=26=mother;skull=9;snake=5;cross=4;money=4
t6082~Name an object that kids pretend is a telephone.~banana=35;hand=24;shoe=17;remote=11;brush=6;tin can=4
t6085~Name something a baseball player might be holding during a game.~bat=45;mitt=31=glove;baseball=9=ball;batting gloves=6;chewing tobacco=4=tobacco;water bottle=2=water
t6086~Name something of yours that you might someday change the color of.~hair=49;home/rooms=26=house|walls|bedroom;car=11;clothes/shoes=4;drapes=3=curtains;eyes=2=eye color
t6087~Name something kids do with snow but their parents don't.~eat it=34=eat snow;throw snowballs=21=snowball fight;make snow angels=16=snow angels;build snowmen=15=snowman|build a snowman|make snowmen|make a snowman;sled in it=9=play in it
t6090~Name something a teenager would hate to be the last of their friends to do.~drive=38=get drivers license|get their license|get a car;date=30=kiss|first kiss|have sex|have a boyfriend|get a girlfriend;graduate=13=graduate high school;hit puberty=11=puberty|get their period;get a phone=5=get cell phone
t6096~Name something you wear that you should never spend more than $20 on.~socks=32;undergarments=29=underwear|panties;t shirt=12=tee shirt;hat=8;makeup=7;sunglasses=5;tie=4
t6098~Name a gift you might buy if you're a secret Santa.~candles=19;cookies/candy=18=chocolate;clothes=13=hat|socks|scarf;toys=12;gift certificate=12=gift card;perfume=10;jewelry=9
t6099~Name a place where you might see lots of police officers.~police station=42=precinct;donut shop=18=doughnut shop;concert=11;riot=8;parade=8;crime scene=6=accident|murder scene
t6101~Name a food that you wish was healthy so you could eat it every day.~pizza=30;candy=24=chocolate;ice cream=18;cake=10;chips=6;french fries=5=fries;cookies=4
t6105~Name a business that you wish stayed open later.~bank=27;restaurant=24;bar=24;supermarket=13=grocery store;post office=9
t6106~Name something you want a beach to have.~sand=25;bathroom/showers=23;umbrellas/shade=13;lifeguards=11;refreshments=11=food|drinks|snack bar;clear water=8=clean water|water;seats=5=chairs
t6107~Name something that both men and women use to get ready for a date.~shower=34=bath;fragrance=26=cologne|perfume;comb=15;toothpaste/brush=9=toothbrush|brush teeth;deodorant=5;mirror=4;razor=4=shave
t6109~Name someplace you might expect to find a snake.~woods=36=forest;mountains=13;farm=12;garden=12;grass=9=tall grass;desert=9;zoo=7
t6110~Name something people check at least once a day.~e mail=37;time=31=clock;mailbox=11=mail;hair=10;voice mail=6=voicemail|phone|messages
t6111~Name something that prevents you from seeing for miles.~fog=32;precipitation=21=rain|snow|clouds;trees=15;darkness=13=dark|night;mountains=7=hills;buildings=4;vision=3=bad eyesight|eyes
t6115~Name something couples do months in advance to prepare for having a baby.~buy clothes=27=get baby clothes|shop;save money=26;buy crib=19=get a crib;decorate nursery=11=paint room|paint nursery|nursery|make a nursery;have baby shower=10=baby shower;choose a name=4=pick names|name the baby
t6116~Name something you spend less time doing when you're on vacation.~working=37;sleeping=28;worrying=21;watching tv=6=tv;cleaning/cooking=6
t6117~Name an indoor activity you spend much more time doing in winter.~watching tv/movie=42=watching movies|tv;reading=34;playing games=9=video games|board games;sleeping=8;cooking=3=baking
t6118~Name a magazine you see at supermarket checkout stands.~national enquirer=30;people=22;star=12;time=9;cosmopolitan=8;seventeen=8;tv guide=6
t6119~Name a place that you need an ID to enter.~bar=29=club;airplane=19=airport;casino=18;military base=12=army base|military;school=10;work=8
t6120~Name someone whose phone calls you try to avoid.~bill collector=40=debt collectors|credit card company;telemarketer=22;parents=13=mom|mother;boss=10;in-laws=7=mother in law;your ex=5=ex boyfriend|ex girlfriend
t6121~Name a vegetable that they make baby food out of.~carrots=41;peas=39;beans=8=green beans;corn=4;spinach=2
t6122~Name something most parents have pictures of their child doing.~bathing=29=taking a bath;playing=25;eating=14=eating cake;smile/laugh=13;sleeping=13;opening presents=4=opening gifts
t6216~Name a room in your home that's hard to keep clean.~bathroom=34;kitchen=31;bedroom=17;den=5=family room;dining room=3;kids room=3=kids bedroom|childs room|childs bedroom;living room=3
t6218~Name a food that makes your whole kitchen smell.~fish=44;onions=30;garlic=12;cabbage=8;cookies=6
t6221~Name a non-traditional instrument you might see people playing.~harmonica=25;harp=21;banjo=13;flute=13;spoons=10;accordion=9;bagpipes=9
t6222~Name something a kid might be afraid of.~the dark=44=darkness;monsters=30;ghosts=8;dogs=7=big dogs;spiders=6=bugs;clowns=5
t6226~Name another way to say "go away."~leave=37;get lost=20=beat it|scram;scream=16=yell;shoo=14;bye=7=goodbye;get out=6=get out of here
t6227~Name something you like about your job.~the pay=49=money|salary|paycheck;coworkers=25=people|friends;the hours=15=flexible hours;vacation=6=vacation time|time off;benefits=5=health insurance
t6231~Name something you would eat in Mexico.~tacos=46;burritos=31;enchiladas=10;tamales=8;tortillas=5
t6232~Name something you don't want to find in restaurant food.~hair=38;fly=29=bug;roach=27=cockroach;rat=3=mouse;dirt=2
t6244~Name something a small child would do as a chore.~wash dishes=26=dishes;cleaning bedroom=24=clean room;take out trash=23=trash|garbage;pick up toys=15=clean up toys;make the bed=12
t6247~Name a costume a woman might wear for Halloween.~witch=51;a cat=16=sexy cat;a nurse=15;a maid=13=french maid;wonder woman=5
t6249~Name something you use to kill insects.~pesticide=46=bug spray|raid|insecticide|spray;fly swatter=32;shoes=12=foot;newspaper=6;hands=4
t6252~Name a common tool you might find in your garage.~hammer=38;wrench=16;screwdriver=14;lawn mower=10;rake=9;saw=7;shovel=6
t6256~Name some people you're nice to even if you don't like them.~in-laws=40=mother in law|father in law;boss=20;animals=9;neighbors=7;police officer=7=police|cops;friends=5=coworkers;spouse=4;ex-husband=3=ex|ex wife
t6268~Name a fruit that does not grow on a tree.~strawberries=30;watermelons=28;grapes=27;tomatoes=8;pineapples=7
t6269~Name something a germaphobe tries not to touch.~toilet=34=toilet seat|toilet handle|public toilet;door knob=31=door handle;other people=21=people|hands;money=4=cash;pay phone=3=phone|telephone;sink faucet=3=faucet
t6280~Name a summer job a lot of teenagers get.~fast food=43=mcdonalds|fast food worker;mowing lawns=19=lawn mowing|lawn care;lifeguard=14;babysitter=8=babysitting;paper route=5=newspaper delivery;camp counselor=4=camp
t6286~Name something you'd hate to run out of if you lived in a submarine.~air/oxygen=39;water=20;food=18;toilet paper=15=tp;deodorant=5;soap=2
t6288~Name something people get in shape for.~wedding=43;summer=21=beach|swimsuit|bikini season;school reunion=18=reunion|class reunion;marathon=10=race;health=7
t6289~Name a place where you would see lots of flowers.~florist=35=flower shop;funeral=28=funeral home;garden=13=botanical garden;wedding=8;park=5=field;church=3;greenhouse=2;hospital room=2=hospital
t6298~Name a reason why a kid becomes uncomfortable in their snowsuit.~too hot=52=hot|heat|sweat;snow inside=14=snow gets in|wet|snow gets inside;too tight=11=tight|too small;need to use bathroom=8=have to pee|has to go to the bathroom|bathroom|have to go to the bathroom|need to pee;get an itch=7=itchy;can't move/bulky=5=too bulky
t6301~Name something kids with summer jobs might dream about.~beach=32;swimming pool=32=pool|swimming;friends=11=playing with friends|hanging out;shopping=10;car=7;partying=4=playing
t6306~Name something a gardener might cut while he's on the job.~grass=26=lawn;shrubs=18=bushes|hedges;weeds=16;flowers=15=roses;hand=10=finger;trees=9=tree branches
t6308~Name something teenagers pretend not to hear their parents say.~clean room/do chores=42=do the dishes;be home by curfew=18=be home early|curfew|be home on time|dont be late;no=18;go to bed=11=bed time|bedtime;do your homework=5;you're grounded=3=grounded
t6311~Name something that keeps people safe.~police officer=24=police|cop;security alarm=23=alarm|alarm system;seat belts=21;guns=19;locks=13=locked doors
t6320~Name something that moves very slowly.~turtles=50=tortoise;snails=25;sloths=12;old people=8=grandma|elderly;worms=5=slug
t6321~Name a costume adults like to wear on Halloween.~witch=45;dracula=18=vampire;french maid=10=maid;ghost=8;devil=6;pirate=4;nurse=4
t6329~Name something people own that they brag about being really big.~house/property=38=home|land;car=36;tv=8;money/bank account=5;boat=5;body parts=5=penis|breasts|muscles|boobs
t6330~Name an activity you see people doing in their backyard.~barbecuing=36=barbeque|bbq|grilling|cookout;gardening=21;mowing lawn=13=cutting grass;play games/sports=12=games|playing ball|football|play catch;swimming=7;raking leaves=6=raking;sunbathing=2=tanning
t6338~Name a woman's name that has only three letters.~ann=22;sue=22;amy=14;eve=14;pam=11;mia=10;kim=7
t6340~Name a fruit you don't need to peel to eat.~apples=44;grapes=28;strawberries=17;peaches=6;cherries=5
t6346~Name a beast of burden.~donkey=44;ox=23=oxen;mule=13;horse=8;elephant=6;camel=6
t6351~Name a famous movie about a dog.~lassie=49;beethoven=17;old yeller=15;benji=13=benjy;air bud=6
t6355~Name something every person in America should be able to afford.~housing=34=home|rent|shelter;healthcare/drugs=21=health care|health insurance|medicine;car=17;food=14=groceries;education=5=college|school;tv=4
t6358~Name a household chore that you feel like you're constantly doing.~dishes=39=dish washing|washing dishes;laundry=34=washing clothes;dusting=10;sweeping=6;vacuuming=6;cooking=5
t6367~Name something that is not all it's cracked up to be.~marriage=32=being married;growing up=24=being an adult|adulthood;working=13=job;life=11;movies=9=hollywood;fame=6=being famous;college=5
t6369~Name something you keep in your car in case of emergency.~flashlight=37;jumper cables=19;blankets=17;first-aid kit=9;mobile phone=9=cell phone|phone;spare tire=9=tire
t6371~Name something you might find in a parent's room.~money=38;television=26=tv;pictures=15;bed=14=kingsize bed;jewelry=7
t6377~Name something parents sacrifice buying in order to have money for their kid's college education.~new car=38=car;clothes=19;new house=17=house;vacation=7;toys=6;food=3;television=3=tv
t6385~Name a household chore you refuse to do.~clean the bathroom=32=cleaning toilet|toilets;take out the trash=20=trash|garbage;clean the windows=16=wash windows|windows;wash dishes=12=dishes;laundry=11;scrub floor=9=mop|floors|mop floors
t6392~Name something kids get yelled at for sticking their fingers in.~food=49=cake|pie|cake batter;electrical socket=21=outlet|light socket|electric outlet|electrical outlet|socket;nose=19;fan=3;fire=2;ear=2
t6394~Name something your dog would eat if you let him.~people food=47=table scraps|my food|human food|steak;poop=20=cat poop;anything=16;shoes=8;furniture=2=couch;bone=2=chicken bones
t6396~Name something people drink that's red.~red wine=43=wine;kool-aid=28;cranberry juice=14;fruit punch=9=punch;tomato juice=6
t6402~Name an animal that doesn't have a leg to stand on.~snake=42;fish=29;whale=8;seal=7;worm=4;dolphin=4
t6415~Name a job that requires a lot of communication.~customer service=40=telemarketer|telemarketing;teacher=30=teaching;receptionist=16=secretary;doctor=9=nurse;lawyer=5
t6420~Name something your child might do to annoy you.~cry=31;whine=27;slam door=15;scream=12=yell;tantrum=9=throw a tantrum;repeat what i say=6=mock me|mimic|repeat
t6427~Name something that's just plain rude to show up late for.~wedding=36;work/interview=19=job interview;dinner=10=dinner party;funeral=9;party=9;church=5;theater/show=5=movie
t6430~Name a reason why a baby might be cranky.~hungry=39=hunger;teething=20=teeth;dirty diapers=19=wet diaper|needs changed|dirty;gas=8=gassy|colic;tired=6=sleepy;sick=4=illness
t6431~Name something you would find at a tennis match.~balls=31=tennis balls;rackets=28=racquets|tennis rackets;net=17;players=9=tennis players;spectators=7=fans|people|audience
t6434~Name something a dog likes to play with.~ball=50=tennis ball;chewing bone=32=bone|chew toy;toys=7;frisbee=6=stick;shoes=5
t6435~Name something money can't buy.~love=47;happiness=30;health=13;trust=3;respect=3
t6439~Name someone people confess crimes to.~priest=33=pastor|church;friends=23;police officer=22=cops|police;lawyer=10=attorney;judge=7;family=5=parents|wife|spouse|mom|mother
t6441~Name a public place where there's always at least one baby crying.~mall=41=store|walmart;church=17;restaurant=17;movie=9=movie theater;airport=7;hospital=4;park=3
t6447~Name something that requires a lot of practice.~musical instrument=39=playing an instrument|piano|playing piano|violin|guitar;ice skating=28=skating|figure skating;knitting=19;cooking=8;dancing=6=ballet
t6452~Name something people might trip over.~cables=31=cords|wires;shoes=28=shoelaces;carpet=15=rug;toys=10;pets=9=cat|dog;stairs=7=curb
t6454~Name something you would not like to get while trick or treating.~apple=35=fruit;toothbrush=24;vegetables=15;bad candy=11=stale candy;trick=8;rocks=7
t6455~Name a place that's meant for kids but parents love it too.~the park=42=playground;disney/theme park=25=disneyland|disney world|amusement park|six flags;the zoo=17;chuck e cheese=9;the circus=4
t6460~Name something you should stop eating if you want to lose weight.~candy=41=chocolate|sweets;hamburgers=15=fast food;cake=14;ice cream=11;bread=10=carbs;chips=9=potato chips
t6462~Name something a really lazy person might get their dog to fetch for them.~paper=48=newspaper;slippers=26;remote=11=remote control;beer=7;shoes=5
t6464~Name a reason why a person might not want to take a date back to their house.~it's a mess=40=messy|messy house|dirty house|its dirty|house is dirty;don't like them=20=dont like the person|didnt like them|not interested;live with parents=16=parents|parents house|lives with mom;already married=9=married|theyre married|wife is home;have a roommate=6=roommate;they have kids=5=kids|children
t6466~Name something people love to give you their opinion on.~parenting=38=raising kids|kids|raising children|how to raise kids;finance=27=money;love life=18=relationships|love|dating|marriage;career=11=job;politics=6=religion
t6467~Name something your house has three of.~bedrooms=42;bathrooms=16;tvs=14=televisions|tv;doors=8;telephones=6=phones;clocks=4;beds=3
t6470~Name something women leave lying all over the bathroom.~make-up=28;towels=27;hair=16;underwear=13;clothes=10=dirty clothes
t6477~Name something your mother says that you don't do enough.~clean=37=clean the house;sleep=19;work=12;exercise=10=working out;eat=8;cook=6
t6488~Name a part of your body which might be padded when playing sport.~knees=25;legs=20;shins=14;groin=12=crotch;shoulders=11;head=6;chest=3;bottom=3=butt
t6489~Name something you find in a court room.~judge=36;lawyers=28;jury=21;bailiff=8;gavel=7
t6491~Name a kind of place where people pretend to be paying attention.~school=51=class|classroom;church=29;meeting=7=work|work meeting;movies=4=theater;concert=3;sports event=2=football game
t6502~Name something babies require a lot of.~attention=30;milk=22;love=14;sleep=9;diapers=8;cuddles=6=hugs;care=6;food=3
t6506~Name a good snack to have at a poker game.~chips and dip=46=chips|dip|chips and salsa;pretzels=23;peanuts=13=nuts;popcorn=11;pizza=2;sandwiches=2
t6512~Name a character from The Flintstones.~fred flintstone=47=fred;barney rubble=25=barney;betty rubble=10=betty;bam-bam=6;wilma flintstone=5=wilma;dino=4
t6517~Name something you might do when you can't sleep.~read=45=read a book;watch tv=34=tv;count sheep=9;eat food=7=eat|snack|eat a snack;drink milk=5=drink warm milk|warm milk
t6524~Name a hobby people often have.~reading=32;stamp collecting=25=stamps|collecting stamps|collecting;golf=21;gardening=14;knitting=8=crocheting|sewing
t6525~Name something you would hate to be out of order.~bathroom=44=toilet|restroom;atm=24=atm machine|bank;elevator=11;vending machine=11=soda machine;house=5;files=5
t6526~Name a movie from the 1980s.~the breakfast club=31;back to the future=18;ghostbusters=16;dirty dancing=13;e.t.=11;sixteen candles=11
t6527~Name something that is not heavy but still hard to carry.~children=39=child|baby|kid;box=23;tv=12=television;mattress=7=bed;groceries=7=grocery bags;burden=6
t6531~Name something you look forward to seeing in the summer.~beach=36=ocean;sun=34=sunshine;flowers=11;fireworks=8;swimming pool=7=pool;baseball=4=baseball game
t6534~Name a sign that your date isn't into you.~always on their phone=28=texting|on their phone;not talking=23=doesnt talk|no conversation|silent|quiet|not speaking;yawns=20;distracted=16=not paying attention|looking around|looks at others;leaves early=13=leaves|leave early|leave
t6542~Name something you shake before using.~salad dressing=36;ketchup=23;whipped cream=18;hairspray=13;shaving cream=10
t6550~Name the place where you do most of your singing.~shower/bathroom=50;church=25;car=8;living room=5;kitchen=3;on stage=3=karaoke bar
t6551~Name a musical instrument that is too big to carry on an airplane.~tuba=31;piano=28;cello=10;harp=9;drums=8;bass=5;trombone=4;saxophone=3
t6566~Name something you might surprise your significant other with.~flowers=37=roses;jewelry=22=ring|diamond ring;dinner=15;vacation=10=trip;car=9;gifts=7=present
t6569~Name something a bride wants to be huge.~wedding=32;wedding rings=26=ring|diamond|engagement ring;wedding cake=21=cake;bouquet=12=flowers;wedding dress=9=dress
t6572~Name something a scorned woman might do to her ex-boyfriend's car.~key it/scratch it=44;flatten tires=25=slash tires|cut tires|pop tires;break windows=20=smash windows|bust windows;throw something=3=egg it|spray paint it;sugar in gas tank=3=put sugar in gas tank|sugar in tank;dent it=2=crash it|smash it
t6578~Name a brand of women's perfume.~chanel=47=chanel no 5;estee lauder=25;calvin klein=15;avon=7;victoria's secret=6
t6581~Name something you can overdo.~exercise=40=working out;eating=26=food;working=16;makeup=12=perfume;cooking=6
t6585~Name something a kid might practice kissing on.~pillows=34;hand=21=arm;dolls=18;mirror=16;teddy bears=11=stuffed animal
t6590~Name something that might set off a metal detector in an airport.~keys=34;belt buckle=23=belt;gun=15=weapon;change=9=coins;knife=7;watch=6=jewelry
t6591~Name something a car thief might see inside a car that might make him think twice about stealing it.~security alarm=39=alarm|car alarm;club=33;dog=13;stereo=5;people=2=person|baby|driver
t6597~Name something many dads teach their children how to do.~drive=38;ride a bike=30=ride a bicycle;fish=17;play sports=8=sports|play ball|throw a ball|play catch;read=4;walk=3
t6604~Name an occupation in which you're either loved or hated.~lawyer=24;teacher=22;politician=13=politics|president;police officer=12=police|cop;judge=10;actor=9=acting;athlete=6
t6606~Name something that makes noise in the kitchen.~blender=47;dishwasher=21;microwave=14;pots and pans=10;refrigerator=8
t6607~Name a root vegetable.~carrots=38;potatoes=21;beets=20;radishes=10;turnips=9
t6609~Name something that leaves a bitter taste in your mouth.~beer=47=alcohol;medicine=22;coffee=12;betrayal=11=lies;bad relationship=6=breakup
t6611~Name something you can find out about a plane flight just by looking at an airport monitor.~arrival time=38=arrival;if it is delayed=25=delay|if it is late;departure time=22=departure|time;flight number=8;gate=7=gate number
t6621~Name someone in your life who you'd hate to run into at a nude beach.~boss/coworker=42;mom/dad=33=parents|mother|father;ex=15=ex husband|ex boyfriend|ex wife;church leader=6=pastor|preacher|priest;teacher=3
t6625~Name something in your house that you need a professional to fix.~plumbing=44=pipes|sink;air conditioner=24=ac|air conditioning;electricity=15=electrical|wiring|electric;the toilet=11;the roof=6
t6627~Name something you would hate to get as a Christmas gift.~socks=27;fruit cake=18=fruitcake;coal=16;underwear=13;sweater=11=clothes|ugly sweater;vacuum=10=vacuum cleaner;appliances=5=toaster
t6635~Name a tropical fruit.~pineapples=44;mangos=22;coconut=18;kiwi=8;papaya=8
t6640~Name a reason why a restaurant might not make a customer pay for his lunch.~bugs=38=bug in food|roach|fly in food;bad service=19=poor service|slow service|rude service;awful food=16=bad food|cold food|food was bad;hair=12=hair in food;time=4=took too long|slow|took too long to get food;birthday=2;sale=2=free meal|special
t6644~Name a way kids amused themselves on road trips before there were screens in the car.~i spy=31=eye spy;singing=26=sing songs;reading=20=books|read books;coloring=10=coloring books|drawing;radio=7=music|listen to music;license plate game=6=license plates
t6647~Name a fruit that's messy when you eat it.~watermelon=45;orange=18;peach=13;mango=10;plum=5;strawberry=2
t6648~Name a place where you make sure to use your best manners.~restaurant=35;church=33;dinner table=9=dinner|dinner party;someone's home=8=in laws house|friends house|grandmas house|parents house;work=7=job interview;funeral=2
t6650~Name something that you often see on a fireplace mantel.~pictures=47=photos|family photos|picture frames;clock=31;candles=11;trophy=5;vase=2=urn;matches=2
t6655~Name a sport that doesn't include a ball.~hockey=44;swimming=36;track=8=track and field|running;wrestling=5;boxing=4
t6656~Name something adults look forward to at Christmastime.~presents=29=gifts|opening presents;food=26=eating|dinner;drinking=18=eggnog|alcohol;holidays=11=time off|days off|time off work|vacation;family=4=family time|seeing family;pudding=3;turkey=3
t6664~Name a place that is known for having great food.~italy=27;france=23;new york=19;red lobster=11;applebee's=8;olive garden=7;mcdonald's=5
t6667~Name a food item you peel.~orange=42;banana=35;potato=10;apple=8;onion=5
t6669~Name something people do when they are annoyed.~yell=43=scream;roll their eyes=18;sigh=10;frown=8;curse=7=cuss;get mad=7=get angry;walk away=7=leave
t6671~Name a part of the body that you stretch.~legs=40=hamstring;arms=32;back=13;neck=4;muscles=3
t6674~Name something that always gets on your nerves.~rude people=27=rude person;kids=24;crying babies=18;noise=16=loud noise;traffic=15
t6676~Name a gift that you'd never buy for your workplace secret Santa exchange.~underwear=36=lingerie;adult toy=33=vibrator|sex toy|condoms;car=11;jewelry=7=diamond ring;clothes=4;alcohol=3
t6678~Name a drink that quenches your thirst.~water=37;gatorade=31;soft drink=15=soda|pop;lemonade=7;iced tea=6=tea;orange juice=2
t6681~Name a type of business that is dependent on good summer weather.~amusement park=30=theme park;ice cream parlor=23=ice cream|ice cream shop|ice cream stand|ice cream truck;swimming pool=19=pool|public pool;boat rental=9=boating;the beach=8;lifeguard=7;country club=4
t6686~Name something around the house that your family members use the last of and don't replace.~toilet paper=46=tp;milk=33;tissue=7=paper towels|kleenex;toothpaste=7;soap=5
t6696~Name the first thing a millionaire might sell if they went broke.~mansion/property=42=house|home;their car/limo=28;their boat/yacht=10;jewelry/watch=7=rolex;their business=5=company;their stocks=2
t6699~Name an island nation.~australia=35;new zealand=27;fiji=21;japan=11;iceland=6
t6714~Name something imported from Germany.~beer=48;cars=31=bmw|volkswagen;clocks=8=cuckoo clocks;chocolate=5;hummel figures=3=figurines
t6716~Name a place that should never host the Winter Olympics.~florida=34;hawaii=29;jamaica=13;california=11;brazil=7;russia=6
t6717~Name something that beeps to alert you.~pager=32;alarm clock=29=alarm|clock;smoke alarm=24=smoke detector|fire alarm;cell phone=4=phone;timer=3=microwave|oven
t6722~Name something you would not want showing up at your house unexpectedly.~in-laws=28=mother in law;ex-lovers=24=ex|ex boyfriend|ex husband|ex girlfriend;police officer=23=police|cops;your parents=11=mom|mother;the boss=9;bill collector=5=landlord
t6724~Name something you would hate to happen at your wedding.~no show=34=groom doesnt show up|groom doesnt show|being stood up|groom not showing up|left at the altar;fight=19;fall=18=trip|trip and fall;rain=18=storm|bad weather;says no=6=groom says no|cold feet;an ex=5=ex shows up|ex boyfriend shows up
t6730~Name an instrument kids learn to play at school.~recorder=40;piano=14;flute=13;drums=12;trumpet=4;violin=4;guitar=4;triangle=3
t6734~Name something a criminal would ditch if the Feds were after him.~weapon=32=gun|knife;car=25;disguise/mask=18=clothes;money/loot=17=stolen goods;accomplice=3=partner
t6735~Name a tattoo that too many people have.~butterfly=28;heart=24;flower=20=rose;skull=18;cross=10
t6756~Name a way a rich person might lose all his money.~gamble=41;stock market=31=stocks;bad investment=10=investing;bankruptcy=4=bankrupt;put in an ira=3;invest in microsoft=3
t6757~Name something every student knows how to cook.~eggs=34;mac and cheese=24=macaroni and cheese|mac n cheese|macaroni;ramen=23=ramen noodles|noodles|top ramen;hot dog=12;grilled cheese=7=grilled cheese sandwich
t6767~Name one of the disadvantages of driving an SUV.~gas guzzler=44=gas|gas mileage|bad gas mileage|uses too much gas|cost of gas;overturn easily=19=roll over|rolls over easily|easy to roll over;hard to park=18=parking|harder to park|difficult to park;too big=13=size|its big|too large;blind spots=2=cant see
t6776~Name the last thing you would say to your boss if you quit your job.~goodbye=37=bye;i quit=18=you suck;i hate you=15=kiss my ass|go to hell|screw you;thank you=11;good luck=10;shove it=9=take this job and shove it|take this job
t6778~Name something for which you've gotten a traffic ticket.~speeding=50;illegal parking=18=parking|parked illegally|parking violation;running red lights=15=red light;running stop signs=7=stop sign|not stopping;illegal turn=4=u turn|illegal u turn
t6787~Name something people might regret doing to their body.~get a tattoo=41;piercing=25=body piercing|nose ring;plastic surgery=14=breast implants|boob job;smoking=13;sunbathing=7=tanning
t6799~Name an ugly dog breed.~pug=40;chinese crested=18;bulldog=12;pit bull=11;poodle=9;boxer=7
t6804~Name a reason you might paint your face.~halloween costume=50=halloween|costume;sports=25=football game|sports event|support a team;party=12=birthday party;you're a clown=8=clown;carnival=5=fair
t6807~Name something that a magician might try to escape from.~locked box=39=box|trunk;chains/handcuffs=31;water tank=12=tank|water|tank of water;straitjacket=9=straight jacket;cage/cell=5=jail
t6810~Name something people often steal from the office to use at home.~pens/pencils=50;paper=20=printer paper;stapler=6;paper clips=6;computer=4;tape=4=scotch tape;post-its=3=sticky notes|post it notes;toilet paper=3
t6812~Name something that parents would ask their kids to wear in cold weather.~coat=42=jacket;hat=24;gloves=17=mittens;boots=10;scarves=4;sweater=3=sweatshirt
t6815~Name something your doctor might tell you to do.~lose weight=46=loose weight;exercise=21=exercise more;rest=16=sleep|get more sleep;take medicine=10=medicine|take pills;go on a diet=7=eat healthy|eat better
t6816~Name something you might find in a park.~playgrounds=39=swings|slide;park benches=30=benches;trees=20;other people=6=people|children|kids;birds=5=ducks
t6849~Tell me an article of clothing worn by both men and women.~jacket=24=coat;jeans=24;t-shirt=15=shirt;hat=9;earrings=8;pants=8;belts=6
t6852~Tell me a reason why a person might be awake at 3AM.~insomnia=34=cant sleep|not able to sleep;working=29;sick=13=illness;new baby=8=crying baby|baby|baby crying;studying=6;nightmare=4=bad dream;use bathroom=3=bathroom|have to pee|have to go to the bathroom|to pee
t6854~Tell me a place you would dread being when your laxative kicks in.~work=40;church=21;school=10;car=9=driving;movies=9=movie theater;airplane=5=plane;pool=4=swimming pool
t6856~Tell me a place in the house where a nosey house guest might snoop.~bedroom doors=47=bedroom;medicine cabinet=36=bathroom|bathroom cabinet;fridge/pantry=7=refrigerator;closets=5;basement=3
t6857~Tell me a noise that birds make.~chirp/cheep=38=sing;tweet=30;caw caw=14=caw;squawk=6=screech;cluck=5
t6858~Tell me something you're likely to find at a hotel continental breakfast.~eggs=44;cereal=18;muffins=10=danish|donuts;coffee=9;bagels=9;toast=8
t6859~Tell me a food that goes great with beer.~pizza=40;nuts=22=peanuts;pretzels=17;chips=14;chicken wings=4=wings|hot wings
t6860~Tell me something you watch for out of your plane window.~clouds=41;lightning=39=storm;bodies of water=6=water|ocean|lake;other planes=5=another plane|planes|airplanes;houses=4=cities|buildings;birds=3
t6862~Tell me a reason you like to shop online.~easy=35=convenience|convenient;cheaper=27=cheap prices|better prices|sales|better deals;no lines=18=no crowds;faster=10=quick|saves time;stay at home=6=dont have to leave home|dont have to leave house|from home
t6864~Tell me a critter you'd only eat if you were stranded in the woods for weeks.~squirrel=42;ants/bugs=15=insects|crickets;worms=14;rat/mouse=12;rabbit=9;raccoon=5
t6865~Tell me something that responsible adults do on a regular basis.~work=34;pay bills=25=bills;cook=13=cook dinner;clean/laundry=13=clean house|shower;doctor/dentist=7;oil change=6=change oil
t6866~Tell me something a cab driver gets sick of his passengers doing.~talking=43=talking to him|talking on phone|complaining;no tip=24=not tipping|not paying|bad tips;giving orders=9=backseat driving|telling him how to drive;eating=7=eating in cab;drunk/sick=6=throwing up|vomiting|puking;kissing=4=kissing in back seat|making out|having sex;leaving things=3=leaving stuff|leaving things behind
t6874~Tell me something you should never do in a crowded movie theater.~talk=35=yell|talk loud|scream;fart=23=pass gas;yell "fire"=19=scream fire;talk on the phone=18=use cell phone|use phone|answer phone|talk on cell phone;make out=5=kiss|have sex
t6879~Tell me something most men think they can't live without.~sex/women=52=girlfriend|wife;television/remote=13=tv|remote control;money=11;car=8;sports=6=football;food=5=beer|steak
t6887~Tell me someplace where a fight might break out.~bar=51;school yard=19=school|playground;hockey=9=hockey game|football game|sports event;alley=9=street;bus stop=2;prison=2=jail
t6890~Tell me something you get when you join the army.~uniform=39;guns=19=rifle;combat boots=18=boots;haircut=17=crew cut|buzz cut;dog tags=7
t6892~Tell me something you would trade in for a better one if you could.~car=50;house=20=home;spouse=15=husband|wife;dog=10;children=5=kids
t6894~Tell me something you know about Romeo and Juliet.~forbidden love=37=lovers|in love|love story;they died=35=they die|both died|suicide|killed themselves;they were young=11=young|teenagers;written by shakespeare=9=shakespeare|written by william shakespeare;it's a tragedy=7=tragic
t6896~Tell me something about Cupid.~bow and arrow=49=bow|arrow|shoots arrows|shoots people with arrows;love=29=makes people fall in love|love god|god of love;little=7=baby|small|tiny|wears diaper;fictitious=6=not real|fake|fictional;valentine's icon=4=valentines day|valentines
t6901~Tell me the age when a person falls in love the first time.~sixteen=36=16;fifteen=14=15;thirteen=14=13;twelve=11;fourteen=10=14;seventeen=4=17;six=3
t6902~Tell me something that you'd never consider eating without salt.~french fries=36=fries;popcorn=24;eggs=16;corn=11=corn on the cob;meat=5=steak;watermelon=4
t6908~Tell me an animal that might ruin a farmer's crop.~rabbit=35;crows=30=birds;deer=19;gophers=9=groundhog|moles;pigs=7
t6914~Which traditional dish would you prepare for somebody learning about American culture?~hamburger=39=cheeseburger;fried chicken=20=chicken;pizza=17;hot dog=13;apple pie=8
t6915~Which piece of playground equipment has probably resulted in the most injuries?~swings=36;jungle gym=30=monkey bars;slide=23;seesaw=4=teeter totter;merry go round=4
t6918~Who or what might you give a nickname to?~pet=34=dog|cat;friend=26;child=23=baby|son|daughter|kids;partner=12=boyfriend|husband|spouse|girlfriend;car=3
t6920~What might you find in your food that belongs to the cook?~hair=46;ring=23=jewelry;fingernail=17;bandage=5=band aid;tooth=3
t6921~Which terms for weather phenomena could a roller coaster be named after?~tornado=32;hurricane=29;twister=20;thunder=6=thunderstorm|lightning;cyclone=5;tsunami=3;typhoon=3
t6924~What item that you wear year-round gets exceptionally gaudy during the holidays?~sweater=32=christmas sweater;hat=28;socks=21;earrings=11=jewelry;tie/scarf=5
t6925~What might a shopaholic do at the store to prevent overspending?~leave store=32=leave|walk out|not go|walk away;carry no money=26=leave wallet at home|leave money at home|bring little money|leave credit cards at home;cash not credit=26=bring cash only|use cash|pay cash|only use cash|cash only;set a budget=6=budget|make a list|stick to a list;use coupons=6=coupons
t6928~What places are most likely to get tagged with graffiti?~subway station=26=subway;overpass=23=bridges|underpass;trains=22=train cars|subway cars;buildings=18=walls|schools|brick walls;billboards=4=signs;bathrooms=3=bathroom stalls|public bathrooms;parks=3
t6935~Which sports are you most likely to break an arm playing?~american football=43=football;hockey=17;wrestling=14;baseball=14;basketball=5;skiing=3;rugby=3
t6939~What might a child bring to summer camp in case they get homesick?~family photo=36=pictures|photo|picture of family;teddy bear=28=stuffed animal;blanket=23;pillow=6;cell phone=4=phone
t6940~What might a girl wear for the first time to her junior high dance?~formal dress=39=dress|gown;high heels=26=heels;makeup=17=lipstick;corsage=11;bra=4=strapless bra
t6944~What might you put in the yard if you had nosey neighbors?~fence=51=tall fence|privacy fence;dog=27=guard dog|big dog;camera=5=security camera;trees=4;trespassing sign=4=no trespassing sign|keep out sign|beware of dog sign|sign;bushes=3=hedges;sprinkler=3
t6946~What might a flower gardener name his daughter?~rose=39;daisy=33;lily=17;iris=5;violet=5
t6950~What brand of candy bar would make for an unflattering nickname?~snickers=41;butterfingers=22;chunky=13=chunky monkey;mars=8=mars bar;mounds=7;hershey=7
t6956~Why might someone refuse to use a swimming pool?~dirty water=38=dirty|pee in it;can't swim=35=dont know how to swim;cold=11=water is cold|too cold|cold water;kids in it=5=children;chlorine=3;crowded=3=too crowded
t6960~What is the most used room in most homes?~bathroom=30=toilet;living room=27=livingroom;kitchen=25;bedroom=14;family room=3=den
t6966~What animals might you see if you go on an African safari?~lion=29;elephant=25;giraffe=21;tiger=10;zebra=10;monkey=3
t6967~What is something your spouse does to prevent you from sleeping?~snore=45;talk=30;snuggle=17=cuddle|touch you;watch tv=4=tv;toss and turn=3=moves|move around|kick|steal covers
t6982~When you get to a party, name something you can't wait to do.~drink=34=drink alcohol|have a drink|get drunk;dance=25;eat=22=food;socialize/mingle=12=see friends|talk to people|talk|meet people;leave=4=go home
t6984~Without seeing the cat, name a way you can tell a person owns a cat just by looking around their house.~cat hair=32=hair|hair everywhere|cat fur|fur;litter box=25=cat litter|litter;bad smell=17=smell|odor;cat toys=16=toys;torn furniture=3=scratched furniture|scratch marks|furniture scratched|scratching post;cat food=3=cat bowl|food bowl|cat dish
t6992~We surveyed 100 women. Tell me the sexiest part of Brad Pitt.~his bod=43=body|abs|chest|butt;his eyes=33;his smile=14;his hair=7;his jaw=2=face
t6996~When you were a kid, what would happen if you brought home a bad report card?~grounded=51;got lectured=13=lectured|yelled at|parents mad|parents would yell;spanking=12=beaten|get beat|a whipping;nothing=9;punished=6=punishment|get in trouble|no tv;made to study=2=study more|tutoring
t7007~When you count your blessings, name a blessing you count.~being alive=38=life|living;family=27=children|kids|husband;good health=21=health;god's goodness=3=god|gods love|jesus;food on table=3=food;my home=2=house|shelter|roof over my head
t7012~Which job would a boy love for his dad to have on take-your-child-to-work day?~cop=39=police officer|police man|policeman;firefighter=23=fireman;astronaut=19;pilot=10;pro athlete=5=baseball player|athlete|football player
t7014~While driving, name something you rubberneck to look at.~accident=35=wrecks|car accident|car wreck;sexy man/woman=31=sexy woman|hot girl|pretty girl|hot guy;hot cars=13=cars|nice car|fancy car;stores/sales=6=shops;nice house=4=houses;billboard/sign=4
t7038~After a cop pulls you over, what might you do to try to avoid getting a ticket?~cry=28;flirt=26=flirt with him|show cleavage;lie=18=make up an excuse|make excuses;smile=8;be nice=8=be polite|act nice;beg=6=beg him|plead;apologize=3=say sorry|say youre sorry
t7039~At the grocery store, name something a kid is told not to do.~run ahead=42=run|run around;touch anything=24=touch things|touch|touch things on shelves;steal=14=dont steal;scream/cry=9=yell|throw a fit|whine;beg for junk food=4=ask for candy|ask for things|beg|beg for candy;eat food=4=eat|open food
t7045~Name a movie that starred Mel Gibson.~lethal weapon=39=lethal weapon 2;braveheart=28;mad max=10;what women want=7;signs=3;payback=3;patriot=3;ransom=3
t7070~Complete this sentence: I'd never date someone who had bad...~breath=42=teeth;hair=27;manners=12;attitude=8;hygiene=5=body odor|smell;credit=4=credit score
t7077~Gray hair on older men is distinguished. What happens to aging men that isn't distinguished?~wrinkles=43;baldness=23=bald|bald spot|hair loss|losing hair;gain weight=18=beer belly|weight gain|pot belly|big belly|belly;nose/ear hair=5=nose hair|hairy ears|hair in ears;lose teeth=4=no teeth|false teeth;lose hearing=3=hearing loss|going deaf
t7081~Give me a word or phrase containing the word "chip."~chocolate chip=31=chocolate chip cookie;chip off the old block=20;potato chip=20;chip dip=7;chip on shoulder=6;chipmunk=3;poker chip=3;computer chip=2
t7082~Give me one of the 10 commandments.~shall not kill=36=thou shall not kill|dont kill|thou shalt not kill;shall not steal=36=thou shall not steal|dont steal|thou shalt not steal;honor mom and dad=14=honor thy father and mother|honor your parents|honor thy mother and father|honor your father and mother;shall not lie=5=dont lie|thou shall not lie|bear false witness|thou shall not bear false witness;no adultery=3=dont commit adultery|thou shall not commit adultery|adultery;shall not covet=2=thou shall not covet|dont covet thy neighbors wife|thou shall not covet thy neighbors wife|dont covet
t7091~Instead of a veil, what would you be surprised to see on a bride's head?~crown=45=tiara;beanie=28;baseball cap=9=ball cap|hat;cowboy hat=8;helmet=7
t7096~In movie endings, name a place the main character goes to catch her crush before it's too late.~airport=51;wedding/church=22=altar;train station/bus depot=12=bus station|bus stop|train;beach=7;bridge=4;park=3
t7098~If you elope to Las Vegas, name something you might not have at your wedding.~guests=42=family|friends|parents;cake=18=wedding cake;wedding dress=13=dress|white dress;bridal party=9=bridesmaids|best man|maid of honor;flowers=7;clergy=4=preacher|priest|minister|pastor
t7101~In the store, name a product that you might choose because it's soft.~toilet paper=35;bread=23;pillow=17;blanket=14;towel=4;shirt=3=clothes|sweater
t7104~If you were going rock climbing, name something you'd want to bring with you.~rope=42;food=16;water=14=water bottle;boots=12=shoes|climbing shoes|good shoes;first aid=7=first aid kit;cell phone=5=phone;chalk=4
t7105~If you were filling in for Santa, name something you'd have to learn how to do.~say ho ho ho=42=ho ho ho|ho ho|laugh|be jolly;drive a sleigh=21=fly sleigh;climb down the chimney=11=go down chimney|slide down chimney;make a list=8=make a list and check it twice|make toys;work with reindeer=7=reindeer|feed reindeer|ride reindeer;wear his suit=4=wear red suit|dress up
t7109~If you had to spend the night in your garage, name a critter that you'd dread an encounter with.~rat/mouse=27;snake=18;skunk=17;raccoon=14=racoon;spider=9;cockroach=8=roach;bat=4
t7142~Name a fruit people put in cakes.~strawberries=33;pineapple=27;bananas=14;apples=12;lemon=4;cherries=3;peaches=3
t7146~Name someone who might make a speech at a wedding.~best man=43;parent=28=dad|father|father of the bride|mom;bridesmaid=14=maid of honor;bride/groom=9;clergy member=5=priest|pastor|minister|preacher
t7147~Name a product door-to-door salesmen used to sell.~vacuum cleaner=46=vacuum;cosmetics=28=makeup|avon|mary kay;encyclopedia=11=books;bible=5;knives=4
t7151~Name a word or short phrase that begins with the word "high."~high school=30;high five=24;high roller=15;high noon=14;highway=9;high heels=5
t7152~Name something a goldfish might complain about.~dirty water=40=dirty bowl|dirty tank;no food=37=food|hungry|not being fed;bowl too small=10=small bowl|too small|small tank|bowl size|no space;not enough water=3=no water|lack of water;beat up by other fish=3=other fish
t7155~Name something that causes your spouse to snore worse than usual.~cold/allergies=40=being sick|stuffy nose;alcohol=28=drinking|being drunk;exhaustion=21=tired|overtired;sleeping on back=6=laying on back|back sleeping|sleeping position;stress=4
t7160~Name a place where a child makes friends.~school/childcare=42=daycare|preschool;playground=31=park;sports team=8=sports|soccer;neighborhood=6=neighbors house;place of worship=5=church|sunday school;camp=5=summer camp
t7166~Name a term for someone who thinks very highly of himself.~conceited=27;arrogant=19;cocky=17;stuck up=15;snob=9;vain=5=narcissist;egotistical=5=egotistic|egomaniac|big head
t7167~Name an organ people might have removed.~kidney=43;appendix=26;gall bladder=12;lung=8;spleen=5
t7169~Name something a husband might forget to take to the hospital when his wife is having a baby.~suitcase=43=bag|overnight bag|luggage;wife=19;extra clothes=18=clothes;baby bag=5=diaper bag;flowers=4;car seat=4
t7170~Name the most expensive sport for kids to participate in.~football=34;golf=19;baseball=12;hockey=12=ice hockey;cheerleading=8=cheer;horseback riding=5=horse riding|polo;gymnastics=3
t7172~Name something a teacher might use to help them teach their class.~books=28=textbook;computer=23;chalkboard=13=blackboard|chalk;maps=13;videos=11=movies|tv;newspaper=5
t7179~Name something that's expensive to replace if you lose it.~jewelry=44=ring|wedding ring|diamond ring;watch=20;cell phone=17=phone;house=7=home;pair of glasses=6=glasses
t7180~Name something your spouse might get mad at you for doing too much.~talking=27;shopping/spending=21;drinking=18;sleeping=16;spending money=9;watching tv=6=tv|watching television
t7182~Name something that a child often loses.~teeth=35=baby teeth;toys=34;money=13=lunch money;homework=7;gloves=4=mittens;jacket=3=coat;temper=3
t7185~Name a reason why a person would say they had a horrible cab driver.~got lost=27=getting lost|didnt know where he was going|wrong way|wrong directions|no sense of direction;too fast=25=drives too fast|speeding|drove fast;accident=21=crash|got in accident;too slow=9=drove too slow;expensive=7=overcharged|cost too much|too expensive;smelly=5=smell|smelled bad
t7186~Name something people turn on just before they get in bed.~alarm=50=alarm clock;tv=24=television;lamp=12=light|nightlight;radio=7=music;electric blanket=4=heating blanket
t7187~Name an act of high school rebellion that you can't imagine a kindergartener doing.~smoking=39;fighting=21;alcohol/drugs=17=drinking;skipping school=14=cutting class|skipping class|ditching school;swearing=5=cussing|cursing;breaking curfew=3=staying out late|sneaking out
t7190~Name something you might have to put up with at an outdoor cafe that you wouldn't when eating indoors.~bugs=31=flies|bees|insects;wind=21=windy;cold weather=16=weather|cold;sun=15=sunlight|heat|hot weather;rain=12
t7191~Name an animal you would find in the ocean but not in a pond.~shark=44;whale=24;dolphin=16;octopus=7=squid|jellyfish;seal=6
t7196~Name something people do while telling a lie that gives them away.~no eye contact=38=look away|not make eye contact|avoid eye contact|dont look at you|look down;stutter=25;sweating=15;smile/nervous laugh=11=laugh|smirk;red face=5=blush|turn red
t7209~Name something you need in order to make a garden.~seeds=35;soil=28=dirt;water=15;hoe=7;shovel=5;plot of land=3=land|yard|plot
t7210~Name a rule a parent might have for when their child goes swimming.~no diving=33=dont dive;no running=29=dont run;lifejacket/floaties=14=wear a life jacket|wear floaties;wait an hour after eating=8=no swimming after eating|dont swim after eating|wait 30 minutes after eating|dont eat before swimming|wait 30 minutes;no deep water=8=dont go in deep end|no deep end|stay in shallow end;stay supervised=7=supervision|adult supervision|never swim alone|dont swim alone|have a buddy
t7214~Name something Snow White and Cinderella have in common.~a prince=31=prince charming|they marry a prince;evil stepmothers=21=wicked stepmother|step mother|mean step mother;fairy tales=18=fairytales;beauty=7=beautiful|theyre beautiful;women=6=girls|female;princesses=5;cartoons=4=disney|disney characters|disney movies
t7224~Name something you'd see at a gas station.~gas pumps=41=pumps|gas;cars=23;drinks=14=soda|snacks;oil=7;people=6;lottery tickets=5=lottery;air pump=4=air
t7225~Name something men do in the bathroom that really ticks women off.~leave seat up=34=leave the toilet seat up|not put seat down|toilet seat up;pee on seat=26=miss the toilet|pee on toilet seat|pee on floor;don't clean sink=21=hair in sink|shave|leave hair in sink|leave whiskers in sink|mess;cut their hair=5=trim hair|trim beard;leave underwear=4=leave clothes on floor|leave towels on floor|leave dirty clothes on floor;read=3=read a newspaper|read magazines
t7226~Name something celebrities do when their children are born that most of us don't do.~sell pictures=31=sell baby pictures|sell photos|pictures in magazine|magazine covers;hide them=21=hide baby|keep them hidden|hide baby from press|hide from paparazzi;big party=20=throw a party|party;weird names=15=strange names|name them weird names|give them weird names|give weird names;hire nanny=4=get a nanny;give interview=3=interviews
t7228~Name an activity that involves a paddle.~ping pong=36=table tennis;rowing=34=canoeing|kayaking|boating;paddle ball=19;racquetball=4=tennis;cricket=3;frat initiation=2=spanking|hazing
t7231~Name a superhero who doesn't fly.~spider man=41;batman=38;flash=10;incredible hulk=3=hulk;robin=2;wonder woman=2
t7238~Name something a caveman might do to impress a cavewoman.~kill dinosaur=36=kill animal|hunt|club an animal;beat his chest=21=pound chest;make fire=14=start fire|build a fire;bring her meat=14=bring food;pull her by the hair=9=pull her hair|drag her by hair|hit her over the head
t7244~Name something people do while they're gambling.~drink=38;lose money=28=lose;smoke=14;play cards=8=cards;scream=7=yell;sweat=5=cross fingers
t7247~Name someone famous who plays the piano.~sir elton john=35=elton john;stevie wonder=19;liberace=13;ray charles=12;beethoven=9;billy joel=5
t7251~Name something people are said to "break."~legs=27=bones|arm;hearts=25;glass=18=dishes;promise=14;rules=7=laws;the bank=5;habits=3
t7254~Name something a zombie might see a doctor about.~green skin=31=skin|skin problems;no pulse=26=no heartbeat|being dead;insomnia=15=cant sleep;bloody sores=10=sores|bleeding|wounds|blood;falling apart=7=body parts falling off|limbs falling off|missing limb|losing limbs;odd appetite=7=hunger|always hungry|stomach ache|eating brains
t7255~Name something you'd probably see at a construction site.~men=28=workers|construction workers;hard hats=16=helmets;tractors=13=backhoe;big trucks=12=trucks|dump truck|crane;bulldozer=9;hammers=9=tools;wood=7=lumber
t7256~Name a part of the house where you're most likely to set a mousetrap.~kitchen=48;basement=25;garage=11;dining room=7;bedroom=5;bathroom=4
t7258~Name something you do at an office holiday party.~drink=44=get drunk;eat=21;talk=11=mingle|gossip;exchange gifts=10=give gifts|secret santa|open presents;dance=7;sing=2=karaoke
t7259~Name something kids are afraid to get from their teacher.~bad grade=43=an f;detention=25;homework=17;test=6=pop quiz;letter sent home=6=note home|letter home|call home|letter to parents|note to parents
t7262~Name someone who might work at a mansion.~maid=45=house keeper;butler=37;cook=5=chef;gardener=5;chauffeur=2=limo driver|driver
t7264~Name something you use in the bathtub, that you'd look silly bringing into a jacuzzi.~bar of soap=34=soap;wash cloth/loofah=28=sponge;bubble bath/salts=13=bubbles|bath salts;shampoo=11=conditioner;rubber ducky=8=rubber duck;razor=3
t7265~Name a reason you might suspect you're becoming a Martian.~turning green=39=green skin|skin turns green|im green;ears grow=35=big ears|ears;growing antennas=8=antennas;eyes get bigger=6=big eyes|eyes;glowing=4;can't speak=2=speak alien|strange language|talk funny
t7268~Name something that goes well with a juicy steak.~baked potato=41=potato;salad=12;fries=10=french fries;wine=10;beer=9;steak sauce=8=a1|a1 sauce;mushrooms=7
t7269~Name a fast food restaurant people would recognize by their sign.~mcdonald's=39;burger king=25;taco bell=14;kfc=11=kentucky fried chicken;pizza hut=5
t7271~Name a souvenir people collect that has a city's name on it.~spoon=20;shirt=19=t shirt;key chain=18;coffee cups=11=mug|coffee mug|cup;glasses=10=shot glass;plates=10;ashtray=8
t7272~Name something a teen can do for longer amounts of time than their parents.~sleep=28;exercise=26=run;talk on the phone=16=talk on the telephone;stay up=12=stay awake|stay up late|party;watch tv=10=tv;play video games=4=video games|play games
t7274~Name a good gift for a lifeguard.~sunscreen=34=sunblock|suntan lotion;bathing suit=32=swimsuit|bikini|swim trunks;whistle=12;sunglasses=9;bullhorn=4=megaphone;life preserver=3=float|life jacket
t7275~Name something people do to make their breath smell good.~brush teeth=44=brush;mints/gum=30=chew gum|eat a mint|breath mints;mouthwash=13=use mouthwash|gargle;floss=4;breath spray=3=breath strips
t7277~Name a reason why a student might be moved to the front of the class.~poor vision=46=cant see|bad eyesight|bad vision|to see better|cant see the board;in trouble=23=trouble maker|misbehaving|bad behavior|talking|being bad;teacher's pet=23;hear better=5=cant hear|hard of hearing;attractive teacher=3=likes the teacher|crush on teacher
t7279~Name something you would change if you could in your life.~job=36=career;salary=21=money|income;weight=14;age=13;looks=7=appearance|hair|nose;name=3;marriage=3=husband|spouse
t7280~Name something a magician might make disappear.~rabbit=43=bunny;assistant/spectator=36=person|woman|lady;bird=7=dove;money=4=coin;flowers=3;her/himself=3=herself
t7288~Name something a kid's moustache is often made of.~milk=43=milk mustache;fake hair=21=hair|fur;marker/pen=14=ink;plastic=7;kool-aid=5=juice;ketchup=3
t7289~Name something that can make you look older than your age.~makeup=33=too much makeup;wrinkles=30;hair style/color=17=gray hair|hair|hair color;smoking=8=cigarettes;clothes=5;sun=3=tanning|sun damage;facial hair=3=beard|mustache
t7290~Name something that every movie theater, fancy or not, has.~concession stand=36=popcorn|snack bar|concessions|food;seats=25=chairs;screen=22=big screen|movie screen;bathroom=6=restrooms;movies=6=films;customers=3=people
t7295~Name something in your house that you'd hate to find wasn't working.~tv=41=television;refrigerator=14=fridge;toilet=12=bathroom;stove=9=oven;computer=8;washing machine=7=washer;phone=6
t7299~Name something you might see at a high school homecoming.~queen=26=homecoming queen;balloons=17;float=14=parade;football game=11=football|football players;dresses=11;limos=10;king=7=homecoming king
t7300~Name something you would hate to go on a road trip without.~map/gps=35;money=26;snacks=18=food;change of clothes=6=clothes|clean underwear;cell phone=5=phone;family/friends=4;music=4=radio|ipod
t7307~Name something people want for Christmas, that can't be put in a box.~car=47;love=13=family|happiness;bike=13=bicycle;pet=12=dog|puppy;house=6=home;world peace=5=peace
t7308~Name something you'd find on a cruise ship, but not on a regular boat.~pool=32=swimming pool;bar/restaurant=24=buffet;casino=18;beds=8=bedrooms|rooms;entertainment=7=shows|dancing|entertainers;staff=4=maids|crew|waiters
t7311~Name something a woman might wish her husband had more of.~money=41;hair=28;time=7;muscles=5;love=5=romance;energy=3=stamina;patience=3
t7312~Name a reason why someone might miss their exit while driving on a freeway.~not paying attention=33=distracted|daydreaming;busy talking=26=talking;cell phone=16=on the phone|talking on phone|texting|talking on cell phone;speeding=8=driving too fast|going too fast;radio is on=6=singing|listening to music;in the wrong lane=5=cant get over;weather=4=fog|rain
t7315~Name something a person on a diet might eat for breakfast.~fruit=33=grapefruit|banana;yogurt=26;dry toast=12=toast;cereal=11=oatmeal|special k;slim fast=8=shake|protein shake;bran muffins=6=muffin;breakfast bar=4=granola bar
t7316~Name an article of clothing that makes you feel like you can't move.~coat=30=jacket|winter coat;jeans=29=tight jeans|pants;girdle=20=corset;tights=10=leggings|pantyhose;snowsuit=7
t7319~Name something you can do on even the oldest of computers.~word processing=36=typing;e mail=20;print=16;play solitaire=14=solitaire|play games|games;use calculator=11=calculator|math
t7321~Name a type of crisis that usually happens at least once in an action movie.~violent crime=38=murder|shooting|robbery|crime|death;explosion/fire=20=bomb;kidnapping=16=hostage;car crash/chase=13=car chase|car wreck|car accident;fight=8=gun fight
t7322~Name something a grown man might be embarrassed to admit that he collects.~dolls=33=barbies|barbie dolls;stamps=30;action figures=18;baseball cards=9=cards;comic books=6=comics;stuffed animals=3=teddy bears
t7324~Name something a teenager couldn't live without.~cell phone=49=phone;computer=13=internet;car=12;music=9=ipod;tv=7=television;money=6;clothes=3
t7325~Name an activity some men do with their buddies where wives aren't invited.~play poker=35=poker|poker night;go to bar=30=drinking|strip club;watch sports=12=football|watch football|sports;golf outing=11=golf;bachelor party=6
t7326~Name something fierce animals have that makes them threatening.~sharp teeth=50=teeth|fangs|big teeth;claws=18=sharp claws;roar=14=growl;horns=5;venom=5=poison
t7328~Name a movie that wasn't nearly as good as the book.~harry potter=47;twilight=12;the shining=11;lord of the rings=10;color purple=9;gone with the wind=7;hitchhiker's guide=4=hitchhikers guide to the galaxy
t7336~Name something a bank robber wants to get rid of quickly, so it isn't used as evidence.~weapon=32=gun;mask=29=ski mask|clothes;car=15=get away car|getaway car;bags of money=13=bag|money|money bag;gloves=8
t7338~Name something you try to get rid of that always seems to come back.~pimple=26=acne|zits;men=18=ex boyfriend|ex;bugs=16=ants|roaches|fleas;cold=12=cold sore;boomerang=10;bad headache=8=headache;bad habit=6
t7340~Name something you'd expect to see in a boardroom meeting.~conference table=29=table|big table;executives=26=ceo|boss|businessmen|suits|people;office chairs=17=chairs;charts/presentation=12=power point|graphs;coffee/donuts=9=water;computers/phones=4=laptops|projector
t7345~Name a fictional character with two identities.~superman=35=clark kent;jekyll & hyde=33=dr jekyll and mr hyde|dr jekyll|jekyll;batman=17;spiderman=5;hulk=3=incredible hulk
t7346~Name something a telemarketer tries to sell you.~insurance=37=life insurance;books=26=magazines;timeshare=14=time shares;vacations=10=trip;phone services=7=long distance;credit card=6
t7347~Name something some women spend a lot of money on just to look good.~makeup=47=cosmetics;hair=24=hair products;clothes=12=shoes;nails=5=manicure;plastic surgery=3=breast implants|botox;gym=2=gym membership
t7349~Name something a drive-thru worker might forget to give you that would be annoying.~straw=26;change=20;napkins=19;ketchup=13=sauce|condiments;food=11=fries;drink=7=soda;receipt=3
t7352~Name something that happens to most people but not to Santa Claus.~death=41=dying;get old=33=aging|getting old|grow old;traffic problems=11=traffic;weight loss=5=dieting|lose weight;taxation=3=taxes
t7356~Name a place that you wouldn't want to go after having a few too many drinks.~place of worship=32=church;work=26=job;police station=13=jail;home=10=home to wife;parents' house=6=moms house;in-laws' house=3=in laws;court=3
t7359~Name something you shouldn't do after getting a manicure.~wash hands=30=shower;wash dishes=19=do dishes;drive=17;touch anything=17=touch things;eat=15=eat with hands
t7362~Name an animal with sharp teeth.~shark=36;tiger=20;lion=18;dog=11;bear=7;wolf=4;cat=3
t7364~Name a job where you might have your name on the front of your shirt.~food server=31=waitress|waiter|server;salesperson=25=cashier|walmart|sales clerk;doctor=15;mechanic=13=car mechanic;nurse=8;police officer=5=police
t7365~Name something you put on a Chicago-style hot dog.~mustard=32;relish=18=pickle;onion=16;tomato=14;sauerkraut=8;cheese=6
t7368~Name a place in their home that people hide money.~under mattress=49=mattress|under the bed;dresser drawer=24=drawer|dresser|sock drawer;cookie jar=9;closet=7;freezer=5=fridge
t7372~Name something in a person's house a burglar wouldn't want to steal.~pet=31=dog;food=21;underwear=19=dirty underwear;laundry=16=dirty laundry|dirty clothes;trash=11=garbage
t7374~Name something that farmers 100 years ago did by hand, but now do with machines.~plow the field=36=plow;plant seeds=24=planting|sow seeds|plant crops;milk cows=23=milk;harvest crops=11=harvest|pick crops|pick cotton;water crops=5=watering|irrigate
t7376~Name an animal that a person can be referred to as.~dog=49;pig=24;tiger=6;bear=5;fox=4;cow=3;kitten=3=cat|cougar
t7380~Name a part on a car most people would replace themselves.~tire=23;lightbulb=19=headlight|lights;windshield wipers=18=wipers|wiper blades;spark plugs=11;battery=11;air filter=11=filter|oil filter
t7382~Name something that you might find around a pool.~lounge chair=36=chairs;puddles=15=water;towels=14;swimmers=12=people|kids;fence=8;lifeguard=8;diving board=3=divingboard
t7385~Name something a patient in a hospital might have trouble doing on his own.~bathroom=35=use bathroom|pee;walking=21;bathing=13=shower|take a shower;get out of bed=11=getting out of bed|getting up;eating=10;breathing=4
t7390~Name something kids get in trouble for throwing.~food=25=throwing food;football/baseball=18=ball;snowballs=16;stones=16=rocks;tantrum=12=fit;spitballs=11=paper
t7391~Name something in cars now that you can't believe people once went without.~stereo=41=radio|cd player;gps=28;air conditioning=17=ac|air conditioner|heater;seat belts=8;air bags=3
t7392~Name a drink that you might stir.~coffee=50=iced coffee;tea=17=iced tea;martini=12;chocolate milk=8=chocolate|hot chocolate;kool-aid=7=lemonade
t7397~Name a popular children's food that's sold in cups.~jell o=44=pudding;ice cream=31;fruit=9=fruit cocktail;yogurt=8;applesauce=3=apple sauce;mac & cheese=3=macaroni and cheese
t7399~Name something that you can tell is fake in a cheesy movie.~blood=50=fake blood;love scenes=13=love|kissing|sex;scenery=12=background;acting=10=actors|crying;monsters=6=aliens;fight scenes=5=fighting|punches
t7404~Name something dogs are trained to find.~illegal substance=47=drugs|bombs;criminals=18;bones=15;missing people=11=people|missing person|dead bodies;birds=3=ducks
t7406~Name something romantic you hope to still do with your partner when you're old.~kiss=30;hold hands=27;intimacy=22=sex|make love|have sex;dance=9;go on dates=6=romantic dinner;take walks=4=walks|walk on the beach|long walks
t7407~Name something you're likely to find at a fall harvest fair.~pumpkins=39;corn=20;leaves=18;apples=12;people=5;hay rides=3=hayride|hay
t7409~Name a type of party that's bound to get a little out of hand.~bachelor(ette) party=36=bachelor party|bachelor;college/frat party=24=college party|fraternity party|keg party;house party=14;new year's eve=10=new years|new years eve party;halloween/costume=8=halloween party|costume party
t7414~Name someone Big Bird might invite to his birthday party.~snuffleupagus=19=snuffy|mr snuffleupagus;oscar the grouch=18=oscar;elmo=18;cookie monster=13;kermit the frog=9=kermit;ernie=9=bert and ernie;gordon=7
t7419~Name someone in your life who you hope never writes a tell-all book.~parent=43=mother|mom|father|dad;significant other=18=husband|wife|spouse|boyfriend;ex=17=ex husband|ex boyfriend|ex wife;best friend=10=friend;sibling=8=brother|sister;son/daughter=3=children|kids
t7420~Name a position played in a baseball game.~pitcher=27;catcher=24;shortstop=20;first base=10=first baseman|1st base|second base;batter=9=hitter;outfield=7=outfielder|left field
t7421~Name a place that, once you enter, it's hard to leave.~bar=32;mall=19=store;jail=17=prison;casino=16;church=8;party=4
t7422~Name an occasion where parents force their child to wear a certain outfit.~wedding=26;easter=23;halloween=20;church=15=sunday;christmas=9=christmas pictures;school picture day=4=picture day|school pictures
t7427~Name someone you might call if you thought your house was haunted.~priest=50;exorcist=17;ghostbusters=16=ghost hunters;psychic=9=medium;movers=2=realtor;police=2=911
t7432~Name a movie character you would hate to be stuck with in a broken elevator.~freddy krueger=24=freddy;hannibal lecter=19=hannibal;jason=18=jason voorhees;dracula=12=vampire;daffy duck=10;darth vader=8;pee wee herman=7=pee wee
t7437~Name something that can go wrong during a first kiss with someone.~bad breath=35=their breath;miss their mouth=16=miss|miss lips;bump nose/head=12=bump heads|hit heads|bump teeth|hit nose;cough=8;sneeze=8;burp=8=fart;bite lip=7=bite tongue
t7438~Name something a baby learns to do even before it can talk.~crawl=43;walk=24;eating junk=12=eat|put things in mouth;cry=10;smile=4=laugh
t7439~Name a character in The Wizard of Oz that would require the most elaborate costume.~tin man=41;lion=29=cowardly lion;scarecrow=11;wicked witch=8=witch;dorothy=7
t7441~Name a dessert you might not serve at a fancy dinner party.~ice cream=44;jell o=23=pudding;cookies=15=oreos;brownies=6;pie=4;cupcakes=4;donuts=3
t7445~Name something a child might sleep with.~teddy bear=39=stuffed animal|teddy;blanket=31=blankie;pillow=10;parents=7=mom;doll=5;night light=4;pacifier=3
t7450~Name a characteristic of a pub that you wouldn't want for your home.~drunk people=35=drunks;smoke=30=smoky|smoke smell;loud=16=noise|loudness|noisy|loud music;dark=7;fights=6=bar fights;crowded=3=strangers
t7451~Name a reason why a child might not want long hair.~hot=38=too hot|gets hot;tangles=24=knots|combing it|brushing it;looks like a girl=19=hes a boy|theyre a boy;hard to wash=7=washing it|hard to take care of;in their eyes=7=gets in eyes|cant see
t7457~Name something you can test in the store before buying it.~perfume=38=cologne;tv=26=television;clothes/shoes=12=pants;computer=11=laptop;cd=8=music|cds
t7459~Name a food parents are afraid to give their children due to its messiness.~pasta=38=spaghetti;ice cream=28;chocolate/desserts=22=cake;sloppy joe=5;pizza=4
t7460~Name a reason why a boss calls an employee into his office.~getting let go=44=being fired|getting fired|to fire them|to fire him|laid off;promotion/raise=34;lateness=13=being late;warning/reprimand=4=bad performance|poor performance|in trouble;have a meeting=3=meeting|to talk
t7461~Name a button you'd find on a video camera.~record=31=rec;play=22;power=12=on|off;pause=11;rewind=10;eject=7;stop=6
t7462~Name a way you might know someone is in the Secret Service.~dark sunglasses=32=sunglasses;the way they dress=12=suit|black suit|suit and tie|dark suit|clothes;haircut=12=crew cut;with the president=10=near the president|guarding the president|next to president;have an earpiece=10=earpiece|headset;they're quiet=10=quiet;id card=8=badge|id
t7465~Name a movie that is based on a true story.~titanic=23;social network=22;blind side=16;milk=13;malcolm x=9;the king's speech=9;pearl harbor=6
t7467~Name something both a logger and a rock star wear.~boots=50;hat=24=bandana;jeans=10=pants;flannel shirt=6=flannel|plaid shirt;sunglasses=6
t7469~Name someone in her life that a woman might have a crush on.~teacher=36=professor;boss=26;friend=21;doctor=11;neighbor=3=neighbour
t7471~Name a job where you could claim disability if you lost your voice.~telemarketer=26=telemarketing;singer=20=singing;customer service=17;news reporter=13=reporter|news anchor|newscaster|tv reporter;radio broadcaster=11=dj|radio dj|radio;operator=6=phone operator
t7474~Name something you try to avoid getting sand in while at the beach.~shoes=30;car=22;hair=15;bathing suit=14=swimsuit|bikini|shorts|bottom;food=11=sandwich;eyes=7
t7475~Name a good occupation for someone who likes to be the center of attention.~actor=47=acting|actress;singer=27=rock star;teacher=12;model=6;politician=4=politics|president
t7476~Name a food that can be eaten directly from its container.~ice cream=32;yogurt=21;chips=19=potato chips;tuna=10=tuna fish;soup=8;peanut butter=7
t7477~Name something people might have to do at traffic school.~learn how to drive=28=drive;take driving test=20=driving test|take a test|test;learn rules of road=17=learn rules|learn laws|learn traffic laws|learn signs;watch videos=11=watch movie;read a book=10=read|read a manual|study;take notes=7=write
t7478~Name a type of event that adults dress up to go to but kids would find boring.~opera=36;broadway/play=22=theater;wedding=15;symphony=14=orchestra|concert;ballet=9
t7479~Name a service a hotel provides that you wish you had at your house.~room service=42;housekeeping=33=maid service|maid|cleaning|house keeping|cleaning service;massage=13;laundry=7=laundry service;valet=5=valet parking
t7480~Name the first thing you would do if you were stranded on a deserted island.~build a shelter=24=shelter|find shelter;find food=20=look for food|food;find fresh water=16=find water|look for water|water;pray=10;cry=10;build a fire=10=make a fire|fire|start a fire;explore=6=look around|look for people
t7486~Name something people mean to do in their spare time, but end up watching TV instead.~clean=49=clean house|housework|laundry|chores;read=17=read a book;paperwork=10=pay bills;bake=6=cook;exercise=6=work out;nap=5=sleep
t7489~Name a reason a casino dealer might complain about someone at their table.~cheating=44=cheater|counting cards;drunk=15=drinking;smoking=12=smoker;winning too much=10=winning;loud=7=noisy|yelling;rude=4=rudeness
t7496~Name a gift that works well as a stocking stuffer.~candy=46=chocolate;socks=24;cd=13;dvd=4;jewelry=3=watch;toothbrush=3
t7499~Name a reason a couple might not want to have kids.~expensive=35=money|cost|too expensive|no money|cant afford;too old=25=age|old;focus on career=14=career|work;not married=14;too young=10=not ready
t7500~Name something a couple starts fighting about once they move in together.~money=41=bills|finances;space=38=closet space|room;cleaning=7=dishes|chores|mess|housework|messiness|cleaning up;bathroom=7=toilet seat|bathroom time;tv=4=remote|tv shows|remote control
t7501~Name something a truck driver might have to go without for a while.~bathroom break=28=bathroom|peeing|using the bathroom;comfortable bed=22=bed|sleep;a meal=18=food|home cooked meal|eating;intimacy=13=sex;a bath=8=shower;home=6=family|seeing family
t7504~Name something people take along to make a long car ride go faster.~music=38=cds|ipod|radio;reading material=27=books|magazines;games=14=cards|toys;snacks=10=food;tv/movie=5=dvd player|dvds
t7508~Name something your grandma might repair when it gets old, but you just buy a new one.~car=30;tv=26=television;socks=21;sweater=14=clothes;shoes=5
t7509~Name an animal that it'd be unflattering to be compared to.~pig=35=hog;elephant=22;cow=17;monkey=13=ape|gorilla;dog=7;whale=3
t7510~Name a reason a teenaged boy would have for wearing a suit.~wedding=43=getting married;church=24;prom=15=school dance;funeral=11;graduation=5
t7511~Name a sign that your television is over 40 years old.~black and white=36=no color|only black and white|not color;has knobs=18=knobs|dials;no remote control=14=no remote;doesn't work=12=broken|wont turn on;small screen=8=size|small;fuzzy picture=7=bad picture|static|fuzzy;console cabinet=5=wood cabinet|big and bulky|rabbit ears
t7512~Name something that people with roommates do more of in their bedroom than people without.~watch tv=34=tv;talk on the phone=18=phone;sleep=15;eat=14;read/study=13
t7629~Name something teenagers can do for hours on end.~computer/games=38=video games|play video games|internet;talk on phone=32=talk|phone|text;watch tv/movies=12=tv|watch movies;dance=4;listen to music=3=music;shop=3
t7634~Name a reason parents might send their child to bed early.~punishment=32=grounded|being bad|punish them|theyre being punished|misbehaving;bad attitude=26=back talk|talking back|crankiness|cranky|tantrum;school=19=school night|school tomorrow|school in the morning;chores not done=7=not doing chores;alone time=6=want alone time|sex|peace and quiet;bad grades=5;get up early=5=early morning|have to get up early|waking up early
t7645~Name something that slows down the line at a fast food restaurant.~old people=42=old person|slow people|elderly;children=19=kids|families;no food=13=running out of food|out of food;cashier=11=slow cashier|slow employees|slow workers|new employee|new cashier;wrong order=9=messed up order|big order|large order|indecisive people;bad service=6=slow service
t7646~Name a place where you find lots of water.~ocean=33=sea;beach=20;lake=14;river=10;pool=9=swimming pool;dam=7
t7650~Name a kind of item that people frequently buy on impulse.~food=50=candy|gum;clothes=29=shoes;jewelry=9;music=2=cds|cd;car=2;perfume=2
t7651~Name something parents do when their kids are away at summer camp.~relax=50=rest;sleep in=19;clean=12=clean house;travel=10=vacation;party=9=have sex|go out
t7654~Name something you buy that you use mainly in the morning.~coffee=42=creamer;coffee machine=19=coffee maker|coffee pot;toothbrush=12;cereal=10;toothpaste=9;deodorant=8
t7661~Name something found outside that people might collect.~rocks=48=stones;seashells=24=shells;butterflies=11=bugs|insects;leaf=10;flower=7
t7662~Name something kids hope to someday have just like their parents.~car=36;house=26;money=20;their own family=7=family|kids|children|marriage;job=3=a good job|career
t7665~Name something people keep putting off.~paying bills=26=bills;housework=20=cleaning|chores|cleaning the house|laundry;dentist/doctor=15=doctors appointment;paying taxes=14=taxes|doing taxes;wedding=12=getting married|marriage;dieting=7=exercise
t7667~Name something that might happen on a first date which would rule out a second date.~rudeness=36=being rude;goes dutch=17=not paying|dont pay|makes you pay|doesnt pay;kiss=17;bad breath=12;farting=11=pass gas|burp;argument=7=fight|arguing
t7670~Name something parents teach their children how to save.~money=45=save money;time=30;food=13;electricity=6=energy|lights;clothes=6
t7674~Name a way to keep your kids busy.~television=29=tv|watch tv;chores=19=cleaning;video games=16=games;coloring=13=crafts;sports=10=playing outside|soccer;toys=8=play;movies=5
t7678~Name a wild animal you would like as a pet.~tiger=39;lions=28;monkey=21;wolf=7;bear=5
t7680~Name something you might see during an NFL football game.~touchdowns=31;cheerleaders=25;football players=21=players;commercials=14=beer commercials;tackling=9
t7682~Name something you take into the shower.~soap=47;shampoo=23;wash cloth=16;towel=9;razor=5
t7687~Name somewhere you find a radio.~car=42;bedroom=18;kitchen=17;bathroom=13;work=4=office|store;shed=3=garage
t7700~Name something women think they know more about than men.~cooking=33;children=20=kids|babies|raising kids;everything=14;relationships=11=love|feelings;clothes=9;fashion=8=shoes
t7710~Name something a couple has to pick out for their wedding.~wedding rings=28=rings;wedding cake=26=cake;wedding venue=19=location|church|place|reception hall;invitations=10;flower=9;color scheme=8=colors
t7716~Name something at a cookout someone might ask to be passed to them.~ketchup=52=catsup;potato salad=16;salt=14;napkins=10;mustard=4;plates=4
t7717~Name something you might go online to check every day.~email=36=facebook;blogs=19;stocks=17=stock market;news=15;sports=8=sports scores|scores;weather=5
t7725~Name a place where people always try to squeeze in one more person.~car=36;elevator=23;bus=21=subway;restaurant/table=6=booth;concert=3;church pew=3=church|pew
t7726~Name something a girl might do to her ex-boyfriend's car as revenge.~slash tires=29=cut tires|pop tires|flatten tires;key/scratch it=25=key his car;break windows=19=smash windows|bust windows;air out of tires=13=let air out of tires;dent/kick it=5=hit it|hit with bat|smash it;spray-paint it=4=paint it;sugar in gas tank=4=put sugar in gas tank
t7728~Name something babies have that their parents think is adorable.~dimples=39;sweet smile=21=smile|laugh;chubby cheeks=14=cheeks|fat cheeks|rosy cheeks;baby fat=13=chubby|fat rolls|belly;tiny toes/feet=5=toes|little toes|tiny feet;curls/hair=3=curly hair
t7737~Name a piece of equipment you'd find in any office.~typewriter=45;telephone=16=phone;desk=15;copier=7=copy machine|printer|copier machine|fax machine;computer=6=laptop;calculator=3;pencil sharpener=3
t7740~Name something found in a movie theatre.~chairs=39=seats;popcorn=37;screen=10=movie screen;people=7=patrons;movies=6
t7746~Name a place people go to escape the heat.~swimming pool=29=pool;indoors=21=inside|air conditioning|air conditioned building|home;beach=17;movies=13=movie theater;shopping mall=10=mall;alaska=5;mountains=5
t7751~Name a place on your body where you forget to put sunscreen.~face=33=ears|nose;beach=25;back=17;feet=10=toes;swimming pool=8;neck=7=back of neck
t7758~Name an animal you might see at SeaWorld.~dolphin=40;killer whale=31=whale|shamu|orca;sea lion=13;seal=10;manatee=6
t7765~Name one thing about a vacation that costs the most money.~hotel room=40=hotel;airfare=26=plane tickets|flight|plane fare;food/dining out=17=eating|eating out;souvenirs/shopping=9;gas/driving=5=gasoline
t7767~Name a food that people give as gifts during the holidays.~fruitcake=28=fruit cake|cake;cookies=23;pies=12;fruit basket=10=fruit;chocolates=8=candy;nuts=8;cheese=5
t7771~Name something a wealthy person would have at the vacation house.~swimming pool=44=pool;boat=28=yacht;maids=19=butler;hot tub=5=jacuzzi;cards=4=poker
t7774~Name something a journalist often uses.~pen=28=pencil;computer=27=laptop;notepad=25=paper|notebook;tape recorder=13=recorder|tape;camera=7
t7782~Name something that's sometimes red and sometimes green.~fruits=46=apples|peppers|tomato|grapes;traffic signal=35=traffic light|stop light;leaves=6;christmas lights=5=christmas|christmas decorations;mood=2=mood ring|eyes
t7787~Name something people do to a live mouse that would be strange to do to your computer's mouse.~trap it=45=catch it|set a trap;kill it=29=step on it|smash it|hit it with a broom;pet it=10;feed it cheese=4=feed it;poison it=3;feed it to snake=3=feed it to the cat
t7794~Name a type of large cat.~lions=39;cheetah=27;tiger=17;lynx=11=bobcat;leopard=6
t7808~Name something you might toast.~bread=50;wedding=22=marriage|bride and groom;bagels=12;anniversary=9;eggo waffle=7=waffle|eggo
t7812~Name something you buy more than one of for Thanksgiving.~turkey=39;pie=27=pumpkin pie;potato=12;dinner roll=8=rolls;corn on the cob=5=corn;cranberry sauce=5=cranberries;ham=4
t7815~Name a part of the body men put cologne on.~neck=48;face/cheeks=30;chest=14;behind ears=3=ears;underarms=2=armpits;shoulders=2
t7818~Name something people take out.~trash=40=garbage;food=31=food from restaurant|chinese food;money/loan=9=cash;dog/pet=8;spouse/mate=5=date|girlfriend|wife;library books=2=books;life insurance=2=insurance
t7826~Name a zoo animal you could recognize just from the smell.~elephant=36;monkey=22;skunk=19;pig=10;horse=5;lion=3
t7829~Name a place where people would notice if you came in late.~work=38=job;church/wedding=25=funeral;meeting=9;movie/theater=9=play;school=9=class|classroom;doctor's office=3=doctor
t7832~Name something your body tells you to do.~sleep=40=rest;eat=31;use bathroom=16=pee|poop|go to bathroom;breathe=8;move=5=exercise
t7839~Name something that Texas is famous for.~cowboys=47;oil=16;big=11=size|big things;barbecue=10=bbq;football=8=dallas cowboys;steak=6=beef
t7840~Name a monthly bill where the amount changes every month.~electric=41=electricity|light bill|power|electric bill;phone=24=cell phone|telephone;gas bill=21=gas;credit card=7;water=4=water bill
t7849~Name something that might make a person decide to retire.~job situation=31=hates job|stress|boss|tired of working|bad job;getting older=29=old age|age|being old;health reasons=17=health|poor health|sickness|illness;having enough=13=money|having enough money|enough money|won the lottery;want to travel=5=travel
t7850~Name a spy movie without James Bond in it.~bourne identity=25;austin powers=20;mission impossible=18;enemy of the state=17;north by northwest=7;man who knew too much=6;harriet the spy=5
t7852~Name something that has a shell.~turtles=49;crabs=18;nuts=14=peanuts;snails=12;eggs=6
t7857~Name an accessory you might buy for the 4th of July.~fireworks=42=sparklers|firecrackers;flags=27=american flag;party hats=19=hat;grills=7;balloons=5
t7864~Name something you bring to the airport.~luggage=37=suitcase|bags|baggage;passport=24=id;tickets=18=plane ticket;laptop=14=computer;books=7=magazine
t7867~Name something that a fisherman might keep in his garage.~fishing pole=35=fishing rod|rod|pole;boat=25;tackle box=18=tackle;net=9=fishing net;bait/worms=7;fish hook=4=hooks|lures
t7868~Name a sport you might play on a sunny day.~baseball=39;football=14;volleyball=13;tennis=12;basketball=10;golf=7;soccer=5
t7872~Name a source of gossip.~social media=38=facebook|twitter|internet;magazines=29=tabloids|national enquirer;colleagues=19=co workers;friends=10=neighbors;family=4=mother
t7882~Name a brand of sneaker.~nike=45;adidas=21;skechers=17=sketchers;reebok=11;converse=6
t7884~Name someone you know better than to interrupt when they're talking to you.~mother=32=mom|dad|parents;boss=24;spouse=18=husband|wife;police officer=11=cop|police;judge=3;teacher=2;neighbor=2=neighbour;grandmother=2=grandma
t7887~Name a piece of sporting equipment that has its own carrying case.~tennis racket=35=tennis racquet|racket;bowling ball=27;golf clubs=24;pool cue=5=pool stick;cricket bat=4=bat|baseball bat
t7889~Name something that was built better in the good old days.~cars=36;houses/buildings=35=homes;furniture=19;stoves=3=appliances|refrigerators;families=3
t7890~Name something people ride in a 4th of July parade.~floats=51;horses=24;convertibles=9=cars;bikes=6=bicycles;fire trucks=5=fire engine;motorcycles=5
t7894~Name an annoying habit.~nail biting=43=biting nails|chewing nails;smoking=24;cracking bones=17=cracking knuckles|popping knuckles;chewing loudly=10=smacking gum|loud chewing|chewing with mouth open;burping=6
t7896~Name something you do on your way to work.~listen to music=34=listen to radio|sing|music;get coffee=29=stop for coffee|drink coffee;drive=17;get food=12=eat|breakfast|eat breakfast;get gas=8=stop for gas
t7902~Name something you might find on a miniature golf course.~golf balls=44=balls;golf clubs=20=clubs|putters;windmill=19;holes=5=hole in one;astroturf=5=grass|turf
t7904~Name something you would not want to stick your nose into.~other's business=46=other peoples business|peoples business|business|someone elses business;poop=27=dog poop|toilet;garbage=11=trash;fight=10;beehive=6=bee hive
t7910~Name something that nervous parents do in the passenger seat while their teen is learning to drive.~yell=43=scream;hold on to something=14=hold on tight|hold the dashboard|grab the dash|grab the dashboard|clench hands;bite their nails=13;say a prayer=10=pray;hit their brake=9=push imaginary brake|step on imaginary brake|press the brake|slam foot down|push foot on floor;close their eyes=7=cover eyes
t7915~Name something you might see floating in the sky.~balloon=39=hot air balloon;blimp=20;airplane=14=plane;clouds=14;kite=13
t7917~Name something a guy hates giving up in a divorce.~money=47=alimony;house=27=home;children/wife=9=kids|custody of kids;car=7;half=5=half of everything|his stuff|everything;dog=3=pet
t7920~Name something you should never try to take from a cowboy.~hat=32;gun=30;horse=26;boots=7;rope/lasso=3
t7922~Name something you take with you wherever you go.~keys=47=car keys|house keys;laptop=25;cell phone=13=phone;wallet=10=purse|money;credit card=5
t7927~Name something parents are always telling children they're lucky to have.~parents/family=46;home=20=house|bed|roof over their head;food=14;education=4=school;toys=3=clothes;tv=2=television;health=2=good health;life=2=being alive
t7928~Name the place where you'd most hate to be stood up.~wedding=41=the altar;at dinner=20=restaurant;at a bar=15;at prom=10;at the movies=8=movie theater
t7929~Name something that people might go to during the summer.~beaches=38;concerts=34;swimming pools=10=pool;amusement parks=7=theme park|disneyland;fireworks=6;parades=5
t7936~Name a body part you might need to replace as you get older.~hips=43;knee=29;teeth=12=dentures;kidney=10;heart=6
t7939~Name a musical instrument played with the mouth.~flute=39;harmonica=37;trumpet=13=horn;clarinet=3;saxophone=3=sax
t7942~Name an attraction you may avoid because of summer crowds.~amusement parks=39=theme park|disneyland;beaches=26;concerts=16;swimming pools=11=pool;movie theaters=8=movies
t7952~Name a command on your remote control that you wish you could use in your daily life.~mute/volume=33=volume control;pause=26;rewind=16;stop=6;fast forward=6;off/power=5
t7956~Name something a dentist might give you.~toothbrush=47;anesthesia=25=novocaine|numbing|laughing gas|a shot;fillings=16=cavity;floss=7=dental floss;root canal=5
t7965~Name something a person having a midlife crisis might do.~buy a sports car=28=buy new car|sports car|buy a car|buy a motorcycle;have an affair=27=cheat|affair|divorce|cheat on wife|get a girlfriend;drink=24=get drunk|alcohol;change appearance=13=dye hair|change hair|plastic surgery|get a tattoo|change hair color|dress younger;change jobs=7=quit job|new job|change careers
t7982~Name something that comes in a spray can.~hair spray=39;spray paint=25=paint;air freshener=15=febreze|lysol;deodorant=9;easy cheese=7=cheese|whipped cream|cheese whiz;bug spray=5=insect spray|raid
t7990~Name something teenagers teach their parents how to use.~computer=51=internet;mobile phone=22=cell phone|phone;ipod=15=mp3 player;video game=5=xbox;electronics=2=dvd player|vcr
t7991~Name a reason people give to their bosses, when they ask for a raise.~work hard=35=hard work|hard worker;cost of living=29=bills|need money|inflation|need more money|money;extra duty=11=extra work|more responsibility|more work|overtime;family=9=baby|having a baby|kids|new baby;worked for years=6=seniority|loyalty|been there a long time|time on job;better job offer=4=other offer|another job offer
t7998~Name something you might only wear on a special occasion.~dress=33=gown|fancy dress;tuxedos=23=tux;jewelry=20=diamonds|necklace;tie=10=bow tie;a suit=8;high heels=6=heels
t8000~Name a punishment children get for bad behavior that wouldn't be very effective to use on criminals.~time out=38=corner;spanking=29;grounded=15;no tv=7=no television|no video games;sent to bed=5=go to bed|go to your room|sent to room;no toys/games=4=no games|taking away toys
t8002~Name a food or drink that begins with the word "hot."~hot tamale=31;hot chocolate=30=hot cocoa;hot coffee=17;hot dog=7;hot cross buns=6;hot tea=5
t8004~Name a part of the fish you wouldn't want to find in your fish sticks.~eyes=46=eyeball;bones=18;head=12;tail=8;fins=6=scales;intestines=6=guts|brains
t8011~Name something people use an excuse to get out of.~work=33;school=21=homework|class;jury duty=18;date=17;party=10=family gathering
t8020~Name something a kid might put off until the end of summer.~reading=46=reading books|reading list;homework=27=summer homework|school work;cleaning=9=clean room|chores;hair cut=7;shopping=6=school shopping|buying school supplies;studying=5
t8025~Name a reason you might not want to go into a swimming pool.~dirty=48=dirty water|pee in pool;cannot swim=23=cant swim|dont know how to swim;cold=12=cold water|water is cold|too cold;afraid=7=fear of water|afraid of water|scared;just ate=3=just eaten|full stomach
t8028~Name a movie that contains the word "king."~the king & i=38;lion king=25;king kong=21;kingpin=3;the man who would be king=3;three kings=2
t8032~Name something you put on pizza.~cheese=41;pepperoni=28;mushroom=11;sausage=9;sauce=6=tomato sauce;garlic=5
t8037~Name something in your house that's easy to break.~glasses=40=dishes;chinaware=22=china|plates;windows=14;mirrors=10;vase=8;lamps=6=light bulb
t8042~Name a trait you would need to have if you wanted to be an NFL player.~super speed=49=speed|fast;strength=24=strong|muscles|big;coordination=12=athletic;toughness=9=tough;agility=6
t8048~Name an outdated form of communication.~letters/mail=37=writing letters;pager=24=beeper;telegram=14;telegraph=11;payphone=8=pay phone|rotary phone|landline;morse code=6
t8049~Name a place you go to hear music.~concerts=46;night club=22=club|dance club;bars=16;car=9;opera=7
t8050~Name a reason why couples elope.~finances=40=money|cost|save money|no money|cheaper;family problems=32=parents dont approve|family doesnt approve|disapproving parents|parents|family;love/want to=16;pregnant=3=pregnancy;they're dumb/nuts=2=crazy|dumb|stupid
t8057~Name something you buy for a dog.~bone=33;collar=29;food=12=dog food;leash=8;ball=5=toy;kennel=4=dog house|bed;biscuits=3=treats|dog biscuits
t8061~Name something you need to play a trivia board game.~cards=43=questions;players=14=friends|people;board=13=game board;dice=11;knowledge=7=smarts|brain|answers;a good memory=4=memory
t8065~Name something you need relief from on occasion.~kids=40=children;illness=18=pain|headache;work=17=job;school=6;stress=5;bills=5;lousy weather=3=weather
t8069~Name something an accountant stocks up on for tax season.~pencils/pens=36;paper=29;forms=15=tax forms;envelopes=6;stamps=5;calculators=3
t8070~Name a job that teenagers do when they need money.~restaurant worker=32=waitress|fast food|mcdonalds|waiter;yard work=26=mow lawns|cut grass|lawn mowing;babysit=20=babysitter;supermarket=13=grocery store|bagging groceries|cashier;lifeguard=4
t8076~Name a color a pirate would not want his flag to be.~pink=48;all white=26=white;red=10;yellow=8;black=4;orange=4
t8082~Name a reason why your eyes might tear up.~chopping onions=27=onions|cutting onions;crying=24;allergies=18;sad=15=sadness;dirt in eyes=10=dirt|dust|something in eye;cold weather=6=wind
t8087~Name something a cow might be doing that would make it a bad time to milk her.~eating/grazing=41=eating grass;she's going potty=25=pooping|peeing;she's sleeping=16=sleeping;giving birth=11=having a baby|having a calf;she's mating=2=mating|having sex
t8107~Name something you might see when visiting Rome.~vatican=42=vatican city;colosseum=27=coliseum;pope=13;trevi fountain=11=fountains;pantheon=7
t8110~Name something that gets tuned.~radio=40;television=22=tv;car=12=engine;guitar=11;piano=11
t8127~Name something that people stretch.~legs/bodies=44=arms|muscles;rubber band=22;budget/money=12;clothes/shoes=11=pants;the truth=7
t8128~Name a household pet you could leave by itself for a couple of days.~cat=44;fish=34=goldfish;bird=10;dog=7;snake=2
t8138~Name a person people go to when they feel worried.~doctor=32;psychiatrist=16=therapist|shrink|psychologist;mother=13=mom|parents;friend=13=best friend;counselor=11;priest=10=pastor|preacher
t8139~Name a part of a bicycle.~tire=30=wheel;handle bars=21=handlebars;pedals=16;seat=13;brakes=11;chains=9
t8142~Name a country in the Middle East.~iraq=41;iran=34;israel=8;saudi arabia=6;egypt=6;afghanistan=5
t8147~Name something kids might miss while they are away at summer camp.~family=48=parents|mom;friends=25;pets=15=dog;home=7=their bed;video games=5=tv
t8149~Name something that might be dangerous to cross.~railroad track=37=railroad|train tracks|tracks;street=26=road|busy street;highway=14=freeway;river=8;people=5=mafia|your boss;bridge=4
t8164~Name an animal you might see in the woods.~deer=34;bear=28;fox=11;squirrel=11;wolf=10;rabbit=6=bunny
t8165~Name a fruit found in canned fruit salad.~peach=47;pineapple=22;pear=15;cherry=5;grape=4;orange=3=mandarin oranges
t8166~Name something a farmer has on his farm that he might end up eating.~pig=34;cow=24;chicken=19;grain=12=corn|wheat;vegetables=9
t8171~Name something you dress up for.~weddings=51;church=19;party=10;dates=8;halloween=7=costume party;work=5=interview|job interview
t8174~Name something an accountant might do the day after taxes are due.~go on a vacation=32;sleep=24;relax/rest=12;drink/party=12=get drunk|celebrate;take a day off=7=day off|stay home;go shopping=6;keep working=4=work
t8181~Name something people hate waiting for.~bus/transport=43=train|plane|taxi|public transportation;food/restaurant=18=table;money/paycheck=17=payday;doctor=6;grocery/checkout=6=grocery line|checkout line;movie/tickets=4
t8188~Name a famous woman named Susan.~sarandon=32=susan sarandon;b. anthony=26=susan b anthony;somers=17=suzanne somers;lucci=14=susan lucci;hayward=6=susan hayward;dey=3=susan dey
t8190~Name something you always see in Western movies.~gun=50;cowboys=28;native americans=8=indians;horse=6;stagecoach=4=wagon|covered wagon;john wayne=2;hairy beard=2=beard
t8192~Name something grandmothers like to knit or sew.~sweater=41;quilt=27=blanket;afghan=18;socks=9=booties;mittens=3=scarf|gloves
t8194~Name an Oscar award category everybody watches.~best actor=41;best picture=22;best song=16;best actress=15;best costume=6
t8197~Name an animal that's easy to imitate in charades.~monkey/ape=32=gorilla;dog=21;cat=16;bird=14;rabbit=4=bunny;kangaroo=4;elephant=4
t8199~Name something your passport reveals about you.~your age=40;your name=31;birthday=17=birth date|date of birth;nationality=7=citizenship|country;place of birth=5=birthplace|where you were born
t8201~Name a musical instrument that sounds terrible when someone's learning to play it.~violin=33;trumpet=22;flute=12;clarinet=9;tuba=7;piano=6;drums=6
t8204~Name something nobody ever teaches you.~good manners=35=manners;common sense=29;house work=15=housework|cleaning;religion=8;parenting=8=how to be a parent|raising kids;walking=5
t8205~Name something a person may be required to wear around their neck.~tie=41=necktie;chain/necklace=26;scarf=18;identification=7=name tag|id|badge|id badge;brace=5=neck brace
t8214~Name something you do to show your kids who's boss.~ground them=46=ground;time out=21=put them in time out;raise your voice=13=yell|yell at them;spank them=10=spanking;take away toy=10=take toys away
t8216~Name a job found in every school.~teacher=48;custodian=25=janitor;principal=12;secretary=5;nurse=3
t8217~Name something a teenage girl might save her money to buy.~clothes=40;car=24;makeup=17;cell phone=7=phone;shoes=6;jewelry=5
t8220~Name a job that involves telling people bad news.~doctor=39;police officer=33=police|cop;coroner/mortician=9;news reporter=7=reporter|news anchor|newscaster;lawyer=3;collection agent=3=bill collector;clergy=2=priest|pastor|chaplain
t8224~Name something you can now buy unsalted.~peanuts=41=nuts;crackers=24=saltines;potato chips=16;popcorn=7;canned vegetables=4=vegetables|canned veggies;pretzels=4
t8236~Name something you could save money on if you didn't have any teeth.~toothpaste=36;food=33;dentist=17=dentures;toothbrush=5;gum=4=chewing gum;dental floss=4=floss
t8238~Name something children bring home from school.~homework=43;lunch=19=lunch box;paintings=10=artwork|art|art projects|pictures;books=8;bag=5=backpack;lice=4=head lice;friend=3
t8242~Name the most romantic place to propose.~beaches=36;restaurant=23=fancy restaurant|at dinner;paris=20=eiffel tower;italy=7;church=6
t8251~Name a boy's pet that a mother might dread feeding.~snake=51;lizard=17=iguana;dog=9;spider=7=tarantula;rat=5=mouse;frog=5;hamster=2
t8278~Name something a married man might do in Las Vegas that would get him in trouble.~cheat on wife=44=cheat|have an affair|hire a prostitute|hooker|prostitute;gamble/lose money=41=gamble away money;go to strip club=9=strippers;get married again=2=get married|marry someone else;commit crime=2=get arrested
t8279~Tell me a reason you might be low on sleep.~overworked=44=overtime|working;kids/new baby=26=baby|crying baby|children;can't sleep=13=insomnia|stress;sick=6=illness;studying=5=homework
t8281~Tell me a fictional character that would have been on Santa's "naughty" list.~big bad wolf=38=wolf;wicked witch=23=witch|evil witch;grinch=13;scrooge=10=ebenezer scrooge;the joker=9;cruella de vil=4=cruella deville
t8287~Tell me a sign that it's time to enroll your dog in obedience school.~not housetrained=26=pees on floor|poops on floor|pooping in house|going to bathroom in house|peeing in the house|potty training;bites people=17=bites|bites someone;chews=15=chews furniture|chews on shoes;barks a lot=12=barking|barks too much;doesn't obey you=11=doesnt listen|wont listen|misbehaves|disobeys;runs away=7=runs off;won't come when called=7=doesnt come when called
t8288~Tell me a way to communicate without technology.~face to face=36=talk|in person|speaking;mail=29=letter|write a letter;sign language=15;smoke signal=6;morse code=5;telepathy=4;body language=4=gestures
t8292~Tell me something you might lie to a friend about.~age=30;your income=28=money|salary;weight=21;who you're dating=13=your boyfriend|relationships;how they look=5=their looks|how they look in clothes|their clothes
t8296~Tell me something spies wear to disguise their identity.~sunglasses=38=glasses|dark glasses;mask=27;wig=27;facial hair=4=fake mustache|mustache|fake beard|beard;trench coat=3=coat
t8297~Tell me something fast-food employees always give you too much of.~ketchup/sauce=29=ketchup packets;napkins=26;french fries=20=fries;salt=11;ice=8;attitude=4
t8311~Tell me something you think of when you think of Star Trek.~captain kirk=30=kirk;space=27;spock=20=mr spock;uss enterprise=13=enterprise|starship enterprise|spaceship;khan=10
t8315~Tell me something neighbors fight over.~parking=23=parking space|parking spot;noise/loud music=21=music;kids=21;property line=21=fence|property|land|boundaries;maintaining lawn=7=lawn|grass|yard work;pets=5=dogs;trees=2
t8319~Tell me something people crack.~nuts=42;eggs=25;knuckles=11=fingers;glass/window=10=mirror;safes=2;ice=2
t8325~To stay undercover, what might a criminal have that's fake?~id=49=passport|drivers license;hair=19=wig;name=18;facial hair=10=mustache|beard;glasses=3=sunglasses
t8326~Tell me an occasion for throwing a party.~birthday=48;graduation=24;weddings=13=anniversary;christmas=10=holidays;new year's=5=new years eve
t8330~Tell me something you'd hate to be doing at home when the fire alarm goes off.~showering/bathing=39=taking a shower|taking a bath;sleeping=31;on the throne=14=toilet|using the bathroom|pooping|using the toilet|going to the bathroom;making love=8=having sex|sex;eating/cooking=5
t8331~Tell me something mothers tell their children not to do in public.~pick their nose=50;yell=22=scream|talk loud;cry=10=throw a fit;pee=7=go to the bathroom;misbehave=6=act up|be bad;belch=5=burp
t8334~Tell me something you can't control, but you wish you could.~weather=42;other people=16=people|other peoples behavior|kids|spouse;life=15;time=10;money=9;government=8
t8338~Tell me something that a teenager still needs from their parents.~love=38;guidance=30=advice;rides=17=transportation;rules=8=discipline;shelter=7=home|place to live
t8345~Which Olympic sport would a cow look most funny participating in?~running=33=track;swimming=19;skiing=15;long jump=10;gymnastics=9;figure skating=8=ice skating|skating
t8346~What would the world record holder for longest fingernails have trouble doing?~typing=48;eating=17;blowing nose=15=picking nose|wiping butt;writing=10;scratching an itch=5=scratch;tying shoes=3
t8349~What's the first thing a husband does when he finds out his wife is pregnant?~cry=51;faint=21=pass out;hug her=13=kiss her|hug his wife;celebrate=7=jump for joy|smile;call family=4=call his mom|call parents|tell everyone|tell family
t8351~Which item does a prank store likely sell a lot of?~whoopee cushion=45;dog doo doo=28=fake poop|fake dog poop|dog poop|fake vomit;hand buzzer=7=joy buzzer;decks of cards=7=cards;trick gum=5=gum;silly string=4
t8354~Who wears a uniform with shirt and pants of the same color?~medical professional=35=nurse|doctor;cop=31=police officer|police;military=11=soldier|army;mail carrier=8=mailman|ups driver|ups man;prisoner=6;janitor=5=custodian
t8358~What do parents most like to receive from their children?~hugs=37;love=23;kisses=11;good grades=8;artwork=6=drawings|pictures;cards=6=handmade cards;respect=5
t8361~Why might a person refuse to remove their shoes at a party?~smelly feet=37=feet smell|stinky feet|their feet stink|foot odor;dirty floor=33=dirty carpet|germs|its dirty;no socks=11=holes in socks;ugly feet=10;cold feet=4=feet are cold|cold
t8362~When wading in a lake, tell me something you feel against your feet.~pebbles=31=rocks|stones;sand/mud=24;fish=20;seaweed=18=plants|algae;shells=5
t8364~What's a job out of work actors do?~wait tables=34=waiter|waitress|server;clean=24=janitor;security=13;commercials=10;valet parking=8=valet;model=6;singing telegram=5
t8375~Where were you the last time you had a bit too much to drink?~bar=52;home=16;holiday party=15=christmas party|party;wedding=8;college=7
t8378~What do you find out about a hotel ahead of time when deciding whether to stay there?~price=39=cost|cheap;pool=22;location=20;star rating=7=rating|reviews|stars;includes breakfast=5=breakfast|free breakfast;clean=3=cleanliness|how clean it is;vacancy=3
t8381~Which type of professional would you least like to get into an argument with, because you'd never win?~lawyer=42=attorney;boxer=17;politician=16;police=14=police officer|cop;therapist=4=psychologist|psychiatrist;judge=3
t8387~What Christmas "gift" can you give someone, without going shopping?~money=37=cash;love=20;baked goods=13=cookies|baking cookies|homemade cookies|food;card=11=christmas card|homemade card;gift card=8=gift certificate;hugs/kiss=8=your time
t8388~Which activity would a celeb least like to be photographed doing?~eating=34;showing affection=25=kissing|making out|having sex;picking nose=11;wearing swimsuit=9=being in bathing suit|sunbathing|being naked;drinking=9=being drunk;sleeping=8
t8392~What do people bring back as a souvenir from Disney World?~mouse ears=41=mickey mouse ears|mickey ears|mickey mouse hat|hat;t shirt=30=tee shirt|shirt;keychain=9;stuffed animal/doll=8=toy|stuffed mickey mouse;autograph=4=pictures
t8394~Where were you the last time you felt you'd been ripped off?~mall/dept store=36=department store|store;grocery store=15;bank=11;mechanic=10=car dealer|car dealership|car repair shop;restaurant=10;movie theatre=9=movies|movie theater;gas station=7
t8418~We surveyed 100 men. Name something you've learned the hard way to never criticize a woman about.~her weight=45;her looks/hair=21=appearance;her clothes=9=how she dresses;her age=8;her cooking=7;way raises kids=2=raising kids|kids|parenting;her husband=2
t8428~What is your favorite part of a wedding?~reception=50=food|dancing;end=19=when its over|leaving;ceremony=13=vows|exchanging vows;kiss=11;bride's dress=4=dress
t8432~What kids' toys do adults like to play with during the holidays?~videogames=41=video games|xbox;rc cars=25=remote control cars;legos=12;trains=10=train set;board games=7;puzzles=5
t8441~What weather condition might a meteorologist have trouble pronouncing?~tsunami=31;tornado=27;hurricane=26;typhoon=7;precipitation=7
t8460~We surveyed 100 women. Finish this sentence: A man doesn't have a chance with me if he doesn't have a...~job=42=career;personality=22=sense of humor;good heart/kind=10=heart|nice;car=9;bank account=7=money;brain=3=smart
t8461~What do many new husbands promise they'll get their wives "someday"?~house=37=new house|home;clothes=33;jewelry=19=diamond ring|diamonds|bigger ring;car=5=new car;furniture=3
t8462~What are common games to play at a family reunion?~horseshoes=30;cards/board game=18=card games;volleyball=15;charades=12;baseball=10=softball;bingo=10;tag=5
t8521~Give me a word for a part of the day.~morning=37;midday=21=noon;afternoon=21;evening=5;lunchtime=5=lunch|lunch time;night=4=nighttime
t8522~Give me a man's name that is 4 letters long.~john=45;paul=14;mike=11;fred=10;mark=8;bill=7;dave=5
t8524~How can you tell that a dog is still a puppy?~small=29=size|little;energetic=24=playful|lots of energy|full of energy|hyper;chews=18=chews on things|chews everything|chews up shoes;big paws=11=paws|paw size;puppy's bark=9=bark|high pitched bark;not house trained=6=pees on floor|pees in house|pees everywhere
t8525~How can you tell the person you're talking to is not interested in listening?~not looking at you=41=not making eye contact|not paying attention|no eye contact|looking away;yawning=30;fall asleep=16;rolling eyes=6=eye rolling;talking to someone else=5=on their phone
t8534~If you were in an eating contest, tell me the food that would be hardest to eat without breaks for water.~bread=33;spicy food=26=hot wings|hot peppers|peppers;crackers=16=saltines;peanut butter=9;cake/pie=8;pretzels=5
t8536~If your local gym was run by 5-year-olds, what classes would you take instead of pilates?~tag=31;dodge ball=21=dodgeball;jump rope=18=jumproping;kickball=16;trampoline use=6=trampoline;hopscotch=5
t8537~If you got a new puppy, name something you'd teach it.~sit=34;house training=20=to go potty|potty training|housebreaking|go to bathroom outside|potty outside;fetch=19;roll over=16;don't bite/chew=5=not to bite|not to chew;stay=5
t8539~If you were turned into a dolphin, name something you'd have to learn how to do.~swim=41;breathe/blow hole=17=hold breath|breathe underwater;jump high=14=jump|jump out of water|flip;catch fish=12=eat fish|eat raw fish;balance ball on nose=9=balance a ball;speak dolphin=5=talk|talk dolphin|make dolphin noises|communicate
t8540~If a restaurant was going bankrupt, name something they might stop giving away free.~water=42;soda/coffee refills=18=refills|soda refills|drinks|coffee;bread=14=bread sticks;napkins=12;mints=7;meals/samples=4=kids meals
t8542~Instead of getting a job, name something a person might do after college.~travel=35=vacation;get married=33=marriage;go back to school=12=graduate school|grad school;move back home=8=live with parents|live at home|move in with parents;party=5;join the military=3=military|join the army
t8545~If there was a gourmet cafe for dogs, which coffee flavors would likely be on the menu?~beef=43;milkbone=25=bone|dog biscuit;bacon=13;chicken=9=poultry;cat=8
t8546~If there was an airline called No Frills Air, name something they might not offer passengers.~meals=44=food;snacks=23=peanuts;movies=14;drinks=10;pillows=5=blankets;phones=4
t8547~In a new house, what are the first things you unpack because you're sure to need them right away?~coffeepot/dishes=33=coffee pot|kitchen stuff;clothes/pajamas=28;food=12;toilet paper=9;toothbrush/soap=9=toiletries;bedding=7=sheets|blankets
t8548~If you went on a camping trip by yourself, what might you spend the week doing?~fishing=34;sleeping=25;reading=17;hiking=10=walking;relaxing=5;hunting=3;eating=3=cooking
t8549~If you moved to England, name something that would take some getting used to.~british accent=43=accent|language;weather=18=rain;driving on other side=17=driving on the other side of the road|driving on the left|driving on left side|driving on wrong side of road|driving|driving on opposite side;culture=12=food;time difference=4=time zone|time change
t8550~If you're a parent, name something you think about when picking a new home.~schools=47=good schools|school district;yard=23=backyard|yard size;bedrooms/bathrooms=13=number of bedrooms|size;neighborhood/kids=10=safety|neighbors|safe neighborhood;near playground=4=playground|park
t8551~If a man is trying to get a date with a woman, what might he do in order to woo her?~send flowers=42=flowers|buy flowers|give her flowers;buy her a drink=16;compliment her=16;flirt=12;pickup line=9
t8552~If you could choose your neighbors, which trait would you look for?~quiet=40=quietness;friendly=36=nice|kindness|friendliness;trustworthy=9=honest|honesty;clean=8=cleanliness|neat;attractive=3=good looking|hot
t8554~If someone hates to cook, name a dinner that they probably eat often.~pizza=28;noodles=26=ramen|ramen noodles|spaghetti;tv dinner=14=frozen dinner|microwave dinner;fast food=12=mcdonalds|takeout|chinese food;soup=8;sandwich=6
t8557~If Madonna were to make a snowman, name something she might put on it.~pointy bra=52=bra|cone bra;top hat=13=hat;jewelry=8;a cross=8;dress=7;a wig=7;makeup=5=lipstick
t8558~If you could be a rock star for one night, what's the first thing you'd want to do?~perform at concert=34=perform|sing|sing on stage|perform on stage|play guitar;throw a party=27=party;spend money=16;travel=8;get dates=7=groupies|have sex|meet girls;get a paycheck=4=get paid
t8561~In the Bible, name a creature Noah would have had the hardest time capturing two of for his ark.~elephant=31;lion/big cats=27=tiger|cheetah;snake=15;birds=11;shark=8;whales=5
t8562~Instead of courage or a brain, what quality would you ask the Wizard of Oz for?~love=30;strength=26;beauty=24=good looks;wisdom=12=smarts;kindness=5
t8571~If a man got dressed in the dark, name something of his wife's he might put on by mistake.~underwear=49=panties|bra;socks=16;shirt=15=blouse;pants=11=jeans;pantyhose=2=tights|stockings
t8586~If a millionaire loses his money, name something else he might lose.~mate/family=30=wife|girlfriend;mind/sanity=29;house=17=home|mansion;dignity/respect=12=self respect;friends=3;the limo=2=car
t8589~If you couldn't be smart, what would you prefer to be?~beautiful=52=pretty|good looking|attractive;rich=32=wealthy;athletic=6;strong=5;wise=5
t8592~Name something a magician might remove from audience members without them ever knowing it was gone.~money=29=coins;watch=26;wallet/purse=14;handkerchief=12=scarf;necklace=8;ring=6=wedding ring;earrings=5
t8594~Name something you might see a picture of on a postcard from Hawaii.~palm trees=29;beach=27;water=17=ocean;hawaiian woman=15=hula girl|hula dancer;volcano=7
t8600~Name something teenagers do that they'll kick themselves for later in life.~drink/smoke=28=drugs;bad grades=20=not study;put off college=14=not go to college|skip college;drop out=14=drop out of school|quit school|skip school;date too soon=12=have sex|get pregnant;get a tattoo=9
t8605~Name something kids might put on their face that is hard to wash off.~paint=51;marker=32=magic marker|ink|permanent marker;makeup=6=lipstick;glue=3;candy=3=chocolate|food;dirt=3=mud
t8607~Name something you'd need if you wanted to look like the grim reaper.~black hood & cape=43=black cape|cape|black robe|black hood|hood|robe|black cloak|cloak;sickle=20=scythe;skeleton=13=skeleton costume;mask=11;makeup=8=white makeup
t8608~Name something a first-time parent would need to do before the baby was born.~buy a crib=39=crib|set up nursery|nursery|paint nursery;buy clothes=23=clothes|buy baby clothes;buy diapers=21=diapers;baby shower=7;parenting classes=5=lamaze classes|take classes|lamaze
t8609~Name something you often feel sleepy while doing.~reading=48;driving=27;watching tv=10=watching television;working=5;homework=4=studying|doing homework;eating=3
t8611~Name something a kid picks up from school.~illness=34=cold|flu|germs|sickness;profane language=28=swear words|bad words|bad language|cuss words;homework=25;books=7;head lice=6=lice
t8612~Name a good place to spend the day when it's raining outside.~home=37=house|bed|inside;movie theatre=28=movies|movie theater;mall=17=shopping mall;library=11;museum=3;gym=3
t8624~Name a foreign language that is not usually offered in high school.~japanese=29;chinese=23;latin=21;russian=18;german=9
t8627~Name something that has the word "pop" in it.~popcorn=37;soda pop=25=soda;pop tart=12;popsicle=9;popular=6=popularity;pop goes the weasel=5
t8629~Name something that can make an ordinary dinner romantic.~candles/lighting=35=candlelight;wine=28;flowers=21;music=9=soft music;chocolates=3
t8631~Name a door that you'd hate to leave unlocked accidentally.~front door=37;car door=35=car;bathroom door=13=bathroom;safe=7;pet=5=cage|dog cage|fence
t8632~Name something men in fairy tales fight against that real men don't.~dragon=42;ogre=24;witch=13;monster=8;beast=5;troll=3
t8634~Name a job you'd accept just to get access to the "company car."~car sales=35=car salesman|car dealer;limo driver=25=limousine driver|chauffeur;police=18=police officer|cop;delivery person=9=pizza delivery|ups driver;taxi=8=taxi driver;racecar driver=3=racer|nascar
t8635~Name a public place where even an adult can get lost easily.~mall=45;amusement park=22=theme park|disneyland|disney world;park=10;fair=6=carnival;parking garage=5=parking lot;airport=4;zoo=4
t8636~Name something you're hoping is fake at a Halloween party because you'd be afraid of a real one.~ghost=30;monster=21;witch=15;vampire=15;spider=10;bat=6
t8637~Name something that gets thrown.~ball=44=baseball|football;frisbee=26;game/contest=8;darts=7;tantrum=6=fit;party=6
t8640~Name something your child knows about you that you hope she's not telling strangers.~age=42;weight=26;address=12;phone number=6;income=4=salary|how much money i make;drinking habits=3=drinking;sleep naked=3=being naked
t8641~Name someone who you wish didn't have your address.~ex=29=ex boyfriend|ex husband|ex wife;bill collector=26=creditors|debt collectors;boss=16;the police=11;irs=9=government;in-laws=6=mother in law
t8642~Name something that kids promise their parents they'll do if they're allowed to borrow the family car.~chores=29=dishes|clean their room|clean the house|homework;drive carefully=27=be careful|drive safely|drive safe|not speed|not crash it;fill it up=25=fill the tank|put gas in it|fill up the tank|fill gas tank;make curfew=11=be home on time|be home by curfew|come home on time|be home early;wash it=6=wash the car
t8646~Name something on a car that lets you know the owner takes a lot of pride in their ride.~rims/wheels=28=tires|hubcaps;shine=27=shiny|its clean|shininess|wax;paint job=23=paint|custom paint;bumper sticker=8;spoiler=6;seat covers=3;vanity plate=3=personalized license plate|license plate
t8648~Name something embarrassing that can happen if you laugh too hard.~pass gas=37=fart;wet pants=30=pee|pee your pants;snort=13;choke=6;cry=6;nose runs=3=snot comes out|snot|milk comes out nose;spit=3=spit on someone
t8649~Name a complaint an astronaut might have about living on the space station.~bad food=40=food;lonely=18=loneliness|no friends|boredom|bored;no gravity=15=floating;no bathroom=11=bathroom;no fresh air=5=no oxygen|no air|lack of oxygen;cramped=5=small|no space|small space|lack of space;it's cold=4
t8650~Name something you might find in the Godfather's basement.~bodies=39=dead bodies;guns=21=weapons;money=17=cash;wine=7;horse's head=5;jimmy hoffa=4
t8652~Name a dessert that's made with chocolate.~cake=32;mousse=21=chocolate mousse;pudding=15;brownies=10;ice cream=8;candy=3;donuts=3
t8654~Name someone who's known for inventing something.~albert einstein=32=einstein;thomas edison=32=edison;ben franklin=18=benjamin franklin|franklin;alexander graham bell=13=bell;eli whitney=3
t8656~Name something that spies in movies always carry.~weapon=34=gun|knife;binoculars=20;camera=18;phone=9=cell phone;magnifying glass=8;briefcase=4=suitcase;flashlight=4
t8660~Name a flavor of pudding.~chocolate=40;vanilla=20;tapioca=11;banana=10;butterscotch=6;lemon=5;pistachio=4
t8661~Name something that supermodels would rather do without.~food/diet food=38=eating|fat;high heels=18=heels;cameras=16=paparazzi;makeup=13;flaws=9=wrinkles|pimples
t8665~Name a place you may keep your keys while swimming.~locker=47;beach bag=12=bag;purse=12;pocket=9=pocket of swimsuit;cars=6;shoes=5;towel=5
t8666~Name someone famous who wore a cape but was not a superhero.~dracula=51=vampire|count dracula;zorro=28;elvis presley=7=elvis;sherlock holmes=7;pope=5
t8674~Name an occupation where you often see people with stiff, hairsprayed hair.~model=33;hair stylist=26=hairdresser;actor=22=actress;rock star=8=singer;food server=7=waitress;news anchor=3=newscaster|tv anchor|news reporter
t8675~Name a school subject that people often become bad at in adulthood.~math=35=algebra;english/spelling=21=grammar;history=20;science=12;geography=5;physical fitness=3=gym|pe;foreign language=3=spanish|french
t8677~Name something people like to listen to music while doing.~cleaning=21=cleaning house|housework;exercising=18=working out|running;studying=18=homework;gardening=12;eating=10;dancing=8;driving=8
t8678~Name a piece of protective gear that only a real klutz would consider wearing while walking.~helmet=43;knee pads=18=kneepads;protective cup=13=cup;elbow pads=10;goggles=10=glasses;gloves=4
t8679~Name a type of person that wears a name tag.~store clerks=24=cashier|sales clerk;waitress=22=waiter;doctor=16;police officer=16=police;nurse=11;teacher=3
t8682~Name a way to get down from a tall building.~jump=32=jump off|parachute;elevator=28=take the elevator;ladder=19=fire escape;stairs=8=take the stairs;scale it=6=climb|rope
t8684~Name a piece of equipment many bikers don't use but ought to.~helmet=51;knee pads=18=kneepads|elbow pads|pads;gloves=12;horn=8=bell;brakes=5;reflective light/tape=3=reflectors|lights
t8685~Name something you hear cops say in a police movie.~freeze=31=stop;put your hands up=19=hands up|put your hands in the air|put your hands on your head;right/remain silent=17=you have the right to remain silent|youre right to remain silent;under arrest=14=youre under arrest;drop your weapon=8=drop the gun|put down the gun;book em=6=book him danno|book em danno;ten four=5
t8687~Name something most people try at least once in their life.~drinking=20=alcohol;smoking=19=cigarettes;sky diving=18;sushi=16;riding in airplane=14=flying;marriage=10=getting married
t8688~Name one word you'd see on the cover of a women's magazine but probably not on a magazine for men.~sexy/hot=33;makeup=25;diet=24;fashion=8=clothes;love=7
t8689~Name something you might pay extra for when you get your car washed.~wax=48;vacuum=37;detailing=6;dry car=3=drying;polish=3
t8690~Name a food item a restaurant might offer as "all-you-can-eat."~chicken=32;salad bar=26=salad;shrimp=21;crab legs=7=crab;pasta=6
t8692~Name something everyone says they're good at in a job interview, even if it's a lie.~computers=31=typing;people skills=29=working with people|people|communication;punctuality=17=being on time;multitasking=15;organization=5=organized
t8697~Name something you're better off spending too much money on than too little.~car=35;house/home repair=23=home;food=20;gifts=11;insurance=9
t8698~Name something you wouldn't want to lose on the dance floor.~top/bottoms=33=shirt|pants|clothes;jewelry=26=earrings|ring;shoes=15;money=7;cell phone=7=phone;keys=4;balance=3=your footing
t8706~Name something you hate to find when you open your freezer.~no food=36=nothing|empty;spoiled food=24=rotten food|bad food|rotten meat|spoiled meat;frost=11=freezer burn|ice buildup;empty ice tray=10=no ice;food is thawed=9=melted ice cream|everything melted|melted food;exploded can=7=exploded soda
t8708~Name a kind of event a child in a large family might have to go to a lot.~birthday parties=30=birthday;sporting events=23=sports|baseball games;graduations=10;family reunions=10;weddings=9;recitals/plays=6;church=5
t8709~Name a chore people do most often.~wash dishes=42=dishes;laundry=16;vacuum=12;cook=9;sweep=7;clean bathroom=6
t8712~Name something you might know your partner's password for.~e mail=40;computer=23;bank account=20=bank|atm;credit card=7;voice mail=4=voicemail|cell phone
t8714~Name something parents let their kids do in the past, that would make them seem like bad parents today.~no seatbelt=33=not wear seatbelts|ride without seatbelts;unsupervised play=24=stay home alone|play outside alone|play outside;no bike helmet=22=ride bikes without helmets;walk to school=11=walk to school alone;sit in front seat=8=ride in front seat
t8715~Name something you have in your house that you also have in your car.~radio=26;phone=20;dvd player=10=dvd|tv;cd player=10;windows=9;air conditioner=9=air conditioning|ac|heater;doors=8
t8720~Name a breed of dog that might be used as a guard dog.~german shepherd=36;pit bull=23;doberman pinscher=20=doberman;rottweiler=8;bulldog=5
t8721~Name something that's more important to a teenager than to an adult.~friends/popularity=43;clothes=14;talking on phone=13=phone|cell phone;car/driving=11;music=8;dating=5=boyfriend|sex
t8722~Name a game that you see people playing in the park.~frisbee=37;baseball=20;football=11;tag=10;chess=9;basketball=6;soccer=5
t8724~Name something in your home you probably turn on every day.~television=49=tv;lights=34;water=5=faucet|shower;stove=5=oven;microwave=3=microwave oven;radio=2;dishwasher=2
t8726~Name a place where you see a scale.~doctor's office=27=doctor;gym=26;fish market=19;bathroom=14;truck stop=6=weigh station;butcher/deli=5=butcher shop|grocery store
t8728~Name something you'd find in a hearty stew.~beef/meat=35;potatoes=29;carrots=17;beans=8;onions=7;peas=3
t8729~Name something a cheerleader has lots of.~energy=37;pom pom=25;spirit=24;cheers=5;hair=2
t8730~Name an animal in a pet store that probably wouldn't attack someone.~goldfish=42=fish;kitten=14=cat;bunny=12=rabbit;hamster=10;turtle=8;gerbil=6
t8732~Name a game that would be inappropriate at a company party.~spin the bottle=41;strip poker=32;twister=11;truth or dare=11;beer pong=3=drinking games|quarters
t8734~Name something the world's dumbest bank robber might leave at the scene of the crime.~the loot=33=money;id=22=drivers license;fingerprints=20;wallet=14;his gun=5
t8736~Name a food that can be molded into a shape.~jello=47;dough=28=cookies|cookie dough|bread;cheese=9;meatloaf=5=hamburger;mashed potatoes=5=potatoes
t8737~Name a place of business that you would not return to after only one bad customer service experience.~restaurant=41;bank=21;hair salon=10=beauty salon;doctor=10;store=9=department store|grocery store;hotel=7
t8745~Name one of baby's "firsts" that people write down.~word=41=first word|talking;steps=31=walking|first steps;tooth=16=first tooth;smile=8=laugh;haircut=3
t8749~Name something that grows on trees, but isn't fruit.~leaves=49;nuts=25;flowers=10;acorn=8;money=4;pine cones=3
t8752~Name something a ballet dancer has that most people do not.~tutu=29;ballet shoes=25=slippers|ballet slippers;balance/poise=17=grace|flexibility;strong legs=14=legs|nice legs;talent=7;callused feet=5=ugly feet|calluses|bad feet
t8755~Name a way you know your teacher is having a bad day.~yells a lot=36=yells|screaming;grumpy=22=grouchy|theyre grumpy|crabby;extra homework=19=more homework|lots of homework|gives extra homework;gives punishments=16=detention;facial expression=3=frown|theyre frowning|her face
t8756~Name a really long movie.~titanic=43;lord of the rings=19;gone with the wind=15;harry potter=10;king kong=7;dances with wolves=4
t8760~Name something a mother-to-be might ask her friends' advice on before the baby is born.~names=31=baby names;feeding=26=breastfeeding;labor pain=15=pain|labor|does it hurt;potty training=10;must have items=9=what to buy|clothes;sleeping schedule=7=sleeping
t8762~Name something people decorate with in winter to get in the holiday spirit.~lights=43=christmas lights;fake snow=26=snow;pine/trees=13=christmas tree;tinsel/garland=7;wreath/mistletoe=5=holly;candles=4
t8767~Name a place where you would find an usher.~place of worship=30=church;wedding=26;movie theatre=22=theater|movies;funeral=13;concert=7
t8768~Name something you need in order to get a great job.~resume=34;education=30=degree|diploma|college degree;experience=13;good looks=8;personality=5;intelligence=3=smarts|skills;connections=3=references|networking
t8770~Name a sport that can only be played in the winter.~ice hockey=34=hockey;skiing=30=snow skiing;ice skating=15=skating;snowboarding=13;bobsledding=6=bobsled|luge
t8772~Name something you'd eat a lot of if you needed to gain a quick 10 pounds.~candy bar=26=candy|chocolate;potato chips=15=chips;potatoes=15;fast food=14=hamburgers|mcdonalds;ice cream=12;bread=10
t8774~Name something people do in Hawaii that they don't do in Alaska in the winter.~surf=27;swim=25;sun bathe=23=tan;wear bathing suits=7=wear bikinis|wear a bikini|wear shorts;hula dance=6=hula;skinny dip=5
t8776~Name a drink that tastes disgusting when it's warm.~beer=35;milk=26;soda=14=pop;coffee=13;milkshake=8;juice=4
t8779~Name a reason why another driver may flash their headlights at you.~police ahead=38=cop|police|cop ahead|speed trap;driving too slow=23=slow driver|youre driving slow;lights off/on=20=no lights on|turn on lights;brights on=9=high beams|bright lights;deer/animal in the road=7=deer in the road
t8780~Name a place that single people travel to for its party atmosphere.~las vegas=41=vegas;cancun=26=cancun mexico;new orleans=14;new york=8=nyc;amsterdam=4;los angeles=3=la
t8782~Name something twins might always share.~looks=40;parents=27;birthday=24;genes=5=dna;last name=3
t8786~Name something that people put behind their ears.~pen/pencil=50;hair=21;glasses=8=eyeglasses;perfume=6=cologne;earrings=6;cigarette=2
t8788~Name something of her child's that a mom would save forever.~lock of baby hair=40=hair|lock of hair|first haircut;photos=27=pictures|baby pictures;baby teeth=18=teeth|first tooth;clothes=5=baby clothes|shoes;blanket=5;artwork=3=art|drawings
t8790~Name something you can't do in a home gym that you can do in a real gym.~swim=40;run track=33=run|run laps;sauna=8;lift weights=6=heavy weights;socialize=5=talk|meet people|meet girls
t8792~Name something that could ruin a romantic dinner.~passing gas=21=fart|gas;fight=19=argument|arguing;bad food=18=burnt food;phone call=16=phone|phone ringing|cell phone;kids=15=children|crying baby;getting sick=9=food poisoning|getting ill
t8798~Name a fairy tale character whose name would cause her to stand out in the real world.~cinderella=37;snow white=24;little red riding hood=19=little red ridinghood|red riding hood;rapunzel=5;goldilocks=4;sleeping beauty=3
t8800~Name something that probably drops in sales in the winter.~swimsuit=35=bathing suits|swimwear|bikinis;summer clothing=18=shorts|tank tops;pool equipment=16=pool supplies|pools;lawn care=13=lawn mowers;ice cream=6;air conditioner=5
t8808~Name something a clown might be carrying.~balloons=28;pie=21=cream pie;flowers=14;horn=12;ball=11=juggling balls;umbrella=9;handkerchief=4
t8815~Name a reason why you don't answer the phone when you're home.~don't want to talk=33=dont want to|dont feel like it;sleeping=31=asleep;busy=16;telemarketer=7=bill collector;in the shower=7=taking a shower|bathroom
t8816~Name a famous character who is never seen without his mask.~batman=33;spiderman=21;zorro=20;jason voorhees=14=jason;lone ranger=6;the mask=3
t8817~Name something you do to your lawn that you would never do to your wall-to-wall carpet.~water it=39;cut it=36=mow it;fertilize it=13=plant grass;plant flowers=4=plant|plant seeds;rake it=2
t8819~Name a reason a kid might get sent home from school.~got in a fight=35=fight;being sick=21=fever|illness;talk back to teacher=16=talking back;bring a weapon=9=weapon|gun;swearing=7=cussing;smoking=4
t8827~Name an animal character that talks in the movies.~bugs bunny=25=bugs;babe=22;mickey mouse=19=mickey;kermit the frog=10=kermit;daffy duck=8=daffy;porky pig=6=porky;donald duck=5=donald
t8831~Name something you would need if you were putting on a rock concert.~band=26=musicians;stage=19;amplifiers=15=amps;speakers=14;guitar=10;fans=7=audience|crowd;ear plugs=5
t8832~Name something that used to be sold door-to-door.~vacuums=23=vacuum cleaner;book=17=encyclopedia|bibles;magazines=14;cosmetics=14=makeup|avon;cookies=11=girl scout cookies;insurance=10;fuller brushes=6=brushes
t8838~Name a type of magazine that you'd be surprised to see a supermodel browsing through.~sports=26=sports illustrated;car=19=car and driver;cooking=18=food;men's mag=13=playboy|mens;news/politics=11=time;hunting/fishing=7=field and stream
t8846~Name a place where you'd find colorful neon lights.~las vegas=23=vegas;theater=19;times square=18=new york city;bar=16=nightclub;store=11;motel=8;theme park=5=carnival|amusement park
t8847~Name a drink that often comes with a spoon.~milkshake=33=shake;coffee=28;tea=24;hot chocolate=8=cocoa;root beer float=3=float;slush/smoothie=3=slushy
t8848~Name a reason why your kid's teacher might call from school.~sick=51=kid is sick|child is sick;bad behavior=17=misbehaving|bad|kid is in trouble;bad grades=13=failing|grades;fight=11=got in a fight;skipping class=6=skipping school|cutting class
t8850~Name something you buy to go with a guitar.~pick=32;case=28;strings=18=guitar strings;amp=16=amplifier;sheet music=6=music|music book
t8852~Name a reason why teenagers want to get older.~drive=36=get drivers license;drink=33=buy alcohol;move out=12=leave home|freedom;date=6;get a job=3;no curfew=3=stay out late|stay up late|no rules
t8857~Name something a flight attendant sees every day.~passengers=40=people;planes=16;clouds=12;pilot=9;sky=9;in flight movie=4=movies;safety movie=2=safety video
t8859~Name an event that takes place at a church.~wedding=46;prayer service=15=prayer|prayer meeting|mass;baptism=12;bible studies=10;holy communion=5=communion;concert=4
t8860~Name something important that you're careful not to misplace when you move.~keys=42;passport=25=birth certificate;wallet/money=18;jewelry=8;phone=5=cell phone
t8865~Name a messy food you can tell a kid has been eating.~spaghetti=30;ice cream=28;chocolate=23=candy;pizza=10;cake=6=birthday cake
t8867~Name a common sickness that kids seem to get more often than adults.~cold=32;flu=30;chicken pox=28;ear infection=5;strep throat=3
t8868~Name something in your house you wish were just a little bit bigger.~tv=30=television;bathroom=22;bed=13;kitchen=10;closets=9;bedroom=6;backyard=3=yard
t8872~Name an accent that many Americans consider sexy.~french=34=french accent;italian=20;spanish=17;british=17=english;southern=4;australian=3;irish=3
t8874~Name a profession where neatness counts.~doctor/nurse=35=surgeon;maid=23=housekeeper|cleaning;teacher=16;secretary=14;accountant/banker=9=accounting
t8881~Name something people wear that has their company logo on it.~shirt=40=t shirt;hat=38;jacket=10;uniform=7;badge=3=name tag
t8882~Name a measurement a man probably doesn't know about his wife's body.~her waist=33=waist size;bust=30=bra size|breast size|bust size;her hips=10=hip size;her weight=7;butt size=7=butt;feet size=6=shoe size
t8885~Name a Halloween costume adults wear to look sexy.~nurse=34;maid=21=french maid;devil=17;cat=11=cat woman;witch=9;vampire=4;cop=3=police officer
t8886~Name a modern device that older people have trouble using.~computer=46;video player=21=dvd player|vcr;hearing aid=11;microwave=8;telephone=5=cell phone|smartphone;remote control=2=remote|tv remote
t8891~Name a kind of drink you wouldn't want to have spilled on you.~wine=36=red wine;coffee=35=hot coffee;beer=13;juice=8=grape juice|tomato juice;milk=5
t8892~Name a color most people wouldn't want to paint their house.~black=27;pink=23;purple=22;orange=9;red=7;white=4;green=2
t8894~Name an occasion that it would not be fashionable to arrive late to.~wedding=42;funeral=30;work/meeting=13;job interview=7=interview;court=5
t8895~Name a hobby or activity in which you'd love to get lessons from a pro.~golf=44;tennis=19;piano=10;football=8;playing guitar=6=guitar;dancing=6;singing=4
t8897~Name something that might be advertised on the bulletin board at a college.~roommate wanted=27=roommate;jobs=26;books=13=books for sale|textbooks;lecture=10;concert=8;classes=4;tutoring=4
t8898~Name something you might see in a museum about the Old West.~gun=31;pictures=24=photos|paintings;covered wagon=16=wagon;stagecoach=14;buffalo=12
t8899~Name something a mom says that her kids pretend not to hear.~clean your room=43=do your chores|clean up;go to bed=18=go to sleep|bedtime;do your homework=12;eat your vegetables=8;be quiet=7=stop talking;their name=4;no=3
t8901~Name something about a teddy bear that's different from a real bear.~huggable=29=cuddly|can hug it;stuffed=19;smaller=16=size|its small;softer=12=soft|softness;no teeth=10=teeth|no claws;safe=7=wont hurt you|not dangerous|doesnt bite
t8904~Name a type of business that you can smell before you see it.~bakery=34=bread factory;restaurant=30;fish market=13=seafood;sewage treatment=9=sewage plant|sewage|garbage dump;coffee shop=6;florist=5=flower shop
t8905~Name something you might see at a bus stop.~people=37;bench=23;bus=13;bus signs=10=sign;bus schedule=8=schedule;poster=6=advertisements
t8907~Name a food that's noisy when people eat it.~chips=44=potato chips;popcorn=23;celery=10;carrots=9;apple=8;cereal=5
t8908~Name the best place to be on a winter night.~near the fireplace=37=fireplace|by the fire|in front of a fire|by the fireplace;home=28=house;in a warm bed=14=bed;in a warm place=5=somewhere warm|hawaii;mountains=5;cozy cottage=4
t8910~Name someplace that kids need their parents to drive them.~school=41;the mall=20;the movies=15=movie theater;clubs/practice=12=soccer practice|baseball practice;friend's/party=10=friends house
t8911~Name an occupation that might get tired of wearing the same thing every day.~nurse=33;doctor=26;police officer=21=police|cop;food server=13=waitress|mcdonalds;mail carrier=4=mailman
t8912~Name some leisure activity you often spend more time doing than you originally expected to.~reading=31;watching tv=18;sleeping=15;golfing=9;swimming=9;shopping=8;using a computer=6=computer|internet|video games
t8914~Name an activity that could be rained out.~sports event=45=baseball game|baseball|football game|ball game;picnic=34;wedding=10;concert=7;barbeque=3=bbq|cookout|barbecue
t8918~Name a common potato chip flavor.~barbecue=45=bbq;sour cream/onion=14;salt and vinegar=12=vinegar;plain=11=regular|original;cheddar=11=cheddar cheese|cheese;ranch=6
t8920~Name a Halloween costume people wear if they don't want to go all out.~ghost=50=sheet;witch=36=witch hat;pumpkin=5;vampire=4;pajamas=3
t8922~Name something you'd hate for your doctor to forget before operating on you.~anesthetic=42=anesthesia|numb you|put you to sleep;wash hands=27;my name=7;procedure=6;rubber gloves=5=gloves|wear gloves;drugs=5=pain medicine
t8924~Name something that will make a person age faster.~smoking=44=cigarettes;sunbathing=23=sun|tanning;drinking=16=alcohol|drugs;lack of sleep=8=no sleep;stress=5=worry
t8928~Name an animal with a fluffy tail.~rabbit=41=bunny;cat=19;squirrel=14;husky/dog=12;fox=7;skunk=4
t8931~Name something that might have nuts in it.~candy=33=candy bar|chocolate;cookies=21;brownies=18;pies=15=pecan pie;cake=9
t8932~Name a food you cook for which you don't need to read a recipe.~eggs=34;rice=19;mac and cheese=11=macaroni and cheese|macaroni;soup=10;spaghetti=10=pasta;frozen pizza=8=pizza;cookies=6
t8934~Name something contagious that kids sometimes catch, but adults seldom do.~chicken pox=38;cold=32;measles=13;lice=7=head lice;mumps=5;pink eye=3=pinkeye
t8935~Name something on a baby that might be described as "chubby."~cheeks=48;legs=32=thighs;belly=7=stomach|tummy;arms=5;hands=3;feet=3
t8936~Name something that only a nosy person would look through.~your windows=24=neighbors window;your diary/journal=20;medicine cabinet/closet=19;your purse=15;your mail=11;cell phone records=4=phone|cell phone;your trash=3=garbage
t8939~Name a place where you might see lots of minivans in the parking lot.~school=28;mall=26;sports game=21=soccer game|soccer field;park=12;car dealership=6=car lot;grocery store=5=walmart
t8940~Name your favorite filling in a Valentine's Day chocolate.~caramel=31;cherry=30;strawberry=13;chocolate creme=13=chocolate cream|chocolate;nut=4;peanut butter=3;vanilla=3
t8942~Name something Hawaiians do to celebrate winter.~lu'au=30;dance=28=hula dance|hula;surf=14;party=11;decorate=8;swim=3
t8944~Name a kitchen appliance that is hardest to clean.~stove/oven=45;blender=16;refrigerator=11=fridge;microwave=10;toaster=8;coffee maker=7=coffee pot|coffeemaker
t8945~Name something that people have a desire to smash.~pumpkin=33;glass=28=bottles|glass bottles;bugs=13=spiders;cans=10=beer cans;potatoes=5;eggs=4
t8946~Name something people go to that might be sold out.~concert=47;movies=25;sports event=11=football game|baseball game;theater=9=play;musical=3
t8951~Name something a man might put in his hair.~gel=42=hair gel;mousse=24;grease=10;shampoo=7;hair spray=7;dye=5=hair dye|color;oil=3;texturizer=2
t8952~Name something you expect to see when you watch the Academy Awards.~movie stars=26=actors|celebrities|stars;designer clothes=18=dresses|gowns|beautiful dresses;acceptance speeches=15=speeches;red carpet=12;fans=10;bad dance numbers=6=dancing;musicians=5
t8955~Name something you may do if you were trying to woo a cowboy.~ride a horse=33=horseback riding;ride in rodeo=24=rodeo;wear boots=13=cowboy boots|wear cowboy boots;lasso him=12=rope him|lasso;use cowboy slang=8=talk like a cowboy;wear cowboy hat=5=cowboy hat
t8958~Name a jelly bean flavor.~cherry=26;licorice=24=black licorice;lemon=11;strawberry=11;orange=7;grape=7;watermelon=6
t8959~Name a language spoken in Europe.~french=49;english=21;spanish=11;german=9;italian=6
t8960~Name a place in your house that you don't bother decorating.~bathroom=31;closet=25;basement=19;garage=12;laundry room=5=laundry;attic=4
t8961~Name something that grows without being watered.~hair=28;weeds=25;cactus=19=cactus plant;people=17;nails=3=fingernails|toenails
t8962~Name something Boy Scouts and Girl Scouts both learn to do.~start fire=38=make fire|build a fire;door to door sales=27=sell things|sell cookies|sell stuff;camp=24;community service=6=help people|help others;first aid=3
t8965~Name a word men use to mean friend.~buddy=40;bro=23=brother;pal=16;dude=7;mate=5;chum=4
t8967~Name something you use to cover up bad smells in your house.~air freshener=48=febreze|lysol|spray;candles=38;perfume=6;incense=3;baking soda=3
t8969~Name something you see a lot of when you look out the window on a long car ride.~trees=41;vehicles=26=cars;fields=9;cows=8;road=6=highway;billboards=4=signs;mountains=3
t8971~Name something you'd be turned off to hear your date bragging about.~their wealth=38=money;their conquests=34=ex girlfriend|exes|sex|past relationships;their looks=10;their job=5;their education=3;their car=3
t8975~Name something a pro athlete might do to prepare for a game.~stretch=42;warm up=35=practice;meditate=9=pray;eat well=4=eat|eat right;plenty of sleep=4=sleep|rest
t8976~Name something that Godzilla would crush at Disney World.~bambi=30;mickey mouse=25=mickey;castle=15=cinderellas castle;people=10;epcot center=9=epcot;space mountain=5;tea cups=5
t8979~Name something an impatient person might do while waiting in line.~complain=27=huff and puff|complain loudly;tap foot=25;yell=14;bite nails=12;swear=9=cuss;sigh/moan=6
t8980~Name something you don't want the person next to you to do while you're eating.~pass gas=28=fart|burp;sneeze=22;smoke=19;blow nose=15;cough=8
t9117~Name something that would make you freak out if you lost it.~wallet=28;wedding rings=20=ring|engagement ring;cell phone=18=phone;keys=14=car keys;money=11;child=9=kid
t9118~Name a measuring device.~ruler=33;measuring cup=26;tape measure=19=measuring tape;measuring spoon=10=teaspoon;yard stick=9
t9122~Name something that might be described as steamy.~romance=33=romance novel|sex|love;shower=32;sauna=16;movies=12;vegetables=7=broccoli
t9124~Name something a teenager might use to cover a hickey on their neck.~makeup=48=concealer;scarf=20;turtleneck=19=turtle neck;band-aid=9;collar=3=shirt collar
t9125~Name something a man owns that he might try to bet in a big poker game.~watch/jewelry=48=rolex|wedding ring;car=31=truck;house=11;money=4;the farm=2;playstation=2
t9130~Name something that might have a cherry on or in it.~ice cream sundae=44=sundae|ice cream|banana split;cherry pie=17=pie;drink=13=soda|shirley temple;yogurt=9;chocolate covered=7;cake=6=cheesecake;cherries jubilee=4
t9132~Name something in a restaurant that had better not be dirty, or you'll get up and leave.~utensils=33=silverware|fork;dishware=30=plates|dishes|glasses;table=10;chef=8;kitchen=6;food=5;washroom=4=bathroom|restroom
t9141~Name something you only use in the summer.~swimsuit=36=bathing suit;swimming pool=22=pool;sunscreen=20=sunblock|suntan lotion;air conditioner=16=ac|fan;grill=6=bbq|bbq grill
t9142~Name a sport where you see players behaving badly.~hockey=52;basketball=23;football=10;baseball=6;soccer=5;wrestling=2
t9152~Name something you might see at Hogwarts.~harry potter=31=harry;ghosts=20;wizards=19;magic=12;wands=10=magic wand;owls=8
t9157~Name a reason why a person might wear a hat.~bad hair day=33=bad hair|messy hair;cold weather=26=cold|keep warm;bald=21=baldness|theyre bald;block sun=15=sun|sun protection|its sunny|shade from sun;rain=5
t9170~Name something a student probably would not want to attempt the first day of driving school.~parallel parking=44=parking;speeding=15;highway=13=freeway|driving on the highway|freeway driving;u-turn=11;driving=8;reversing=4=backing up|drive backwards
t9175~Name something that gets carved.~pumpkins=30;turkey=25;wood=14;initials=13=names;stone=4;ice=4;roast=2=ham
t9176~Name a pet some people keep that others would try to kill if they saw it in their house.~snakes=30;rats=25;mice=24;cat=6;lizard=5;piranha=5;pigs=2
t9182~Name something you look for in a potential spouse.~trustworthy=30=honesty|trust|honest|loyalty;sense of humor=17=humor|funny;kindness=13=kind;loving=12;personality=9;money=8;looks=6=attractive|good looks;profession=5=job|good job|career
t9186~Name a popular tattoo that you'd be shocked to see on a tough mob boss.~heart=40;flower=24=rose;mom=16;butterfly=10;angel=6;fairy=3
t9196~Name a reason a person might call into a radio show.~make request=25=song request|request a song;for prizes=24=win prizes;for tickets=22=win tickets|concert tickets;win money=14=win cash;contest=9=win contest;dedication=4=dedicate a song;desperate=2
t9204~Name a popular dish made with ground meat.~meatloaf=38;spaghetti=28=lasagna|spaghetti and meatballs;taco=17;sloppy joes=10;hamburgers=7=burger
t9206~Name something you have to watch out for when you're walking down the street.~people/muggers=29=criminals;cars/traffic=26;dog poop=15=poop;potholes/cracks=13=holes;dogs/animals=12
t9214~Name something people bungee jump off of.~bridge=51;cliffs=23;buildings=9;mountain=7;tower=6=crane
t9218~Name an instance where two macho men might hug one another.~sporting event=34=football game|winning game|game|super bowl;wedding=23;family reunion=20;funeral=14;new father=8=birth of a child
t9219~Name something that mothers pass down to their daughters.~jewelry=37=wedding ring|rings;advice/wisdom=25;clothes=14=wedding dress;looks/genes=12=hair color;cooking/recipes=5
t9237~Name a reason you get butterflies in your stomach.~wedding=36=getting married|marriage;going on a date=30=first date|kiss;job interview=17=interview;public speaking=12=speech|giving a speech|speaking in public;roller coaster=5
t9251~Name a wild animal found in the U.S.~bears=38;wolves=25=coyote;mountain lions=18=cougar;deer=11;foxes=8
t9252~Name a genre of music you think a pirate might like.~hip hop=37=rap;rock and roll=29=rock|rock n roll;country=11;jazz=11;pop=7;heavy metal=5=metal
t9258~Name a public place where only the world's least romantic guy would propose.~restroom=42=bathroom;bar=24;library=9;fast food restaurant=9=mcdonalds|burger king;workplace=5=work;mall=5;sports game=4=baseball game|football game
t9274~Name something you might have on your lap.~children=31=child|baby|kids;laptop=22=computer;dogs=19;cats=15;napkins=8;blankets=5
t9284~Name an excuse a husband gives for not going with his wife to church.~too tired=34=tired;watching sports=28=football|football game|watch football;sick/in pain=22=headache|not feeling well;work around home=6=yard work|mow the lawn|work|have to work;not religious=2=doesnt believe in god|atheist;church is boring=2=boring
t9292~Name something that some people are afraid to ride on or in.~airplane=44=plane;motorcycle=21;roller coaster=16;horse=4;boat=4;elevator=3
t9294~Name a public place where it's ok to scream.~amusement park=31=theme park;rock concert=24=concert;playground=18;movie theater=17;sports event=5=football game|baseball game;spookhouse=3=haunted house
t9296~Name a trick that people teach their pets.~sit=44;roll over=22;fetch=11;shake=11;stay=5;play dead=4
t9299~Name an animal that appears in a lot of fairy tales.~horses=27;wolves=21;dragons=18;rabbits=17;mice=12;bears=5
t9308~Name something that has a needle.~sewing machine=47;syringe=21=hypodermic needle|shot;record player=14=record;tattoo machine=9=tattoo gun|tattoo;speedometer=4;tree=3=pine tree|christmas tree
t9312~Name something you'd find on a person's arm.~watch=49=wristwatch;tattoo=23;hair=16;sleeve=3;bracelet=2;freckles=2=moles
t9315~Name an insect most people find harmless.~ants=48;fly=20;ladybug=18;roly poly=4;caterpillar=2;daddy longlegs=2;butterfly=2;earthworm=2=worm
t9320~Name something you might take mountain climbing.~rope=47;water=25=water bottle;backpack=13;boots=9=climbing shoes|shoes;first aid kit=6=first aid
t9321~Name a kid's game that an over-caffeinated teacher might be tempted to join at recess.~tag=34;kick ball=27;monkey bars=16;swings=15;jump rope=8=jumproping
t9322~Name something you might freeze.~water=38;meat=28=chicken;ice cream=19;popsicle=5;drinks=5;leftovers=4
t9329~Name one of the basic necessities of life.~food=46;water=24;air=11=oxygen;love=6=sex;shelter=5=home|house;health=3
t9331~Name something you fill with air.~balloons=51;tires=28;lungs=9;air mattress=7=bounce house|mattress;basketball=5=football|ball
t9332~Name an animal whose legs you eat.~chicken=47;frog=23;lamb=9=sheep;pig=7;turkey=5;rabbit=3;crab=3
t9334~Name something you might see in the Macy's Thanksgiving Day Parade.~floats=42;santa=34;turkey=11;balloons=8=snoopy;marching band=5=bands
t9337~Name something that makes people sneeze.~pepper=52;pollen=30=flowers;dust=6=dirt;ragweed=3;colds=2
t9341~Name something that a rich kid might brag about to his schoolmates.~car=40;money=33;house=6;clothing=6=shoes;toys=4=video games;rich parents=3=parents
t9345~Name something you can read from.~book=51=magazine;e reader=16=kindle|nook;dictionary=13;computer=10=laptop;ipad=5;phone=5=cell phone
t9350~Name something you'd get a dirty look for doing in the movie theater.~talking=40=talking loudly;smooching=36=kissing|making out;texting=10=texting on phone|using cell phone|cell phone|talking on phone;flatulence=8=farting;snoring=3=sleeping
t9367~Name something a guy might rent for a special date.~limo=46=limousine;car=26=sports car;tuxedo=17=tux;hotel room=4=room|hotel;spa=2
t9375~Name something people use to carry water.~bucket=42=pail;canteen=16;thermos=15;jug=13;bottle=6=water bottle;pitcher=4;glass=2=cup
t9376~Name something that's routinely done to a person when he's arrested.~handcuffed=38=cuffed;read rights=36=miranda rights;fingerprinted=10;mug shot=6=picture taken|photographed;questioned=4=frisked|searched
t9377~Name something a farmer might be embarrassed to say he doesn't know how to do.~milk cow=37;plant=31=grow crops|plant crops;drive tractor=13;fix tractor=3;use computer=2=email;read=2;ride horse=2;mow lawn=2
t9380~Name something that begins with "The Real..."~world=47=the real world;mccoy=21=the real mccoy;deal=12=the real deal;thing=11=the real thing;life=2=the real life;steele=2
t9381~Name something you never forget how to do.~ride a bike=34;tie shoes=28;drive=16;walk=9;cook=7;talk=6
t9397~Name something people use to foretell the future.~crystal ball=41;tarot cards=21=cards;fortune teller=15=psychic|palm reader;horoscope=11=astrology;ouija board=5=ouiji board
t9398~Name something you wear that you don't replace or buy new very often.~coat=32=winter coat|jacket;shoes=26=boots;underwear=21;jewelry=10=wedding ring;glasses=6=sunglasses;jeans=4=pants
t9399~Name something a high school student might do in gym class.~run=48=laps;push-ups=18=pushups;rope climbing=15=climb rope;jumping jacks=11;sit-ups=8=situps
t9409~Name something that people soak.~feet/themselves=49=body;clothes/laundry=39;dishes=5=pans|pots;dentures=4=teeth|false teeth;beans=2
t9411~Name a part of the body you'd be shocked to hear your grandmother got pierced.~bellybutton=35=navel;bosom=23=breast|nipple;nose=15;tongue=11;ears=9
t9418~Name a short phrase that begins with "hang."~hang ten=21;hang out=18;hangman=17;hangover=14;hang loose=9;hang on=8;hang in there=8=hang in there baby
t9424~Name something you might accidentally leave on all night.~television=37=tv;lights=27;oven=18=stove;computer=12;contact lenses=6=contacts
t9426~Name your favorite thing to do at parties.~dance=45;socialize=21=talk|mingle|talk to people;drink=18=drink alcohol;eat=8;sing=6
t9432~Name something belonging to their children that all parents are sometimes tempted to look through.~diary/journal=50;dresser/drawers=17=underwear drawer;backpack/bookbag=12;their bedroom=8=room|closet;wallet/purse=5
t9442~Name something you put on top of ice cream.~chocolate syrup=50=chocolate|chocolate sauce|hot fudge|fudge;sprinkles=16;cherries=10;nuts=10=peanuts;whipped cream=9;caramel=5
t9448~Name something you wipe.~buttocks=23=butt;runny nose=22=nose;kitchen table=17=table;your face=15=mouth;countertop=9=counter;windows=8;tears=6
t9449~Name something that bothers airline passengers the most.~waiting=23=delays|delayed flight|long wait;baby=23=crying baby;seating=19=leg room|small seats;passengers=16=other passengers|rude people;security=7;turbulence=4=bumpy ride
t9452~Name something you do when your zipper gets stuck.~unstick it=49=unzip|fix it|pull harder|pull on it|yank it;swear=22=cuss|curse;scream=12;change pants=5=take off pants;panic=3;cover with a sweater=3=cover with shirt|cover it up
t9455~Name something that might put a kid on Santa's naughty list.~swearing=31=cussing|cursing;bad grades=26;fighting=20=hitting;stealing=14;bullying=9=being mean
t9457~Name a public place you might see someone snoring.~church=23;movie theater=18=movies|theater;airport=18;bus=16;libraries=11;hospital=7=waiting room
t9467~Name a profession that is very stressful.~doctor=38;lawyer=19;teacher=16;police officer=12=police|cop;nurse=8;customer service=7
t9468~Name an activity you do in the summer that is harder to do with a baby.~swimming=47;go to the beach=14;camping=11;traveling=9=vacation;hiking=8;jogging=6=running;surfing=5
t9469~Name a dance that is no longer hip.~the twist=45;waltz=18;the macarena=14;disco=12;jitterbug=6;electric slide=5
t9472~Name a place where you get news that's not exactly reliable.~tabloids=25=magazines|national enquirer;tv=22=television|fox news;internet=19=online|facebook;work=16=coworkers;newspaper=10;friends=7=neighbors
t9479~Name a place people drag themselves to because they think it's good for them.~to church=42;to the gym=31;movies/theater=7=opera|museum;doctor's/hospital=7=doctors office;to a spa=4;the dentist's=4=dentists office
t9482~Name something that might live in a crypt.~mummy=37;vampire=21;zombie=11;skeleton=9=dead people;bats=7;crypt keeper=6;ghost=5;spider=4
t9492~Name something you might donate.~money=35;clothes=33;blood=15;kidney=7=organs;heart=3
t9502~Name something kids buy at a college campus store.~books=49=textbooks;clothes=16=sweatshirt|t shirt;pen=11;paper=9;notebooks=6;book bag=4=backpack
t9506~Name a word or phrase used to start a toast.~attention=33=may i have your attention|attention please;cheers=31;congratulations=16;excuse me=11=excuse me please;ladies and gentlemen=9=ladies and gentleman
t9509~Name something people bring to a wedding.~gifts=37=presents;camera=27;confetti=19=rice;guest=12=date;cash=5=money
t9515~Name something you use every day.~toothbrush=39;bathroom=18=toilet;telephones=14=phone|cell phone;car=13;water=9;soap=7
t9516~Name a reason you might not answer the door if you were home.~use the bathroom=41=in the bathroom|in the shower;salesperson=20=salesman|sales person|solicitor;jehovah's witness=18;sleeping=14=asleep|taking a nap;bill collector=7
t9518~Name a member of the British royal family.~queen elizabeth=30=the queen|elizabeth;prince charles=25=charles;prince william=19=william;princess diana=13=diana|princess di;prince harry=7=harry;kate middleton=6=kate
t9519~Name a place where it would be fun to play hide and seek, but where you aren't allowed to.~graveyard=26=cemetery;shopping mall=24=mall;church=21;schools=18=library;department store=11=grocery store|store
t9522~Name a way in which parents spy on their teenagers.~room=30=search room|going through their room|snoop in room;emails=21=read emails;facebook=15;listen on phone=11=listen to phone calls|eavesdrop|listen to phone conversations;mobile phone=8=cell phone|read text messages|check phone|text messages|gps;ask other people=6=ask their friends|talk to their friends;webcam=4=cameras|hidden camera;baby monitor=3
t9535~Name a Caribbean island.~jamaica=43;bahamas=37;aruba=7;cuba=7;barbados=6
t9537~Name something a doctor does that a patient has to remain still for.~shot=23=give a shot|needle|injection;check vitals=18=blood pressure|take blood pressure|temperature;surgery=17=operation|operate|stitches;examination=17=exam;x-rays=15=mri;draw blood=5=blood test|taking blood
t9544~Name a reason you'd congratulate someone.~married/engaged=27=wedding|marriage|engagement|getting married;job/promotion=25=new job;birth of baby=21=having a baby|new baby|birth of a child|pregnant;graduation=12=graduating;won something=5=winning|win lottery;birthday=5
t9547~Name something you might replace after a divorce.~house=31=home;spouse=30=husband|wife;bed=22;car=11;furniture=6=couch
t9555~Name something you may forget to turn off.~lights=37;oven=25=stove;iron=21=curling iron;television=11=tv;heater=6
t9559~Name a food that goes off quickly.~milk=37;fish=13;chicken=10;meat=9=beef;cheese=8;bread=7;banana=5;cream=5
t9561~Name a household chore you do standing up.~wash dishes=40=dishes;vacuuming=28;sweeping=14;mopping=7;ironing=6;cooking=5
t9567~Name a job that involves secrecy.~fbi agent=31=fbi;cia=28=spy|cia agent;lawyer=20;doctor=11=therapist;us president=9=president
t9570~Name something you do to pass time at work.~read=28;working=22;talk=19;internet=15=surf the internet;listen to music=9=listen to radio;text messages=7=texting
t9572~Name something that's hidden that kids try to find.~presents=50=gifts|christmas presents|christmas gifts;easter eggs=32;candy=10=chocolate;cookies=2=cookie jar;money=2
t9578~Name something an obnoxious driver does.~cuts you off=27=cuts off people|cutting people off;obscene gesture=26=flips you off|flip the bird|gives the finger|flipping people off|middle finger;honks the horn=15=honking;yells/hollers=7;weaves in and out=7=weaves|swerves;tail gates=6=tailgates;speeds=5=drives too fast
t9588~Name something pirates may do when they are bored.~drink=36=drink rum;sing=21;sleep=17;fight=14=sword fight;play cards=12=cards
t9594~Name a situation where you would use a map.~traveling=30=trip|road trip;lost=27=lost driving|getting lost;driving=24;vacation=14;asking directions=5=finding directions
t9597~Name something you would not want to happen while stuck in traffic.~need the bathroom=45=having to go to the bathroom|have to pee|need to pee;run out of gas=21=no gas;break down=18=car breaks down|overheat;car accident=11=accident;flat tire=5=blow a tire
t9599~Now that phone booths are a thing of the past, what might Clark Kent go into to become Superman?~bathroom=52=public bathroom|restroom|toilet;dressing room/store=26=changing room|closet;his car=9=taxi;subway=5;elevator=4;restaurant=3
t9604~Name something that you might find on your car windshield.~parking ticket=28=ticket;flyers/ads=22=ad|flier;bird droppings=16=bird poop|bird crap;windshield wipers=15=wipers;stickers/decals=8=parking sticker|inspection sticker;insects=4=bugs
t9605~Name a title of royalty that is also a name for a dog.~prince=34;duke=23;king=17;princess=12;queen=6;duchess=5
t9606~Name something funny someone could do to ruin the family photo.~make funny face=40=make a face;stick tongue out=33=stick out tongue;bunny ears=15=rabbit ears|give bunny ears;flip the bird=4=give the finger|flip off camera;photobomb=4;costume=4=wear a mask
t9609~Name your favorite Beatles song.~hey jude=34;yellow submarine=27;let it be=17;yesterday=12;i want to hold your hand=10
t9620~Name an animal you might see if you visited the rain forest.~monkey=38;snake=29;parrot=20=bird|toucan;frog=7=tree frog;crocodile=6=alligator
t9621~Name an occupation in which you'd have to get used to kids being afraid of you.~clown=41;teacher=30;doctor=19=dentist|nurse;police=6=police officer|cop;principal=4
t9626~Name something that makes a sound when you open it.~soft drink=48=soda|soda can|pop can;car door=15=car;house door=10=door|front door;canned food=9=can;refrigerator door=5=refrigerator|fridge;jack in the box=4;champagne=3;music box=2
t9629~Name something a construction worker often uses.~a hammer=42;hard hat=28=helmet;bulldozer=14=tractor;crane=9;drill=7
t9631~Name a job that requires using the telephone a lot.~sales=41=telemarketer|telemarketing|salesman;operator=31=phone operator;receptionist=11;secretary=7;phone polling=2=customer service
t9632~Name something people do with their fingernails.~bite=35=bite them;paint=24=paint them;clip=19=cut|cut them|clip them|trim;polish=14=polish them;file=8=file them
t9636~Name someone you would be embarrassed to curse in front of.~priest=42=pastor|preacher;parents=28=mom|mother;grandmother=19=grandma|grandparents;teacher=6;a crush=5
t9637~Name a time that might be proudest moment in a person's life.~giving birth=38=birth of child|having a baby|having children;graduation=37=graduating college|graduating|college graduation;marriage=15=getting married|wedding;new job=2=getting a job|promotion;buying a house=2=buying a home
t9642~Name something a woman does for beauty that a man also does.~haircut/styled=44=cut hair|style hair|do hair|comb hair;shaves=19=shave legs;bathes/showers=14;gets facial/mask=8=facial;uses face cream=5=lotion|moisturize;manicure/pedicure=4=get nails done|nails
t9651~Name something you would expect to find in heaven.~angels=41;god=35;jesus=11;heavenly gates=8=pearly gates|gates;family=5=family members|loved ones
t9660~Name something a diver might look for underwater.~marine animals=52=fish|sharks|animals;treasure=22=gold|buried treasure;shells=10=sea shells|pearls|coral;missing person=8=body|dead body;sunken ship=5=shipwreck|ship
t9674~Name something a child outgrows.~clothes=40;shoes=27;toys=17;being scared of the dark=9=fear of the dark|being afraid of the dark;bed wetting=6=wetting the bed
t9688~Name something you bake.~cake=49;cookies=24;pie=12;brownies=8;bread=7
t9702~On a dating website, what activity do people often list as a pastime?~reading=45;sports=20=golf|working out;dancing=15;hiking=10;watching movies=5=movies|watching tv
t9722~Tell me a way that a babysitter knows the parents are nervous about leaving.~hesitate to leave=28=wont leave|take a long time to leave;calling repeatedly=21=call a lot|keep calling|call every five minutes;crying=19;lots of questions=12=ask a lot of questions|questions;leave phone numbers=10=leave lots of numbers|emergency numbers|phone numbers;lots of instructions=7=instructions|long list|a list|lots of rules|list of instructions
t9726~Tell me something you put in an emergency road kit.~flares=35=road flares;flashlight=33;first aid kit=12=first aid|band aids;blanket=6;car jack=5=jack;water=5;jumper cables=4
t9731~Tell me something that can momentarily blind you.~sun=52=sunlight;bright light=30=headlights|light|flashlight;camera flash=11=flash|camera;pepper spray=4=mace;love=3
t9736~Tell me who was at the door the last time you pretended not to be home.~salesperson=29=salesman|sales person|solicitor|jehovahs witness;collections/landlord=19=bill collector;parents/in laws=12=mother in law|mom;neighbor=12;cops=10=police;friend=10;postal worker=6=mailman
t9755~Tell me something a recipe instructs you to do that sounds violent.~beat=43=beat eggs;whip=31;pound=14;chop=4=cut|chop up;mash=3=smash|crush;grind=3
t9761~Tell me a noise that would make you call the police.~gunshot=48=gun;breaking glass=21=glass breaking;scream=19=yelling;car crash=6=crash;explosion=3=bomb
t9762~Tell me a situation where it is difficult to keep your cool.~argument=31=fight|arguing;long lines=22=waiting in line;car accident=17=accident;traffic=14=traffic jam;break up=10;court=6
t9777~Tell me something that might distract you at work.~phone=28=cell phone|telephone;coworkers=23;cute people=14=cute coworker|cute guy;talking=14=people talking;internet=13=facebook|computer;loud noise=8=noise
t9788~What might you find out about a man that would make you think he wasn't ready to commit?~two timing=46=cheater|hes a cheater|hes cheated|he cheats|dating other women;lives with parents=22=lives with mom|lives at home;parties a lot=13=partying|drinks;young=7=too young|his age;hung up on ex=5=still loves ex|not over ex;no job=3=unemployed
t9798~What might a health inspector find in a restaurant that causes it to get a poor score?~rodents=41=rats|mice;bugs/roaches=27=cockroaches;dirty dishes=16=dirty kitchen|dirt;mold=5;hair=5=hair in food
t9802~Which color of car do you think gets pulled over most often?~red=49;black=28;white=11;silver=6;blue=3;green=3
t9807~Why would someone like Star Wars, but not Star Trek?~characters=40=darth vader|yoda;more action=27=action;light sabers=13;prefer movies=11=its a movie|better movies;special effects=7=better special effects|better effects
t9808~Without yelling, how does a mime defend his position in an argument?~gesture=45=hands|hand gestures;point finger=26=middle finger|pointing|finger;facial expression=13=make faces|faces|frown;battle=5=fight;stomp=4=stomp his feet
t9809~Which famous painter would you ask to paint your portrait?~picasso=49=pablo picasso;van gogh=15=vincent van gogh;da vinci=12=leonardo da vinci|leonardo;monet=12=claude monet;michelangelo=10
t9810~What topic would you see in a women's magazine that's never in a men's magazine?~makeup=37=cosmetics;period=29=menstruation|pms;fashion=12=dresses|clothes;cooking=10=recipes;pregnancy=10=having a baby
t9811~Which spooky Halloween character would you hate to run into in a dark alley?~jason=35;dracula=23=vampire;ghost=15;witch=6;frankenstein=6;freddy krueger=6=freddy;zombie=5
t9814~What do some people refuse to go swimming without?~bathing suit=41=swimsuit|bikini;sunscreen=16=sunblock;goggles=14;a swim cap=12;float/inner tube=7=tube;life vest/floaties=5=life jacket;a friend=5=a buddy
t9816~What square object in your home could you not live without?~tv=37=television;computer=17;microwave=15;stove=14;table=12;washer=3=washing machine|dryer
t9817~What kinds of clothes and accessories would you find in the closet of a truck driver?~trucker hat=39=hat|baseball cap|baseball hat;jeans=22;flannel shirt=18=flannel|plaid shirt;boots=9=work boots;t shirts=7;overalls=3
t9821~What do Santa Claus, the Easter Bunny, and the Tooth Fairy have in common?~some don't believe=33=not real|theyre not real|fake|imaginary|make believe;special occasions=26=holidays;bring gifts=18=gifts|give gifts|leave gifts|bring presents;kids love them=13=kids|kids believe in them;visit at night=3=come at night|night
t9822~Where might you be if you're sitting in a cramped spot for a long time?~car=33;airplane=30=plane;bus=19;train=5=subway;church=4;jail=3=jail cell;school=3
t9825~What might some women love more than their spouse?~children=36=kids;money=23;shopping=12;shoes=9;pet=8=dog|cat;chocolate=4;jewelry=3=diamonds
t9827~Who or what would you not want to meet in the middle of a hiking trail?~bear=51;snake=24;criminal=12=murderer|killer|robber|serial killer;mountain lion=5=cougar|lion;wolf=3;big foot=3
t9828~What item do people always keep inside their cars?~flashlight=30;map=18=gps;umbrella=14;registration=13=insurance;sunglasses=11;tissues=8=napkins|kleenex
t9829~What profession would you want your mate to have just because it'd be useful around the house?~plumber=27;carpenter=25=handyman;doctor=15;housekeeper=13=maid;chef=7=cook;electrician=5;mechanic=5=car mechanic
t9830~Which animal has the best chance of winning at the hurdles?~horse=32;kangaroo=27;cheetah=12;dog=10;giraffe=8;rabbit=5;gazelle=3
t9832~Which quality do you think a boss looks for first when hiring a new employee?~appearance=27=looks|dress;honesty=18;experience=14=job experience|skills;personality=14;education=10;intelligence=9=intelligent|smart;confidence=5
t9834~What do college students do that annoys their professors the most?~talk=32=talk in class;fall asleep=18=sleep|sleep in class;skip class=17=not show up|miss class|skip;cheat=13;text message=9=text|use cell phone|play on phone;arrive late=8=come in late|come to class late|being late;chew gum=3
t9836~What kind of bread would be horrible for making a sandwich?~banana=33=banana bread;garlic=25=garlic bread;cinnamon raisin=19=cinnamon bread|raisin bread|raisin;cornbread=11;pumpkin/zucchini=6=pumpkin bread|zucchini bread
t9838~Who do many celebrities thank after a win at an awards show?~god=51;fans=16;parents=15=family|mom;partner=6=husband|wife|spouse;producer=5;director=3
t9840~Which kind of pants are best to wear when you're planning to overeat at Thanksgiving?~sweatpants=38=sweats;stretch pants=35=elastic pants|elastic waist pants|stretchy pants|yoga pants;jeans=18;overalls=3;track pants=3=jogging pants|pajama pants
t9841~What is the best part of a 4th of July parade?~fireworks=41;floats=26;candy=19;music=7=marching band|bands;costumes=3;fire trucks=3
t9844~Which part of holiday preparation do you always put off till the last minute?~shopping=42=gift shopping|buying gifts|buying presents;cooking=22=baking;cleaning=19;wrapping gifts=8=wrapping presents|gift wrapping|wrapping;decorating=8=putting up the tree
t9848~What do people start having more of in their car once they have kids?~toys=38;trash=28=garbage|mess|crumbs;car seats=15;food/drink=13=snacks|french fries;spills=4=stains
t9852~When living in an apartment, name something you can often hear your neighbors doing.~fighting=51=arguing|yelling;talking=24;watching tv=12=tv;partying=5=music|loud music|playing music;vacuuming=3
t9854~What should a spy avoid wearing, if he doesn't want to be identified by his profession?~sunglasses=39;hat=19;trench coat=18=black suit;wig=9;badge=5=name tag;weapon=4=gun
t9864~When you stay in a hotel, name something you worry isn't really clean.~sheets/bedspread=61=bed|comforter|blankets;bathroom=30=toilet|bathtub|shower;carpet=3=floor;restaurant=2;pillow=2
t9878~What would you hate to learn that you did after a couple of drinks at the office party?~streaked=42=got naked|took off clothes|stripped;smooched co-worker=24=kissed a coworker|had sex with coworker|made out with coworker|kissed someone|had sex;got sick=10=threw up|vomited|puked;passed out=9=blacked out;danced on tables=6=danced;had an argument=4=fought|argument|yelled at boss|told off boss;fell asleep=4
t9881~We surveyed 100 men. Name something women are always changing.~hair=45=hairstyle|hair color;clothes/shoes=31=outfits;mind/opinion=18;mood=3;nail polish=2
t9882~We surveyed 100 married women. When your husband isn't home, name a place you can be sure to find him.~work=38;bar=29;friend's house=10=friends;family's house=10=parents house|moms house|family;sports/event=7=football game|golf course|golf
t9884~What's something people arrive early for so they can get a good seat?~movie=41;play/show=26=theater;concert=12;sporting event=7=baseball game|football game;church=5;party/wedding=3
t9885~What might a pirate do if he pulled his boat ashore?~dig up treasure=31=look for treasure|dig for treasure|find treasure|hunt for treasure;party=16=drink|get drunk|drink rum;sleep=15;bury treasure=15=hide treasure;swim=11;sunbathe=7;bathe=5
t9886~What is the most common order a back-seat driver yells to the driver?~slow down=46=youre going too fast|too fast;watch out=23=watch out for that car|look out;stop=16;turn here=7=turn|turn left|turn right;speed up=6=hurry up|go faster
t9888~What do you do for your dog that makes him happiest?~petting=41=pet him|rub belly|scratch belly|belly rub;feed=22=feed him|food|give treats|give him treats|treats;play with=19=play fetch|play with him;walk=14=walk him|take for a walk|take him for a walk;brush=2=brush him
t9889~When is the worst time to get sick?~christmas/holidays=39;vacation=25;wedding day=15=wedding;birthday=11;summer=10
t9892~What word would you use to describe the 4th of July?~freedom=42=independence;patriotic=23=patriotism;fun=13=celebration|party;fireworks=12=loud;exciting=5;festive=5
t9898~What's something that can turn an ordinary bath into a romantic one?~candles=39=candle light|candlelight;bubbles=34=bubble bath;rose petals=9=roses|flowers;another person=7=a partner|someone else;bath oil=3=oils;alcohol=3=wine|champagne;music=3
t9899~Name a common rule babysitters break.~having boys over=45=no boys|having boyfriend over|boyfriend over|no boyfriends|having friends over;curfew=35=bed time|bedtime|kids bedtime|past bedtime|letting kids stay up late;snacks=12=eating food|eating;smoke=5;phone=3=talk on phone|no phone calls
t9901~What is something you might do ahead of time to prepare for your high school reunion?~lose weight=33=diet|exercise;get hair done=29=hair cut|do hair|dye hair;buy new clothes=18=buy a new outfit|buy an outfit|new clothes|buy clothes|new dress;find out who's coming=11=call friends|look at yearbook|look up friends;drink=5
`;
const QUESTIONS=RAW.trim().split('\n').map(l=>{const [id,q,a]=l.split('~');return {id,q,a:a.split(';').map(x=>{const [say,pts,syn]=x.split('=');return {say,pts:+pts,syn:syn?syn.split('|'):[]};})};});
Object.assign(exports,{QUESTIONS});
