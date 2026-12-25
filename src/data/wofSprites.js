// WHEEL OF FORTUNE art slots (wheel-of-fortune, owner Dec 21: the early 2000s show, Pat Sajak and Vanna White, "look exactly
// like the real show"). Every picture is optional: assets/wof/<slot>.webp|png -> USER_PORTRAITS['wof:<slot>'] (tools/build.mjs);
// a missing one is drawn by the game. Brief docs/art-for-gpt/WHEEL-OF-FORTUNE-ART.md, templates:
// python3 tools/gameshow/show-templates.py src/data/wofSprites.js docs/art-for-gpt/wof-templates
// The contestants: the show's own headless contestant sheets body-1..4 (BODY; owner Dec 21: "new bodies for the contestants, match the
// aesthetic of the show exactly") with our characters' faces; until they're in, the Price Is Right bodies (show:cr-body-N) stand in.
// The game draws the wheel's wedges and values and the puzzle board's letters itself (they change every round); the pictures
// are the set, the people, the frames and the props round them.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const SHAPES={wide:[1920,1080],tall:[1080,1920],fold:[1504,1670]};
const LOOK='Photoreal, like a still from the early 2000s broadcast (Sony Pictures studio, Culver City): the round stage with the giant wheel in the middle, the puzzle board on its own lit wall, purple/blue/gold lights, the studio audience in the dark';
// backdrops (opaque). spots = fractions of the picture the game puts things on
const BACKDROPS={
 'set-wide':{desc:'THE WIDE SHOT: the whole set from the audience, the big wheel lying flat in the middle (EMPTY: no wedges, the game paints them, just its dark base and chrome rim), the puzzle board wall on the LEFT (board EMPTY: the game draws the letters), three contestant spots behind the wheel, the WHEEL OF FORTUNE sign high in the middle, lights',
  wide:{wheel:[.5,.72,.5],board:[.2,.36,.3]},tall:{wheel:[.5,.72,.9],board:[.5,.3,.8]},fold:{wheel:[.5,.72,.7],board:[.5,.3,.62]}},
 'set-board':{desc:'THE PUZZLE BOARD WALL: the wall the board hangs on seen straight on, the board itself NOT painted (the game draws the frame and the 52 letter spaces in the middle), lights and the purple/blue panels round it, floor at the bottom where Vanna stands (she stands to the RIGHT of the board)',
  wide:{board:[.44,.42,.62],floor:.94,vanna:.745},tall:{board:[.5,.34,.94],floor:.9,vanna:.655},fold:{board:[.5,.36,.84],floor:.92,vanna:.6}},
 'set-wheel':{desc:'THE OVERHEAD WHEEL SHOT: looking down at the wheel at an angle from above the contestants, the wheel itself NOT painted (the game paints the wedges), only the stage floor round it and the three contestant podiums at the far side, lights',
  wide:{wheel:[.5,.6,.62],podiums:.24},tall:{wheel:[.5,.62,1.0],podiums:.28},fold:{wheel:[.5,.6,.86],podiums:.26}},
 'set-podiums':{desc:'THE CONTESTANTS: the three contestant spots behind the wheel seen from across it (red on the LEFT, yellow in the middle, blue on the RIGHT), the near edge of the wheel along the bottom, the backdrop and lights behind; the podiums themselves are separate pictures, no people',
  wide:{x:[.25,.5,.75],floor:.86,wheelTop:.8,desk:.76},tall:{x:[.2,.5,.8],floor:.62,wheelTop:.58,desk:.58},fold:{x:[.2,.5,.8],floor:.7,wheelTop:.66,desk:.62}},
 'set-bonus':{desc:'THE BONUS ROUND: the front of the stage where the winner and Pat stand by the puzzle board, the board NOT painted (the game draws it), the bonus prizes area dark behind, spotlight',
  wide:{board:[.5,.38,.62],floor:.94},tall:{board:[.5,.32,.94],floor:.9},fold:{board:[.5,.34,.84],floor:.92}},
 'title-bg':{desc:'the title screen: the empty studio from high above in the dark, the wheel lit from above, the logo light on the floor (calm middle: the logo sits on top)',wide:{},tall:{},fold:{}}};
// people (transparent around them). feet = the y of the soles; Pat and Vanna keep their own painted faces
const PAT={welcome:'arms open, welcoming the audience, facing the camera, smiling',talk:'talking to the camera, one hand out',point:'pointing at the puzzle board (to his LEFT)',
 laugh:'laughing, a hand on his stomach',clap:'clapping',hands:'hands together in front, listening to a contestant',spin:'leaning over and spinning the wheel with his right hand (the speed-up)',
 bye:'waving goodbye, the other arm round an invisible contestant',sorry:'a sympathetic wince: "Ooh, sorry"'};
const PAT_CU={smile:'warm smile, looking at the camera',talk:'mid-sentence, eyebrows up',wince:'sympathetic wince',laugh:'laughing'};
const VANNA={stand:'standing beside the board in an evening gown, smiling, hands together',touch:'reaching up to her RIGHT to touch a letter at shoulder height (the hand flat, the famous touch)',
 high:'reaching up high to touch a letter on the top row',low:'touching a letter low on the bottom row',clap:'clapping, delighted',walk1:'walking to the LEFT along the board, gown flowing',
 walk2:'walking to the LEFT, the other step',wave:'waving to the camera'};
const SLOTS={};
for(const [k,b] of Object.entries(BACKDROPS))for(const sh of Object.keys(SHAPES)){const n=sh==='wide'?k:`${k}-${sh}`;SLOTS[n]={type:'bg',w:SHAPES[sh][0],h:SHAPES[sh][1],shape:sh,base:k,spots:b[sh],desc:b.desc};}
for(const [p,d] of Object.entries(PAT))SLOTS['pat-'+p]={type:'person',w:640,h:1280,feet:1250,who:'Pat Sajak (early 2000s: dark suit, tie, neat brown hair, early fifties)',desc:d};
for(const [p,d] of Object.entries(PAT_CU))SLOTS['pat-cu-'+p]={type:'person',w:1024,h:1024,feet:null,who:'Pat Sajak close-up, chest up',desc:d};
for(const [p,d] of Object.entries(VANNA))SLOTS['vanna-'+p]={type:'person',w:640,h:1280,feet:1250,who:'Vanna White (early 2000s: a sparkling evening gown, blonde hair up or down)',desc:d};
// THE CONTESTANTS: headless sheets, one row of poses (cells BODY.w x BODY.h, feet on BODY.feet, the face goes on the circle at BODY.spot).
// BODY.tags = each pose's blank name tag box [x,y,w,h] in cell px (measured on import; the game writes the name on it).
const BODY={w:384,h:768,frames:['stand','wave','clap','think','point','buzz','spin1','spin2','cheer','sad'],feet:[192,750],spot:[192,128],unit:720,face:[0,.865],faceW:.14,tag:[224,292,76,32]};
// per sheet, measured on import (python3 -I tools/gameshow/measure-bodies.py assets/wof/body-N.webp 384 --tag): spots = each pose's face
// centre (from where the painted neck ends), tags = the blank name tag box
const BODY_FIT={'body-1':{"spots":[[192,127],[195,127],[191,127],[193,127],[193,127],[191,127],[191,127],[195,127],[192,127],[191,127]],"tags":[[228,296,69,24],[228,296,70,25],[228,296,69,24],[229,296,68,25],[228,296,70,25],[228,296,70,25],[228,296,70,25],[228,296,70,25],[228,296,70,25],[229,297,69,24]]},'body-2':{"spots":[[193,127],[192,127],[192,127],[189,127],[192,127],[192,128],[192,127],[192,127],[192,128],[193,127]],"tags":[[228,296,69,25],[228,296,70,25],[228,296,70,25],[229,296,69,25],[228,296,69,25],[229,296,69,25],[228,295,70,26],[228,296,70,26],[228,296,70,25],[228,296,70,25]]},'body-3':{"spots":[[191,127],[193,128],[191,127],[190,128],[193,128],[194,128],[192,127],[190,127],[192,128],[193,128]],"tags":[[228,297,70,24],[228,296,69,25],[229,296,68,25],[228,296,69,25],[228,296,70,25],[228,296,70,25],[228,296,70,25],[229,296,69,25],[228,296,70,25],[228,296,70,25]]},'body-4':{"spots":[[191,128],[192,128],[192,128],[193,127],[191,129],[191,127],[191,127],[192,127],[191,127],[191,128]],"tags":[[229,296,68,25],[229,296,69,25],[229,296,68,24],[229,297,68,23],[229,297,68,24],[230,296,66,25],[229,297,68,24],[229,297,68,24],[230,296,67,25],[229,297,68,24]]}};
const bodyDef=n=>BODY_FIT['body-'+n]?{...BODY,...BODY_FIT['body-'+n]}:BODY;
const BODY_POSES={stand:'standing at the wheel, hands lightly together in front at the waist, smiling posture, facing us',
 wave:'one hand up waving hello ("Hi Pat!"), the other at the side',clap:'clapping, hands together in front of the chest',
 think:'one hand on the chin (on the jaw line just under the face circle), the other arm across the waist, weight on one leg: deciding on a letter',
 point:'one arm up high pointing at the puzzle board off to OUR LEFT, the other at the side: calling a letter',
 buzz:'slapping a hand flat down on a big buzzer button at waist height in front (the button is NOT painted), leaning in',
 spin1:'leaning forward, right hand gripping a handle on the wheel\'s rim LOW in front at waist height, left hand on the rim too (the wheel itself is NOT painted): about to spin',
 spin2:'the follow-through: arms swept across to OUR LEFT after shoving the wheel, body turned, letting go',
 cheer:'both fists up high, up on the toes: just solved the puzzle',sad:'shoulders slumped, arms hanging, one hand on the hip: just hit BANKRUPT'};
const BODY_WHO=['a man in his thirties: a navy blazer over a light-blue dress shirt, a solid red tie, khaki slacks, brown shoes',
 'a woman in her forties: a solid jewel-tone purple twin-set (shell and cardigan), black slacks, low black heels, a simple necklace',
 'a man in his fifties: a solid forest-green crew-neck sweater over a white collared shirt (collar showing), grey slacks, black shoes',
 'a woman in her twenties: a solid royal-blue blouse under a short cropped jacket, a knee-length dark skirt, low heels'];
BODY_WHO.forEach((who,i)=>{SLOTS['body-'+(i+1)]={type:'sheet',w:BODY.w*BODY.frames.length,h:BODY.h,sheet:BODY,poses:BODY_POSES,
 who:`contestant ${i+1}, ${who}; a plain WHITE name tag on the chest on the TAG box, left BLANK (the game writes the name)`,
 desc:'an early 2000s Wheel of Fortune contestant WITHOUT a head (the game puts our characters\' faces on the circle): dressed in the show\'s "Sunday best" (solid bright colours, no white shirts on their own, no black outfits, no busy patterns or logos), photoreal, lit like the studio (warm key light from the front, purple/blue rim light)'};});
const PROPS={
 'board-frame':{w:1800,h:760,win:[96,104,1608,560],desc:'the PUZZLE BOARD: the 2000s board frame (gold/chrome rim with running lights) round the letter area; the WINDOW (the grey box) is left EMPTY, the game draws the 52 letter spaces (rows of 12, 14, 14, 12) in it'},
 'tile-blank':{w:120,h:160,desc:'one letter space that is IN the puzzle but not turned yet: plain WHITE lit panel (the classic board), slight bevel'},
 'tile-empty':{w:120,h:160,desc:'one letter space NOT used by the puzzle: the green panel (classic green with a subtle pattern)'},
 'tile-lit':{w:120,h:160,desc:'one letter space LIGHTING UP blue (a called letter about to be touched), no letter (the game writes it)'},
 'category':{w:1400,h:150,win:[80,20,1240,110],desc:'the CATEGORY strip under the board: a dark blue bar with chrome ends, EMPTY (the game writes PHRASE, THING...)'},
 'wheel-hub':{w:600,h:600,desc:'the wheel\'s CENTER seen straight from above: the round chrome hub with the WHEEL OF FORTUNE badge'},
 'wheel-pointer':{w:200,h:260,desc:'one contestant\'s FLIPPER/pointer at the wheel\'s rim: the leather flapper on its post, seen from above, tip pointing DOWN'},
 'wheel-rim':{w:1600,h:1600,desc:'the wheel\'s outer RIM seen straight from above: the chrome ring with the pegs all round, the middle TRANSPARENT (the game paints the wedges inside the ring)'},
 'podium-red':{w:600,h:520,win:[110,70,380,120],desc:'the RED contestant podium front, with the score display window (EMPTY, the game writes the dollars) at the top'},
 'podium-yellow':{w:600,h:520,win:[110,70,380,120],desc:'the YELLOW contestant podium front, score window EMPTY'},
 'podium-blue':{w:600,h:520,win:[110,70,380,120],desc:'the BLUE contestant podium front, score window EMPTY'},
 logo:{w:1400,h:900,desc:'the WHEEL OF FORTUNE logo of the early 2000s (the wheel badge with the gold lettering)'},
 'bonus-envelope':{w:600,h:400,desc:'the gold BONUS ROUND envelope (the prize card inside is the game\'s), sealed'},
 'prize-trip':{w:1280,h:720,desc:'the PRIZE wedge trip: a postcard photo of a tropical beach resort, "A TRIP TO" lettering left plain'},
 'bonus-car':{w:1280,h:720,desc:'the BONUS ROUND car on the turntable, studio lights, early 2000s convertible'},
 'tossup-sign':{w:1400,h:300,desc:'the TOSS-UP graphic: the word TOSS-UP in the show\'s gold lettering on a blue banner'}};
for(const [n,p] of Object.entries(PROPS))SLOTS[n]={type:'prop',...p};
// THE PHOTOREAL WHEEL (owner, Dec 21: "the wheel needs to be real"), the 2010s wheel (Season 33): one whole face per round,
// straight down from above, square, transparent outside the chrome rim; the game spins it, tilts it for the camera, and lays
// the removable pieces over it. Templates: node tools/wof/wheel-kit.mjs (from the game's own drawn wheel, so every wedge is
// where the game expects it). Wedge numbers and positions: src/engines/wof/rules.js TEMPLATE / PIECES.
const WHEEL_DESC={1:'ROUND 1 wheel: top dollar $2,500 (gold glitter wedge)',2:'ROUND 2 wheel: top dollar $3,500, the two purple MYSTERY wedges',
 3:'ROUND 3 wheel (the Prize Puzzle round): top dollar $3,500, the red EXPRESS wedge, the yellow $600 is $900',4:'ROUND 4 wheel: top dollar $5,000 (silver glitter wedge), no pieces'};
for(const r of [1,2,3,4])SLOTS['wheel-r'+r]={type:'wheelkit',w:2048,h:2048,desc:WHEEL_DESC[r]+'. The wedges that carry a removable piece in the game (Wild Card, Gift Tag, trip, 1/2 Car, Million) show their dollar value SMALL near the hub, the outer half plain, like the real wheel.'};
const WEDGES={'wedge-wild':'the WILD CARD (cardboard card, rainbow, black WILD CARD lettering) on its own','wedge-gift':'the GIFT TAG (white oval cardboard tag, GIFT TAG $1,000)','wedge-prize':'the PRIZE wedge trip card (a small postcard of a beach, TRIP)',
 'wedge-halfcar':'the 1/2 CAR tag (white oval, red 1/2 CAR)','wedge-million':'the ONE MILLION wedge: the whole wedge, one-third BANKRUPT | lime glitter ONE MILLION | one-third BANKRUPT',
 'wedge-mystery-10000':'the flipped MYSTERY wedge that won: the whole wedge green with $10,000','wedge-mystery-bankrupt':'the flipped MYSTERY wedge that lost: the whole wedge BANKRUPT (black, white letters)'};
for(const [n,d] of Object.entries(WEDGES))SLOTS[n]={type:'wheelkit',w:420,h:1080,desc:d+'. One wedge seen from above, the RIM at the top, the hub at the bottom; transparent everywhere outside the piece.'};
// Vanna touching each board row at the show's real sizes (row r's tile middle at ROW_H[r] x her height above her feet; her palm
// on the PALM spot x 60; taller canvas 640x1700 with the feet at 1670 and the same scale as her 640x1280 pictures, so the raised arm fits): bottom row at her waist, the top row up on her toes
const ROW_H=[1.25,1,.75,.5];
['top row: up on her toes, arm stretched all the way up','second row: arm raised high above her head','third row: arm out at shoulder height','bottom row: arm out low at her waist']
 .forEach((d,r)=>{SLOTS['vanna-row'+r]={type:'person',w:640,h:1700,feet:1610,tall:1156,palm:[60,Math.round(1670-ROW_H[r]*1220)],who:'Vanna White (early 2000s: the same sparkling navy evening gown as her other pictures)',
  desc:`touching a letter on the puzzle board to her RIGHT (our LEFT), ${d}: her palm flat on the PALM spot, facing the camera, smiling`};});

const TIER1=['set-board','set-board-tall','set-board-fold','set-wheel','set-wheel-tall','set-wheel-fold','pat-welcome','pat-talk','pat-hands','vanna-stand','vanna-touch','board-frame','tile-blank','tile-empty','tile-lit','category','logo'];
const TIER2=['body-1','body-2','body-3','body-4','set-podiums','set-podiums-tall','set-podiums-fold','podium-red','podium-yellow','podium-blue','wheel-hub','wheel-pointer','wheel-rim','pat-point','pat-laugh','pat-clap','pat-sorry','pat-spin','vanna-high','vanna-low','vanna-clap','vanna-walk1','vanna-walk2','set-wide','set-wide-tall','set-wide-fold','title-bg','title-bg-tall','title-bg-fold'];
const tierOf=n=>TIER1.includes(n)?1:TIER2.includes(n)?2:3;
const SLOT_NAMES=Object.keys(SLOTS);
const imgs=new Map();
function picture(name){const url=USER['wof:'+name];if(!url||typeof Image==='undefined')return null;let r=imgs.get(name);if(!r){const im=new Image();r={im,ok:false};im.onload=()=>{r.ok=true;};im.src=url;imgs.set(name,r);}return r.ok?r.im:null;}
const has=name=>!!USER['wof:'+name];
function backdrop(base,W,H){const a=W/H,sh=a<.78?'tall':a>1.3?'wide':'fold',order={tall:['tall','fold','wide'],fold:['fold','wide','tall'],wide:['wide','fold','tall']}[sh];
 for(const s of order){const n=s==='wide'?base:`${base}-${s}`;const im=picture(n);if(im)return {im,slot:SLOTS[n],shape:s};}return {im:null,slot:SLOTS[sh==='wide'?base:`${base}-${sh}`],shape:sh};}
function ready(names=SLOT_NAMES,ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{ROW_H,BODY,BODY_FIT,bodyDef,SLOTS,SLOT_NAMES,SHAPES,BACKDROPS,LOOK,tierOf,picture,has,backdrop,ready,PREFIX:'wof'});
