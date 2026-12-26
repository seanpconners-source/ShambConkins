// FAMILY SQUABBLE art slots (family-squabble; owner, Dec 24: a family survey show that feels like the late 70s / early 80s, "images for
// everything just like the others"). The set, the host, the logo and the clothes are OUR OWN design: a storybook house front whose
// window shutters flip open on the answers. Every picture is optional: assets/squabble/<slot>.webp|png -> USER_PORTRAITS['fam:<slot>']
// (tools/build.mjs); a missing one is drawn by the game (src/engines/squabble/draw.js), and until the show's own bodies are in, the
// families wear the contestant bodies of the other shows. Brief docs/art-for-gpt/FAMILY-SQUABBLE-ART.md, templates:
// python3 tools/gameshow/show-templates.py src/data/squabbleSprites.js docs/art-for-gpt/squabble-templates
// Dec 26: the pictures are in, and the owner had them painted as the real 1970s set (lit arch, petals, blue answer tiles, red X) instead
// of the house described below; host-* and logo are still drawn. Skin masks: tools/gameshow/squabble-masks.py
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const SHAPES={wide:[1920,1080],tall:[1080,1920],fold:[1504,1670]};
const LOOK='Photoreal, like a frame of a late 1970s / early 1980s American daytime game show shot on studio video: warm soft light, slight bloom on the bulbs, burnt orange, harvest gold, chocolate brown and avocado, a touch of teal; carpeted steps, curved supergraphic stripes, round light bulbs. An ORIGINAL show: no real show\'s logo, set, board or host, no real people, no writing unless the slot says so';
const BACKDROPS={
 'set-wide':{desc:'THE WHOLE STAGE from the audience: a storybook HOUSE FRONT in the middle at the back (gable roof, brick chimney, bulbs along the roof line; its windows are where the answer board is: leave the wall plain), rainbow supergraphic stripes sweeping out to both sides, a long family desk spot left and right (the desks are separate pictures), carpeted floor. EMPTY: no people',wide:{floor:.86},tall:{floor:.72,stage:.64},fold:{floor:.78,stage:.6}},
 'set-family':{desc:'BEHIND ONE FAMILY: the side wall of the set, curved orange / gold / brown stripes and soft round lights, floor at the bottom (five people stand in a row here behind their desk, which is a separate picture). EMPTY',wide:{floor:.9},tall:{floor:.86},fold:{floor:.88}},
 'set-host':{desc:'THE HOST CLOSE-UP background: the same striped wall, blurred, the warm bulbs as soft round spots of light. EMPTY',wide:{},tall:{},fold:{}},
 'set-board':{desc:'BEHIND THE ANSWER BOARD: a painted evening sky with a big harvest moon and tree tops, like a storybook stage flat, dim enough that the lit board in front stands out. The middle stays calm (the board is a separate picture). EMPTY',wide:{board:[.5,.5,.7]},tall:{board:[.5,.42,.9]},fold:{board:[.5,.46,.86]}},
 'set-faceoff':{desc:'THE FACE-OFF: centre stage right in front of the house front, blurred bulbs, floor at the bottom (the little table with the two buttons is a separate picture). EMPTY',wide:{floor:.93},tall:{floor:.9},fold:{floor:.9}},
 'title-bg':{desc:'the title screen: the house front at night, every window glowing, bulbs on, stripes sweeping out behind it; the middle third calm (the logo sits there)',wide:{},tall:{},fold:{}}};
const HOST_WHO='LUCKY VALENTINE, our made-up host (NOT a likeness of any real person or TV host): a charming showman in his fifties, big silver pompadour, thin silver moustache, deep tan; a chocolate brown velvet three-piece suit with wide lapels, a gold paisley ascot, a RED ROSE in the buttonhole, a gold watch chain; long thin silver microphone';
const HOST={talk:'talking to the camera, microphone in one hand, the other hand open',card:'reading the question from a small gold card, one eyebrow up',kiss:'blowing a KISS to our right: fingertips just off his lips, eyes twinkling',
 point:'pointing across to our RIGHT at the board, big grin ("open the shutters!")',laugh:'bent a little, laughing hard, hand on his chest',shock:'eyes wide, mouth open: he can\'t believe that answer',cheer:'both arms up, delighted',
 sorry:'hand on his heart, sorry smile (three strikes)',walk1:'strolling to our RIGHT, step 1',walk2:'strolling to our RIGHT, step 2'};
const SLOTS={};
for(const [k,b] of Object.entries(BACKDROPS))for(const sh of Object.keys(SHAPES)){const n=sh==='wide'?k:`${k}-${sh}`;SLOTS[n]={type:'bg',w:SHAPES[sh][0],h:SHAPES[sh][1],shape:sh,base:k,spots:b[sh],desc:b.desc};}
for(const [p,d] of Object.entries(HOST))SLOTS['host-'+p]={type:'person',w:640,h:1280,feet:1250,who:HOST_WHO,desc:d};
// THE FAMILIES: headless sheets, one row of poses (cells BODY.w x BODY.h, feet on BODY.feet, our character's face goes on the circle)
const BODY={w:384,h:768,frames:['stand','wave','clap','think','point','buzz','cheer','sad','shrug','nervous'],feet:[192,750],spot:[192,128],unit:720,face:[0,.865],faceW:.14};
// per sheet, measured on import (python3 -I tools/gameshow/measure-bodies.py assets/squabble/body-N.webp 384)
const BODY_FIT={'body-1':{spots:[[204,130],[202,129],[186,129],[182,129],[198,128],[185,128],[188,128],[201,128],[187,128],[184,128]]},'body-2':{spots:[[192,130],[191,128],[192,129],[190,130],[192,129],[194,129],[192,129],[191,130],[192,130],[192,129]]},'body-3':{spots:[[208,130],[180,130],[180,129],[179,130],[180,130],[178,130],[202,128],[186,129],[200,129],[182,129]]},'body-4':{spots:[[202,129],[200,130],[190,129],[192,129],[190,129],[200,128],[196,128],[189,128],[194,129],[196,129]]},'body-5':{spots:[[194,128],[197,128],[197,128],[194,128],[193,128],[192,128],[191,128],[192,128],[192,128],[190,129]]},'body-6':{spots:[[192,129],[192,128],[192,129],[192,129],[192,128],[190,129],[191,129],[192,129],[193,129],[192,129]]},'body-7':{spots:[[186,128],[196,128],[186,128],[185,128],[196,128],[186,128],[184,129],[194,128],[195,128],[192,129]]},'body-8':{spots:[[192,129],[192,128],[192,129],[191,129],[193,129],[192,129],[192,128],[192,128],[192,128],[192,128]]}};
const bodyDef=n=>BODY_FIT['body-'+n]?{...BODY,...BODY_FIT['body-'+n]}:BODY;
const BODY_POSES={stand:'standing, arms at the sides, happy to be here',wave:'a big wave hello, one arm up',clap:'clapping hard ("good answer! good answer!")',think:'one hand on the chin just under the face circle',
 point:'one arm out pointing at the board off to OUR RIGHT, sure of the answer',buzz:'leaning in, one hand slapped down in front at waist height (the button is NOT painted)',cheer:'jumping up, both fists in the air',sad:'shoulders dropped, arms hanging',shrug:'palms up, "I had nothing"',nervous:'both hands clasped at the chest, shoulders up'};
const BODY_WHO=['a man: a mustard polyester leisure suit, wide open brown shirt collar','a woman: a burnt orange wrap dress with a bow at the neck','a man: a chocolate brown knit vest over a cream shirt with a huge collar, plaid slacks','a woman: a teal pantsuit with flared legs, a cream turtleneck',
 'a man: a rust corduroy blazer with elbow patches, a tan turtleneck, flared jeans','a woman: a long floral maxi dress in browns and golds','a man: a powder blue ruffled tuxedo shirt and matching slacks','a woman: a striped knit sweater in orange, gold and brown, high-waisted flared jeans'];
BODY_WHO.forEach((who,i)=>{SLOTS['body-'+(i+1)]={type:'sheet',w:BODY.w*BODY.frames.length,h:BODY.h,sheet:BODY,poses:BODY_POSES,who:`family member ${i+1}, ${who}`,desc:'one member of a family on a 1978 TV game show, dressed in their Sunday best of the time, WITHOUT a head (the game puts our characters\' faces on the circle), photoreal, warm studio light'};});
const PROPS={
 'board':{w:1600,h:1400,win:[130,420,1340,880],desc:'THE ANSWER BOARD: a storybook house front: a shingled gable roof with a round attic window in the middle (EMPTY and dark: the game writes the bank in it, circle centre 800,250, 190 across), a brick chimney on the right, cream clapboard walls, round bulbs along the roof and all round the wall. The WINDOW (grey box) = the plain wall, left EMPTY: the game puts the answer shutters in it'},
 'shutter':{w:760,h:200,desc:'one CLOSED pair of window shutters, wide and low, painted chocolate brown with a thin gold edge, a plain gold disc in the middle, 130 across, left BLANK (the game writes the number)'},
 'window':{w:760,h:200,desc:'the same window OPEN: warm lit glass from side to side with a thin gold frame, plain and EMPTY (the game writes the answer), a separate darker pane on the right end, 150 wide (the number of people goes there)'},
 'desk-left':{w:2000,h:520,win:[560,90,880,190],desc:'the LEFT family\'s long curved desk seen from the front: walnut wood with an orange stripe, a name panel (EMPTY window), five small lamps along the top edge'},
 'desk-right':{w:2000,h:520,win:[560,90,880,190],desc:'the RIGHT family\'s desk: the same, a teal stripe'},
 'table':{w:700,h:620,desc:'the FACE-OFF table: a narrow walnut pedestal with a carpeted base, two big round buttons on top, the left one orange, the right one teal, a lamp behind each'},
 'frame':{w:1600,h:1200,win:[170,170,1260,860],desc:'a huge gold carved PICTURE FRAME (a family portrait on the wall), the middle see-through and EMPTY: the family stands in it'},
 'strike':{w:500,h:500,desc:'a STRIKE: a slammed red front door with a round brass knocker and a cracked hinge, a big white X painted across it'},
 'quick-board':{w:1400,h:1100,win:[120,250,1160,730],desc:'THE QUICK FIVE board: a letterbox row of five long mail slots in a gold bulb-lit frame, the header strip on top blank, the WINDOW left EMPTY (the game writes five rows of answers in it)'},
 'logo':{w:1400,h:900,desc:'the logo: FAMILY SQUABBLE in fat rounded 1970s letters, cream with an orange and brown outline, on a little house with a gable roof, bulbs round the edge, one shutter hanging crooked'}};
for(const [n,p] of Object.entries(PROPS))SLOTS[n]={type:'prop',...p};
const TIER1=['set-wide','set-wide-tall','set-wide-fold','set-family','set-family-tall','set-family-fold','board','shutter','window','host-talk','host-card','host-kiss','host-point','desk-left','desk-right','logo'];
const tierOf=n=>TIER1.includes(n)?1:/^(body-|set-|table|frame|strike|quick)/.test(n)?2:3;
const SLOT_NAMES=Object.keys(SLOTS);
const imgs=new Map();
function picture(name){const url=USER['fam:'+name];if(!url||typeof Image==='undefined')return null;let r=imgs.get(name);if(!r){const im=new Image();r={im,ok:false};im.onload=()=>{r.ok=true;};im.src=url;imgs.set(name,r);}return r.ok?r.im:null;}
const has=name=>!!USER['fam:'+name];
function backdrop(base,W,H){const a=W/H,sh=a<.78?'tall':a>1.3?'wide':'fold',order={tall:['tall','fold','wide'],fold:['fold','wide','tall'],wide:['wide','fold','tall']}[sh];
 for(const s of order){const n=s==='wide'?base:`${base}-${s}`;const im=picture(n);if(im)return {im,slot:SLOTS[n],shape:s};}return {im:null,slot:SLOTS[sh==='wide'?base:`${base}-${sh}`],shape:sh};}
function ready(names=SLOT_NAMES,ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{BODY,BODY_FIT,BODY_WHO,bodyDef,SLOTS,SLOT_NAMES,SHAPES,BACKDROPS,LOOK,tierOf,picture,has,backdrop,ready,PREFIX:'fam'});
