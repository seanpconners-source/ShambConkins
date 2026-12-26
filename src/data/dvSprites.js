// DAN VEGA'S MEGA MONEY QUIZ art slots (mega-money-quiz, I Think You Should Leave; owner, Dec 21: "look exactly like the real
// show", with his reference pictures). Every picture is optional: assets/megaquiz/<slot>.webp|png -> USER_PORTRAITS['dv:<slot>']
// (tools/build.mjs); a missing one is drawn by the game. Brief docs/art-for-gpt/MEGA-MONEY-QUIZ-ART.md, templates:
// python3 tools/gameshow/show-templates.py src/data/dvSprites.js docs/art-for-gpt/megaquiz-templates
// The contestants: the show's own headless contestant sheets body-1..4 (BODY; owner Dec 21: "new bodies for the contestants, match
// the aesthetic of the show exactly") with our characters' faces; until they're in, the Price Is Right bodies stand in. The game draws the
// squares' numbers and dollar amounts, the questions and the scores itself.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const SHAPES={wide:[1920,1080],tall:[1080,1920],fold:[1504,1670]};
const LOOK='Photoreal, like a still from the sketch (a cheap regional TV game show set): a black backdrop full of little white star lights, the big quiz board with an orange bulb-lit border, teal-and-yellow contestant podiums angled toward the host, flat bright TV lighting';
const BACKDROPS={
 'set-board':{desc:'THE BOARD SHOT: the quiz board on its stand in the middle, the starry black backdrop round it; the board\'s 5x4 squares NOT painted (the game draws them inside the frame: see board-frame), the CHUNKY sign on the right side wall',
  wide:{board:[.48,.5,.62]},tall:{board:[.5,.42,.94]},fold:{board:[.5,.44,.86]}},
 'set-host':{desc:'THE HOST SHOT: the host\'s spot in front of the starry backdrop, a little of the board edge at one side, floor at the bottom (Dan stands on it)',wide:{floor:.95},tall:{floor:.9},fold:{floor:.92}},
 'set-podiums':{desc:'THE CONTESTANTS: the two contestant podium spots (the podiums are separate pictures), starry backdrop, floor; seen from the host\'s side',wide:{x:[.3,.7],floor:.9},tall:{x:[.27,.73],floor:.66},fold:{x:[.27,.73],floor:.74}},
 'title-bg':{desc:'the title screen: the starry backdrop with a spotlight in the middle (the logo sits on top)',wide:{},tall:{},fold:{}}};
const DAN={talk:'talking to the camera, holding the yellow question card in one hand',card:'reading the yellow question card held up in front of him',point:'pointing at a contestant (to his LEFT) with the card',
 laugh:'laughing too hard at his own show',shrug:'a confused shrug, card in hand ("I don\'t know what Chunky does")',hype:'both arms up, hyping the crowd',wince:'a pained wince (wrong answer)',
 mad:'FURIOUS at Chunky, who stands to his LEFT (our right): leaning in toward him, jabbing a finger at him, jaw tight, brows down, the card crushed in the other fist',
 yell:'SCREAMING at Chunky (to our right): mouth wide open, neck veins out, both arms thrown up, leaning forward, tie flying'};
const CHUNKY={stand:'standing still, staring, arms at his sides (he doesn\'t know what he does)',wave:'waving one big furry hand',dance:'a clumsy little dance, one foot up',
 point:'pointing at a contestant',walk1:'walking to the RIGHT, step 1',walk2:'walking to the RIGHT, step 2',sad:'slumped, sad'};
const SLOTS={};
for(const [k,b] of Object.entries(BACKDROPS))for(const sh of Object.keys(SHAPES)){const n=sh==='wide'?k:`${k}-${sh}`;SLOTS[n]={type:'bg',w:SHAPES[sh][0],h:SHAPES[sh][1],shape:sh,base:k,spots:b[sh],desc:b.desc};}
for(const [p,d] of Object.entries(DAN))SLOTS['dan-'+p]={type:'person',w:640,h:1280,feet:1250,who:'Dan Vega, the host (maroon suit, grey shirt, maroon tie, neat dark hair, an eager forced smile; holds a yellow card with a zigzag pattern)',desc:d};
for(const [p,d] of Object.entries(CHUNKY))SLOTS['chunky-'+p]={type:'person',w:800,h:1280,feet:1250,who:'Chunky, the show mascot (a big red furry monster costume, huge round yellow eyes, big white teeth, a little dopey)',desc:d};
// THE CONTESTANTS: headless sheets, one row of poses (cells BODY.w x BODY.h, feet on BODY.feet, the face goes on the circle at BODY.spot)
const BODY={w:384,h:768,frames:['stand','wave','clap','think','point','buzz','cheer','sad','shrug','nervous'],feet:[192,750],spot:[192,128],unit:720,face:[0,.865],faceW:.14};
// per sheet, measured on import (python3 -I tools/gameshow/measure-bodies.py assets/megaquiz/body-N.webp 384): spots = each pose's face
// centre (from where the painted neck ends)
const BODY_FIT={'body-1':{"spots":[[189,127],[192,127],[187,127],[191,127],[194,127],[194,128],[191,128],[191,127],[191,127],[191,127]]},
 'body-2':{"spots":[[192,128],[192,127],[192,127],[192,127],[192,127],[191,128],[192,128],[192,128],[191,128],[192,127]]},
 'body-3':{"spots":[[193,127],[193,127],[193,127],[191,127],[192,127],[197,128],[192,128],[192,127],[192,127],[198,128]]},
 'body-4':{"spots":[[193,128],[192,127],[193,128],[193,128],[192,127],[193,128],[193,128],[192,127],[191,128],[192,128]]}};
const bodyDef=n=>BODY_FIT['body-'+n]?{...BODY,...BODY_FIT['body-'+n]}:BODY;
const BODY_POSES={stand:'standing at the podium, arms at the sides, a polite stiff smile posture, facing us',
 wave:'a small awkward wave hello at chest height',clap:'clapping politely, hands in front of the chest',
 think:'one hand on the chin (on the jaw line just under the face circle): thinking about the question',
 point:'one arm out pointing at the quiz board off to OUR LEFT: calling a square',
 buzz:'a hand pressed down on the podium\'s answer button at waist height in front (the button is NOT painted), leaning in',
 cheer:'both fists up: a right answer',sad:'shoulders slumped, arms hanging: a wrong answer',
 shrug:'a big confused shrug, palms up: "what just happened?" (after Chunky)',
 nervous:'hands clasped tight in front, shoulders up, leaning back a little: Chunky is coming'};
const BODY_WHO=['a man in his forties: a tan short-sleeve button-up shirt tucked into brown slacks, a cheap brown belt, loafers',
 'a woman in her thirties: a mauve cardigan over a cream blouse, grey slacks, flats',
 'a man in his twenties: a navy polo shirt tucked into khakis, white sneakers',
 'a woman in her fifties: a pastel teal sweater, a pleated tan skirt, low pumps'];
BODY_WHO.forEach((who,i)=>{SLOTS['body-'+(i+1)]={type:'sheet',w:BODY.w*BODY.frames.length,h:BODY.h,sheet:BODY,poses:BODY_POSES,
 who:`contestant ${i+1}, ${who}`,
 desc:'a contestant on the sketch\'s cheap local cable game show, WITHOUT a head (the game puts our characters\' faces on the circle): ordinary people in plain slightly dated clothes, not flashy, like the contestants in the reference stills, photoreal, flat bright TV lighting like the set pictures'};});
const PROPS={
 'board-frame':{w:1800,h:1200,win:[150,230,1500,880],desc:'THE QUIZ BOARD: the sponsor header "TROSPER CO." in big letters across the top, then the board frame: an orange border lined with round light bulbs, an outer silver/white bulb border; the WINDOW (grey box) is left EMPTY: the game draws the 5 x 4 light-blue squares with yellow dividers in it'},
 square:{w:300,h:220,desc:'one board SQUARE: plain light-blue panel (sky blue, slightly glossy), thin yellow edge; no number (the game writes it)'},
 'square-lit':{w:300,h:220,desc:'one board square LIT UP (picked): bright white-blue glow'},
 'square-chunky':{w:300,h:220,desc:'the square turned over to reveal CHUNKY: a cartoon Chunky face (red, yellow eyes, teeth) on a white card'},
 'chunky-sign':{w:900,h:500,desc:'the big CHUNKY sign: yellow diamond-shaped panels with red letters C-H-U-N-K-Y, a zigzag border of light bulbs'},
 'podium-teal':{w:600,h:520,win:[110,70,380,120],desc:'contestant podium 1: teal front with a yellow stripe, angled a little, score window at the top EMPTY'},
 'podium-yellow':{w:600,h:520,win:[110,70,380,120],desc:'contestant podium 2: yellow front with a teal stripe, angled the other way, score window EMPTY'},
 'question-card':{w:1400,h:800,win:[120,120,1160,560],desc:'the QUESTION screen graphic: a light-blue card with the yellow border and the show\'s look, the middle EMPTY (the game writes the question and answers)'},
 logo:{w:1400,h:900,desc:'the MEGA MONEY QUIZ logo in a bulb-lit frame ("DAN VEGA\'S" small on top)'}};
for(const [n,p] of Object.entries(PROPS))SLOTS[n]={type:'prop',...p};
const TIER1=['set-board','set-board-tall','set-board-fold','board-frame','square','square-chunky','chunky-sign','dan-talk','dan-card','chunky-stand','chunky-wave','logo'];
const TIER2=['body-1','body-2','body-3','body-4','set-host','set-host-tall','set-host-fold','set-podiums','set-podiums-tall','set-podiums-fold','podium-teal','podium-yellow','question-card','square-lit','dan-point','dan-shrug','dan-wince','chunky-dance','chunky-point'];
const tierOf=n=>TIER1.includes(n)?1:TIER2.includes(n)?2:3;
const SLOT_NAMES=Object.keys(SLOTS);
const imgs=new Map();
function picture(name){const url=USER['dv:'+name];if(!url||typeof Image==='undefined')return null;let r=imgs.get(name);if(!r){const im=new Image();r={im,ok:false};im.onload=()=>{r.ok=true;};im.src=url;imgs.set(name,r);}return r.ok?r.im:null;}
const has=name=>!!USER['dv:'+name];
function backdrop(base,W,H){const a=W/H,sh=a<.78?'tall':a>1.3?'wide':'fold',order={tall:['tall','fold','wide'],fold:['fold','wide','tall'],wide:['wide','fold','tall']}[sh];
 for(const s of order){const n=s==='wide'?base:`${base}-${s}`;const im=picture(n);if(im)return {im,slot:SLOTS[n],shape:s};}return {im:null,slot:SLOTS[sh==='wide'?base:`${base}-${sh}`],shape:sh};}
function ready(names=SLOT_NAMES,ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{BODY,BODY_FIT,bodyDef,SLOTS,SLOT_NAMES,SHAPES,BACKDROPS,LOOK,tierOf,picture,has,backdrop,ready,PREFIX:'dv'});
