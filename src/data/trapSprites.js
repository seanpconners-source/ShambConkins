// ENTRAPMENT (bond-laser-vault) art slots. Every picture is optional: assets/entrapment/<slot>.webp|png ->
// USER_PORTRAITS['trap:<slot>'] (tools/build.mjs); a missing one is drawn by the game (src/engines/trap/art.js and
// src/engines/entrapment.js). Brief docs/art-for-gpt/ENTRAPMENT-ART.md, templates: node tools/trap-templates.mjs.
//
// THE THIEF is a cut-out puppet: the game moves an 11-joint skeleton (stand, sprint, sneak, limbo, crawl, dive, roll,
// handspring) and lays one picture along each bone, so a handful of parts covers every pose and every flip. Each PART is
// drawn UPRIGHT with its two joints ("pins") on the centre line: pin A at the top, pin B lower down. The game rotates and
// scales the picture so the pins land on the joints (scale = joint distance / pin distance; the width follows).
// The face is the player's own face (the game puts it on the head): no head part.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const THEME_IDS=['castle','tower','palace','vault'];
// name: [w,h,pinA y,pinB y, what]. Pins are at x = w/2.
const PARTS={
 torso:[256,576,56,500,'the torso in the tight black leather catsuit, seen from the SIDE facing RIGHT: from the base of the neck (pin A) to the hips (pin B); slim athletic woman, zip line down the front edge, a thin utility belt at the hips; the shoulder joint sits just under pin A'],
 'upper-arm':[128,288,28,256,'upper arm in the catsuit, shoulder at pin A, elbow at pin B, hanging straight down'],
 forearm:[128,320,28,236,'forearm in the catsuit, elbow at pin A, wrist at pin B, ending in a black leather glove (the hand below pin B, fingers together, pointing down)'],
 thigh:[160,320,28,292,'thigh in the catsuit, hip at pin A, knee at pin B, straight down'],
 shin:[192,352,28,272,'lower leg in the catsuit, knee at pin A, ankle at pin B, ending in a black heeled leather ankle boot whose toe points RIGHT (the sole flat along the bottom)'],
 ponytail:[96,384,24,360,'a dark brown ponytail hanging straight down from the band at pin A to the tip at pin B (the game bends it in sections)']};
const PICTURES={
 timer:{w:1000,h:400,what:'the BOMB TIMER casing, Bond-film style: gunmetal/black device with bolts, a little brick of plastic explosive, red/blue/yellow wires looping off the sides. Leave the DISPLAY WINDOW (pink box) plain black: the game draws the red digits in it. Transparent outside the device'},
 'prize-bell':{w:512,h:512,what:'Mac\'s castle prize: an antique brass hand bell, transparent background'},
 'prize-painting':{w:512,h:512,what:'the Rembrandt: a small old-master portrait in a heavy gilt frame, transparent background'},
 'prize-mask':{w:512,h:512,what:'the Chinese gold mask (our own design), transparent background'},
 'prize-drive':{w:512,h:512,what:'the Petronas vault prize: a sleek briefcase-sized data drive with a glowing cyan edge and "$8,000,000,000" on a little screen, transparent background'}};
const LOOK_WORDS={castle:"Mac's castle on a Scottish island: stone halls, iron chandeliers, candle light, tapestries",
 tower:'the Rembrandt gallery fifty floors up in New York at night: glass, steel, city lights',
 palace:'Bedford Palace: red lacquer, gold leaf, carved wood, dark marble',
 vault:'the Petronas Towers vault at midnight: brushed steel, server racks, cyan light'};
for(const id of THEME_IDS){
 PICTURES['far-'+id]={w:2048,h:1024,tile:true,what:`FAR BACKDROP (${LOOK_WORDS[id]}): the huge dark hall BEHIND the glass, seen side-on, deep and moody. It MUST repeat seamlessly side to side (the left edge continues the right edge). Do NOT paint any laser beams: the game draws a moving laser field over it. The bottom edge = the far floor, about level with the player's knees.`};
 PICTURES['mid-'+id]={w:2048,h:1024,tile:true,what:`GLASS WALL in front of the hall (${LOOK_WORDS[id]}): tall glass panels between slim posts/mullions, faint reflections; TRANSPARENT glass areas (real alpha, mostly see-through) so the far hall shows through. Repeats seamlessly side to side. No lasers.`};
 PICTURES['floor-'+id]={w:1024,h:256,tile:true,what:`the polished floor of the gallery (${LOOK_WORDS[id]}), seen side-on from just above: a glossy dark strip, the top edge is where the thief's feet touch. Repeats seamlessly side to side. No lasers (the game draws their reflections).`};}
// the display window inside the timer picture (x,y,w,h in its px)
const BOMB_WINDOW=[330,118,440,176];
const SLOTS=[...Object.keys(PARTS).map(k=>'suit-'+k),...Object.keys(PICTURES)];
const imgs=new Map();let ver=0;
function picture(name){const url=USER['trap:'+name];if(!url||typeof Image==='undefined')return null;
 let e=imgs.get(name);if(!e){e={img:new Image(),ok:false};e.img.decoding='async';e.img.onload=()=>{e.ok=true;ver++;};e.img.src=url;imgs.set(name,e);}return e.ok?e.img:null;}
const has=name=>!!USER['trap:'+name];
function ready(names=SLOTS,ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{THEME_IDS,PARTS,PICTURES,BOMB_WINDOW,SLOTS,picture,has,ready,version:()=>ver});
