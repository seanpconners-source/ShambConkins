// Family Squabble's ear, part two: which WORDS mean the same (owner, Dec 26: "pull shades" was turned down for "close shades", "sleeping
// pill" for "sleep aid"). rules.js puts them together inside a phrase, so one line here covers every answer the word is in.
// ALIKE = both ways, one line per meaning (a word can be on several lines; two words or more count as one: "throw up").
// KINDS = one way only: general=things that are one ("rose" counts for "flowers", "flowers" doesn't count for "rose").
// LIGHT = small words that may be missing or extra ("take a bath" = "bath"). Whole phrases for one answer live in squabbleWords.js.
// After a change: node tests/squabble-rules.mjs (it also lists nothing when two answers of one board start to sound alike).
const ALIKE=`
close|shut
pull shade|close shade|draw shade|lower shade|shut shade|pull down shade|draw curtain|close curtain|pull curtain|shut curtain|close blind|pull blind|shut blind|draw blind|lower blind|pull down blind|close drape|draw drape|pull drape|shut drape
shade|blind|curtain|drape|window shade|window blind|window covering|window treatment
sleep aid|sleeping pill|sleep pill|sleep medicine|sleeping medicine|sleeping aid|sleep medication|sleeping medication|sleeping tablet|ambien|melatonin|nyquil|tylenol pm|zzzquil|sleep med
medicine|medication|med|pill|drug|tablet|prescription|capsule|remedy
pain reliever|pain med|painkiller|pain killer|pain pill|aspirin|tylenol|advil|ibuprofen|motrin|aleve
antacid|tum|rolaid|pepto|pepto bismol|alka seltzer|stomach medicine
vitamin|supplement|multivitamin
turn off|shut off|switch off|unplug|power down|shut down|power off|cut off|disconnect
turn on|switch on|power on|flip on
turn up|raise|increase|crank up|crank
turn down|lower|reduce|decrease
throw up|vomit|puke|barf|upchuck|hurl|toss cookie|lose lunch|regurgitate|get sick
sick|ill|illness|sickness|under weather|unwell|not feeling well|not feel well|ailment|disease|feel sick|felt sick
cold|sniffle|common cold
flu|influenza|stomach flu|flu bug
cough|coughing fit|hacking
sneeze|achoo
sneezing|sneezing fit
fever|temperature|high temperature
headache|migraine|bad headache|head ache|head hurt
stomach ache|stomachache|upset stomach|tummy ache|belly ache|nausea|bellyache|sick to stomach|indigestion|stomach pain
pain|ache|hurt|sore|soreness|hurting|discomfort
hurt|injury|injure|injured|wounded|wound|harm|get hurt
sore throat|throat hurt|strep throat|throat ache
back pain|backache|back ache|bad back|sore back|back hurt
pregnant|expecting|knocked up|with child|pregnancy|having baby
give birth|giving birth|having baby|have baby|birth|delivery|labor|childbirth|deliver baby|birth of baby|birth of child|child birth
die|death|dying|dead|died|pass away|passed away|deceased|croak|kick bucket
funeral|burial|wake|memorial service|memorial
grave|tomb|headstone|tombstone|gravestone
cemetery|graveyard
kill|murder|slay|homicide|assassinate
fat|overweight|obese|heavy|chubby|plump|big belly|too much weight|extra weight
belly|stomach|tummy|gut|abdomen|big belly
butt|rear end|behind|bottom|buttock|rear|backside|booty|ass|derriere|tush|rump|fanny|bum
breast|boob|chest|bosom|tit|bust|cleavage
face|facial
nose|snout
eye|eyeball
eye glasses|glasses|spectacle|eyeglasses|pair glasses
sunglasses|shade|dark glasses|sun glasses|dark sunglasses
contact lens|contact|lens
glass|cup|mug|tumbler|goblet
plate|dish
silverware|fork|utensil|flatware|cutlery|knife fork
pot pan|pot|pan|cookware|skillet|frying pan
stove|oven|range|stovetop|cooker
refrigerator|fridge|icebox|freezer
microwave|microwave oven
dish washer|dishwasher
washer|washing machine|clothes washer
dryer|clothes dryer|tumble dryer
washer dryer|washer and dryer|washing machine|washer
vacuum|vacuum cleaner|hoover|sweeper|dustbuster|vacuuming
broom|sweeper
sweep|sweep floor|sweeping
mop|scrub floor|mop floor|wash floor|clean floor
clean|cleaning|tidy|tidy up|clean up|straighten up|cleanup|declutter|clean house
clean|wash|scrub|rinse|wipe
housework|chore|house work|clean house|housekeeping|house cleaning|cleaning house|household chore|do chore|cleaning|house chore
clean room|clean bedroom|clean up room|tidy room|pick up room|clean your room
laundry|wash clothes|clothes washing|do laundry|dirty clothes|washing clothes
fold clothes|folding laundry|fold laundry
iron|press clothes|ironing
wash dish|do dish|dish|dirty dish|clean dish
wash hair|shampoo hair|shampoo
wash hand|clean hand|use hand sanitizer
hand sanitizer|sanitizer|purell
wash car|car wash|clean car
wash cloth|washcloth|loofah|wash rag|sponge
towel|bath towel|beach towel
rag|cloth|dust cloth|dish rag|dish towel
paper towel|napkin|bounty
napkin|serviette
bath|bathe|bathing|bath time|bubble bath|take bath|soak in tub|hot bath
bathtub|bath tub|tub
shower|take shower|showering|hot shower
hot tub|jacuzzi|whirlpool|spa
soap|bar soap|bar of soap|body wash|hand soap
hair spray|hairspray
gel|hair gel
hair dryer|blow dryer|blowdryer|hairdryer
curling iron|flat iron|hair straightener|straightener|curler
brush hair|comb hair|do hair|fix hair|style hair|hair styling|fixing hair|combing hair|brushing hair
hair brush|hairbrush|brush
haircut|cut hair|hair cut|trim hair|get haircut|hair done|new hairdo
dye hair|color hair|hair dye|hair color|bleach hair|coloring hair
bald|no hair|losing hair|hair loss|balding|lose hair|bald spot|receding hairline
wig|toupee|hairpiece|fake hair|rug|hair piece|extension
beard|facial hair|goatee|whisker
mustache|moustache|facial hair|whisker
shave|shaving|trim beard
razor|shaver|shaving razor|electric razor
shaving cream|shave cream|shaving gel
hairdresser|hair stylist|barber|stylist|beautician|hair dresser|cosmetologist
hair salon|beauty salon|salon|barber shop|barbershop|beauty shop|beauty parlor|hairdresser
brush teeth|clean teeth|dental hygiene|brushing teeth|toothbrushing
toothbrush|tooth brush
toothpaste|tooth paste|colgate|crest
dental floss|floss|toothpick
mouthwash|mouth wash|listerine|scope
breath mint|mint|tic tac|altoid|breath spray|gum
bad breath|breath|breath stink|halitosis|breath smell|smelly breath|stinky breath
dentist|dental office|dentist office
dentist chair|dentist|dental chair
false teeth|denture|fake teeth
teeth|tooth|chomper
deodorant|antiperspirant|deodarant
body odor|bo|b o|smell|stink|smelly|smell bad|bad smell|odor|stinky|stench|reek|foul odor|bad odor
smell|scent|odor|aroma|fragrance
perfume|cologne|fragrance|aftershave|scent|after shave
lotion|cream|moisturizer|sunscreen|hand cream
sunscreen|suntan lotion|sunblock|sun block|tanning lotion|sun screen|sun lotion|sun tan lotion|suntan oil|tanning oil
sunburn|sun burn|burned|getting burned|burnt
tan|sunbathe|tanning|suntan|lay out|sun bathe|sunbathing|get tan|lay in sun|catch ray|sun tan
nail polish|manicure|nail|paint nail|pedicure
nail|fingernail|toenail
bite nail|nail biting|chew nail|chewing nail|biting nail|chew fingernail|bite fingernail
makeup|cosmetic|make up
blush|rouge
eye shadow|eyeshadow
lip balm|chapstick|lip gloss|chap stick|carmex
pimple|zit|acne|blemish|breakout|pimple on face
wrinkle|crow foot|wrinkled skin|line
plastic surgery|face lift|facelift|botox|nose job|cosmetic surgery|boob job|breast implant|implant
surgery|operation|procedure
hospital|emergency room|er|clinic|medical center|medical building|infirmary
doctor office|clinic|doctor|medical office|physician
doctor appointment|doctor|doctor visit|see doctor|visit doctor|doctors appointment|medical appointment
nurse|rn|registered nurse
surgeon|doctor
veterinarian|vet|animal doctor
exam|test|examination|quiz|final
check up|checkup|physical|exam
bandage|band aid|bandaid
first aid kit|first aid|medical kit|band aid
shot|vaccine|injection|vaccination|needle
insurance|insurance card|coverage
poop|crap|defecate|turd|feces|number two|bowel movement|shit|doo doo|go poop|dropping|take dump|poo|poo poo|manure|go number two
pee|urinate|urine|piss|tinkle|number one|wee|go pee|whiz|take leak|go wee wee
use bathroom|bathroom|go bathroom|pee|potty|restroom|toilet|go potty|use toilet|bathroom break|potty break|use restroom|relieve themselves|poop|bathroom need|need bathroom
wet bed|bed wetting|pee bed|bedwetting|wetting bed|pee in bed
fart|pass gas|break wind|gas|flatulence|cut cheese|toot|farting|passing gas|let one rip
burp|belch|burping
diaper|pamper|huggies|nappy|depend
change diaper|dirty diaper|diaper changing|diaper duty|diaper
diaper bag|baby bag
toilet paper|tp|toilet tissue|bathroom tissue|charmin
tissue|kleenex|facial tissue|hankie|handkerchief
flush toilet|flushing|flush
toilet clogged|clogged toilet|toilet overflow|plugged toilet|stopped up toilet
pet|animal|critter
dog|canine|pooch|hound|mutt|doggie|pup|puppy|fido
cat|kitty|feline|kitten|kitty cat|pussycat
pig|hog|swine|piglet|piggy|sow
cow|cattle|heifer|bovine
horse|pony|stallion|mare|colt
chicken|hen
sheep|lamb|ram|ewe
goat|billy goat
rabbit|bunny|hare|bunny rabbit
rat|rodent
mouse|mice|rodent
monkey|chimp|chimpanzee|ape|gorilla|orangutan|baboon
gorilla|ape|king kong
bear|grizzly|grizzly bear
lion|lioness
mountain lion|cougar|puma
deer|buck|doe|fawn
alligator|crocodile|gator|croc
turtle|tortoise
frog|toad|bullfrog
lizard|gecko|iguana
snake|serpent|boa
shark|jaws|great white
whale|orca|killer whale
crawfish|crawdad|crayfish
bug|insect|pest|creepy crawly
roach|cockroach
bee|bumblebee|honey bee|honeybee
mosquito|skeeter
fly|housefly|horsefly
spider|tarantula|black widow|arachnid|daddy longleg
bug bite|mosquito bite|insect bite|bitten by bug|bee sting
bug spray|bug repellent|insect repellent|off|repellent|raid|insecticide|mosquito repellent|mosquito spray
exterminator|pest control|orkin
parrot|parakeet|cockatoo|macaw|polly
pigeon|dove
crow|raven
feather|plume
wing|feather
paw|claw
bark|woof|ruff
growl|snarl|roar
meow|purr
leash|collar|dog collar
dog walker|walk dog|walking dog
pet dog|petting
vet|veterinarian
cat food|dog food|pet food|kibble
litter box|kitty litter|cat litter|cat box|cat pan
animal shelter|dog pound|pound|humane society|animal control|aspca
dog catcher|animal control
bone|dog bone
trash|garbage|rubbish|junk|waste|litter|refuse
trash can|garbage can|garbage|trash|dumpster|wastebasket|waste basket
take out trash|take out garbage|trash|garbage|empty trash|taking out trash|empty garbage
garbage man|trash man|garbage collector|sanitation worker|trash collector|garbageman
garbage truck|trash truck
junk|clutter|crap|stuff
dirt|mud|soil|dust
dirty|filthy|messy|unclean|gross|grimy|nasty|disgusting|soiled
messy|sloppy|unorganized|disorganized
mess|make mess|messy
sticky|gooey
stain|spot|spill
break|broken|bust|shatter|smash|crack|broke|busted
broken|not working|doesnt work|out of order|wont work|not work
fix|repair|mend|fixing
tear|rip|torn|ripped
rip clothes|tear clothes|ruin clothes
scratch|scrape|scuff
burn|scorch|burnt|singe
wet|damp|soaked|soggy|soaking
hot|heat|warm|sweaty|burning|heated
hot weather|heat|hot|high temperature
cold|freezing|chilly|cool|frigid|frozen|icy
cold weather|cold|freezing|winter
air conditioner|ac|air conditioning|a c|air|aircon|air condition
heater|furnace|heat|space heater
heat bill|gas bill|heating bill
electric bill|electricity bill|power bill|light bill|electricity|utility bill|utility
fan|ceiling fan
light|lamp|lightbulb|light bulb
candle|candlelight
flashlight|torch|flash light
fire|flame|blaze|campfire|bonfire
start fire|build fire|light fire|make fire|make campfire
fireplace|fire place|chimney|hearth
firefighter|fireman|fire fighter|firemen
fire truck|fire engine|firetruck
fire station|firehouse|fire house|fire department
smoke|smoking|cigarette|cigar|tobacco|smoke cigarette|cigarette smoking|vape|vaping
smoking|smoke
smoker|smoke
quit smoking|stop smoking
marijuana|weed|pot|joint|cannabis|grass|reefer
alcohol|booze|liquor|spirit|hard liquor
drunk|intoxicated|wasted|tipsy|hammered|inebriated|too much drink|drinking|buzzed|drinking too much|drink too much
hangover|hung over|hungover
bar|pub|tavern|saloon
night club|nightclub|club|disco|dance club
bartender|barkeep|barmaid
bottle opener|corkscrew|opener
sober|not drunk
soda|pop|soft drink|cola|soda pop|carbonated drink
milk shake|milkshake|shake|malt
juice|orange juice|apple juice|fruit juice|oj
coffee|java|cup joe|joe
latte|cappuccino
coffee maker|coffee pot|coffee machine|coffeemaker|keurig
coffee shop|starbucks|cafe
tea|iced tea|ice tea|hot tea|sweet tea
hot chocolate|hot cocoa|cocoa
beer|brew|brewski|ale|lager
wine|vino|red wine|white wine
champagne|bubbly|sparkling wine
drink|beverage|refreshment
thirsty|need drink|dehydrated
eat|dine|chow down|have meal|consume|munch
food|meal|grub|something eat
hungry|hunger|starving|appetite|famished|starve|starvation
eat out|go out dinner|go out eat|dining out|dinner out|restaurant|eating out|out dinner
dinner|supper|evening meal|eat dinner|eat supper
lunch|noon meal|eat lunch
breakfast|morning meal|eat breakfast|brunch
dessert|sweet|treat|something sweet
snack|munchies|munchy|nibble|treat
leftover|leftovers
fast food|drive thru|drive through|fast food restaurant|fast food place
mcdonald|mickey d|golden arch
junk food|eat junk
cook|chef|make food|fix food|prepare food|cooking|make dinner|make meal|fix dinner|cook dinner|cook meal
chef|cook
bake|baking
baker|bakery|baker man
barbecue|bbq|grill|cookout|cook out|grilling|barbeque|grill out
picnic|cookout|picnicking
diet|eat healthy|eat better|eat healthier|eat right|eat less|on diet|go on diet|healthy eating|eat well|dieting|watch weight
lose weight|weight loss|diet|losing weight|slim down|drop pound|get skinny|shed pound
gain weight|get fat|weight gain|gaining weight|put on weight|get bigger
exercise|work out|workout|working out|go gym|get in shape|physical activity|physical fitness|fitness
gym|fitness center|health club|ymca|weight room|gymnasium
weight|barbell|dumbbell
lift weight|weight lifting|weightlifting|pump iron|bodybuilding|weight training|body building|lifting weight
run|jog|jogging|sprint
walk|stroll|walking|go for walk|hike
push up|pushup|sit up|situp|crunch
stretch|stretching|limber up
strong|muscular|muscle|strength|buff|powerful|macho|ripped|well built|buff bod|strong muscle
weak|frail|feeble
hamburger|burger|cheeseburger|big mac|whopper
hot dog|hotdog|wiener|weiner|frankfurter|frank|weenie
french fry|fry|fries|french fries
chip|potato chip|dorito|tortilla chip|frito
ketchup|catsup
mustard|yellow mustard
mayonnaise|mayo|miracle whip
pickle|relish|cucumber
steak|filet mignon|prime rib|sirloin|ribeye|rib eye|t bone
ground beef|hamburger meat|ground meat
rib|spare rib|barbecue rib|bbq rib
pork|pork chop
chicken wing|wing|hot wing|buffalo wing
chicken leg|drumstick|leg
chicken nugget|nugget|chicken mcnugget|chicken strip|chicken tender|chicken finger
fried chicken|kfc|chicken|kentucky fried chicken
meatloaf|meat loaf
meatball|meat ball
sandwich|sub|hoagie|blt
peanut butter|peanut butter jelly|pb j|pbj|pb and j
jelly|jam|preserve|marmalade
toast|toasted bread
bread|roll|loaf|bun|loaf bread
donut|doughnut|krispy kreme
pancake|flapjack|hotcake|hot cake
syrup|maple syrup
fruit loop|froot loop
oatmeal|porridge|cream wheat|hot cereal
egg|omelet|omelette
butter|margarine
cheddar|cheddar cheese
mac cheese|macaroni cheese|macaroni|mac n cheese|kraft dinner
spaghetti|pasta|noodle|linguine|spaghettis
pasta|noodle|spaghetti
sauce|gravy
soup|stew|broth|chowder
salad|lettuce|green|caesar salad
salad dressing|dressing|ranch|ranch dressing|italian dressing
salt|sodium
spice|seasoning|herb
sugar|sweetener|splenda|honey
fruit|fresh fruit
veggie|vegetable|produce
potato|spud|tater
mashed potato|potato
sweet potato|yam
corn|corn on cob|corn cob|maize|ear corn
corn cob|cob|corn on cob
pea|green pea
tomato|cherry tomato
onion|scallion|green onion
mushroom|fungus
pepper|bell pepper|green pepper
hot pepper|chili pepper|jalapeno|chile|jalepeno|chili
apple|granny smith
grape|raisin
plum|prune
popcorn|pop corn
pretzel|soft pretzel
cracker|saltine|ritz|ritz cracker
cake|cupcake|birthday cake
frosting|icing
brownie|brownies
ice cream|ice cream cone|gelato|sundae|frozen yogurt|sherbet|ben and jerry
popsicle|ice pop|freeze pop
whipped cream|cool whip|whip cream
jello|jell o|gelatin
pudding|custard
chocolate|candy bar|chocolate bar|hershey
candy|sweets
lollipop|sucker|tootsie pop
gum|chewing gum|bubble gum|chew gum|bubblegum|bubble yum
marshmallow|smore|s more
nacho|chip and cheese
salsa|hot sauce
hot sauce|tabasco|salsa
chinese food|chinese|chinese takeout|chinese take out
chow mein|lo mein
sushi|raw fish
pizza|slice pizza|pizza pie|domino|pizza hut
pizza delivery|pizza guy|pizza driver|pizza delivery guy|pizza man|pizza boy|pizza delivery man|pizza delivery person
grocery|food|grocery shopping
buy food|grocery shopping|buy grocery|grocery|go grocery shopping|food shopping
grocery store|supermarket|market|grocery|food store|kroger|safeway|publix
convenience store|seven eleven|7 eleven|quick mart|corner store|mini mart
store|shop|retail store
mall|shopping center|shopping mall|shopping centre
shopping|shop|go shopping|spend money|retail therapy|shopping spree|buy thing|buy stuff
buy|purchase|shop for
sell|sale|vend
sale|discount|bargain|clearance|deal
coupon|discount
price|cost|expense|how much
expensive|cost|too expensive|cost too much|pricey|high price|costly|cost lot|price
cheap|inexpensive|low price|low cost|good price|affordable
free|no cost|complimentary|no charge
cheap|stingy|tightwad|miser|frugal
pay|payment|paid
bill|payment
pay bill|bill|paying bill
rent|pay rent|rent payment|mortgage
mortgage|house payment|home loan|house note
loan|borrow money|lend money
debt|owe money|bill|in debt|loan
tax|irs|income tax|do tax|doing tax|pay tax|paying tax
irs|tax man|taxman|internal revenue
money|cash|dollar|buck|dough|moolah|fund|dinero
coin|change|quarter|penny|dime|nickel|loose change
penny|cent|coin
credit card|charge card|visa|debit card|plastic|mastercard
money cash|cash
pay check|paycheck|salary|wage|pay|income
income|salary|wage|how much they make|how much money they make|paycheck
raise|pay raise|more money|better pay|higher pay
promotion|get promoted|raise
rich|wealthy|loaded|lot money|wealth|have money|filthy rich|well off|affluent|plenty money|money
wealth|fortune|rich
poor|broke|no money|poverty|cant afford
no money|broke|poor|lack of money|not enough money|out of money|ran out of money
save money|saving money|saving
bank|bank account|atm|credit union
bank account|saving account|checking account|saving|bank
purse|handbag|pocketbook|bag|hand bag|clutch
wallet|billfold|money clip
piggy bank|bank
gamble|bet|gambling|casino|betting|wager|lose money gambling
casino
lottery|lotto|powerball|mega million|scratch off|jackpot|lottery ticket|lottery winning
win lottery|won lottery|hit lottery|hit jackpot|win money|winning lottery
slot machine|slot
play card|card|playing card|card game
dice|die
steal|rob|theft|robbery|shoplift|burglary|stealing|thief|burglarize|swipe
thief|robber|burglar|crook|criminal|bandit
criminal|crook|felon|convict|prisoner|inmate
jail|prison|jail time|behind bar|penitentiary|slammer|incarcerated|incarceration|jailed|lock up
arrest|arrested|get arrested|under arrest|busted
crime|break law|breaking law|commit crime
gun|pistol|rifle|firearm|handgun|revolver|shotgun
bullet|ammo|ammunition
gunshot|gun shot|gunfire|shooting
shot|shoot|get shot
knife|blade|dagger|switchblade
sword|saber|blade
bow arrow|arrow|bow and arrow|archery
police officer|police|cop|policeman|policewoman|officer|sheriff|law enforcement|deputy|trooper|state trooper|highway patrol
police car|cop car|squad car|patrol car|police cruiser|cop|police
detective|private investigator|private eye|investigator|sleuth|pi
security guard|guard|security|bouncer
security|alarm|alarm system|security system|burglar alarm
handcuff|cuff
siren|alarm
badge|police badge|name tag
speeding|drive fast|driving fast|speed|driving too fast|drive too fast|going too fast|excessive speed|go too fast|fast driving
speeding ticket|ticket|traffic ticket|get ticket|citation
parking ticket|ticket
fine|ticket|penalty
judge|magistrate
lawyer|attorney|counsel|legal counsel
court|courtroom|court house|courthouse|trial
jury|juror|jury duty
law|rule|legislation
follow rule|obey rule|obey|rule
politician|congressman|government official
president|potus|president united state|commander in chief
election|vote|voting
war|battle|combat|fighting
soldier|troop|serviceman|army man
military|army|armed force|service
fight|argue|argument|brawl|conflict|quarrel|disagreement|bicker|fighting|squabble|dispute
punch|hit|slap|strike|smack|sock|punched
hit|bump|knock|run into|ran into|collide
kick|boot
yell|scream|shout|holler|raise voice|yelling|loud voice
angry|mad|upset|anger|furious|pissed|pissed off|irate|get mad|temper|enraged|annoyed
mean|cruel|unkind|nasty|hateful|jerk
rude|impolite|disrespectful|bad manner|ill mannered|rudeness|no manner|discourteous
curse|swear|cuss|bad language|foul language|profanity|profane language|bad word|dirty language|swear word|cursing|obscenity|curse word|dirty word|cuss word
flip off|flip bird|middle finger|give finger|obscene gesture|shoot bird|finger|flipping off|flipping bird
insult|make fun|put down|tease|heckle|trash talk
gossip|rumor|talk about people|tell secret|talk behind back
secret|tell secret|secrecy
lie|fib|untruth|lying|liar|dishonest|dishonesty|not telling truth|deceive
honest|honesty|truthful|tell truth|truth|trustworthy|integrity|sincere
cheat|adultery|affair|infidelity|unfaithful|cheating|have affair|having affair|other woman|cheated|mistress|sleep around
trust|trustworthy|loyalty|trustworthiness|faithful|loyal|dependable
divorce|separate|split up|separation|divorced|end marriage
break up|split up|dump|breakup|breaking up|end relationship|dumped|get dumped
wedding|marriage|married|get married|getting married|tie knot|marry|marriage ceremony|nuptials
engaged|engagement|get engaged|propose|proposal|pop question|proposed
wedding ring|engagement ring|ring|diamond ring|wedding band|band
wedding dress|wedding gown|bride dress|bridal gown|gown
bride groom|newlywed|bride and groom
groom|bridegroom
bridesmaid|maid honor|bridal party
best man|groomsman
reception|wedding reception
honeymoon|romantic trip
anniversary|wedding anniversary
wife|spouse|better half|mate|partner|significant other|missus|old lady
husband|spouse|hubby|partner|mate|better half|significant other|old man
spouse|partner|mate|significant other|better half|wife|husband
boyfriend|man|guy|beau|bf
girlfriend|woman|girl|gf|lady
boyfriend girlfriend|significant other|partner
date|go on date|dating|going on date|boyfriend|girlfriend|romantic date|go out on date|date night|go out
blind date|first date|date
ex|ex boyfriend|ex girlfriend|ex husband|ex wife|old boyfriend|old girlfriend|past relationship|former lover|exes|past love|ex partner|old flame
relationship|dating|love life|romance
kiss|smooch|make out|peck|making out|smooching|pucker up|french kiss|neck|kissing
hug|embrace|cuddle|snuggle|squeeze|hugging
hold hand|holding hand|hand holding
sex|make love|making love|intimate|intimacy|sexual intercourse|intercourse|have sex|hanky panky|get laid|get lucky|fool around|love making|lovemaking|whoopee|be intimate|having sex|sexual relation|hot lovin|do it|physical affection|nookie
sexy|hot|attractive|sexiness|sex appeal
love|affection|adore|loving|in love|fall in love|falling in love
say love you|i love you|say i love you
flirt|hit on|pickup line|flirting|pick up line|wink
naked|nude|in buff|birthday suit|no clothes|nudity|nekkid|without clothes
strip|undress|take off clothes|get naked|disrobe|take clothes off
stripper|exotic dancer|dancer|pole dancer
strip club|gentlemens club|topless bar
stripper pole|pole
attractive|good looking|pretty|beautiful|look|handsome|cute|gorgeous|good look|hot|beauty|appearance
look|appearance|how they look|physical appearance
ugly|unattractive|not attractive|hideous|bad looking|homely
beauty|pretty|look|beautiful
beauty pageant|beauty contest|pageant|miss america
model|supermodel|fashion model
skinny|thin|slim|slender|too thin|underweight
body|figure|physique|build|bod|good body|nice body
smart|intelligent|intelligence|brain|clever|bright|brainy|genius|brilliant|smartness
stupid|dumb|unintelligent|idiot|not smart|ignorant|foolish|moron|lack intelligence
crazy|insane|nut|mental|psycho|lunatic|out of mind|nutty
funny|humor|sense humor|humorous|hilarious|make laugh|comical|sense of humor|witty
laugh|giggle|chuckle|laughing|crack up|laughter
smile|grin|smiling
joke|tell joke|humor|telling joke
comedian|comic|funny person
clown|circus clown|bozo
happy|joy|joyful|glad|happiness|cheerful|excited|jolly|merry|elated
sad|depressed|unhappy|depression|blue|down|sadness|upset|gloomy
cry|weep|tear|sob|bawl|crying|get emotional|tear up|whine
whine|complain|gripe|moan|grumble|complaining|nag|whining|fuss|bitch
nag|nagging|complain
tantrum|throw fit|fit|throw tantrum|temper tantrum|act up|throwing tantrum
bored|boring|boredom|dull|not interesting|uninteresting
tired|exhausted|sleepy|fatigued|worn out|fatigue|no energy|exhaustion|lack sleep|drowsy|need sleep|not enough sleep
energy|energetic|lot energy|having energy
lazy|laziness|slacker|couch potato|sluggish
nervous|anxious|anxiety|jittery|nervousness|worried|on edge
scared|afraid|frightened|fear|terrified|scary|spooked|fright|freaked out
fear|phobia|afraid|scared of
worry|stress|stressed|worried|anxiety|worrying
embarrassed|embarrassing|ashamed|humiliated|embarrassment|blush
shy|quiet|bashful|timid
quiet|silent|silence|be quiet|shut up|hush|stay quiet|noiseless|peace quiet|dont talk|not talk|no talking
peace quiet|peace|quiet|silence
loud|noisy|noise|too loud|loudness|loud noise|loud sound|make noise
noise|sound|racket
loud music|music|blast music|play loud music|blasting music|music too loud
calm|relaxed|peaceful|mellow|laid back|patient
relax|rest|chill|take it easy|unwind|kick back|lounge|relaxation|relaxing|lounging|lay around|do nothing|chill out|veg out|loaf|lie around|laying around|be lazy
kind|nice|kindness|friendly|sweet|generous|caring|good heart|compassionate|good hearted|considerate|kind heart|be nice|thoughtful
polite|manner|courteous|good manner|well mannered|politeness|respectful|courtesy
respect|respectful
personality|great personality|attitude|character|charm|good personality|temperament
attitude|bad attitude|behavior
patience|patient
brave|courage|bravery|courageous|fearless|gut
selfish|self centered|greedy|greed
jealous|envy|jealousy|envious
proud|pride|conceited|arrogant|cocky|vain|vanity|full of self|stuck up|snobby
stubborn|hard headed|bull headed|headstrong
bossy|controlling|control freak|demanding
clumsy|klutz|uncoordinated|two left feet|klutzy
fall|trip|stumble|slip|fall down|tumble|slip fall|tripping|fell
fall asleep|falling asleep|doze off|sleep|fell asleep|nod off
sleep|snooze|slumber|catch z|get sleep|go bed|go to sleep|get rest|sleeping|shut eye|hit hay|rest
nap|take nap|cat nap|siesta|napping|sleep
wake up|get up|awaken|waking up|wake|get out bed|getting up|awake
get up early|waking early|wake up early|early morning|getting up early|early riser
sleep in|sleep late|oversleep|sleeping in|sleeping late|overslept
stay up late|stay up|staying up late|up late|stay awake|late night|stayed up late|stay out late
cant sleep|insomnia|sleepless|sleepless night|toss turn|lack of sleep|no sleep|toss and turn
snore|snoring|saw log
dream|nightmare|bad dream|daydream
nightmare|bad dream|scary dream
daydream|space out|day dream|daydreaming
bedtime|bed time|go bed|time for bed
bedtime story|read story|tell story|story|read to them|read book|read bedtime story
pajama|pj|nightgown|night gown|jammies|sleepwear|robe|jammy|nightie
slipper|house shoe|houseshoe
robe|bathrobe|bath robe
blanket|quilt|comforter|cover|afghan|bedspread|security blanket|duvet
sheet|bed sheet|bedding|linen|bed linen|bedsheet|bedspread|bed spread|comforter
pillow|cushion|pillowcase|pillow case
mattress|bed|air mattress
sleeping bag|bedroll|sleep bag
crib|cradle|bassinet|baby bed
make bed|making bed|bed made|making the bed
clothes|clothing|apparel|garment|outfit|attire|what wear|what they wear|wardrobe|way they dress|what wearing
nice clothes|designer clothes|good clothes|fancy clothes|expensive clothes|new clothes|stylish clothes|dress nice|dress up|well dressed|dressed up|nicely dressed
get dressed|dress|put on clothes|put clothes on|getting dressed
change clothes|change|change outfit|changing clothes|clean clothes
extra clothes|change clothes|change of clothes|spare clothes
fashion|style|trend|trendy|stylish
costume|halloween costume|outfit|disguise|dress up
uniform|outfit|jersey
coat|jacket|parka|overcoat|winter coat|heavy coat
rain coat|raincoat|poncho|slicker|rain jacket
umbrella|parasol
sweater|cardigan|pullover
sweatshirt|hoodie
warm clothes|winter clothes|dress warm|dress warmly|bundle up
sweatpants|sweat|track pant|jogging pant
pant|trouser|slack|jean|britches|khaki
jean|denim|blue jean|levi|bluejeans
short|short pant|bermuda short
shirt|t shirt|tee shirt|blouse|top|tshirt|polo
t shirt|tshirt|tee shirt|tee
dress|gown|frock
skirt|mini skirt|miniskirt
suit|business suit
tuxedo|tux
tie|necktie|neck tie|bow tie|bowtie
sock|stocking|hose
pantyhose|nylon|stocking|hose|panty hose|tights
underwear|panty|boxer|brief|undies|boxer short|underpants|undergarment|pantie|under wear|boxers
lingerie|negligee|teddy|nightie|sexy underwear|victoria secret
bra|brassiere
girdle|spanx|corset
swimsuit|bathing suit|bikini|swimwear|swim suit|swimming suit|speedo|swim trunk|trunk
goggle|swim goggle
cap|hat|ball cap|baseball cap
cowboy hat|hat|stetson|ten gallon hat
helmet|hard hat|bike helmet
glove|mitten|mitt
scarf|bandana|muffler
shoe|footwear
new shoes|shoe
sneaker|tennis shoe|running shoe|gym shoe|athletic shoe|nike|trainer
sandal|flip flop|thong|flipflop
high heel|heel|stiletto|pump|highheel
boot|cowboy boot|rain boot|work boot
cowboy boot|boot
tie shoe|tying shoe|shoelace|tie shoelace
shoelace|shoe string|shoestring|lace
watch|wristwatch|rolex|timepiece|wrist watch
clock|alarm clock|time
check time|look at watch|look at clock|what time|the time|check watch|looking at watch
ring|band
necklace|chain|pendant|locket
earring|ear ring
piercing|pierce|body piercing|get pierced
tattoo|get tattoo|ink|body art|tat
jewelry|diamond|bling|gem
jewelry store|jeweler
crown|tiara
pocket|pants pocket
zipper|fly|zip|open fly|fly open|zipper down|fly is open|unzipped
button|missing button|lost button
hole|rip|tear
hanger|coat hanger
closet|wardrobe|armoire
dresser|drawer|bureau|dresser drawer
drawer|dresser
mirror|look mirror|looking glass
suitcase|luggage|bag|baggage|suit case
backpack|book bag|bookbag|knapsack|back pack|school bag|bag
briefcase|attache case|brief case
box|carton|cardboard box|container
basket|hamper
hamper|laundry basket|clothes hamper
house|home|residence|dwelling|household
apartment|condo|flat|condominium
mansion|big house|large house|nice house|castle
castle|palace
cabin|cottage|lodge
tent|camp|pitch tent
camping|camp|go camping|camp out|camping trip
shelter|roof over head|build shelter
rent|rental|lease
landlord|property manager
roommate|room mate
buy house|buy home|new house|buying house|new home|purchase home
move|relocate|moving|move away|new house|moving away
move out|leave home|moving out|leave house
living room|front room|sitting room|family room
family room|den
kitchen|cook area
bathroom|restroom|toilet|john|washroom|powder room|lavatory|loo|ladies room|men room|half bath|bath room
bedroom|bed room|in bed|master bedroom
dining room|dining area
basement|cellar|downstairs
attic|loft|upstairs
garage|carport|car port
yard|backyard|back yard|front yard
porch|deck|patio|balcony
roof|rooftop|housetop
floor|ground|carpet|on floor
carpet|rug|flooring|mat
wall|partition
window|windowpane
window washer|window cleaner
door|doorway|entrance|front door
front door|door|entrance
door bell|doorbell|ring bell|ring doorbell
lock|padlock|bolt|deadbolt
lock door|locking door|door locked|lock up|lock house
key|car key|house key|set key
lost key|lose key|lost keys|forgot key|cant find key|locked out
stair|step|staircase|stairway|stairs
elevator|lift
escalator|moving stair
chair|seat|recliner|stool|lounge chair
couch|sofa|loveseat|love seat|davenport
desk|table|office desk
painting|picture|art|artwork
picture|photo|photograph|snapshot|pic|portrait|family photo|family picture|photograph|selfie
take picture|photograph|taking picture|take photo|selfie|taking photo|have photo taken|having photo taken|picture taken|get picture taken
camera|digital camera|video camera|camcorder
photographer|camera man|cameraman|paparazzi
photo album|scrapbook|yearbook|picture album
decorate|decoration|decorating|decor|ornament
christmas light|christmas decoration
christmas tree|tree|xmas tree|evergreen
christmas|xmas|holiday
ornament|decoration
santa claus|santa|st nick|saint nick|kris kringle|saint nicholas|father christmas
reindeer|rudolph
sleigh|sled
sled|toboggan|sledding|sleigh ride
present|gift|christmas present
gift|present
open present|open gift|opening present|opening gift|unwrap present|unwrap gift
wrap present|wrap gift|wrapping present|gift wrapping|wrapping gift
wrapping paper|gift wrap|wrap paper
gift card|gift certificate
card|greeting card|birthday card|valentine card
birthday|b day|bday|birth day|birthday party
party|celebration|bash|shindig|get together|celebrate|partying|throw party|have party|social gathering
graduation|graduate|graduating|commencement|finish school
prom|school dance|dance|homecoming
halloween|trick treat|trick or treat
thanksgiving|turkey day
easter|easter sunday
fourth july|independence day|4th july|july 4th|july 4
new year|new year eve|new year day|nye
new year eve|new year
valentine day|valentine
firework|firecracker|sparkler
balloon|water balloon
vacation|trip|go on vacation|travel|getaway|traveling|time away|take trip
travel|see world|trip|traveling|tour
hotel|motel|inn|hotel room|resort|holiday inn
motel|hotel
hotel room|hotel
map|gps|atlas|road map|direction
compass|gps
gps|navigation|navigation system|garmin
direction|ask direction|asking direction|get direction|how get there
lost|get lost|getting lost|cant find way
lost luggage|lose luggage|losing luggage|lost baggage|lost bag
passport|id|identification
ticket|boarding pass|pass
airplane|plane|jet|aircraft|airliner|aeroplane
airport|terminal
fly|take flight|flight|flying
pilot|captain|airline pilot
flight attendant|stewardess|steward|airline stewardess|air hostess
fly airplane|flying|fly|fly plane
missed flight|miss flight|missed plane|miss plane
flight delay|delay|delayed flight|delayed
helicopter|chopper
turbulence|bumpy ride|bumpy flight
plane crash|crash|crashing
parachute|skydive|sky dive|skydiving|sky diving|jump out plane|parachuting|jumping out plane
bungee jumping|bungee jump
roller coaster|rollercoaster|coaster
ferris wheel|ferriswheel
ride|amusement ride|carnival ride
amusement park|theme park
fair|carnival|county fair|state fair
merry go round|carousel|merrygoround
circus|big top
zoo|animal park|safari
museum|art gallery|gallery|art museum
aquarium|sea world|fish tank
fish tank|aquarium|fish bowl|fishbowl
beach|shore|seashore|seaside|by ocean
ocean|sea|atlantic|pacific
lake|pond
river|creek|stream
sand|sandy
sand castle|sandcastle|build sandcastle
wave|surf
seashell|shell|sea shell
swim|swimming|go swimming|take dip|take swim
swimming pool|pool|pool party
lifeguard|life guard
life jacket|life preserver|life vest|flotation device|floaty|floatie|life saver
float|raft|inner tube
drown|drowning
surf|surfing|surfboard|body surf
scuba dive|snorkel|scuba|snorkeling|scuba diving
diving board|dive|diving
water ski|water skiing|waterskiing
boat|ship|vessel
boating|sail|sailing|boat ride
cruise|cruise ship
ship|boat|cruise ship
sink|sinking|ship sinking|boat sinking
seasick|motion sickness|sea sick|motion sick|car sick|seasickness|nausea
fish|fishing|go fishing|catch fish
fishing pole|fishing rod|rod|pole|rod reel
hunt|hunting
bait|worm|lure
hook|fish hook
dock|pier|marina|harbor
island|tropical island
lei|flower necklace
hula|hula dance|hula dancing
grass skirt|hula skirt
mountain|hill|mount
climb mountain|mountain climbing|rock climbing|climbing|rock climb|climb
forest|wood
jungle|rainforest|rain forest
climb tree|climbing tree|tree climbing
leaf|leaves
rake leaf|raking leaf|raking|rake
flower|bouquet|floral
rose|dozen rose|red rose
plant|houseplant|shrub|bush
garden|gardening|flower bed|plant flower|plant garden|planting|work garden|planting flower
water plant|water flower|water lawn|water garden|watering plant|water grass|watering
hose|garden hose|water hose|sprinkler
shovel|spade|dig
weed|pull weed|weeding
grass|lawn|turf
mow lawn|cut grass|mowing|mow grass|mow|cutting grass|mow yard|lawn mowing|mowing grass|cut lawn|yard work|lawn care|maintaining lawn
yard work|lawn care|landscaping|yardwork|yard
lawn mower|mower|lawnmower|riding mower
gardener|landscaper|lawn boy|yard man
farm|barn|ranch|farm land
farmer|rancher|farm worker
barn|stable
tractor|john deere|combine
milk cow|milking cow|milk
fence|gate|picket fence
bridge|overpass
road|street|avenue
highway|freeway|interstate|expressway|main road
road sign|street sign|traffic sign|highway sign
traffic light|stop light|red light|stoplight|traffic signal
traffic|traffic jam|heavy traffic|stuck traffic|rush hour|bad traffic|bumper to bumper|sitting traffic|congestion|stuck in traffic
pothole|bump|pot hole
construction|road construction|road work|roadwork
crossing street|cross street|crosswalk|cross road
car|automobile|auto|sedan|vehicle
new car|car|buy car
nice car|sports car|fancy car|expensive car|flashy car|luxury car|hot car|cool car|fast car
truck|pickup|semi|lorry|18 wheeler|pickup truck|big rig
semi truck|semi|tractor trailer|18 wheeler|big rig|big truck
van|minivan|mini van
limousine|limo|stretch limo
bus|school bus|city bus
subway|metro
train|railroad|locomotive|amtrak
train station|depot|station|railway station
bus stop|bus station|bus depot|bus terminal
public transportation|bus|public transit|mass transit
taxi|cab|uber|taxicab|taxi cab|lyft
taxi driver|cab driver|cabbie|cabby|uber driver
bus driver|driver
truck driver|trucker|truckdriver
chauffeur|limo driver|driver
bike|bicycle|cycle|bicyle|10 speed
ride bike|bike riding|bicycling|cycling|riding bike|biking|bicycle riding|bike ride|riding bicycle
motorcycle|motor bike|harley|motorbike|chopper|harley davidson
moped|scooter
ride horse|horseback riding|horse riding|riding horse|ride horseback|horse back riding|horse ride
skateboard|skate board|skateboarding
roller skate|skate|roller blade|rollerblade|roller skating|rollerblading|inline skate|skating
ice skate|ice skating|skate|skating|figure skating
wheel|tire|rim
tire|wheel|tyre
flat tire|flat|blowout|tire blow out|blown tire|tire flat|tire went flat|tire pop|popped tire
spare tire|tire|spare
steering wheel|wheel
brake|slam on brake|hit brake|hit their brake|braking
slow down|slow|brake|let off gas|slowing down|drive slow|reduce speed
drive slow|driving slow|driving too slow|slow driver|go too slow|going too slow
speed up|go faster|go fast|accelerate|step on gas|floor it|hit gas
horn|honk|car horn|honk horn|honking|beep|blow horn|honking horn|lay on horn|beep horn
bumper sticker|sticker|decal
license plate|plate|tag|license tag
windshield|window|car window|front window
windshield wiper|wiper
seat belt|seatbelt|buckle up|belt|safety belt|wear seatbelt|seat belt on
headlight|light|head light
car radio|radio|stereo|car stereo
engine|motor
car trouble|car problem|car broke down|car break down|car wont start|engine trouble|breakdown|car broken|broken down car|car breaking down|car breakdown
dead battery|battery|battery dead|battery died
gas|gasoline|fuel|petrol|get gas|fill up|fill tank|fill up tank
gas station|gas|shell|exxon|service station|filling station
out gas|run out gas|no gas|out of gas|not enough gas|ran out gas|low on gas|running out of gas|empty tank
gas price|price gas|gas|cost gas
oil change|change oil|oil
mechanic|auto mechanic|car repair|auto repair|car mechanic|auto shop|garage|repair shop|body shop
car accident|accident|car crash|crash|wreck|car wreck|get in accident|fender bender|traffic accident|collision|auto accident|car collision|get in wreck
accident|mishap|wreck
car dealer|car salesman|used car salesman|car salesperson|car dealership
salesperson|salesman|salesmen|saleswoman|sales person|door to door sales|solicitor|sale
telemarketer|solicitor|phone solicitor|sales call|telemarketing|telephone solicitor|sales person|robo call
bill collector|collection agent|debt collector|collection agency|creditor
driver license|license|id|drivers permit|driver permit
learn drive|drive|get license|driving|learning to drive|get drivers license|driving lesson
driving test|driver test|road test|driving exam|driver exam|driver ed
drive|driving
drunk driving|dui|drink and drive|drinking driving|dwi|drinking and driving
park|parking|parking space|parking spot
parking|parking spot|find parking|parking space|parking lot|place to park|parking place
parallel parking|park|parallel park
valet|valet parking
parking lot|parking garage|parking ramp
playground|park|school yard|jungle gym|schoolyard
swing|swing set|swingset
slide|sliding board
see saw|seesaw|teeter totter
monkey bar|jungle gym
sandbox|sand box
toy|plaything
doll|barbie|baby doll|barbie doll|dolly
action figure|gi joe|army man|toy soldier
teddy bear|stuffed animal|stuffed bear|stuffed toy|bear|plush|teddy
block|lego|building block
toy car|hot wheel|matchbox car|car
game|board game|play game|gaming
video game|computer game|play video game|gaming|video gaming|playing video game
game console|video game system|video game console|gaming system
puzzle|jigsaw|jigsaw puzzle
crossword puzzle|crossword
hide seek|hide and go seek|hide n seek|hide go seek|hide and seek
tag|play tag
hopscotch|hop scotch
jump rope|skip rope|jumprope|jumping rope|skipping rope
pool|billiard|shoot pool|pool table
ping pong|table tennis
frisbee|disc|disk
kite|fly kite|kite flying
bubble|blow bubble|blowing bubble
yo yo|yoyo
hula hoop|hoop|hulahoop
ball|sphere
play ball|catch|play catch
soccer|futbol
football|pigskin|nfl|football game|super bowl
super bowl|superbowl
basketball|hoop|nba|basketball game
baseball|softball|mlb|baseball game|t ball
world series|baseball
volleyball|volley ball
tennis|wimbledon
golf|golfing|play golf|round golf|miniature golf|mini golf
golf course|golf
golf cart|cart
golf club|club|putter|driver|iron
hockey|ice hockey|nhl
bowling|bowl|bowling alley|go bowling
wrestling|wrestle|wwe|wwf
boxing|boxer|box|boxing match
martial art|karate|kung fu|taekwondo|tae kwon do
gymnastic|gymnast|tumbling|gymnastics
track|track and field|running|track field
ski|skiing|snow ski|snow skiing|downhill skiing|go skiing
snowboard|snowboarding|snow boarding
sport|athletics|team sport
sports event|sporting event|game|ball game|sports game|ballgame|sport game
athlete|sports player|ball player|jock|sports star|professional athlete|pro athlete|sports figure
coach|trainer|manager
team|squad|teammate|club
referee|umpire|ref|official
cheerleader|cheer squad|cheer leader
cheer|clap|applaud|applause|clapping|root|cheering|yell
fan|spectator|crowd|audience
crowd|too many people|crowded|lot of people|large crowd|people|too crowded|overcrowded|long line
stadium|arena|ball park|ballpark|sports arena|field
score|point
win|victory|winning|won
lose|losing|loss|lost game|lose game|losing game
trophy|medal|award|ribbon
race|racing|car race|nascar|marathon
tv|television|tv set|boob tube|tube|telly|big screen tv
watch tv|tv|television|watching television|watching tv|watch television|see tv
tv show|show|tv program|television show|sitcom|program|series
remote control|remote|tv remote|clicker|channel changer|tv remote control
satellite dish|satellite|cable
cable|cable tv|satellite|satellite tv
cable guy|cable man|cable installer|cable repairman
commercial|advertisement|ad|advertising|tv commercial
news|newscast|tv news|current event|cnn
news anchor|newscaster|anchorman|reporter|news reporter|anchor|news person
reporter|journalist|news reporter
weather|weather report|weather forecast|weather condition
bad weather|inclement weather|stormy weather|lousy weather|weather|terrible weather|nasty weather
weather man|weatherman|meteorologist|weather person
storm|thunderstorm|thunder storm|lightning storm|thunder lightning
thunder|lightning|thunder and lightning
rain|rainy|raining|downpour|wet weather
snow|snowing|snowy|snowfall
snowstorm|blizzard|snow storm|heavy snow
snow day|day off
snowball fight|throw snowball|snowball|have snowball fight
snowman|build snowman|snow man|make snowman|frosty|building snowman|snowmen|frosty the snowman
ice|icy|ice patch|black ice
ice road|icy road|slippery road|black ice|bad road
hurricane|typhoon|cyclone
tornado|twister|cyclone
earthquake|earth quake|quake
flood|flooding|water damage
wind|windy|breeze|wind blowing|gust
sun|sunshine|sunny|sunlight|suns ray
sunny day|sun|nice weather|good weather|sunshine|sunny
cloud|cloudy|overcast
fog|foggy|mist|haze
rainbow|double rainbow
moon|full moon|moonlight
star|stargaze|star gazing|stargazing
space|outer space|galaxy
planet|mars|jupiter|saturn|venus
alien|et|martian|ufo|extraterrestrial
spaceship|rocket|space ship|space shuttle|ufo|rocket ship
astronaut|spaceman|neil armstrong
movie|film|flick|motion picture|cinema
go movie|movie|movie theater|see movie|going to movie|theater|catch movie|go see movie
watch movie|movie|watching movie|see movie|watch dvd|rent movie
theater|theatre|movie theater|playhouse|cinema|movie theatre
scary movie|horror movie|horror film|horror|scary film|scary
sad movie|chick flick|love story
comedy|funny movie
movie star|actor|actress|star
actor|actress|movie star|thespian
celebrity|famous person|star|celeb|famous people|somebody famous
famous|fame|celebrity|stardom
director|film maker
play|theatrical play|broadway show|musical|theater
musical|broadway show|broadway|play
stage|on stage|platform
autograph|signature|ask autograph
sign autograph|signing autograph|autograph
limo red carpet|red carpet
dvd|video|movie|blu ray|vhs
dvd player|vcr|blu ray player|video player
cd|compact disc|record|album
record player|phonograph|turntable
music|song|tune
sing|sing song|singing|vocalize|belt out tune|karaoke
singer|vocalist|pop star
musician|performer|band
rock star|rocker|rock and roller
band|music group|rock band|orchestra|musician|dj
dj|disc jockey|disk jockey|deejay
concert|rock concert|music show|show|gig
choir|chorus
instrument|musical instrument
play instrument|play music|learn instrument|playing instrument|playing music
piano|keyboard|play piano
guitar|electric guitar|play guitar
drum|drum set|bongo
violin|fiddle
trumpet|horn|bugle
flute|piccolo
stereo|sound system|boom box|speaker|boombox|stereo system
headphone|earphone|earbud|ear bud|head phone|ear phone
ear plug|earplug|cotton in ear
ipod|mp3 player|mp3|music player|walkman
listen music|play music|music|listening music|turn on music
dance|boogie|dancing|bust move|get groove on
dancer|ballerina|dancing
dance floor|dance
book|novel|reading|textbook|read|bible
read|read book|reading|reading book|book
text book|textbook|school book|book
librarian|library worker
library book|book
dictionary|webster
bible|holy book|scripture|good book|religious scripture
magazine|periodical
newspaper|paper|news paper|morning paper|usa today
get newspaper|newspaper|get paper
paper boy|newspaper delivery|paperboy|paper route
comic book|comic|cartoon
cartoon|animated show|animation|looney tune
diary|journal|personal diary
letter|mail|write letter|love letter
mail|letter|post
get mail|check mail|mail|get the mail|collect mail
junk mail|bill|mail
mailman|mail carrier|postman|postal worker|letter carrier|mail man|mail person|mail delivery|post man|mailperson|postal carrier
post office|usps|mail
stamp|postage
package|parcel|box|ups package
ups|fedex|delivery man|ups man|delivery person|delivery guy
email|e mail|electronic mail|check email|gmail
text|text message|texting|send text|texting message
social media|social network|social networking
internet|web|online|computer|surf internet|surf web|world wide web|web surfing|go online|on internet|surfing internet|wifi|wi fi|google
surf internet|surf web|internet|web surfing|browse internet|surfing web|surfing net|surf net
computer|laptop|pc|desktop|macbook|mac|apple|ipad
use computer|computer|on computer|play computer|go on computer|get on computer|surf internet
computer mouse|mouse
printer|copier|copy machine|photocopier|xerox machine|xerox|print
make copy|make photocopy|copy|copy paper
calculator|adding machine
password|pin|pin number|passcode
phone|telephone|cell phone|cellphone|mobile phone|cell|iphone|smartphone|smart phone|land line|landline|mobile
phone call|call|telephone call|phone|make phone call|making phone call
talk phone|phone|talking phone|on phone|phone call|call friend|talking on cell phone|talk on cell phone|using phone|use phone|using cell phone|use cell phone|cell phone|make call|make phone call|talk on phone
answer phone|phone|phone ring|phone rings|phone ringing|telephone ringing|ringing phone
phone number|number|telephone number|digit|contact information|cell number
hang up|hang up phone|people hanging up|hung up|end call
wrong number|wrong call
voice mail|voicemail|answering machine|leave message|phone message
phone bill|cell phone bill|telephone bill
phone book|telephone book|yellow page|phonebook|phone directory|white page
pay phone|payphone|phone booth
charger|phone charger
battery|double a|duracell|energizer
talk|speak|chat|converse|conversation|communicate|gab|chit chat
talk too much|talkative|talks too much|motor mouth|chatterbox|never shut up|wont shut up|talking too much|blabbermouth|talk a lot|talking lot
whisper|talk quietly|talk softly|speak softly
voice|sound voice|speaking voice
hello|hi|say hello|hey|greeting|say hi|howdy|saying hello|saying hi
goodbye|bye|good bye|say goodbye|farewell|bye bye|see ya|see you later|so long|see you
thank you|thanks|say thank you|thank
excuse me|pardon me|sorry|excuse|i sorry
sorry|apologize|apology|say sorry|im sorry
please|say please
question|ask question|asking question|lot question|inquire
answer|reply|respond|response
name|first name|their name|full name
last name|surname|name|family name
nickname|pet name
address|home address|where live|where they live|street address
where live|where they live|address|location|neighborhood
age|how old|how old are you|old they are|year old|how old they are
weight|how much they weigh|how much weigh|how much you weigh
height|tall|how tall|how tall they are|tallness
old|elderly|aged|too old|getting old|get old|senior|old age
old people|elderly|senior citizen|elderly person|old person|senior|old man|old lady
old man|grandpa|grandfather|old guy|old person
get older|grow up|age|getting older|aging|old age|getting old|growing up
young|youth|youthful|too young|kid
adult|grown up|grownup
child|kid|children|youngster|youngin
baby|infant|newborn|child|toddler
have baby|have kid|have child|having baby|having kid|have children|baby|new baby|becoming parent|start family|become parent
kids|kid
teenager|teen|adolescent|teen ager|teen people|teenage
teen people|teenager
boy|young man|son
girl|young lady|daughter
girl|woman|lady|female|chick
man|guy|male|dude|gentleman|men
men|man
woman|women|lady|female
women|woman
mother|mom|mama|mommy|ma
father|dad|papa|daddy|pop
parent|mom and dad|mom dad
mother in law|in law|mother inlaw|inlaw|monster in law
in law|inlaw|parent in law
grandmother|grandma|granny|nana|grammy
grandfather|grandpa|granddad|gramps
brother|bro
sister|sis
son|boy
daughter|girl
relative|family|family member|kin|relation|kinfolk
family reunion|reunion|family gathering|family get together
school reunion|class reunion|high school reunion
family dinner|family meal
family vacation|vacation
twin|look alike
friend|buddy|pal|amigo|chum|bud|mate
neighbor|person next door|next door neighbor|nosy neighbor|neighbour
visitor|guest|company
visit|see|stop by|drop in
visit family|see family|family|visit relative|spend time family|time with family|be with family|family time
visit friend|see friend|go friend house|friend house|friend home|hang out friend
hang out|spend time|socialize|hang out friend|be with friend|hanging out
family time|spend time family|time with family|be with family|quality time
free time|time off|spare time|leisure time|more time
alone|by self|solitude|alone time|be alone|solo|loneliness|lonely|by yourself
single|unmarried|not married|being single|available|bachelor
marital status|married|if married|whether married|married or single|single
babysit|baby sit|watch kid|babysitting|take care kid|watch child|child care|care for child|take care of child|watching kid
babysitter|nanny|baby sitter|sitter|child care
day care|daycare|childcare|child care|nursery|babysitter
nursery|baby room
feed baby|bottle|feed|feeding|feeding baby|bottle feed
baby bottle|bottle
pacifier|binky|binkie
stroller|baby carriage|carriage|buggy
baby shower|shower
baby cry|crying baby|cry|screaming baby|crying|cry baby|baby crying|babies crying
walk baby|walking|first step|take first step
crawl|crawling
potty train|potty training|toilet train|toilet training|use potty
teething|teeth
spank|spanking|whipping|paddling|swat|whip
punish|punishment|discipline|get in trouble|get punished
ground|grounded|grounding
time out|timeout|stand in corner|sit in corner
allowance|money
chore|do chore|household chore
curfew|be home on time|come home late|break curfew|late|be home by curfew|home on time
obey|listen|mind|behave
behave|be good|act right|good behavior|act good
bad behavior|misbehave|misbehaving|act up|naughty|acting up|behaving badly|bad
trouble|in trouble|get in trouble|getting in trouble
school|class|college|education|high school|classroom
college|university|harvard|yale|higher education
go college|college|attend college|continue education
go school|school|attend school|going to school|back to school
education|schooling|learn|get education|degree
learn|study|education
study|do homework|homework|hit book|studying
homework|school work|do homework|schoolwork|assignment|doing homework|paper
good grade|grade|get good grade|straight a|good report card|all a
grade|report card|gpa
bad grade|bad report card|f|failing grade|grade|flunk|fail|failing|poor grade|failed test
fail|flunk|failing
report card|grade
test|exam|quiz|taking test|take test
detention|get detention
skip school|play hooky|ditch school|cut class|skip class|cut school|skipping school|skipping class|cutting class|hooky|ditch class|truancy|cutting school|truant
drop out|quit school|leave school
teacher|instructor|educator|professor|tutor
substitute teacher|sub|substitute
principal|headmaster|principal office
principal office|principal|office
student|pupil|classmate|school kid
class clown|clown
bully|mean kid|bullying|bullied|get picked on
recess|play time|playtime|break
cafeteria|lunch room|lunchroom
lunch|lunch box|lunchbox|sack lunch|bag lunch
lunch box|lunchbox|lunch
locker|locker room
math|algebra|arithmetic|mathematics
history|social study
gym class|pe|gym|physical education|p e
english|reading
language|foreign language
write|writing|jot down
pen|ballpoint|ink pen
marker|sharpie|highlighter
crayon|coloring|crayola
color|draw|coloring|paint
draw|doodle|sketch|drawing
paper|notebook|sheet paper|notebook paper
notebook|binder|note book
tape|scotch tape|duct tape
glue|paste|elmer
scissor|shear|clipper
stapler|staple
ruler|yardstick|yard stick|measuring stick
tape measure|measuring tape
paper clip|staple
chalk|chalkboard|blackboard
globe|map
field trip|class trip
work|job|labor|occupation|employment|office
job|occupation|career|profession|employment|vocation|what they do|what do you do|line of work
go work|work|job|back to work|going to work|go to work|head to work
work hard|hard worker|hard work|hard working|hardworking
at work|office|on job|workplace|job
office|workplace|cubicle|work
boss|supervisor|manager|employer|foreman|superior
co worker|coworker|colleague|employee|work friend|fellow employee
employee|worker|staff
secretary|assistant|administrative assistant
receptionist|front desk
job interview|interview
new job|get job|better job|new career|find job|change job|getting job|find new job|job offer|find work|got job|job change
lose job|fired|get fired|losing job|laid off|getting fired|lost job|layoff|unemployed|unemployment|job loss|let go|getting let go|get canned|got fired|out of work|no job
no job|unemployed|jobless|out of work|unemployment
quit job|quit|retire|leave job|resign|quit work|stop working|quit your job
quit|stop|give up|end
retire|retirement|quit working
late|tardy|not on time|being late|be late|running late|late for work|late to work|tardiness|show up late|arrive late|always late|come late|lateness|not punctual
on time|punctual|early|be on time|punctuality|prompt
early|ahead of time|arrive early
late work|late|late for work|late for appointment
leave early|go home early|leaving early|leaves early|cut out early
day off|vacation day|sick day|time off|off work|break
sick day|call in sick|call off|calling in sick
break|rest|coffee break|take break
meeting|conference|staff meeting
resume|job history|cv|work history
reference|recommendation
business|company|corporation
business card|card
overtime|work late|work overtime|working late
commute|drive work|driving to work
paperwork|file|filing|report
benefit|health insurance|insurance
hour|schedule|work hour|long hour
schedule|agenda|planner|calendar|itinerary
calendar|date book|planner
appointment|meeting|date
wait|waiting|hold on|be patient|waiting in line
line|long line|wait in line|waiting in line|queue|standing in line|long wait|stand in line
long line|line|long wait|wait
hurry|rush|in hurry|in rush|hurried|running late
fast|quick|speedy|rapid
slow|too slow|take too long|sluggish
too long|long|length|take too long
too busy|busy|no time|not enough time|dont have time|swamped|lack of time|hectic
no time|not enough time|busy|too busy|lack of time|run out of time
interrupt|butt in|interruption
plumber|roto rooter
electrician|electric worker|electrical worker
carpenter|woodworker
construction worker|builder|construction|contractor
roofer|roof worker
painter|artist|house painter
artist|painter|picasso
handyman|repairman|repair man|fix it man
repairman|handyman|repair person
maid|housekeeper|cleaning lady|cleaning woman|house cleaner|house keeper|cleaner|cleaning person|cleaning service
janitor|custodian|cleaning crew
waiter|waitress|server|food server|wait staff
waitress|waiter|server|food server
tip|gratuity|leave tip
menu|bill of fare
restaurant|cafe|diner|eatery
fancy restaurant|fine restaurant|nice restaurant|restaurant|fine dining
buffet|all you can eat|salad bar
reservation|make reservation
cashier|store clerk|checkout person|clerk|check out person
store clerk|cashier|sale clerk|clerk
cash register|register|till
shopping cart|cart|buggy|grocery cart
shopping bag|bag|grocery bag
plastic bag|bag|garbage bag|ziploc
receipt|bill
return|take back|exchange|refund
accountant|cpa|tax preparer|bookkeeper|h r block
banker|loan officer|bank manager|bank teller|teller
stock broker|broker|stockbroker
stock market|stock|wall street
investment|stock|invest|bond
real estate agent|realtor|real estate|house agent
psychiatrist|therapist|shrink|counselor|psychologist
therapist|counselor|psychiatrist|shrink
engineer|scientist
scientist|chemist|professor|einstein
architect|designer
writer|author|stephen king|novelist
clergy|priest|pastor|preacher|minister|reverend|clergyman|clergy member|man of cloth
nun|sister
church|chapel|cathedral|synagogue|temple|mass|worship|church service|place worship
pray|prayer|say prayer|say grace|talk to god|praying|grace
god|lord|almighty|heaven father
jesus|jesus christ|christ|lord
heaven|pearly gate|afterlife
angel|heavenly being
devil|satan|lucifer|demon
hell|hades|hades
religion|faith|religious belief|church|religious view|belief
wedding vow|vow
holy water|water
cross|crucifix
halo|ring head
choir|singer
ghost|spirit|spook|casper|phantom|ghoul|ghosts
haunted house|spook house|spookhouse
vampire|dracula|count dracula
dracula|vampire
frankenstein|frankenstein monster
werewolf|wolfman|wolf man
zombie|walking dead|undead
mummy|king tut
monster|boogeyman|creature|bogeyman|boogie man|boogey man
witch|wicked witch|sorceress
broom|broomstick
wizard|warlock|magician|merlin
magic|magic trick|do magic
magician|houdini|david copperfield|illusionist
wand|magic wand
spell|curse|hex
pumpkin|jack o lantern|jackolantern
skeleton|bone|skull
fairy|tinkerbell|pixie
fairy tale|nursery rhyme
prince|prince charming
king|royalty|monarch|elvis
queen|royalty|queen elizabeth|queen england
dragon|puff
knight|sir lancelot|knight in shining armor
pirate|buccaneer
treasure|gold|treasure chest|buried treasure|loot
treasure chest|chest|treasure
eye patch|eyepatch|patch
wooden leg|peg leg|pegleg
gold|gold bar|gold coin
diamond|jewel|gem
superhero|super hero
spider man|spiderman|spidey
cape|cloak
mask|disguise
super power|superpower
cowboy|cowgirl|john wayne|rancher|cow boy
cowboy|horse rider
lasso|rope
rope|cord|string|lasso
saddle|horse saddle
spur|boot spur
native american|indian|american indian
hide|conceal|hiding
sneak|creep|sneaking|sneak in|tiptoe
sneak out|sneaking out|sneak out house|sneak out of house|sneak out window
run away|runaway|flee|run|escape|take off|runs away|running away
leave|exit|go home|take off|walk out|depart|walk away|get out
go home|leave|head home|return home|going home
stay home|stay at home|dont go out|home|staying home|stay house
go out|night out|go out on town|night on town|going out|out with friend|party
go outside|outside|get fresh air|play outside|outdoors
outside|outdoors|out door
get out bed|wake up|get up
jump|leap|hop|bounce
jump up down|jump|jumping|jump around
throw|toss|chuck|pitch|hurl|fling
throw away|throw out|toss|discard|get rid|trash|toss out
catch|grab
pick up|lift|grab|carry
carry|hold|haul|lug
drop|let go|drop it
push|shove|nudge
pull|tug|yank
squeeze|pinch|squish
shake|wiggle|jiggle
shake hand|handshake|hand shake|shaking hand
wave|wave hand|waving
point|point finger|pointing
snap finger|snap
scratch itch|scratch|itch|scratching
touch|feel|fondle|grope
rub|massage|pet|stroke
massage|back rub|back massage|foot rub|massages|foot massage
tickle|tickling
bite|chew|nibble|gnaw
chew|bite
lick|taste
swallow|gulp
drool|slobber|drooling|dribble
spit|spitting|loogie|loogy
sweat|perspire|sweating|perspiration|sweaty
sweat|sweaty|perspiration
sweaty palm|sweaty hand|sweat
dirty hand|hand
smelly foot|stinky foot|foot odor|smelly feet|stinky feet
foot|feet
feet|foot
toe|big toe
breathe|breath|breathing|take deep breath|deep breath|inhale
hold breath|holding breath
fresh air|air|oxygen
blow nose|blowing nose|runny nose
runny nose|nose run|nose|snot|booger|stuffy nose
pick nose|picking nose|nose picking|pick booger|dig in nose
booger|snot
allergy|hay fever|allergic
pollen|flower
stare|look|gaze|gawk|ogle
look|see|glance|peek|stare|watch
peek|sneak peek|peep
eyesight|vision|see|sight|bad eyesight|poor vision|cant see
blind|cant see|loss of sight
deaf|cant hear|hard hearing|hearing loss|hearing|lose hearing|loss of hearing
hearing aid|hearing
listen|hear|pay attention
pay attention|listen|concentrate|focus|attention
attention|be center of attention|notice|noticed
forget|not remember|forgot|forgetful|dont remember|forgetting
memory|remember|good memory|memory loss
think|ponder|contemplate|deep in thought|wonder
idea|thought
know|knowledge|knowledgeable
decide|make decision|choose|decision
choose|pick|select
find|locate|discover|look for|search
search|look for|hunt|seek
start|begin
finish|complete|end|done
finish dessert|finish
save|rescue|keep
save life|rescue|rescue people|save people
help|assist|aid|assistance|help out|lend hand
help people|help other|helping other|charity|volunteer|volunteering|community service
donate|give charity|charity|give away|donation|contribute
charity|good cause|donation
homeless people|homeless|bum|beggar|hobo|homeless person|panhandler
homeless|bum|hobo
stranger|someone dont know|people dont know|person dont know|unknown person
people|person|human|folk|someone|somebody|human being
danger|dangerous|unsafe|risky|hazard|risk
safe|safety|secure|security
safe|vault|lock box|lockbox|safe deposit box
safety|safe|protection
emergency|crisis|urgent
call police|call cop|call 911|dial 911|911|police|contact police|calling police
power outage|blackout|electricity out|no electricity|power out|no power|lose power|lost power|power failure|lights out
electricity|power|electric|light|electrical
running water|water|plumbing|indoor plumbing
leak|leaky|drip|dripping|leaking
leaky faucet|dripping faucet|faucet dripping|drip|leaky pipe|dripping water|faucet leak
leaky roof|roof leak|roof
faucet|tap|spigot|sink|sink faucet
sink|basin|kitchen sink
pipe|plumbing
hammer|mallet
nail|screw|tack
saw|chainsaw|chain saw
ladder|step stool|stepladder|stool
paint|painting|repaint|paint house|paint wall
paint house|paint|house painting
wallpaper|wall paper
remodel|home improvement|renovate|redecorate|house repair|home repair|fix up house
smoke alarm|smoke detector|fire alarm|smoke detecter
alarm clock|alarm
set alarm|alarm clock|alarm
turn off alarm|alarm|shut off alarm|unplug clock|not set alarm|unplug alarm|dont set alarm|hit snooze
phone off hook|turn off phone|unplug phone|silence phone|phone on silent|mute phone|phone silent|take phone off hook|put phone on silent|turn phone off|shut off phone|turn ringer off|turn off ringer
turn off light|light off|lights out|dim light|turn out light|shut off light|lights off
earthworm|worm
bird poop|bird dropping|bird crap|pooped on by bird
flag|american flag|star and stripe|us flag
eagle|bald eagle
america|usa|united state|us|u s a|u s
new york|new york city|nyc|big apple|manhattan
los angeles|la|hollywood|l a
hollywood|los angeles
las vegas|vegas|sin city
washington dc|washington|dc|d c
california|ca|cali
england|britain|uk|united kingdom|great britain|london
british|english
paris|france
statue liberty|lady liberty|liberty statue
leaning tower pisa|tower of pisa|leaning tower
great wall china|great wall
grand canyon|canyon
niagara fall|waterfall|water fall
mount rushmore|mt rushmore
empire state building|skyscraper|empire state
disney world|disneyland|disney|disneyworld|disney land
mickey mouse|mickey|minnie mouse
donald duck|donald
bugs bunny|bugs
elvis presley|elvis|the king
marilyn monroe|marilyn
michael jackson|mj|king of pop
george washington|washington
abraham lincoln|lincoln|abe lincoln|honest abe
john f kennedy|jfk|john kennedy|kennedy|j f k
martin luther king jr|mlk|martin luther king|dr king
barack obama|obama|president obama
babe ruth|the babe
harry potter|hogwarts
star war|darth vader|luke skywalker
lord ring|lord of the ring|the hobbit
wizard oz|dorothy|wizard of oz
titanic|the titanic
king kong|gorilla
tarzan|jane
sherlock holmes|sherlock
big bad wolf|wolf
three little pig|three pig
red riding hood|little red riding hood
oprah winfrey|oprah
kermit frog|kermit|kermit the frog
trapeze artist|trapeze|trapeze act|trapeze swinger
tightrope walker|tight rope walker|tightrope|high wire|tightrope act
lion tamer|taming lion|tame lion
human cannonball|cannon
elephant|dumbo
tractor trailer|semi
crystal ball|magic ball
fortune teller|psychic|palm reader
horoscope|zodiac|sign|astrology|zodiac sign|horoscope sign
lucky charm|four leaf clover|rabbit foot|horseshoe|4 leaf clover|clover
luck|good luck|lucky
wish|make wish|blow out candle|making wish
blow out candle|candle|make wish
birth control|contraceptive|the pill|birth control pill
condom|protection|rubber|trojan
virgin|virginity
period|menstruation|pms|time of month|that time of month|monthly cycle
tampon|feminine product|pad|maxi pad|feminine hygiene|sanitary napkin
hot flash|menopause|hot flashes
bill gate|bill gates|microsoft
donald trump|trump
vending machine|snack machine|coke machine|candy machine|pop machine|soda machine
atm|bank machine|cash machine
x ray|xray|metal detector
metal detector|security|scanner
microscope|magnifying glass
magnifying glass|magnifier|microscope
binocular|spy glass|field glass|telescope|spyglass
telescope|binocular
thermometer|temperature gauge
scale|weigh scale|bathroom scale|weight scale
wheelchair|wheel chair
statue|sculpture
fountain|water fountain
bench|park bench
picnic basket|basket
cooler|ice chest|igloo
canteen|water bottle|thermos
water bottle|water|bottle water
ice water|water|cold water|h2o
lemonade|lemon aid
warm milk|milk|glass milk
raise hand|hand up|put hand up|raising hand|hold up hand
hands up|put hand up|put your hand up|stick em up|stick up
stand|stand up|standing
sit|sit down|have seat|sitting
lie down|lay down|lying down|laying down|rest
kneel|on knee|get on knee|bend knee
bow|curtsy|bowing
bend over|bend|stoop
hitchhiker|hitch hiker|hitchhiking|hitch ride|hitchhike
lose|misplace|lost
lost|missing|misplaced
missing|gone
new|brand new
different|not same
same|alike|similar|identical
big|large|huge|giant|gigantic|enormous
small|little|tiny|petite|short|mini
short|not tall|small
tall|height
long|lengthy
round|circular|circle
soft|fluffy|squishy|fuzzy
hard|difficult|tough|not easy
hard|solid|firm
easy|simple
heavy|weigh a lot|weight
light|not heavy|lightweight
dark|darkness|night|no light
the dark|dark|darkness
night|nighttime|evening|at night|dark
morning|dawn|sunrise|am
weekend|saturday|sunday
summer|summertime|summer time
winter|wintertime|winter time|december
fall|autumn
spring|springtime|spring time
fashion sense|style|fashion
yellow tape|crime scene tape|caution tape|police tape
crime scene|dead body
fingerprint|finger print|print
body|corpse|dead body|cadaver
blood|bleeding|bloody|bleed
blood pressure|check blood pressure|high blood pressure
high cholesterol|cholesterol
heart|heartbeat|heart beat
heart attack|cardiac arrest|heart failure
broken heart|heartbreak|heart broken|heartbroken
broken bone|break bone|broken leg|broken arm|breaking bone|fracture|break leg|break arm|broke leg|broke arm
stitch|suture
bruise|black eye|black and blue
black eye|shiner
scar|scab
rash|itch|hive|poison ivy
chicken pox|chickenpox
cancer|tumor
heart disease|heart attack|heart problem
good health|health|healthy|be healthy|stay healthy
health|healthiness|healthy|wellness
health problem|illness|health issue|sick
long life|live long|longevity
success|successful|succeed
motivate|encourage|inspire
popular|popularity|well liked|well known
favorite color|color
hobby|interest|pastime
interest|hobby|common interest
knit|crochet|knitting
sew|needle thread|stitch|sewing|mend clothes
needle|sewing needle
needle thread|needle and thread
thread|string|yarn
yarn|ball yarn|string|ball of yarn
collect|collection|collecting
stamp collecting|stamp|collect stamp
clip coupon|coupon|use coupon|couponing|cut coupon
speed limit|speed|speed limit sign
yield|merge|yield sign
dead end|no outlet|cul de sac
deer crossing|deer
railroad track|train track|railroad crossing|rail road track
u turn|illegal turn|turn around
run red light|run stop sign|running red light|run light|running stop sign|ran red light|ran stop sign|run a red light
not wear seat belt|no seat belt|no seatbelt|not wearing seatbelt|without seatbelt
litter|littering|throw trash|throwing trash
loiter|loitering|trespass
trespass|trespassing|no trespassing|trespassing sign
vandalism|graffiti|vandalize|spray paint
graffiti|spray paint|vandalism|tagging
key car|scratch car|key it|scratch paint|keying car|scratch
slash tire|cut tire|flatten tire|puncture tire|let air out tire|pop tire|air out of tire|slashing tire
break window|broken window|bust window|smash window|breaking window|bust out window
egg car|egg|throw egg|egg house
toilet paper house|tp house|toilet paper
prank call|crank call|prank caller|crank caller
prank|practical joke|trick|play joke|play trick
trick|prank
whoopee cushion|whoopie cushion|fart cushion
slam door|door slam|slamming door
jump on bed|jumping on bed|jump bed
run with scissor|running with scissor|run scissor
play with fire|playing fire|playing with match|play with match|match|playing with matches
write wall|drawing on wall|color on wall|draw on wall|writing on wall|coloring on wall
make face|make funny face|making face|silly face|making funny face|funny face
stick tongue out|stick out tongue|tongue|sticking tongue out|tongue out
roll eye|rolling eye|eye roll|eye rolling
cross eye|cross eyed
bat eyelash|flutter eyelash|batting eyelash
ignore|not listen|avoid|dont listen|not pay attention|pay no attention|snub
not listen|dont listen|ignore|not listening|doesnt listen|never listen
not call|dont call|never call|doesnt call
stood up|get stood up|getting stood up|stand up|no show|not show up|didnt show up
rejected|rejection|turned down|getting rejected|get rejected|say no
say no|refuse|reject|turn down
arrive late|late
annoying|irritating|obnoxious|annoying person
annoy|bother|bug|irritate|pester|aggravate
fun|enjoyment|good time|have fun|having fun
have fun|fun|good time
entertain|entertainment|amuse
celebrate|party|celebration
memory|memories
picnic basket|food
air freshener|febreze|freshener|air fresher|glade
bug house|bug problem|termite|roach|infestation|pest problem
clean closet|organize closet
clean window|window|wash window
clean toilet|toilet|scrub toilet|cleaning toilet
clean bathroom|bathroom
clean garage|garage
do dishes|wash dish|dish
empty dishwasher|dish
dust|dusting|dust furniture
feed pet|feed dog|feed cat|feed animal|pet
walk dog|dog|take dog out|take dog for walk|let dog out
set table|table
make coffee|coffee|coffee brewing|drink coffee|brew coffee|get coffee|cup coffee|have coffee|have cup coffee|cup of coffee
eat breakfast|breakfast|have breakfast|make breakfast
drink water|water|glass water|have water
eat popcorn|popcorn
light candle|candle|lighting candle
send flower|flower|give flower|buy flower|bring flower|giving flower|get flower
send card|card|give card
give gift|gift|buy gift|bring gift|give present|buy present|buying gift|giving gift|exchange gift
buy jewelry|jewelry|give jewelry
buy diaper|diaper
buy crib|crib
decorate nursery|nursery|get nursery ready|paint nursery|fix up nursery|prepare nursery
decorate tree|trim tree|tree|put up tree|christmas tree|trimming tree|decorating tree
trim tree|prune tree|cut tree|cut branch
tree trimmer|tree cutter|lumberjack
lumberjack|logger|woodcutter|wood cutter
chop wood|cut wood|firewood|chopping wood|cutting wood
cut down tree|chop down tree|cut tree|cutting down tree
wood|lumber|firewood|timber|log
rock|stone|pebble|boulder
throw rock|rock
metal|steel|iron
rubber|latex
plastic|saran wrap|plastic wrap
aluminum foil|tin foil|foil
oxygen mask|oxygen|air mask
fire escape|exit
no smoking|dont smoke|smoking
no talking|be quiet|quiet
silence phone|turn off phone
bad review|poor review
too many kid|kid
nosy|nosey|snoopy|pry|in your business
snoop|spy|pry|snooping
spy|secret agent|undercover agent|james bond|undercover spy
james bond|007|spy
fbi agent|fbi|federal agent
hacker|hacking
robot|android|machine
machine|device|equipment
other people|crowd|crowd of people|people
identification|id|driver license|id card|badge|passport|photo id|license
gavel|hammer
bailiff|security guard|guard|court officer
ceremony|vow|saying i do|i do|exchanging vow|service
reception|party|dancing|the dancing
end|when its over|its over|finale|over|when it over
car payment|car note|car loan|auto loan|auto payment|car bill|vehicle payment
utility|utility bill|electric bill|water bill|gas bill|electricity|heat bill|power bill
funeral|cemetery|funeral home|graveside
kindness|compassion|caring|empathy|kind|sympathy|heart|warmth
educated|smart|intelligent|education|well educated|intelligence
get lost|beat it|scram|take hike|buzz off|go away|piss off|get out here|bug off|hit road|shoo|vamoose|back off|screw off|get out
energetic|playful|hyper|energy|full energy|hyperactive|lot energy|active|rambunctious
paw|foot|feet
house trained|housebroken|potty trained|house broken
not house trained|pee on floor|pee floor|pee in house|pee everywhere|accident|poop on floor|not potty trained|has accident|not housebroken
fake hair|wig
fake mustache|mustache
sauce|barbecue sauce|bbq sauce|barbecue|bbq|gravy
sewing|sew|quilting|quilt|mending|hemming|sew clothes|sewing clothes|alteration
sweetheart|boyfriend|girlfriend|lover|significant other
sexy|sex|hot|sexy hot
classmate|friend
uniform|clothes|dress code|school clothes
bedroom|room
wall|room|house|paint wall
eye|contact|contact lens
dating history|past relationship|ex boyfriend|ex girlfriend|old boyfriend|ex|past love|past boyfriend|how many people slept with|old relationship|relationship history|sexual history
real age|age|your age
spending|money|how much spend|spending habit|finance|purchase|what you buy|shopping
interest|financing|finance charge|interest rate
loan|financing
phone|texting|text
radio on|loud music|music|radio
not pay attention|distracted|daydream|inattention|distraction|zoned out|not looking|not concentrating|lost in thought|spaced out
hygiene product|tampon|pad|maxi pad|feminine product|sanitary napkin|toiletry
pet shop|pet store
mind|memory|brain|marble|sanity|wit|my marble
eyesight|vision|eye|sight
child|family|kid
in person|face to face|tell them|tell him
send out announcement|card|announcement|invitation|mail
party|baby shower|shower
bad habit|smoking|biting nail|habit
fertilizer|manure|miracle grow|compost|plant food|cow poop
land|yard|plot land|space|plot
money|bill|finance|budget|spending
id card|badge|id
earpiece|earbud|ear bud|headset|ear piece|bluetooth
haircut|short hair|hairstyle|hair
way dress|suit|black suit|clothes|outfit|clothing|how dress|attire
cpr|mouth mouth|mouth to mouth|first aid|resuscitate|resuscitation
save life|save someone|save people|rescue someone|life saving
eye glasses|sunglasses|shade|reading glasses|bifocal
potty train|bathroom|potty|wipe butt|wiping butt|wiping|wipe
eat|feed self|feeding themselves|feed themselves|using fork|feeding self
blonde|blonde hair|blond|being blonde|blond hair
mole|beauty mark|birthmark|freckle
kennedy|jfk|president kennedy|affair with kennedy|kennedys
how look|outfit|clothes|looks
who dating|boyfriend|girlfriend|relationship|love life
plant|grow crop|crop|planting crop|plant crop|seed
outstay welcome|stay too long|overstay|wont leave|never leave|stay forever|stays too long|doesnt leave|overstays welcome|overstay welcome
eat all food|eat too much|eat everything|eat your food|eats everything|raid fridge
messy|doesnt clean up|not clean up|dont clean|leave mess|doesnt clean|dont pick up|slob|slobby
electrical socket|outlet|electrical outlet|electricity|plug|light socket|power outlet|socket|wall outlet|electric outlet|electric socket
ex name|old girlfriend name|ex girlfriend|ex boyfriend|breakup|break up|divorce|old boyfriend name|bad breakup|ex
occupation|new job|job|career|work
dressing room|fitting room|changing room
locker room|gym|gym locker room
chop|cut|dice|slice|mince
mash|smash|crush|squash
whip|whisk|beat|stir|mix
misbehave|throw tantrum|tantrum|act bad|act up|be bad|bad behavior|act out|be naughty
yell|talk loud|be loud|scream|talk loudly|loud|make noise
short|cut off|cutoff|daisy duke|hot pant
bread it|batter it|batter|breading|fish stick|make fish stick
electricity|energy|power|turn off light|turn light off|light
food|dinner|lunch
aerobic|exercise|work out|zumba|workout|jazzercise
showering|bath|bathing|shower
travel|road trip|traveling|car trip|long drive|vacation
internet|wifi|wi fi|computer|internet access|internet connection|internet service
loud noise|loud music|music|noise|loud party|noisy|party|loud|noise level
property line|fence|boundary|property|fence line|land|yard|lot line
anesthesia|novocaine|novocain|shot|laughing gas|gas|numbing shot|pain killer|numb|nitrous oxide|pain medicine|numbing medicine
pitcher|jug
shopping|buy gift|buying gift|gift shopping|buying present|christmas shopping|buy present|purchasing gift|shop for gift|present|gift
decorate|put up tree|putting up tree|hang light|decorate tree|put up decoration|put up light|christmas tree|hanging light|hang decoration
cook|bake|baking|make cookie|bake cookie
read right|miranda right|read them right|miranda|told right|read him right
mug shot|picture taken|photographed|picture|take picture|photo|photo taken|take his picture|take mug shot
questioned|interrogated|interrogation|interview|question|asked question
fingerprinted|fingerprint|finger printed
building|skyscraper|tall building|high rise
tower|crane
native american|indian|chief
stagecoach|wagon|covered wagon|carriage|stage coach|coach
sleep|stay in bed|stay bed|lay in bed|snuggle in bed
sleeping back|lying back|laying back|lay on back|laying on back|lying on back|sleep on their back|on back
allergy|sinus|stuffy nose|congestion|stuffed up nose|sinus problem|stuffed nose|hay fever
exhaustion|overtired|too tired|tired|long day
nobody home|no one home|not home|noone home|nobody there|no one there|no one answers|nobody|no one
mate|boyfriend|girlfriend|spouse|husband|wife|partner
drive|driver license|use car|get license|borrow car|take car|get driver license
stay out late|stay out past curfew|break curfew|stay out|late curfew
ketchup|sauce
jerk|asshole|idiot|mean person
no one|nobody|noone
wallet|purse
match|lighter
dream|dreaming
shoot|gun
nurse|doctor
bathroom|shower
sidewalk|pavement
towel|rag
trash|recycling
grocery bag|bag
password|code
playing game|game|board game|video game|card game
playing|play
speech|toast|talk|give speech
relationship|boyfriend|girlfriend|marriage|dating
engagement|ring
sock|slipper
lotion|sunscreen
flat|flat tire
security|police|guard
elderly|old
candle|lantern
lantern|lamp|flashlight
mom|mother|mama
dad|father
boss|manager
stuck elevator|elevator
fear|scared
heart attack|stroke
soap|detergent|laundry soap|dish soap
detergent|laundry soap|tide|laundry detergent|soap
tornado siren|siren
lifeguard|baywatch
bed|sleep|bedroom
easy|easier|simple|convenient|convenience|no hassle
cheap|cheaper|less expensive|save money|better price|lower price|low price|good price|inexpensive|good deal|better deal|cost less
expensive|cost too much|too much money|high price|pricey|cost a lot|costly|overpriced
rot|decay|get cavity|cavity|tooth decay
under bed|beneath bed|underneath bed|below bed
under mattress|beneath mattress|between mattress|underneath mattress
makeup|face paint|cosmetic
video arcade|arcade|video game place|game arcade
watch tv|watch television|binge watch show|watch show|watch netflix|binge watch
cornucopia|horn of plenty
treadmill|running machine
plumber|plumbing|plumbing work
electrician|electrical work|electric work|electrical
carpenter|carpentry|wood worker|woodworker|woodworking
dmv|license bureau|driver license office|bmv|department of motor vehicle|motor vehicle department|secretary of state
donkey|mule|burro|jackass
math|addition|adding|calculate|do math|arithmetic|calculation
wash dish|dishwashing|do dish|dish duty
axe|ax|hatchet|tomahawk
beautiful|pretty|gorgeous|lovely|attractive|good looking|stunning
boxing|cage fighting|mma|ufc
wrong order|wrong food|mess up order|get order wrong|messed up order|order wrong
pick up phone|answer phone|answer
be quiet|shut up|stop talking|hush|zip it
leave me alone|get off me|put me down|go away
entryway|doorway|door frame|entrance
bandage|band aid|bandaid
sheet|bedspread|bed spread|comforter|bedding|duvet
paper work|paperwork
speedometer|speed gauge
picnic|eat lunch outside|picnic lunch
`;
const KINDS=`
flower=rose|tulip|daisy|carnation|lily|orchid|sunflower|daffodil|petunia|violet
dog=labrador|poodle|german shepherd|golden retriever|beagle|bulldog|pit bull|chihuahua|rottweiler|doberman|boxer|dachshund|collie|husky|terrier|lassie
bird=eagle|robin|crow|pigeon|blue jay|cardinal|sparrow|hawk|owl|duck|goose|seagull|finch|parrot|parakeet|hummingbird
fish=salmon|trout|bass|tuna|catfish|goldfish|halibut|cod|tilapia
animal=dog|cat|deer|bear|horse|cow|lion|tiger|elephant|monkey|squirrel
wild animal=bear|lion|tiger|wolf|deer|snake
bug=ant|fly|mosquito|spider|roach|bee|gnat|tick|flea|beetle|moth|ladybug|cricket|grasshopper|wasp|bed bug
insect=ant|fly|mosquito|roach|bee|gnat|flea|beetle|moth|wasp
fruit=apple|banana|orange|grape|strawberry|pear|peach|pineapple|cherry|mango|melon|watermelon|kiwi|blueberry
vegetable=carrot|broccoli|spinach|lettuce|corn|pea|green bean|tomato|potato|cucumber|celery|cauliflower|asparagus|brussel sprout|cabbage
meat=beef|steak|chicken|pork|ham|turkey|hamburger|bacon|sausage|bologna|salami|roast beef
seafood=crab|shrimp|lobster|clam|oyster|scallop|mussel|crab leg
candy=chocolate|gummy bear|jelly bean|m and m|snickers|skittle|candy cane|tootsie roll|taffy|caramel|licorice|reese|kit kat
snack=chip|pretzel|popcorn|cracker|cookie|candy|granola bar|nut
drink=soda|water|juice|beer|wine|coffee|tea|milk|lemonade|coke|pepsi|cocktail
alcohol=beer|wine|vodka|whiskey|rum|tequila|gin|champagne|cocktail|margarita|martini|scotch|bourbon
soda=coke|pepsi|sprite|mountain dew|root beer|7up|dr pepper|ginger ale|orange soda
dessert=cake|pie|ice cream|cookie|brownie|pudding|cheesecake
sport=football|basketball|baseball|soccer|hockey|tennis|golf|volleyball|softball|boxing|wrestling|bowling|swimming|lacrosse|rugby
play sport=football|basketball|baseball|soccer|hockey|tennis|golf|softball|volleyball|play football|play basketball|play baseball|play soccer
sports event=football game|baseball game|basketball game|hockey game|super bowl|soccer game|world series|football|baseball
game=chess|checker|monopoly|scrabble|poker|uno
toy=doll|ball|lego|barbie|teddy bear|stuffed animal|toy car|yo yo|block|action figure|train|puzzle|frisbee
clothes=shirt|pant|dress|jean|sock|shoe|underwear|skirt|coat|jacket|sweater|suit
jewelry=ring|necklace|earring|bracelet|diamond|watch|pearl|gold|brooch
shoe=sneaker|sandal|boot|high heel|tennis shoe|flip flop|nike
instrument=guitar|piano|drum|violin|flute|trumpet|saxophone|clarinet|tuba|harp|cello|trombone
play instrument=play guitar|play piano|guitar|piano|play drum|drum|violin|play violin
furniture=couch|chair|table|bed|desk|dresser|sofa|bookcase|bookshelf
appliance=refrigerator|stove|oven|microwave|dishwasher|toaster|blender|washing machine|dryer
electronics=tv|computer|phone|stereo|radio|laptop|ipad|television|tablet|ipod|video game
tool=hammer|screwdriver|wrench|saw|drill|plier|nail|shovel|rake
weapon=gun|knife|sword|bow and arrow|bat|baseball bat|pistol
car=ford|chevy|honda|toyota|bmw|mercede|ferrari|corvette|porsche|cadillac|mustang|truck|van|suv|jeep
vehicle=car|truck|bus|van|motorcycle|bike|suv
holiday=christmas|easter|halloween|thanksgiving|new year|valentine day|fourth july|labor day|memorial day
special occasion=wedding|birthday|anniversary|party|christmas|graduation|prom
body part=arm|leg|hand|foot|head|eye|nose|ear|toe|finger
family=mom|dad|brother|sister|mother|father|grandma|grandpa|wife|husband|parent|aunt|uncle|cousin|sibling|kid|child|son|daughter
relative=mom|dad|brother|sister|grandma|grandpa|aunt|uncle|cousin|in law|mother in law
celebrity=tom cruise|brad pitt|oprah|madonna|britney spear|movie star|singer|rock star|kim kardashian|taylor swift
bad weather=rain|snow|storm|ice|wind|fog|hail|tornado|thunderstorm|blizzard|hurricane|cold|snowstorm|lightning
weather=rain|snow|storm|sun|cold|heat|wind
illness=cold|flu|cancer|fever|cough|headache|diabetes
school supply=pencil|pen|paper|notebook|book|backpack|crayon|ruler|glue|binder
camping gear=tent|sleeping bag|lantern|flashlight
bedding=sheet|blanket|pillow|comforter|pillow case
cleaning supply=mop|broom|bleach|soap|windex|vacuum|sponge|detergent|comet|pine sol|lysol
fast food=hamburger|french fry|pizza|taco|burger
breakfast food=egg|bacon|cereal|pancake|toast
condiment=ketchup|mustard|mayonnaise|relish
subject=math|science|history|english
chore=dish|laundry|vacuum|sweep|mop|dust|take out trash|mow lawn|clean room|wash dish|make bed
exercise=run|jog|walk|sit up|push up|lift weight|swim|jumping jack|bike|yoga|aerobic|treadmill
hygiene=shower|brush teeth|bath|bathe|deodorant|shave
hygiene product=toothbrush|toothpaste|deodorant|soap|shampoo
personal hygiene=shower|bathe|brush teeth|bath
toiletry=toothbrush|toothpaste|shampoo|soap|deodorant
makeup=lipstick|mascara|eyeliner|blush|eyeshadow|eye shadow|foundation|lip gloss
water sport=water skiing|surfing|swimming|jet ski
religion=catholic|christian|jewish|baptist|christianity
pet supply=leash|dog food|cat food
social media=facebook|instagram|twitter|tiktok
crime=murder|robbery|theft|steal|speeding|kill
bodily function=fart|burp|pee|poop
drug=marijuana|cocaine|heroin|weed|crack|meth
amusement park=roller coaster|six flag
politician=president|senator|mayor|governor|obama|trump|bush|clinton
profession=doctor|lawyer|teacher
beauty product=makeup|lipstick|lotion|shampoo
paper product=napkin|paper towel|toilet paper|paper plate
camera=canon|kodak|polaroid
cartoon=bugs bunny|mickey mouse|scooby doo|simpson|flintstone
horror movie=halloween|friday 13th|nightmare on elm street|exorcist|scream|saw
cheese=parmesan|mozzarella|cheddar|swiss|feta|brie|blue cheese|provolone
nut=peanut|almond|cashew|walnut|pecan
bread=bagel|toast|roll|bun|biscuit|garlic bread
tree=oak|maple|pine|willow|elm|palm tree|evergreen
big cat=lion|tiger|leopard|cheetah|jaguar|panther|cougar
farm animal=cow|pig|chicken|horse|sheep|goat|duck
pest=ant|roach|mouse|rat|termite|spider
rodent=mouse|rat|squirrel|hamster|gerbil
pet=dog|cat|hamster|goldfish|fish|bird|gerbil|parakeet
reptile=lizard|snake|turtle|alligator|crocodile|iguana
bird=canary|raven|dove|swan|turkey|chicken|cockatoo|ostrich
soda=cola|coca cola|diet coke|fanta
cold drink=soda|water|iced tea|lemonade|juice|ice water|pop
beef=steak|hamburger|roast beef|ground beef|hamburger meat
pork=bacon|ham|sausage
sausage=bratwurst|brat|kielbasa
pastry=donut|danish|croissant|muffin
cereal=corn flake|cheerio|cheerios|raisin bran|frosted flake|lucky charm|granola|special k|froot loop|fruit loop|cap n crunch|oatmeal
pasta=lasagna|macaroni|ravioli|fettuccine|penne|linguine
bean=baked bean|green bean|lima bean|kidney bean|pinto bean
fruit=blueberry|raspberry|blackberry|lemon|lime|plum|grapefruit|cantaloupe|berry|tangerine
berry=blueberry|strawberry|raspberry|blackberry
melon=cantaloupe|watermelon|honeydew
nut=pistachio|hazelnut|macadamia nut
cookie=oreo|chocolate chip|girl scout cookie|chocolate chip cookie
pie=apple pie|cherry pie|pumpkin pie|pecan pie
candy=snicker|hershey|kiss|lollipop|sucker|gumdrop|starburst|candy bar|lifesaver
chocolate=snickers|m and m|kiss|kit kat|reese|hershey kiss
junk food=chip|candy|sweets|soda|cookie|donut|ice cream|pizza|fast food
fast food=mcdonald|burger king|wendy|taco bell|hot dog|kfc|subway|big mac
fast food restaurant=mcdonald|burger king|wendy|taco bell|kfc|subway
restaurant=olive garden|applebee|red lobster|mcdonald|outback|denny|chili|cheesecake factory|steakhouse|buffet
mexican food=taco|burrito|enchilada|tamale|nacho|quesadilla|fajita
chinese food=egg roll|chop suey|chow mein|lo mein|fried rice|wonton
coffee=latte|cappuccino|espresso|starbucks|frappuccino|mocha
wine=champagne|merlot|chardonnay|cabernet
makeup=concealer|powder|rouge|nail polish
hair product=shampoo|conditioner|gel|hair spray|mousse
natural disaster=tornado|hurricane|earthquake|flood|tsunami|fire
storm=hurricane|tornado|blizzard|snowstorm|thunder|lightning
snow=blizzard|snowstorm
amusement park=disneyland|disney world|disney|cedar point|disneyworld|king island|universal studio
water=lake|river|ocean|pond
boat=yacht|sailboat|canoe|speedboat|rowboat|motorboat|cruise ship|kayak|pontoon|ferry
car=lamborghini|jaguar|lexus|audi|volkswagen|tesla|limo|sedan|dodge|chevrolet
sports car=ferrari|porsche|corvette|lamborghini|mustang|camaro|viper
nice car=ferrari|porsche|corvette|lamborghini|bmw|mercede|convertible|cadillac|lexus
luxury car=bmw|mercede|cadillac|lexus|rolls royce|bentley
bus=greyhound
public transportation=bus|subway|train|taxi
video game=xbox|playstation|nintendo|wii|atari|mario|call of duty|grand theft auto|pac man|donkey kong
game console=xbox|playstation|nintendo|wii|atari|sega
board game=monopoly|scrabble|chess|checker|clue|sorry|life|candy land|risk
card game=poker|blackjack|solitaire|go fish|uno|rummy|gin rummy|old maid|bridge
card=poker|blackjack|solitaire|go fish|rummy
gambling=poker|blackjack|slot|casino|lottery|slot machine|horse race
athlete=football player|basketball player|baseball player|michael jordan|tiger wood|boxer|quarterback
performer=singer|actor|dancer|musician|clown
musician=singer|rock star|drummer|guitarist
clergy=rabbi|pope|nun|father|bishop
politician=congress|vice president
military=navy|marine|air force|soldier|veteran
soldier=marine|sailor|army ranger
shoe=loafer|heel|slipper|dress shoe|running shoe|tennis shoe|adida
hat=beanie|sombrero|fedora|stetson|top hat|cowboy hat|bonnet|visor
warm clothes=coat|sweater|jacket|glove|scarf|hat|mitten
cold weather=snow|ice|winter
underwear=lingerie|thong|g string|bra
facial hair=beard|mustache|goatee|sideburn
bedding=bedspread|quilt|duvet|mattress pad
container=box|jar|bottle|tupperware
pirate=captain hook|blackbeard|jack sparrow|captain jack sparrow
superhero=superman|batman|spiderman|spider man|wonder woman|hulk|iron man|captain america|thor
fairy tale=cinderella|snow white|sleeping beauty|little red riding hood|hansel and gretel|three little pig
princess=cinderella|snow white|sleeping beauty|princess diana|jasmine
social media=myspace|snapchat|social network
magazine=people|people magazine|sports illustrated|time|playboy|cosmo|vogue|national geographic
writing utensil=pen|pencil|crayon|marker
science=chemistry|biology|physics
language=spanish|french|german|english|italian|chinese|latin
foreign language=spanish|french|german|italian|chinese|latin
grandparent=grandma|grandpa|grandmother|grandfather|granny|nana
parent=mom|dad|mother|father
sibling=brother|sister|bro|sis
in law=father in law|sister in law|brother in law
relative=father|mother|parent|grandparent|sibling|son|daughter|father in law
department store=macy|sear|jc penney|target|walmart|kohl|nordstrom|jcpenney
store=grocery store|department store|walmart|target|convenience store|mall|supermarket
furniture=recliner|loveseat|love seat|nightstand|armoire|ottoman|rocking chair|bed frame
bug=termite|cockroach|centipede|gnat|maggot|bedbug|caterpillar|butterfly
wood=oak|pine|maple|cherry|mahogany|cedar|birch
yard work=mow lawn|rake leaf|gardening|weed|mowing|pull weed|trim bush
celebrity=actor|actress|elvis|marilyn monroe|michael jackson|justin bieber|beyonce
martial art=judo|jujitsu|mma|tae bo
charity=salvation army|red cross|goodwill|unicef|united way
drink alcohol=beer|wine|drink beer|drink wine
injury=broken bone|broken leg|broken arm|sprained ankle|cut|bruise|concussion
broken bone=broken leg|broken arm|broken ankle|broken foot
illness=pneumonia|chicken pox|bronchitis|stomach ache|migraine|virus
spice=salt|pepper|garlic|cinnamon|oregano|basil|paprika
seasoning=salt|pepper|garlic|garlic salt
punishment=grounded|time out|spanking|detention|spank
handyman=carpenter|plumber|electrician
city=new york|los angeles|chicago|las vegas|paris|london
chicken=wing|nugget|drumstick|kfc|chicken leg|chicken wing
martini=cocktail
beer=booze|alcohol|bud light|budweiser|six pack
ice cream=popsicle|sundae|milkshake|ice cream sandwich|dairy queen
strawberry=berry
play sport=swim|exercise|work out|run
exercise=play sport
men=ex boyfriend|ex husband|boyfriend|husband|ex
cold=flu|cough
water=rain|hose|hydrant
tool=hoe|garden hose|pliers|toolbox|ladder|spade
tv=remote control|remote|tv show|netflix|what watch|tv remote
fish=shark|whale|dolphin|octopus
person=people|friend|family
other person=people
food=french fry|burger|hamburger|fry|pizza|bread|meat|sandwich|fruit|snack|cereal|cookie|sugar|egg|milk|taco|chicken|burrito
sandwich=peanut butter and jelly|pbj|blt|sub|ham sandwich|grilled cheese|peanut butter jelly|hamburger|bologna
appliance=fridge|freezer|washer|dish washer|oven
bad weather=heat|hot|thunder
sickness=cold|flu|cancer|fever|chicken pox
person=man|woman
pants=jean|short|sweatpants|khaki|legging
clothes=uniform|suit|costume|t shirt|bra|panty|swimsuit|pajama|hat|glove|scarf|tie
building=house|school|church|office|hotel
room=bedroom|living room|kitchen|bathroom
sibling=older brother|little brother|older sister|little sister|twin
friend=best friend|neighbor|buddy|coworker
bill=electric bill|phone bill|rent|water bill|gas bill|credit card|mortgage|car payment|utility|credit card bill
debt=credit card|student loan|loan|mortgage
money=cash|coin|paycheck|loan|dollar bill|hundred dollar bill
gift=flower|jewelry|candy|card
music=rap|rock|country|jazz|radio|song|concert|band|rock and roll
electronics=camera|dvd player|cd player|xbox|video game|cell phone|vcr
school=homework|college|test|class
subject=reading|spelling|gym|chemistry|algebra
hobby=knitting|golf|fishing|stamp collecting|reading
reading material=book|magazine|newspaper
doctor=dr phil|dr oz|surgeon|dentist|specialist|pediatrician
professional=doctor|lawyer
drug=pill|alcohol|cigarette|steroid
liquor=vodka|whiskey|rum|tequila|gin|scotch|bourbon
utensil=fork|knife|spoon|spatula
dish=plate|bowl|cup|glass
makeup brush=brush
rain gear=umbrella|raincoat|boot
light=candle|lamp|flashlight
hair=eyebrow|bang|ponytail
face=eye|nose|mouth|cheek
trash=wrapper|can|paper|banana peel
paper=tissue paper|construction paper|notebook|card
plant=flower|tree|bush|fern|cactus
nature=tree|flower
scary movie=saw|exorcist|scream
tv show=american idol|friend|seinfeld|survivor|soap opera|sitcom|news
musical instrument=guitar|piano|drum|violin|flute|trumpet|saxophone|clarinet|tuba|harp|trombone
death=getting killed|being killed|murder|drowning|suicide
face=forehead|chin
cooking=recipe
hunting=gun
field=farmland|pasture|crop|corn field|meadow|farm land
tree=woods|forest
gymnastics=balance beam|uneven bar|floor exercise|vault
magazine=national enquirer|people magazine|time magazine|vogue|cosmo
piercing=nose ring|earring|belly ring|tongue ring|belly button ring
convenience store=7 eleven|7eleven|711|circle k
glasses=sunglasses
fish=minnow|guppy
decoration=christmas tree|balloon|streamer|ornament
gift=prize|bonus
sugar=candy
knife=carving knife|steak knife|butter knife|pocket knife
`;
const LIGHT='thing stuff item access area place situation take use have has had having put give need want try keep let can could should would will must lot bunch whole own certain usually always often wear apply very too so much more many some any every another there here by from about over who what how when where if because as up'.split(' ');
// what you do with a thing: may be left out ("blinds" for "close shades") or added
const VERBS='close open shut pull draw clean wash scrub wipe turn buy get send give bring make eat drink play watch read take ride drive catch find look see visit call pick cut fix wrap wear change check pay sell tell say sing write do feed walk hold carry throw break use put lose win lock light plant water cook bake order hear listen ask answer steal rent hang paint decorate climb mow rake trim pack unpack'.split(' ');
const NOT='not no never cant dont doesnt didnt isnt arent wont cannot without lack wouldnt shouldnt couldnt hardly'.split(' ');
const list=t=>t.trim().split('\n').map(l=>l.trim()).filter(Boolean);
Object.assign(exports,{VERBS,MEANINGS:{alike:list(ALIKE).map(l=>l.split('|')),kinds:list(KINDS).map(l=>{const [g,w]=l.split('=');return [g,w.split('|')];}),light:LIGHT,not:NOT}});
