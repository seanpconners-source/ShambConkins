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
// where the blank case front / lid really is in each model's six poses (GPT measured them, UPLOADS-GPT 0702): [left,top,right,bottom] in the cell
const MODEL_WIN=[[[153,271,274,344],[118,271,237,343],[130,264,257,337],[137,228,267,301],[129,228,258,301],[100,334,223,411]],[[144,291,269,364],[113,286,240,361],[131,283,260,359],[130,231,266,308],[133,231,267,307],[118,354,242,436]],[[141,321,255,394],[149,315,263,387],[134,312,250,381],[142,249,259,316],[142,249,260,317],[178,249,298,326]],[[138,329,258,405],[148,322,270,396],[137,322,259,394],[135,257,273,330],[140,258,277,331],[151,277,275,352]],[[134,344,255,418],[139,340,261,421],[153,336,276,417],[142,246,254,311],[138,249,250,314],[152,269,267,345]],[[138,301,263,378],[142,298,266,374],[128,298,253,374],[129,250,258,322],[133,251,264,323],[95,271,205,347]],[[182,303,307,380],[144,286,267,358],[147,284,271,358],[144,226,271,305],[135,227,262,308],[177,269,294,349]],[[138,309,268,385],[122,301,252,378],[133,309,261,383],[122,239,267,317],[123,239,264,319],[127,302,259,382]]];
const modelWin=(m,pose)=>{const i=MODEL.frames.indexOf(pose),w=MODEL_WIN[m]&&MODEL_WIN[m][i];return w?[w[0],w[1],w[2]-w[0],w[3]-w[1]]:MODEL.plate[pose]||MODEL.lid[pose];};
const MODEL_POSES={stand:'standing tall, a closed silver metal case held in front at the waist with both hands, the blank number plate facing us, a TV smile',walk1:'walking toward us down the steps with the closed case in front, step 1',walk2:'the same, step 2',
 open:'the case OPEN toward us: the lid up in front of the chest, the inside of the lid a blank deep RED panel (the game writes the money on it), delighted smile',sorry:'the same open case, a sympathetic "oh no" face',wave:'the closed case held with one hand, waving with the other'};
const MODEL_WHO=['long straight black hair, East Asian','long wavy blonde hair, white','long dark curls, Black','straight brown hair with a side part, Latina','shoulder-length red hair, white','sleek black ponytail, South Asian','short natural hair, Black','long light-brown waves, white'];
const NM=MODEL_WHO.length;
MODEL_WHO.forEach((who,i)=>{SLOTS['model-'+(i+1)]={type:'models',w:MODEL.w*MODEL.frames.length,h:MODEL.h,sheet:MODEL,poses:MODEL_POSES,who:`case model ${i+1}, an adult woman in her late twenties, made up for the picture (nobody real), ${who}`,
 desc:'one of the 26 case models in the same elegant floor-length evening gown as all the others (deep sapphire blue satin, tasteful, straps, high heels)'};});
// THE CONTESTANTS AND THEIR SUPPORTERS: headless sheets (our characters' faces go on the circle)
const BODY={w:384,h:768,frames:['stand','wave','clap','think','point','cheer','sad','nervous','nodeal','press'],feet:[192,750],spot:[192,128],unit:720,face:[0,.865],faceW:.112/* a real head's size, matched to the host's own (the photo bodies); the show is not a bobblehead one */};
// per sheet, measured on import (python3 -I tools/gameshow/measure-bodies.py assets/deal/body-N.webp 384)
const BODY_FIT={"body-1":{spots:[[185,128],[188,128],[186,128],[184,128],[182,128],[182,128],[185,128],[187,128],[186,128],[187,128]]},"body-2":{spots:[[191,127],[193,128],[191,128],[192,127],[192,128],[192,128],[191,128],[191,128],[192,128],[191,128]]},"body-3":{spots:[[204,128],[188,128],[187,128],[185,128],[185,128],[186,128],[185,128],[186,128],[187,128],[201,128]]},"body-4":{spots:[[193,128],[192,128],[191,128],[186,128],[194,128],[195,128],[191,127],[191,128],[192,128],[191,127]]},"body-5":{spots:[[180,127],[181,127],[181,127],[178,128],[202,128],[204,128],[210,128],[182,128],[183,127],[179,128]]},"body-6":{spots:[[196,128],[186,128],[186,128],[192,128],[189,128],[196,128],[204,128],[196,127],[194,128],[198,128]]},"body-7":{spots:[[186,128],[187,127],[189,128],[207,127],[181,128],[186,128],[181,128],[192,128],[188,127],[186,128]]},"body-8":{spots:[[189,128],[190,128],[187,128],[197,128],[193,128],[193,128],[190,128],[196,128],[196,128],[189,128]]},"body-9":{spots:[[187,127],[187,128],[186,127],[185,127],[183,128],[189,128],[187,128],[186,128],[187,128],[186,128]]},"body-10":{spots:[[198,128],[192,128],[190,128],[190,128],[186,128],[191,128],[191,128],[190,128],[191,128],[190,128]]},"body-11":{spots:[[185,128],[183,128],[183,128],[179,128],[199,128],[200,129],[179,128],[186,127],[201,128],[180,128]]},"body-12":{spots:[[195,127],[193,128],[195,128],[190,128],[193,128],[191,128],[191,128],[193,128],[192,128],[192,128]]},"body-13":{spots:[[204,127],[204,128],[208,128],[200,128],[191,128],[204,128],[208,128],[206,128],[205,128],[202,127]]},"body-14":{spots:[[203,128],[201,128],[190,128],[198,128],[190,128],[185,127],[204,128],[190,128],[189,128],[191,128]]},"body-15":{spots:[[184,128],[205,128],[201,128],[182,128],[202,128],[196,127],[187,128],[183,128],[182,128],[185,127]]},"body-16":{spots:[[196,128],[196,128],[185,129],[198,128],[184,128],[187,128],[198,127],[190,127],[192,128],[192,128]]},"body-17":{spots:[[191,128],[188,128],[186,128],[185,128],[186,128],[189,128],[187,128],[190,128],[190,128],[185,128]]},"body-18":{spots:[[194,128],[191,128],[188,128],[193,128],[184,128],[192,128],[191,128],[192,128],[191,128],[192,128]]},"body-19":{spots:[[210,121],[183,127],[203,128],[180,128],[201,128],[181,128],[182,128],[182,128],[181,128],[178,128]]},"body-20":{spots:[[189,128],[190,128],[191,128],[188,128],[188,128],[186,128],[184,128],[191,127],[189,128],[187,128]]},"body-21":{spots:[[180,128],[179,128],[184,127],[179,128],[178,128],[202,128],[180,128],[185,127],[180,127],[180,128]]},"body-22":{spots:[[196,128],[194,128],[191,128],[183,128],[192,128],[188,128],[191,128],[191,128],[188,127],[191,128]]},"body-23":{spots:[[178,128],[180,128],[178,128],[180,128],[176,125],[185,127],[177,126],[182,127],[183,127],[181,127]]},"body-24":{spots:[[186,127],[185,127],[201,129],[186,128],[200,128],[198,127],[182,127],[188,128],[186,127],[198,128]]},"body-25":{spots:[[177,128],[179,128],[177,128],[178,128],[201,127],[190,128],[176,128],[180,128],[181,128],[178,128]]},"body-26":{spots:[[200,127],[193,128],[191,128],[198,128],[196,128],[183,128],[193,128],[193,128],[195,128],[197,128]]},"body-27":{spots:[[185,128],[184,128],[181,128],[174,128],[179,128],[201,128],[173,128],[181,128],[177,128],[179,128]]},"body-28":{spots:[[200,128],[193,128],[192,128],[189,128],[182,128],[199,128],[194,128],[194,128],[191,128],[185,128]]},"body-29":{spots:[[185,128],[189,128],[199,128],[179,128],[181,128],[183,128],[181,128],[187,128],[183,128],[182,128]]},"body-30":{spots:[[194,128],[189,128],[190,128],[190,128],[190,128],[191,128],[190,128],[192,128],[192,128],[190,128]]}};
const bodyDef=n=>BODY_FIT['body-'+n]?{...BODY,...BODY_FIT['body-'+n]}:BODY;
const BODY_POSES={stand:'standing, arms loose, excited',wave:'waving to the crowd',clap:'clapping',think:'a hand on the chin (just under the face circle): what do I do?',point:'an arm out pointing up at the steps (to OUR right): that case!',
 cheer:'both fists in the air, up on the toes',sad:'bent forward a little, hands on the knees: a big amount is gone',nervous:'both hands clasped in front of the chest, shoulders up',nodeal:'both arms crossing and sweeping apart in front: NO DEAL!',press:'one arm forward and down, the palm pressing a button at waist height (the button is NOT painted)'};
// Thirty people (owner, Dec 22: way more of them): [woman's or man's body, how dark the hands are 0-3, top, trousers, cut and width of
// the drawn stand-in, who]. 1-6 = the first kit, 7-30 = the PEOPLE PACK. The same sheets are the contestants, the supporters and
// (cut at the waist) the studio crowd: src/engines/gameshow/bodies.js.
const PEOPLE=[
 ['m',0,'#c8242c','#33496e','jersey',1,"a man in his thirties, medium build: a red football jersey (no team, no number) over jeans"],
 ['f',0,'#e0243f','#26344f','blouse',1,"a woman in her thirties, medium build: a bright red blouse and dark jeans"],
 ['m',1,'#1f8a86','#b59a6c','bowling',1.2,"a big heavy man in his fifties: an untucked teal bowling-style shirt with cream stripes and khakis"],
 ['f',0,'#8a45c0','#1b1b24','cardigan',1.05,"a woman in her fifties, a little heavy: a sparkly purple cardigan, black slacks"],
 ['m',0,'#7d8796','#3a527c','polo',0.95,"a man in his twenties, athletic: a tight grey polo and jeans"],
 ['f',1,'#f5c52a','#eef0f4','blouse',0.95,"a woman in her twenties, slim: a yellow top, white jeans"],
 ['m',3,'#2f6fd6','#c9b48a','polo',1.1,"a Black man in his forties, broad shoulders: a royal blue polo tucked into khakis"],
 ['f',3,'#ff8a2a','#22283c','blouse',1.1,"a Black woman in her thirties, curvy: an orange wrap top and dark jeans"],
 ['m',3,'#f0ede4','#1d2030','tee',0.95,"a Black man in his twenties, slim: a white crew-neck tee under an open black track jacket, dark jeans"],
 ['f',3,'#1fa37a','#14141c','cardigan',1.2,"a Black woman in her sixties, heavy: an emerald church-lady blazer with a big brooch, black skirt suit trousers"],
 ['m',2,'#7a1f3a','#2b3a5c','bowling',1,"a Latino man in his thirties, medium build: a short-sleeve burgundy button-up, open collar, dark jeans"],
 ['f',2,'#e23a8c','#2c3f66','tee',0.95,"a Latina woman in her twenties, slim: a hot pink fitted tee and jeans"],
 ['m',2,'#e8a21c','#4b3a28','polo',1.25,"a very big Latino man in his forties: an oversized mustard polo, brown trousers"],
 ['f',2,'#3aa0d8','#f0e9dc','blouse',1.15,"a Latina woman in her fifties, heavy: a flowing sky-blue blouse with a print, cream trousers"],
 ['m',1,'#2b8a3e','#30343f','bowling',0.92,"an East Asian man in his thirties, slim: a green gingham button-up with rolled sleeves, charcoal chinos"],
 ['f',1,'#c43a3a','#1d2233','cardigan',0.9,"an East Asian woman in her forties, petite: a red knit cardigan over a white blouse, navy trousers"],
 ['m',2,'#d8602a','#5a6270','polo',1.08,"a South Asian man in his fifties, round belly: a burnt orange polo, grey slacks"],
 ['f',2,'#7a3fc8','#7a3fc8','blouse',1,"a South Asian woman in her thirties, medium build: a violet tunic with gold trim over matching trousers"],
 ['m',0,'#b03030','#2f4470','bowling',1.15,"a rancher type in his sixties, big: a red plaid western shirt with snaps, a large belt buckle, jeans, boots"],
 ['f',0,'#35b0b8','#f2f2ee','tee',1.25,"a very heavy woman in her forties: a loose turquoise tee, white capri trousers, sandals"],
 ['m',0,'#f2f2f2','#6e7c5a','tee',1,"a retired man in his seventies, thin arms, small belly: a white polo with a light yellow zip jacket, olive slacks"],
 ['f',0,'#f08ab0','#cfd6e2','cardigan',0.95,"a grandmother in her seventies, small: a pink cardigan set with pearls, light grey slacks"],
 ['m',0,'#28324e','#28324e','jersey',1.05,"a firefighter in his thirties, muscular: a navy station T-shirt (no badge, no words) and navy work trousers"],
 ['f',1,'#3f8ae0','#3f8ae0','tee',1,"a nurse in her thirties, medium build: sky-blue hospital scrubs, white sneakers"],
 ['m',1,'#5b7a2a','#7a6a4c','jersey',1.18,"a huge college football player in his twenties: a tight olive athletic tee and grey sweatpants"],
 ['f',0,'#ffd23a','#3a4d78','jersey',1,"a cheerful teacher in her forties, medium build: a yellow sweater vest over a checked shirt, jeans"],
 ['m',0,'#6a2fa0','#23252f','bowling',0.98,"a man in his forties, medium build: a loud purple Hawaiian shirt with big flowers, dark shorts and sneakers"],
 ['f',1,'#181820','#181820','blouse',1,"a woman in her thirties, tall: a black sequin party top and black trousers"],
 ['m',3,'#c02a2a','#c02a2a','tee',1.15,"a Black man in his fifties, big: a bright red tracksuit with white side stripes"],
 ['f',3,'#f6f0e2','#8a5a34','blouse',0.95,"a Black woman in her twenties, tall and slim: a cream off-the-shoulder top, rust corduroy trousers"]].map(([build,tone,top,leg,kind,wide,who])=>({build,tone,top,leg,kind,wide,who}));
PEOPLE.forEach((p,i)=>{SLOTS['body-'+(i+1)]={type:'sheet',w:BODY.w*BODY.frames.length,h:BODY.h,sheet:BODY,poses:BODY_POSES,who:`contestant / supporter / crowd ${i+1}, ${p.who}`,desc:'WITHOUT a head (the game puts our characters\' faces on the circle): the loud, happy, ordinary people the show picked, 2005-2009 clothes, no logos and no words on them, photoreal, lit like the set pictures'};});
const PROPS={
 'case-closed':{w:800,h:600,win:[295,255,210,120],desc:'ONE CASE close up, straight on: brushed silver metal briefcase, closed, handle on top; the number plate in the middle EMPTY'},
 'case-open':{w:800,h:900,win:[115,95,570,290],desc:'THE SAME case OPEN toward us: the lid up, the inside of the lid a deep RED panel in the window (EMPTY: the game writes the money in white), the red-lined bottom below'},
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
const isPack=n=>/^body-/.test(n)&&+n.slice(5)>6;
const tierOf=n=>T1.includes(base(n))?1:T2.includes(base(n))?2:isPack(n)?4:3;
const SLOT_NAMES=Object.keys(SLOTS);
const imgs=new Map();
function picture(name){const url=USER['deal:'+name];if(!url||typeof Image==='undefined')return null;let r=imgs.get(name);if(!r){const im=new Image();r={im,ok:false};im.onload=()=>{r.ok=true;};im.onerror=()=>{r.bad=true;};im.src=url;imgs.set(name,r);}return r.ok?r.im:null;}
const has=name=>!!USER['deal:'+name];
const shapeOf=(W,H)=>{const a=W/Math.max(1,H);return a<.78?'tall':a>1.3?'wide':'fold';};
function backdrop(b,W,H){const sh=shapeOf(W,H),order={tall:['tall','fold','wide'],fold:['fold','wide','tall'],wide:['wide','fold','tall']}[sh];
 for(const s of order){const n=s==='wide'?b:`${b}-${s}`,im=picture(n);if(im)return {im,shape:s};}return {im:null,shape:sh};}
function ready(names=SLOT_NAMES,ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok||imgs.get(n)?.bad)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{modelWin,PEOPLE,isPack,MODEL,NM,BODY,BODY_FIT,bodyDef,STEPS,SLOTS,SLOT_NAMES,SHAPES,BACKDROPS,LOOK,tierOf,picture,has,backdrop,shapeOf,ready,PREFIX:'deal'});
