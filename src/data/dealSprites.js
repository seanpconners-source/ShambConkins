// DEAL OR NO DEAL art slots (deal-or-no-deal, the NBC primetime show, 2005-2009). Every picture is optional:
// assets/deal/<slot>.webp|png -> USER_PORTRAITS['deal:<slot>'] (tools/build.mjs); a missing one is drawn by the game
// (src/engines/deal/draw.js). Brief docs/art-for-gpt/DEAL-OR-NO-DEAL-ART.md, templates: python3 tools/gameshow/deal-templates.py
// The game itself draws the case numbers, the money, the money board's bars, the offer and our characters' faces.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const SHAPES={wide:[1920,1080],tall:[1080,1920],fold:[1504,1670]};
const LOOK='Photoreal, like a frame of the 2005-2009 NBC primetime show: a dark, glossy, expensive studio in the round, deep navy and violet with warm gold accents, hard white spotlights through haze, lit glass steps, reflective black floor, blurred audience in the dark. No text, no numbers, no network logos in the pictures';
// steps: where each row of models stands (fractions of the picture height, back row first) and how many are in it
const STEPS={wide:{rows:[.36,.53,.71,.9],n:[6,7,6,7]},tall:{rows:[.3,.45,.6,.76,.93],n:[5,5,5,5,6]},fold:{rows:[.36,.53,.71,.9],n:[6,7,6,7]}};
const BACKDROPS={
 'set-wide':{desc:'THE WIDE SHOT: the whole studio from high up at the back of the audience: the round glossy stage, the lit steps on the far side (EMPTY, nobody on them), the contestant\'s podium spot in the middle (no podium), light beams, the audience in the dark all round',wide:{floor:.8},tall:{floor:.78},fold:{floor:.78}},
 'set-stairs':{desc:'THE STEPS: straight on, wide glowing glass steps across the whole picture, EMPTY: the 26 models stand on them, one row of feet on each blue line. Dark navy wall with vertical light columns above',wide:{steps:STEPS.wide.rows},tall:{steps:STEPS.tall.rows},fold:{steps:STEPS.fold.rows}},
 'set-podium':{desc:'CENTRE STAGE: where the host and the contestant stand (both added by the game, feet on the blue line), the audience blurred in the dark behind them, gold and white lights; EMPTY of people in front',wide:{floor:.95},tall:{floor:.93},fold:{floor:.93}},
 'set-podium-call':{desc:'THE SAME centre-stage picture, same camera, while the Banker is calling: the house lights gone down to deep blue, one cold spotlight on the middle, red glow at the edges',wide:{floor:.95},tall:{floor:.93},fold:{floor:.93}},
 'set-bench':{desc:'THE SUPPORTERS: the low curved bench at the side of the stage where the contestant\'s three people stand and shout (added by the game, feet on the blue line), audience behind',wide:{floor:.95},tall:{floor:.9},fold:{floor:.92}},
 'set-booth':{desc:'THE BANKER\'S BOOTH from below: a dark glass-fronted room high above the studio, warm amber light behind, a desk with a lamp and a telephone; EMPTY (the Banker is his own picture)',wide:{floor:.8},tall:{floor:.7},fold:{floor:.74}},
 'title-bg':{desc:'the title screen: haze and crossing white and gold spotlights over the glossy stage floor, an open space in the middle for the logo',wide:{},tall:{},fold:{}}};
const HOST={talk:'talking to the camera, one hand open',arms:'both hands out, palms up, leaning in: asking the big question',point:'pointing up at the steps (to OUR right)',phone:'holding a phone to his ear, listening, eyes up toward the booth',
 hangup:'lowering the phone, looking at the contestant, deadly serious',laugh:'laughing',wince:'wincing, one hand on his head',clap:'clapping',fist:'holding out a closed fist for a fist bump (to OUR right)',walk1:'walking to the RIGHT, step 1',walk2:'walking to the RIGHT, step 2'};
const SLOTS={};
for(const [k,b] of Object.entries(BACKDROPS))for(const sh of Object.keys(SHAPES)){const n=sh==='wide'?k:`${k}-${sh}`;SLOTS[n]={type:'bg',w:SHAPES[sh][0],h:SHAPES[sh][1],shape:sh,base:k,spots:b[sh].steps?Object.fromEntries(b[sh].steps.map((y,i)=>[`feet row ${i+1} (${STEPS[sh].n[i]} models)`,y])):b[sh],desc:b.desc};}
for(const [p,d] of Object.entries(HOST))SLOTS['host-'+p]={type:'person',w:640,h:1280,feet:1250,who:'The host (our own man of that type, not a copy of a real person\'s face: shaved head, small soul patch, slim, fifties, sharp dark suit, open-collar dark shirt)',desc:d};
// THE MODELS: they keep their own painted faces. One row of poses per sheet; the number plate / the inside of the lid stay empty
const MODEL={w:384,h:768,feet:[192,750],unit:720,frames:['stand','walk1','walk2','open','sorry','wave'],
 plate:{stand:[132,372,120,62],walk1:[132,372,120,62],walk2:[132,372,120,62],wave:[132,372,120,62]},lid:{open:[92,262,200,112],sorry:[92,262,200,112]}};
const MODEL_POSES={stand:'standing tall, a closed silver metal case held in front at the waist with both hands, the blank number plate facing us, a TV smile',walk1:'walking toward us down the steps with the closed case in front, step 1',walk2:'the same, step 2',
 open:'the case OPEN toward us: the lid up in front of the chest, the inside of the lid a blank deep RED panel (the game writes the money on it), delighted smile',sorry:'the same open case, a sympathetic "oh no" face',wave:'the closed case held with one hand, waving with the other'};
const MODEL_WHO=['long straight black hair, East Asian','long wavy blonde hair, white','long dark curls, Black','straight brown hair with a side part, Latina','shoulder-length red hair, white','sleek black ponytail, South Asian','short natural hair, Black','long light-brown waves, white'];
const NM=MODEL_WHO.length;
MODEL_WHO.forEach((who,i)=>{SLOTS['model-'+(i+1)]={type:'models',w:MODEL.w*MODEL.frames.length,h:MODEL.h,sheet:MODEL,poses:MODEL_POSES,who:`case model ${i+1}, an adult woman in her late twenties, made up for the picture (nobody real), ${who}`,
 desc:'one of the 26 case models in the same elegant floor-length evening gown as all the others (deep sapphire blue satin, tasteful, straps, high heels)'};});
// THE CONTESTANTS AND THEIR SUPPORTERS: headless sheets (our characters' faces go on the circle)
const BODY={w:384,h:768,frames:['stand','wave','clap','think','point','cheer','sad','nervous','nodeal','press'],feet:[192,750],spot:[192,128],unit:720,face:[0,.865],faceW:.14};
// per sheet, measured on import (python3 -I tools/gameshow/measure-bodies.py assets/deal/body-N.webp 384)
const BODY_FIT={};
const bodyDef=n=>BODY_FIT['body-'+n]?{...BODY,...BODY_FIT['body-'+n]}:BODY;
const BODY_POSES={stand:'standing, arms loose, excited',wave:'waving to the crowd',clap:'clapping',think:'a hand on the chin (just under the face circle): what do I do?',point:'an arm out pointing up at the steps (to OUR right): that case!',
 cheer:'both fists in the air, up on the toes',sad:'bent forward a little, hands on the knees: a big amount is gone',nervous:'both hands clasped in front of the chest, shoulders up',nodeal:'both arms crossing and sweeping apart in front: NO DEAL!',press:'one arm forward and down, the palm pressing a button at waist height (the button is NOT painted)'};
const BODY_WHO=['a man in his thirties: a football jersey (no team, no number) over jeans','a woman in her thirties: a bright red blouse and dark jeans','a big man in his fifties: an untucked bowling-style shirt and khakis','a woman in her fifties: a sparkly purple cardigan, black slacks',
 'a man in his twenties: a tight grey polo and jeans','a woman in her twenties: a yellow top, white jeans'];
BODY_WHO.forEach((who,i)=>{SLOTS['body-'+(i+1)]={type:'sheet',w:BODY.w*BODY.frames.length,h:BODY.h,sheet:BODY,poses:BODY_POSES,who:`contestant / supporter ${i+1}, ${who}`,desc:'WITHOUT a head (the game puts our characters\' faces on the circle): the loud, happy, ordinary people the show picked, 2005-2009 clothes, photoreal, lit like the set pictures'};});
const PROPS={
 'case-closed':{w:800,h:600,win:[290,250,220,130],desc:'ONE CASE close up, straight on: brushed silver metal briefcase, closed, handle on top; the number plate in the middle EMPTY'},
 'case-open':{w:800,h:900,win:[110,90,580,300],desc:'THE SAME case OPEN toward us: the lid up, the inside of the lid a deep RED panel in the window (EMPTY: the game writes the money in white), the red-lined bottom below'},
 podium:{w:900,h:700,desc:'the contestant\'s podium: black glass and chrome with a glowing gold edge, flat top (the contestant\'s own case stands on it), front view; no text'},
 'button-open':{w:900,h:900,desc:'THE BUTTON close up from the contestant\'s side: a chrome box with a big round glowing RED button (no text on it) in the lower half, its clear glass lid standing OPEN in the upper half'},
 'button-closed':{w:900,h:900,desc:'the same box, same camera, the clear glass lid CLOSED over the red button: no deal'},
 banker:{w:900,h:900,desc:'THE BANKER: a pure dark silhouette of a heavy-set man in a suit behind his desk, waist up, a phone at his ear, only a thin amber rim of light; you never see his face'},
 'offer-frame':{w:1400,h:500,win:[90,90,1220,320],desc:'the OFFER screen graphic: a wide brushed-gold and black frame with little lights, the window EMPTY (the game writes the offer)'},
 'board-bar-low':{w:600,h:80,win:[20,10,560,60],desc:'one bar of the money board, the small amounts: glossy warm GOLD metal bar, EMPTY'},
 'board-bar-gone':{w:600,h:80,win:[20,10,560,60],desc:'the same bar after its amount is gone (it flips over): dull dark BROWN metal, EMPTY'},
 'board-bar-high':{w:600,h:80,win:[20,10,560,60],desc:'one bar of the money board, the big amounts: the same GOLD bar a touch richer and more orange, same shape, EMPTY'},
 logo:{w:1400,h:900,desc:'our own DEAL OR NO DEAL title sign (not a trace of the network logo): the words in heavy metal letters, gold and white, a silver case behind them'}};
for(const [n,p] of Object.entries(PROPS))SLOTS[n]={type:'prop',...p};
const base=n=>n.replace(/-(tall|fold)$/,'');
const T1=['set-stairs','set-podium','logo','case-closed','case-open','button-open','button-closed','banker','host-talk','host-arms','host-phone','model-1','model-2','model-3','model-4'];
const T2=['set-podium-call','set-booth','set-bench','podium','offer-frame','host-point','host-hangup','host-wince','host-laugh','model-5','model-6','model-7','model-8','body-1','body-2','body-3','body-4','body-5','body-6'];
const tierOf=n=>T1.includes(base(n))?1:T2.includes(base(n))?2:3;
const SLOT_NAMES=Object.keys(SLOTS);
const imgs=new Map();
function picture(name){const url=USER['deal:'+name];if(!url||typeof Image==='undefined')return null;let r=imgs.get(name);if(!r){const im=new Image();r={im,ok:false};im.onload=()=>{r.ok=true;};im.onerror=()=>{r.bad=true;};im.src=url;imgs.set(name,r);}return r.ok?r.im:null;}
const has=name=>!!USER['deal:'+name];
const shapeOf=(W,H)=>{const a=W/Math.max(1,H);return a<.78?'tall':a>1.3?'wide':'fold';};
function backdrop(b,W,H){const sh=shapeOf(W,H),order={tall:['tall','fold','wide'],fold:['fold','wide','tall'],wide:['wide','fold','tall']}[sh];
 for(const s of order){const n=s==='wide'?b:`${b}-${s}`,im=picture(n);if(im)return {im,shape:s};}return {im:null,shape:sh};}
function ready(names=SLOT_NAMES,ms=4000){for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok||imgs.get(n)?.bad)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{MODEL,NM,BODY,BODY_FIT,bodyDef,STEPS,SLOTS,SLOT_NAMES,SHAPES,BACKDROPS,LOOK,tierOf,picture,has,backdrop,shapeOf,ready,PREFIX:'deal'});
