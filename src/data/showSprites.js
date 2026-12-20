// Game-show art slots for The Price Is Right games: PLINKO (plinko-show), THE BIG WHEEL (big-wheel), CLIFF HANGERS (cliff-hangers), THE CLOCK GAME (clock-game), RANGE GAME, SAFE CRACKERS, RACE GAME, PUNCH-A-BUNCH. Every picture is optional:
// assets/gameshow/<slot>.webp|png -> USER_PORTRAITS['show:<slot>'] (tools/build.mjs); a missing one is drawn by the game
// (src/engines/gameshow/stage.js). Templates: node tools/gameshow-templates.mjs -> docs/art-for-gpt/gameshow-templates,
// brief docs/art-for-gpt/GAMESHOW-ART.md. The owner later had GPT paint the classic-era show look (host + two assistants as
// photoreal people, Nov 23 delivery UPLOADS-GPT-2026-11-23-2100); the drawn studio/host stay as the fallback.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
// people sheets: one row of poses, each frame w x h, feet at the bottom middle
// CONTESTANTS' ROW (contestantsRow.js): the contestant body sheets cr-body-1..4 = one row of 9 poses, each cell 256 x 512, headless
// (the game puts the player's / guest's face on SPOT), feet on FEET; UNIT = the body height in px the game's h maps to. The podium
// picture: the game prints the bid in its BID window (orange LED figures) and the name under it.
const CR_BODY={w:256,h:512,frames:['stand','run1','run2','run3','run4','jump','cheer','clap','sad'],feet:[128,500],spot:[128,85],unit:480,face:[0,.865],faceW:.14};
const CR_PODIUM={w:600,h:500,bid:[110,60,490,170]};
// the studio audience (gameshow/audience.js): cr-fan-1..8 = one headless audience member per sheet, 8 poses of 256 x 512, same feet/
// face spot/unit as the contestant sheets (clap1/clap2 and cheer1/cheer2 alternate to animate)
// THE BIG WHEEL spin (owner, Dec 9: contestants walk up and spin it): the same contestant bodies (cr-body-N clothes) in 6 spin poses,
// the wheel is on their LEFT: REACH (right hand up to the wheel's edge), GRAB (both hands on the edge, high), PULL 1 (hauling it down,
// knees bent), PULL 2 (hands low at the hip, leaning back), FOLLOW (let go, arm swinging through), WATCH (hands clasped, watching it
// spin); same cell size, feet and face circle as cr-body-N. HAND = where the hands meet the wheel's edge in each cell (cell px)
const CR_SPIN={...CR_BODY,w:256,h:512,frames:['reach','grab','pull1','pull2','follow','watch'],hand:[[22,190],[18,150],[18,255],[24,330],[60,380],null],
 // measured on the delivered sheets (Dec 14): per sheet, per frame [neck x (the cut is at y 120 on every frame), hip x (y 265), fists x, fists y];
 // the face rides on the neck and leans with the body, the fists hold the wheel's handle
 m:{1:[[129,140,29,188],[132,133,38,173],[134,115,41,248],[145,105,35,333],[137,130,34,287],[130,128,81,268]],
  2:[[119,144,17,190],[129,131,30,180],[124,112,31,261],[168,110,40,339],[130,127,33,292],[125,127,69,224]],
  3:[[125,140,17,184],[125,133,32,175],[130,131,40,285],[167,127,52,322],[126,120,32,320],[127,125,66,233]],
  4:[[120,131,21,180],[124,135,23,173],[126,109,31,264],[155,120,55,323],[131,126,28,314],[131,133,79,242]]},neckY:120};
const CR_FAN={...CR_BODY,frames:['stand','clap1','clap2','cheer1','cheer2','jump','wave','point']};
// GPT's sheets have the 8 standing poses (everyone is on their feet during a call-down); a later sheet with 4 more seated poses
// (sit, sitclap1/2, sitcheer, face lower) is picked up by the frame count
CR_FAN.spots=CR_FAN.frames.map(f=>f.startsWith('sit')?[128,195]:[128,85]);
// one empty theater seat, front view: FLOOR = where it stands (the middle of the seat at the floor); w = one seat pitch
const CR_SEAT={w:256,h:320,floor:[128,316]};
const HOST={w:512,h:1024,frames:['talk','point','cheer'],feet:[256,1004]};
const MODEL={w:512,h:1024,frames:['present','wave','clap'],feet:[256,1004]};
// the Plinko board picture covers the whole board box = 2 px per board unit (board 900 x 1272 units, plinkoShow.js: pegs from
// y 150 every 74, slots from y 1102 to 1252, slot walls every 100); the game draws pegs, prizes, chips over it
const PLINKO_GEOM={w:1800,h:2544,scale:2};
// the Big Wheel cabinet picture: the turning sections are drawn inside WINDOW (x0,y0,x1,y1 in picture px), the pointer at the middle
const WHEEL_GEOM={w:900,h:1500,window:[240,150,660,1350]};
// CLIFF HANGERS: the mountain prop picture (transparent around it). The climber walks a straight path from step 0 (STEP0) to step 25
// (STEP25) in picture px, then the flat ledge to the cliff EDGE and falls off the right side. The game draws the step ticks and the
// numbered markers (0, 5 ... 25) along the path, so the picture has no numbers. CLIMBER: one row of poses, feet at the bottom middle,
// facing right (up the mountain). STAND: the small-prize pedestal, the game prints the guess/price in its PRICE window.
const CLIFF_GEOM={w:1600,h:1000,step0:[250,862],step25:[1240,262],edge:[1330,262]};
// unit = the game's climber size h for 1 picture px (hat top ~295 px above the feet when drawn at h 250)
const CLIMBER={w:256,h:320,frames:['stand','walk1','walk2','walk3','walk4','yodel','teeter','fall'],feet:[128,308],unit:250};
const STAND_GEOM={w:600,h:600,top:[300,250],price:[150,330,450,430]};
// THE CLOCK GAME: the big clock prop (face only; the game turns the sweep hand round CENTER, one turn = 60 s, the game uses 30), the
// sweep hand (pointing up, turned round PIVOT), the price display (the game prints the guess / the price in WINDOW), the prize platform.
const CLOCK_GEOM={w:1000,h:1000,c:[500,500],r:440};
const HAND_GEOM={w:120,h:520,pivot:[60,460],len:440};
const DISPLAY_GEOM={w:900,h:300,window:[90,70,810,230]};
const PLATFORM_GEOM={w:800,h:500,top:[400,340]};
// RANGE GAME: the tall price board (the game prints the $ marks left of the SCALE strip: bottom = low, top = +$6,000), the sliding
// range finder (its see-through WINDOW covers $1,500 = a quarter of the strip), the big stop button.
const RANGE_GEOM={w:600,h:1600,scale:[230,140,410,1460]};
const FINDER_GEOM={w:260,h:400,window:[20,35,240,365]};
const BUTTON_GEOM={w:400,h:400};
// SAFE CRACKERS: the safe front (the game prints the 3 combination digits in the DIAL box, thirds), the open safe (the two prizes stand
// in INSIDE, big one on the top shelf, small one on the bottom), a digit tile (the game prints the digit).
const SAFE_GEOM={w:1000,h:1100,dial:[230,420,770,600],handle:[500,820],inside:[160,160,840,900]};
const TILE_GEOM={w:300,h:360};
// RACE GAME: a prize podium (prize photo on TOP, the price tag hangs at TAG), the blank price tag (game prints $ in TEXT), the lever
// board (4 lights at LIGHTS = x,y,r; the game lights them), the lever (turned round PIVOT when pulled).
const PODIUM_GEOM={w:600,h:700,top:[300,300],tag:[300,500]};
const RTAG_GEOM={w:520,h:240,text:[110,30,500,210]};
const RBOARD_GEOM={w:1000,h:500,lights:[[200,310,70],[400,310,70],[600,310,70],[800,310,70]]};
const LEVER_GEOM={w:200,h:520,pivot:[100,470]};
// PUNCH-A-BUNCH: the punchboard (10 x 5 holes in GRID; the game draws a paper cover on each hole and the torn hole after a punch),
// one paper-covered hole, the unfolded slip (game prints the $ in TEXT).
const PBOARD_GEOM={w:2000,h:1160,grid:[120,220,1880,1100],cols:10,rows:5};
const PAPER_GEOM={w:200,h:200};
const SLIP_GEOM={w:640,h:320,text:[70,50,570,270]};
// THE EPISODE (owner, Nov 26: a whole show like the real one, src/engines/tpir/): the channel guide's TV set, the Showcase, the
// prize doors, the family running down, Bob's goodbye, the commercials, the credits. Templates: python3 tools/gameshow/episode-templates.py,
// brief docs/art-for-gpt/TPIR-EPISODE-ART.md. TV screens are [x,y,w,h] see-through 4:3 holes the game shows the channel guide through.
const TV_GEOM={'tv-frame':{w:1920,h:1080,screen:[340,70,1120,840]},'tv-frame-tall':{w:1080,h:1920,screen:[60,420,960,720]},'tv-frame-fold':{w:1504,h:1670,screen:[92,170,1320,990]}};
const FAMILY={w:384,h:768,frames:['run1','run2','run3','run4','jump','hug','cheer','wave'],feet:[192,750],spot:[192,128],faceW:.15};
// the neck top per sheet and frame, measured on the photo sheets (owner, Dec 9: the faces floated over the necks at the fixed spot)
FAMILY.necks={1:[[195,200],[192,199],[192,200],[175,194],[184,199],[192,200],[192,200],[192,199]],2:[[203,195],[192,199],[192,200],[192,200],[209,200],[192,199],[202,199],[191,200]],3:[[207,194],[192,199],[193,199],[178,194],[211,200],[192,199],[204,199],[192,200]],4:[[192,258],[192,260],[203,256],[192,259],[223,260],[192,260],[192,259],[192,259]]};
const HOST_BYE={w:512,h:1024,frames:['wave','sincere','bow'],feet:[256,1004]};
const SC_PODIUM={w:600,h:700,bid:[90,70,420,130],name:[120,560,360,90]};
const DOOR={w:960,h:1080};
// the big sliding doors painted in stage-showcase(-tall/-fold): their opening as fractions of the picture [x0,y0,x1,y1] (measured on GPT's art)
const SC_DOOR={wide:[.158,.105,.839,.656],tall:[0,.165,1,.575],fold:[.007,.2,.991,.655]};
const TURNTABLE={w:1600,h:520,top:[800,190,720,130]};
const SLOTS={
 'stage-plinko':{w:1920,h:1080,what:'the Plinko studio, wide: big colourful 70s/80s game-show set, the board stands in the middle (leave the middle 40% calm)'},
 'stage-plinko-tall':{w:1080,h:1920,what:'the same studio for upright phones'},
 'stage-wheel':{w:1920,h:1080,what:'the Big Wheel studio, wide: set with flashing bulbs, the wheel stands in the middle (leave the middle 40% calm)'},
 'stage-wheel-tall':{w:1080,h:1920,what:'the same studio for upright phones'},
 'stage-plinko-fold':{w:1504,h:1670,what:'the same studio for near-square screens (the open Fold)'},
 'stage-wheel-fold':{w:1504,h:1670,what:'the same studio for near-square screens (the open Fold)'},
 // ---- THE EPISODE
 'tv-frame':{w:1920,h:1080,what:'a 1990s living-room CRT television set seen straight on, filling the picture (wood-grain or black plastic cabinet, knobs and speaker grille to the right of the screen, rabbit-ear antenna on top cut by the edge is fine): the SCREEN is a see-through hole exactly in the pink box, its corners rounded like a real tube; around the TV a dim 90s living room wall'},
 'tv-frame-tall':{w:1080,h:1920,what:'the same TV set for upright phones: antenna above, the 4:3 screen hole in the pink box, below it the control panel (channel dial, volume knob, speaker grille), the TV standing on a wooden stand with a VCR under it'},
 'tv-frame-fold':{w:1504,h:1670,what:'the same TV set for near-square screens: the 4:3 screen hole in the pink box, controls under the screen'},
 'guide-promo-1':{w:640,h:480,what:'a 4:3 TV promo still for the channel guide window: the host (gray suit, skinny microphone) welcoming the audience on our Price Is Right stage, slightly soft like a 90s broadcast'},
 'guide-promo-2':{w:640,h:480,what:'promo still 2: four contestants jumping at their podiums on Contestants\' Row, audience behind'},
 'guide-promo-3':{w:640,h:480,what:'promo still 3: the Big Wheel being spun, lights flashing'},
 'guide-promo-4':{w:640,h:480,what:'promo still 4: a shiny new car on the turntable with a model presenting it'},
 'guide-promo-coffinflop':{w:640,h:480,what:'COFFIN FLOP promo for Corncob TV (I Think You Should Leave): a cheap 90s cable funeral-parlour still, a wooden coffin tipping off its stand and the dead body in a dark suit flopping out onto the carpet, mourners in black gasping, flower wreaths, a small CORNCOB TV corner bug; keep the bottom quarter calm (the guide writes yellow text there)'},
 'guide-promo-millionaire':{w:640,h:480,what:'WHO WANTS TO BE A MILLIONAIRE promo (the Regis era, 1999): the dark studio in the round, purple-blue light beams sweeping, the host in his famous dark monochrome suit and matching dark shirt and tie sitting on the tall chrome hot-seat chair, a contestant facing him; slightly soft like a 90s broadcast. Keep the bottom quarter calm (yellow text goes there)'},
 'guide-promo-buffboys':{w:640,h:480,what:'LITTLE BUFF BOYS promo for Corncob TV (I Think You Should Leave): a corporate ballroom stage, little boys in fake-muscle padded suits and gold shorts flexing in a row, the host in a gold sequin blazer with a microphone; cheap 90s cable look. Bottom quarter calm'},
 'guide-promo-wheel':{w:640,h:480,what:'WHEEL OF FORTUNE promo (COMING SOON): the giant colourful prize wheel on a glittering 90s game-show stage, the puzzle board of white tiles behind; no real people. Bottom quarter calm'},
 'guide-promo-newlywed':{w:640,h:480,what:'THE NEWLYWED GAME promo: a 70s/90s game-show set in pinks and oranges, a married couple sitting side by side holding up answer cards and laughing, the host at a podium. Bottom quarter calm'},
 'guide-promo-roast':{w:640,h:480,what:'ROAST BATTLE promo: a dark comedy club stage, two comedians face to face at the mic, the crowd going OHHH in the dark, a neon ROAST sign. Bottom quarter calm'},
 'guide-promo-pictionary':{w:640,h:480,what:'PICTIONARY promo (the 1997 TV game show): a bright game-show set, a contestant drawing on a big white easel pad while teammates shout guesses. Bottom quarter calm'},
 'guide-promo-capitalroom':{w:640,h:480,what:'THE CAPITAL ROOM promo (I Think You Should Leave\'s Shark Tank parody): the dark investors\' set with stacks of cash on the table, the woman investor in a spotlight on the LEFT looking straight at the camera as if asking "Could it be you?" (the game draws that speech bubble at the top right, keep it clear), the other investors in shadow; bottom quarter calm'},
 'stage-showcase':{w:1920,h:1080,what:'the Showcase studio, wide, EMPTY (no people): the main stage with the big turntable in the middle and the two Showcase podiums at the lower right; leave the middle 50% calm for the prizes'},
 'stage-showcase-tall':{w:1080,h:1920,what:'the same Showcase studio for upright phones, EMPTY'},
 'stage-showcase-fold':{w:1504,h:1670,what:'the same Showcase studio for near-square screens, EMPTY'},
 'showcase-podium':{w:600,h:700,what:'one Showcase contestant podium seen from the front, transparent around: a big black bid window at the top (pink box, the game prints the bid), a name panel low on the front (pink box, the game writes the name)'},
 'door-panel':{w:960,h:1080,what:'the LEFT half of the big sliding stage door that opens on a prize (the game slides two of them apart and mirrors this one for the right half): glittery 70s/80s show door, the inner edge on the right side of the picture'},
 'turntable':{w:1600,h:520,what:'the round prize turntable platform seen from the audience (an ellipse with chrome trim and light bulbs round the edge), transparent around; prizes stand on the pink ellipse'},
 'family-1':{w:3072,h:768,what:'a contestant\'s family member 1 WITHOUT a head (the game adds a face on the circle): a matching homemade family T-shirt that says TEAM and a heart, jeans; 8 poses, feet on the dots: RUN 1-4 (sprinting toward the stage), JUMP (both arms up), HUG (arms wide, about to hug), CHEER (fists up), WAVE'},
 'family-2':{w:3072,h:768,what:'family member 2, headless, same 8 poses: a sundress and sandals'},
 'family-3':{w:3072,h:768,what:'family member 3, headless, same 8 poses: a sports jersey and cargo shorts'},
 'family-4':{w:3072,h:768,what:'family member 4, headless, same 8 poses: a kid-sized body in a bright T-shirt and sneakers (shorter: head circle lower)'},
 'host-bye':{w:1536,h:1024,what:'the SAME host as host.png (gray suit, skinny microphone, same face and hair), 3 poses for the sign-off: WAVE (waving goodbye to the camera), SINCERE (talking to camera, mic close: the spay and neuter reminder), BOW (a small bow with the mic)'},
 'ad-fightmilk':{w:1920,h:1080,what:'a 1990s TV commercial frame for FIGHT MILK (from It\'s Always Sunny in Philadelphia): a gallon jug of milk with a crow on the label, dramatic lighting, gritty gym, "FIGHT MILK" in bold 90s ad lettering; leave the bottom third calm for the game\'s text'},
 'ad-brawndo':{w:1920,h:1080,what:'a 1990s TV commercial frame for BRAWNDO THE THIRST MUTILATOR (from Idiocracy): a big green can of Brawndo with lightning, extreme 90s energy-drink style; leave the bottom third calm'},
 'ad-rumham':{w:1920,h:1080,what:'a 1990s TV commercial frame for RUM HAM (from It\'s Always Sunny): a glazed ham floating on an inner tube on a sunny beach with a bottle of rum; leave the bottom third calm'},
 'ad-kittenmittens':{w:1920,h:1080,what:'a 1990s TV commercial frame for KITTEN MITTENS (from It\'s Always Sunny in Philadelphia): a cat wearing four little knitted mittens on a hardwood floor, a cozy 90s living room, a big box that says KITTEN MITTENS; leave the bottom third calm'},
 'ad-happyfunball':{w:1920,h:1080,what:'a 1990s TV commercial frame for HAPPY FUN BALL (from Saturday Night Live): a shiny orange rubber ball bouncing in a sunny suburban yard, kids cheering, the words HAPPY FUN BALL in bubbly 90s toy-ad lettering; leave the bottom third calm'},
 'ad-bassomatic':{w:1920,h:1080,what:'a 1990s TV commercial frame for BASS-O-MATIC (from Saturday Night Live): a big chrome 1970s kitchen blender on a counter with a whole fish next to it, a bright kitchen set, BASS-O-MATIC in chrome 70s lettering; leave the bottom third calm'},
 'ad-slurm':{w:1920,h:1080,what:'a 1990s TV commercial frame for SLURM (from Futurama): a glowing green soda can of SLURM with a cartoon worm logo, a neon-lit retro-future party, bubbles and fizz; leave the bottom third calm'},
 'ad-shimmer':{w:1920,h:1080,what:'a 1990s TV commercial frame for NEW SHIMMER (from Saturday Night Live): a 1970s kitchen: a can of NEW SHIMMER next to a sparkling clean floor and a sundae with whipped topping, a happy suburban couple; leave the bottom third calm'},
 'ad-wolfcola':{w:1920,h:1080,what:'a 1990s TV commercial frame for WOLF COLA (from It\'s Always Sunny in Philadelphia): a black can of WOLF COLA with a snarling wolf logo on a dark city rooftop at night, moody neon, bold 90s soda-ad lettering; leave the bottom third calm'},
 'ad-duff':{w:1920,h:1080,what:'a 1990s TV commercial frame for DUFF BEER (from The Simpsons): a can and a bottle of DUFF beer (red label, white DUFF lettering) on a bar counter, a cheerful cartoon-bright 90s beer-ad bar behind them; leave the bottom third calm'},
 'ad-krustyos':{w:1920,h:1080,what:'a 1990s TV commercial frame for KRUSTY-O\'S (from The Simpsons): a cereal box of KRUSTY-O\'S with a clown face on it, a bowl of ring cereal and milk on a kitchen table, bright 90s Saturday-morning cereal-ad colours; leave the bottom third calm'},
 'ad-colonblow':{w:1920,h:1080,what:'a 1990s TV commercial frame for COLON BLOW (from Saturday Night Live): a cereal box of COLON BLOW next to an enormous mountain of cereal bowls stretching to the horizon, a bright 80s breakfast-commercial kitchen; leave the bottom third calm'},
 'ad-sexpanther':{w:1920,h:1080,what:'a 1990s TV commercial frame for SEX PANTHER (from Anchorman): a small dark glass cologne bottle labelled SEX PANTHER on a velvet shelf in a 1970s wood-panelled office, gold lighting, a panther silhouette; leave the bottom third calm'},
 'ad-robotoil':{w:1920,h:1080,what:'a 1990s TV commercial frame for MOM\'S ROBOT OIL (from Futurama): an old-fashioned tin can of MOM\'S OLD-FASHIONED ROBOT OIL with a smiling grandma on the label, a retro-future kitchen with a friendly robot holding it; leave the bottom third calm'},
 'ad-chocdonuts':{w:1920,h:1080,what:'a 1990s TV commercial frame for LITTLE CHOCOLATE DONUTS (from Saturday Night Live): a box of LITTLE CHOCOLATE DONUTS on a breakfast table beside a gold medal and a bowl of tiny chocolate donuts, a sunny 1970s sports-cereal ad look; leave the bottom third calm'},
 'credits-bg':{w:1920,h:1080,what:'the end of the show: a wide shot of the whole Price Is Right stage with confetti in the air and lights blazing, EMPTY of people, a bit dark so white credits read over the middle'},
 'credits-bg-tall':{w:1080,h:1920,what:'the same end-of-show stage for upright phones'},
 'tally-bg':{w:1920,h:1080,what:'a lit-up 70s game-show scoreboard wall (bulbs, gold and orange panels) with a big empty middle for the game\'s winnings table'},
 'tally-bg-tall':{w:1080,h:1920,what:'the same scoreboard wall for upright phones'},
 curtain:{w:1920,h:1080,what:'the sparkly studio curtain that rises at the start (fills the screen)'},
 'plinko-board':{w:1800,h:2544,what:'the Plinko board without pegs, chips or prize numbers: frame, backing, top lights, the 9 slot boxes at the bottom (game prints the prizes)'},
 'stage-cliff':{w:1920,h:1080,what:'the Cliff Hangers studio, wide: the mountain stands on the left 60% (keep it calm there), the prize table on the right'},
 'stage-cliff-tall':{w:1080,h:1920,what:'the same studio for upright phones: the mountain stands in the top 45%'},
 'stage-cliff-fold':{w:1504,h:1670,what:'the same studio for near-square screens (the open Fold)'},
 'cliff-mountain':{w:1600,h:1000,what:'the Cliff Hangers mountain prop: a snowy alpine mountain with a climbing path from the bottom left (step 0) up to a flat ledge at the top right that ends in a sheer cliff; NO numbers (the game draws the step markers); transparent around'},
 'cliff-climber':{w:2048,h:320,what:'the little mountain climber (the yodeler) in lederhosen and an alpine hat with a feather, 8 poses facing right: STAND, WALK 1-4, YODEL (arms up), TEETER (arms windmilling on the edge), FALL; transparent'},
 'cliff-stand':{w:600,h:600,what:'a small-prize pedestal seen from the front: the prize sits on top (game draws it), a lit price display window on the front (game prints the price)'},
 'cliff-logo':{w:1400,h:500,what:'CLIFF HANGERS in big lit-up game-show letters, transparent'},
 'stage-clock':{w:1920,h:1080,what:'the Clock Game studio, wide: the big clock stands on the left 45% (keep it calm there), the prize + price display on the right'},
 'stage-clock-tall':{w:1080,h:1920,what:'the same studio for upright phones: the clock stands in the top third'},
 'stage-clock-fold':{w:1504,h:1670,what:'the same studio for near-square screens (the open Fold)'},
 'clock-face':{w:1000,h:1000,what:'the Clock Game clock seen straight on: a big round clock with a bright frame, white face, 60 second ticks and the numbers 5 to 60; NO hand (the game draws it); centre exactly in the middle; transparent around'},
 'clock-hand':{w:120,h:520,what:'the clock sweep hand pointing straight up, red, with a round hub on the pivot dot; transparent'},
 'clock-display':{w:900,h:300,what:'the Clock Game price display: a dark lit board under the prize, the game prints the guess and the price in the window'},
 'clock-platform':{w:800,h:500,what:'a glossy turntable/platform the prize stands on (the game puts the prize photo on the dot)'},
 'clock-logo':{w:1400,h:500,what:'CLOCK GAME (or THE CLOCK GAME) in big lit-up game-show letters, transparent'},
 'plinko-chip':{w:256,h:256,what:'one Plinko chip seen face on (a thick round puck), transparent around'},
 'plinko-logo':{w:1400,h:500,what:'the word PLINKO in big lit-up 70s game-show letters, transparent'},
 'wheel-logo':{w:1400,h:500,what:'THE BIG WHEEL in big lit-up game-show letters, transparent'},
 'wheel-frame':{w:900,h:1500,what:'the tall Big Wheel cabinet: chrome side rails, bulbs, base, with a see-through window where the turning sections show (the game draws them)'},
 host:{w:1536,h:1024,what:'our own game-show host, full body, 3 poses (talk, point, cheer), transparent'},
 model:{w:1536,h:1024,what:'show assistant 1, full body in a sparkly gown, 3 poses (present, wave, clap), transparent'},
 'model-2':{w:1536,h:1024,what:'show assistant 2, a different look, same 3 poses, transparent'},
 'stage-range':{w:1920,h:1080,kind:'range',what:'the Range Game studio, wide, EMPTY: just the set (walls, doors, lights, floor) with NO board, button, turntable or prize: the game draws all of those in the dashed box'},
 'stage-range-tall':{w:1080,h:1920,kind:'range',what:'the same studio for upright phones'},
 'stage-range-fold':{w:1504,h:1670,kind:'range',what:'the same studio for near-square screens (the open Fold)'},
 'range-board':{w:600,h:1600,mod:'src/engines/rangeGame.js',guides:[{r:[230,140,180,1320],t:'SCALE STRIP: bottom = low price, top = high; the game prints the $ marks to its left'}],what:'the Range Game price board: a tall lit frame with a vertical scale strip (green at the bottom to red at the top); NO numbers (the game prints them)'},
 'range-finder':{w:260,h:400,mod:'src/engines/rangeGame.js',guides:[{r:[20,35,220,330],t:'SEE-THROUGH WINDOW'}],what:'the range finder: a lit yellow frame with a see-through window that slides up the board'},
 'range-button':{w:400,h:400,mod:'src/engines/rangeGame.js',guides:[{r:[30,120,340,250],t:'the big button (top half lights up)'}],what:'the big red stop button on a chrome stand, seen from the front'},
 'range-logo':{w:1400,h:500,what:'RANGE GAME in big lit-up game-show letters, transparent'},
 'stage-safe':{w:1920,h:1080,kind:'safe',what:'the Safe Crackers studio, wide, EMPTY: just the set with NO safe, sign or prizes: the game draws them in the dashed box'},
 'stage-safe-tall':{w:1080,h:1920,kind:'safe',what:'the same studio for upright phones'},
 'stage-safe-fold':{w:1504,h:1670,kind:'safe',what:'the same studio for near-square screens (the open Fold)'},
 safe:{w:1000,h:1100,mod:'src/engines/safeCrackers.js',guides:[{r:[230,420,540,180],t:'DIAL: 3 dark digit windows (the game prints the digits)'},{c:[500,820,150],t:'handle'}],what:'the giant game-show safe, door SHUT, seen straight on: steel, rivets, a brass COMBINATION plate with 3 dark digit windows, a spoked handle'},
 'safe-open':{w:1000,h:1100,mod:'src/engines/safeCrackers.js',guides:[{r:[160,160,680,740],t:'INSIDE: lit, two shelves (the game puts the prize photos here)'}],what:'the same safe with the door swung OPEN: a lit empty inside with two shelves'},
 'safe-tile':{w:300,h:360,mod:'src/engines/safeCrackers.js',guides:[{r:[50,50,200,260],t:'blank: the game prints the digit'}],what:'a lit gold number tile (blank) the contestant moves into the dial'},
 'safe-logo':{w:1400,h:500,what:'SAFE CRACKERS in big lit-up game-show letters, transparent'},
 'stage-race':{w:1920,h:1080,kind:'race',what:'the Race Game studio, wide, EMPTY: just the set with NO podiums, lever board or sign: the game draws them in the dashed box'},
 'stage-race-tall':{w:1080,h:1920,kind:'race',what:'the same studio for upright phones'},
 'stage-race-fold':{w:1504,h:1670,kind:'race',what:'the same studio for near-square screens (the open Fold)'},
 'race-podium':{w:600,h:700,mod:'src/engines/raceGame.js',guides:[{r:[90,40,420,260],t:'the prize photo stands here'},{c:[300,500,30],t:'TAG hangs here'}],what:'a blue prize podium seen from the front with a hook where the price tag hangs; transparent around'},
 'race-tag':{w:520,h:240,mod:'src/engines/raceGame.js',guides:[{r:[110,30,390,180],t:'blank: the game prints the price'}],what:'a big blank price tag (hole on the left), transparent around'},
 'race-board':{w:1000,h:500,mod:'src/engines/raceGame.js',guides:[{c:[200,310,70],t:'1'},{c:[400,310,70],t:'2'},{c:[600,310,70],t:'3'},{c:[800,310,70],t:'4'}],what:'the Race Game board: CORRECTLY PRICED written on top, 4 round lamps (off; the game lights them)'},
 'race-lever':{w:200,h:520,mod:'src/engines/raceGame.js',guides:[{c:[100,470,30],t:'PIVOT'}],what:'the big lever (red ball handle on a chrome bar), upright, transparent'},
 'race-logo':{w:1400,h:500,what:'RACE GAME in big lit-up game-show letters, transparent'},
 'stage-punch':{w:1920,h:1080,kind:'punch',what:'the Punch-a-Bunch studio, wide, EMPTY: just the set with NO punchboard, pedestal or prize: the game draws them in the dashed box'},
 'stage-punch-tall':{w:1080,h:1920,kind:'punch',what:'the same studio for upright phones'},
 'stage-punch-fold':{w:1504,h:1670,kind:'punch',what:'the same studio for near-square screens (the open Fold)'},
 'punch-board':{w:2000,h:1160,mod:'src/engines/punchABunch.js',guides:[{r:[120,220,1760,880],t:'GRID: 10 x 5 holes (the game draws a paper-covered hole in every cell)'}],what:'the Punch-a-Bunch punchboard: a big red frame with PUNCH-A-BUNCH on top and a dark backing with 50 hole rims in 5 rows of 10'},
 'punch-paper':{w:200,h:200,mod:'src/engines/punchABunch.js',guides:[{c:[100,100,84],t:'one hole covered in gold foil paper'}],what:'one punchboard hole covered with shiny paper (not punched)'},
 'punch-slip':{w:640,h:320,mod:'src/engines/punchABunch.js',guides:[{r:[70,50,500,220],t:'blank: the game prints the $ amount'}],what:'the unfolded paper slip from inside a hole (blank)'},
 'punch-logo':{w:1400,h:500,what:'PUNCH-A-BUNCH in big lit-up game-show letters, transparent'},
 'stage-row':{w:1920,h:1080,kind:'row',what:'the Price Is Right studio seen from the audience for Contestants\' Row: the big turntable stage with the bright 70s set and doors in the upper half (the prize turntable stands in the middle); the bottom half is the row floor where the four podiums stand (the game draws them)'},
 'stage-row-tall':{w:1080,h:1920,kind:'row',what:'the same studio for upright phones'},
 'stage-row-fold':{w:1504,h:1670,kind:'row',what:'the same studio for near-square screens (the open Fold)'},
 'cr-audience':{w:1920,h:1080,mod:'src/engines/contestantsRow.js',what:'the studio audience seen from the stage, EMPTY of people, exactly like the real show: the big red-carpet aisle with its steps up the middle, rows of gold theater seats on every pink dot left and right of it, chrome rails along the aisle, coloured curtains and studio lights at the top (the game seats its own audience in every seat)'},
 'cr-audience-tall':{w:1080,h:1920,mod:'src/engines/contestantsRow.js',what:'the same audience for upright phones'},
 'cr-audience-fold':{w:1504,h:1670,mod:'src/engines/contestantsRow.js',what:'the same audience for near-square screens (the open Fold)'},
 'cr-podium':{w:600,h:500,mod:'src/engines/contestantsRow.js',guides:[{r:[110,60,380,110],t:'BID WINDOW: dark, the game prints the bid in orange'},{r:[60,280,480,90],t:'the game writes the name here'}],what:'one Contestants\' Row podium seen from the front (the classic show look): a small lit bid display on top, a colourful front panel; the contestant stands behind it; transparent around'},
 'cr-fan-1':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 1 WITHOUT a head (the game adds a face on the circle): a homemade T-shirt that says I \u2665 THE PRICE IS RIGHT, jeans; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-2':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 2 WITHOUT a head (the game adds a face on the circle): a US Navy dress white uniform (sailors are a show classic); 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-3':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 3 WITHOUT a head (the game adds a face on the circle): a college sweatshirt and khakis; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-4':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 4 WITHOUT a head (the game adds a face on the circle): a loud Hawaiian shirt and shorts; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-5':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 5 WITHOUT a head (the game adds a face on the circle): a tie-dye T-shirt and cut-offs; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-6':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 6 WITHOUT a head (the game adds a face on the circle): a grandma cardigan over a blouse, slacks; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-7':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 7 WITHOUT a head (the game adds a face on the circle): a sports jersey and track pants; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-fan-8':{w:2048,h:512,mod:'src/engines/contestantsRow.js',guides:CR_FAN.frames.flatMap((f,j)=>[{c:[j*256+128,CR_FAN.spots[j][1],40],t:j===0?'FACE':j===8?'FACE (seated)':''},{c:[j*256+128,500,8],t:''}]),what:'studio audience member 8 WITHOUT a head (the game adds a face on the circle): a matching group T-shirt that says TEAM BOB in big letters; 8 poses left to right, feet on the dots: STAND, CLAP 1 (hands apart), CLAP 2 (hands together), CHEER 1 (fists up), CHEER 2 (fists higher), JUMP (both arms straight up, off the ground), WAVE (one arm waving high), POINT (pointing at the stage); transparent'},
 'cr-comeondown':{w:1400,h:500,mod:'src/engines/contestantsRow.js',what:'the words COME ON DOWN! in big 70s game-show lettering, transparent'},
 'cr-logo':{w:1400,h:500,what:'CONTESTANTS\' ROW in big lit-up game-show letters, transparent'},
 'cr-body-1':{w:2304,h:512,mod:'src/engines/contestantsRow.js',guides:CR_BODY.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''}]),what:'contestant 1: a happy game-show contestant WITHOUT a head (the game adds the face on the circle), a T-shirt and jeans, 9 poses left to right: STAND, RUN 1-4 (running down the aisle toward us), JUMP (both arms up), CHEER (fists pumping), CLAP, SAD; feet on the dots, transparent'},
 'cr-body-2':{w:2304,h:512,mod:'src/engines/contestantsRow.js',guides:CR_BODY.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''}]),what:'contestant 2: a happy game-show contestant WITHOUT a head (the game adds the face on the circle), a sweater and khakis, 9 poses left to right: STAND, RUN 1-4 (running down the aisle toward us), JUMP (both arms up), CHEER (fists pumping), CLAP, SAD; feet on the dots, transparent'},
 'cr-body-3':{w:2304,h:512,mod:'src/engines/contestantsRow.js',guides:CR_BODY.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''}]),what:'contestant 3: a happy game-show contestant WITHOUT a head (the game adds the face on the circle), a bright tracksuit, 9 poses left to right: STAND, RUN 1-4 (running down the aisle toward us), JUMP (both arms up), CHEER (fists pumping), CLAP, SAD; feet on the dots, transparent'},
 'cr-body-4':{w:2304,h:512,mod:'src/engines/contestantsRow.js',guides:CR_BODY.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''}]),what:'contestant 4: a happy game-show contestant WITHOUT a head (the game adds the face on the circle), a sundress / blouse and skirt, 9 poses left to right: STAND, RUN 1-4 (running down the aisle toward us), JUMP (both arms up), CHEER (fists pumping), CLAP, SAD; feet on the dots, transparent'},
 'cr-spin-1':{w:1536,h:512,mod:'src/engines/bigWheel.js',guides:CR_SPIN.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''},...(CR_SPIN.hand[i]?[{c:[i*256+CR_SPIN.hand[i][0],CR_SPIN.hand[i][1],14],t:'HANDS'}]:[])]),what:'contestant 1 (the SAME clothes as cr-body-1) spinning THE BIG WHEEL, WITHOUT a head (the game adds the face on the circle); the wheel is on the LEFT edge of every cell, 6 poses left to right: REACH (right hand up to the wheel edge), GRAB (both hands on the wheel edge up high), PULL 1 (hauling the wheel down, knees bent), PULL 2 (hands down at the hip, leaning back), FOLLOW (let go, arm swinging through), WATCH (hands clasped, watching the wheel spin); hands on the HANDS rings, feet on the dots, transparent'},
 'cr-spin-2':{w:1536,h:512,mod:'src/engines/bigWheel.js',guides:CR_SPIN.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''},...(CR_SPIN.hand[i]?[{c:[i*256+CR_SPIN.hand[i][0],CR_SPIN.hand[i][1],14],t:'HANDS'}]:[])]),what:'contestant 2 (the SAME clothes as cr-body-2) spinning THE BIG WHEEL, WITHOUT a head (the game adds the face on the circle); the wheel is on the LEFT edge of every cell, 6 poses left to right: REACH (right hand up to the wheel edge), GRAB (both hands on the wheel edge up high), PULL 1 (hauling the wheel down, knees bent), PULL 2 (hands down at the hip, leaning back), FOLLOW (let go, arm swinging through), WATCH (hands clasped, watching the wheel spin); hands on the HANDS rings, feet on the dots, transparent'},
 'cr-spin-3':{w:1536,h:512,mod:'src/engines/bigWheel.js',guides:CR_SPIN.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''},...(CR_SPIN.hand[i]?[{c:[i*256+CR_SPIN.hand[i][0],CR_SPIN.hand[i][1],14],t:'HANDS'}]:[])]),what:'contestant 3 (the SAME clothes as cr-body-3) spinning THE BIG WHEEL, WITHOUT a head (the game adds the face on the circle); the wheel is on the LEFT edge of every cell, 6 poses left to right: REACH (right hand up to the wheel edge), GRAB (both hands on the wheel edge up high), PULL 1 (hauling the wheel down, knees bent), PULL 2 (hands down at the hip, leaning back), FOLLOW (let go, arm swinging through), WATCH (hands clasped, watching the wheel spin); hands on the HANDS rings, feet on the dots, transparent'},
 'cr-spin-4':{w:1536,h:512,mod:'src/engines/bigWheel.js',guides:CR_SPIN.frames.flatMap((f,i)=>[{c:[i*256+128,85,40],t:i?'':'FACE'},{c:[i*256+128,500,8],t:''},...(CR_SPIN.hand[i]?[{c:[i*256+CR_SPIN.hand[i][0],CR_SPIN.hand[i][1],14],t:'HANDS'}]:[])]),what:'contestant 4 (the SAME clothes as cr-body-4) spinning THE BIG WHEEL, WITHOUT a head (the game adds the face on the circle); the wheel is on the LEFT edge of every cell, 6 poses left to right: REACH (right hand up to the wheel edge), GRAB (both hands on the wheel edge up high), PULL 1 (hauling the wheel down, knees bent), PULL 2 (hands down at the hip, leaning back), FOLLOW (let go, arm swinging through), WATCH (hands clasped, watching the wheel spin); hands on the HANDS rings, feet on the dots, transparent'},
 nametag:{w:512,h:256,what:'a contestant price-tag name tag (blank: the game writes the name), transparent'}};
// the next pricing games' slots (Hi-Lo, Three Strikes, Shell Game ...: src/data/tpirKit2.js)
Object.assign(SLOTS,require("src/data/tpirKit2.js").SLOTS);
// every commercial in src/data/tpirAds.js has a picture slot
for(const a of require("src/data/tpirAds.js").ADS)if(!SLOTS['ad-'+a[0]])SLOTS['ad-'+a[0]]={w:1920,h:1080,what:a[5]};
const imgs=new Map();let ver=0;
// a name with a ':' is a whole build key (e.g. 'keyart:price-bid-off' = the Arcade background), else a show: slot
const keyOf=name=>name.includes(':')?name:'show:'+name;
function picture(name){const url=USER[keyOf(name)];if(!url||typeof Image==='undefined')return null;
 let e=imgs.get(name);if(!e){e={img:new Image(),ok:false};e.img.decoding='async';e.img.onload=()=>{e.ok=true;ver++;};e.img.src=url;imgs.set(name,e);}return e.ok?e.img:null;}
const has=name=>!!USER[keyOf(name)];
function ready(names=Object.keys(SLOTS),ms=6000){for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{CR_SPIN,SC_DOOR,TV_GEOM,FAMILY,HOST_BYE,SC_PODIUM,DOOR,TURNTABLE,CR_SEAT,CR_FAN,CR_BODY,CR_PODIUM,RANGE_GEOM,FINDER_GEOM,BUTTON_GEOM,SAFE_GEOM,TILE_GEOM,PODIUM_GEOM,RTAG_GEOM,RBOARD_GEOM,LEVER_GEOM,PBOARD_GEOM,PAPER_GEOM,SLIP_GEOM,HOST,MODEL,PLINKO_GEOM,WHEEL_GEOM,CLOCK_GEOM,HAND_GEOM,DISPLAY_GEOM,PLATFORM_GEOM,CLIFF_GEOM,CLIMBER,STAND_GEOM,SLOTS,picture,has,ready,version:()=>ver});
