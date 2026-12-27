// LITTLE BUFF BOYS (little-buff-boys) art slots. Every picture is optional: assets/buffboys/<slot>.webp|png ->
// USER_PORTRAITS['buff:<slot>'] (tools/build.mjs); a missing one is drawn by the game (src/engines/buff/art.js).
// Brief docs/art-for-gpt/LITTLE-BUFF-BOYS-ART.md, templates: node tools/buff-templates.mjs.
//
// Photoreal, like the sketch: a corporate company event in a hotel ballroom (George X employees at round banquet
// tables) where a cheesy traveling act, Mason's Traveling Corporate Competitions, puts on the Little Buff Boys
// Competition. The boys wear "goose suits" (padded fake-muscle suits; the host insists it's an old circus term) and
// trunks. The players' two boys are HEADLESS: the game puts each player's own face in the FACE circle, so every pose of
// one figure keeps its face circle in the same place. Everyone else keeps a painted face: the host, Cal (the reluctant
// boss, who gets made the "one and only body judge") and the other boys on stage, Little Goliath and Troll Boy. They are
// our own made-up look (not the actors).
// GPT's Dec 15 set (in assets/buffboys) follows the owner's screenshots of the real sketch instead: white padded long-sleeved
// goose suits, metallic GOLD shorts and bare feet for every boy (both players too), host in a gold sequin blazer.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
// figure kinds: canvas w,h, feet line y, face circle [x,y,diameter] (null = painted face)
const KINDS={
 boy:{w:512,h:768,feet:744,face:[256,168,138]},
 extra:{w:512,h:768,feet:744,face:null},
 host:{w:640,h:1024,feet:1000,face:null},
 cal:{w:640,h:1024,feet:1000,face:null}};
const BOY_POSES={stand:'standing proud, fists on hips, chest out',biceps:'DOUBLE BICEPS: both arms up, fists by the ears, biceps huge',
 'side-left':'SIDE CHEST to the LEFT of the picture: body turned, front arm bent across, chest pushed out',
 'side-right':'SIDE CHEST to the RIGHT of the picture (the mirror of side-left, drawn again, the trunks lettering must read right)',
 crab:'MOST MUSCULAR (the crab): leaning forward a little, fists together in front of the belly, every muscle squeezed',
 pump:'straining, squeezing a rubber pump bulb on a hose plugged into the suit (getting GOOSED: the suit puffs up)',
 popped:'the goose suit has BURST: torn foam/fabric flaps hanging, white stuffing puffing out of the seams, the boy shocked, arms out',
 win:'both arms up in victory, a tiny gold trophy in one hand',sad:'slumped, arms hanging, deflated',
 'run-1':'running onto the stage, left leg forward, arms pumping','run-2':'running, right leg forward (second run frame)'};
const HOST_POSES={'walk-1':'strutting in from the side, mic in hand','walk-2':'second strut frame','sing':'singing badly into the handheld mic, eyes shut, one arm out',
 point:'pointing at a boy, huge grin, yelling','chug':'tipping a GIANT clear water jug (5 gallon office cooler bottle) over his mouth, water spilling down his chest',
 yell:'both arms up, screaming at the crowd','wipe':'wiping sweat off his forehead with his forearm, soaking wet shirt',
 mad:'FURIOUS: arms chopping down, red in the face, veins out, yelling "STOP THE MUSIC"'};
const CAL_POSES={sit:'sitting at a round banquet table with a white tablecloth (table and chair in the picture), arms crossed, shaking his head "no, I don\'t want to"',
 'walk-1':'walking up to the stage, reluctant, palms out waving it off','walk-2':'second walk frame',
 stand:'standing on stage, confused, hands half up, "what is this?"',cards:'holding up two BLANK white score cards, one in each hand, wincing (the game writes the numbers in)',
 shrug:'shrugging with both hands, pained face: "this is not a regular Tuesday"',point:'pointing to one side, giving up, looking away'};
const EXTRA={goliath:{name:'LITTLE GOLIATH',what:'the biggest boy (a head taller than the others), buzz cut, scowling, black trunks',poses:{stand:'standing, flexing a little',flex:'DOUBLE BICEPS, roaring'}},
 troll:{name:'TROLL BOY',what:'a scrawny boy with a wild upright tuft of hair like a troll doll, gap-toothed, green trunks, a saggy goose suit',poses:{stand:'standing, eager, hopeful grin',cheer:'jumping with both arms up, thrilled',sad:'nodding slowly, looking at the floor: he knows why it can\'t be him'}},
 // three more kids from the sketch's lineup (GPT Dec 15, own heads, serious faces); not placed on stage yet
 'boy-blond':{name:'BLOND BOY',what:'the blond kid at the left of the lineup',poses:{stand:'standing, arms down',flex:'double biceps'}},
 'boy-dark':{name:'DARK-HAIRED BOY',what:'the short dark-haired kid in the middle of the lineup',poses:{stand:'standing, hands folded',flex:'double biceps'}},
 'boy-longhair':{name:'LONG-HAIRED KID',what:'the long-haired kid from the NICE FLEX shot',poses:{stand:'standing, arms down',flex:'double biceps'}}};
const SLOTS={};
for(const [p,what] of Object.entries(BOY_POSES))for(const i of [1,2])SLOTS[`boy-p${i}-${p}`]={kind:'boy',what:`player ${i}'s little buff boy (${i===1?'RED':'BLUE'} trunks): ${what}`};
for(const [p,what] of Object.entries(HOST_POSES))SLOTS['host-'+p]={kind:'host',what:`THE HOST (Mason's Traveling Corporate Competitions MC): ${what}`};
for(const [p,what] of Object.entries(CAL_POSES))SLOTS['cal-'+p]={kind:'cal',what:`CAL, THE BOSS (a middle-aged company executive in a suit and lanyard, made to be the body judge): ${what}`};
for(const [k,e] of Object.entries(EXTRA))for(const [p,what] of Object.entries(e.poses))SLOTS[`${k}-${p}`]={kind:'extra',what:`${e.name} (${e.what}): ${what}`};
const PICTURES={
 'stage-wide':{w:1920,h:1080,floor:.78,lip:.835,what:'a hotel ballroom stage set up for a company event: low carpeted riser, cheap gold tinsel backdrop, a vinyl banner "MASON\'S TRAVELING CORPORATE COMPETITIONS", a "GEORGE X" company banner, chandeliers, wide 16:9, empty'},
 'stage-tall':{w:1080,h:1920,floor:.62,lip:.665,what:'the same ballroom stage for an upright phone'},
 'stage-fold':{w:1504,h:1670,floor:.7,lip:.735,what:'the same ballroom stage, almost square (folding phone)'},
 crowd:{w:2048,h:420,tile:true,what:'company employees at round banquet tables with white tablecloths, seen from behind: backs of heads and office clothes, water glasses, centrepieces; repeats seamlessly side to side; transparent above the heads'},
 bottle:{w:256,h:512,what:'the host\'s giant clear water jug, transparent background'},
 scorecard:{w:256,h:320,what:'one white score card on a stick, blank (the game writes the number in the middle)'},
 logo:{w:1400,h:600,what:'the LITTLE BUFF BOYS show logo, transparent background'},
 curtain:{w:1920,h:1080,what:'a cheap shiny gold tinsel curtain filling the frame (the game slides it open)'}};
// cal-cards: where the game writes the two scores (x,y,w,h in the 640x1024 picture; measured on GPT's Dec 15 picture)
const CARD_WINDOWS=[[77,170,167,147],[398,170,166,147]];
const SLOT_NAMES=[...Object.keys(SLOTS),...Object.keys(PICTURES)];
const imgs=new Map();let ver=0;
function picture(name){const url=USER['buff:'+name];if(!url||typeof Image==='undefined')return null;
 let e=imgs.get(name);if(!e){e={img:new Image(),ok:false};e.img.decoding='async';e.img.onload=()=>{e.ok=true;ver++;};e.img.src=url;imgs.set(name,e);}return e.ok?e.img:null;}
const has=name=>!!USER['buff:'+name];
function ready(names=SLOT_NAMES,ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{KINDS,BOY_POSES,HOST_POSES,CAL_POSES,EXTRA,SLOTS,PICTURES,CARD_WINDOWS,SLOT_NAMES,picture,has,ready,version:()=>ver});
