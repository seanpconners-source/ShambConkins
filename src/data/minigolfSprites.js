// Drop-in art for Sitabout Mini Golf (src/engines/puttPutt.js + src/engines/minigolf/). The owner's pictures go in
// assets/minigolf/<name>.png|webp (tools/build.mjs → USER_PORTRAITS['minigolf:<name>']); a slot that isn't there keeps the
// game's drawn art, so pictures can arrive one at a time. Templates: node tools/minigolf-templates.mjs →
// docs/minigolf-sprites/templates; brief docs/minigolf-sprites/GPT-SPRITE-BRIEF.md. Any picture may come at 2x (same
// proportions). Our own drawings only: no logos or frames from the films, no real brands.
//
// The view is a tilted top-down 3/4 view (like Golf Battle / Mini Golf King). Three kinds of pictures:
//  kind 'tile'  seamless SQUARE textures seen straight from above (the game lays them flat on the ground and repeats them;
//               `world` = how many course units one tile covers; the ball is 2 units across).
//  kind 'strip' seamless HORIZONTAL strips (repeat left to right): the rail's side face and top.
//  kind 'prop'  a thing standing up (tree, sign, windmill), drawn upright facing the camera, transparent around it.
//               `foot` = [x,y] px of the point that touches the ground (bottom middle), `w` = its width in course units.
//  kind 'flat'  a thing lying on the ground seen from above (bumper, tunnel mouth, boost pad, gator), transparent around
//               it; `w` = width in course units; drawn centred on its spot (the game squashes it into the tilt).
//  kind 'sheet' frames left to right (frame = [w,h]) for animated props, else like 'prop'/'flat'.
//  kind 'pic'   a screen picture (logo, title backdrop, scorecard paper).
const {USER_PORTRAITS:USER}=require("src/data/userPortraits.js");
const TA=()=>{try{return require('src/engines/minigolf/trickArt.js');}catch{return {standIn:()=>null,hasStandIn:()=>false};}};// painted stand-ins of the trick courses
const C3=['bushwood','gilmore','spaceballs','isla','hill','night'];
const LOOKS={bushwood:['the ground around the course (country club lawn and paths)','varnished wood plank','Bushwood Country Club: clubhouse, oaks, a gopher'],gilmore:['the ground around the course (kitschy putt-putt park lawn with gravel)','painted red/white bricks','Waterbury Putt-Putt: clown head, windmill, palm trees, an alligator pond'],spaceballs:['outer space floor around the course: dark rock/metal deck with glowing seams (seen from above)','chrome panel with blue lights','Spaceball City Links: mini golf on a space station, planets and stars'],
 isla:['dense tropical jungle floor from above: ferns, big leaves, wet earth','lashed bamboo','a dinosaur island park: tall wooden gates with torches, jungle, a big dinosaur head leaning over a green'],hill:['dark asphalt with a faded yellow centre line, seen from above','glossy blue plastic toy-track edge with yellow flashes','an orange toy racing track with a loop in front of a small-town clock tower at sunset, lightning'],night:['a forest floor at night from above: dark grass, dead leaves, a little mist','black wood with a glowing green line','a lake camp at night under a full moon: log cabin, dead trees, gravestones, glow-in-the-dark mini golf']};
const PICTURES={
 // ground per course
 ...Object.fromEntries(C3.flatMap(c=>[
  [`${c}-turf`,{kind:'tile',size:[512,512],world:24,note:c==='hill'?'glossy ORANGE plastic toy-track surface from above, faint seams':c==='night'?'dark purple felt with small glowing neon specks (blacklight mini golf), from above':c==='isla'?'fresh jungle-green putting felt from above':`${c} putting surface (carpet/felt), seen from above, subtle mowing stripes optional`}],
  [`${c}-lawn`,{kind:'tile',size:[512,512],world:40,note:LOOKS[c][0]}],
  [`${c}-rail`,{kind:'strip',size:[512,64],note:`rail SIDE face (${LOOKS[c][1]}); the game draws it on every wall`}],
  [`${c}-railtop`,{kind:'strip',size:[512,32],note:'rail TOP seen from above (a thin strip, same material, lighter)'}],
  [`${c}-cliff`,{kind:'strip',size:[512,128],note:'the side of a raised green/platform (stone, wood or metal skirt under the turf)'}],
 ])),
 sand:{kind:'tile',size:[512,512],world:24,note:'bunker sand from above, raked'},
 water:{kind:'tile',size:[512,512],world:32,note:'pond water from above (the game adds moving ripples)'},
 'water-blood':{kind:'tile',size:[512,512],world:32,note:'Crystal Lake pond at night: dark blood-red water from above, faint ripples (no gore)'},
 'water-space':{kind:'tile',size:[512,512],world:32,note:'Spaceballs liquid: glowing purple plasma from above'},
 ice:{kind:'tile',size:[512,512],world:24,note:'slick ice from above'},
 carpet:{kind:'tile',size:[512,512],world:20,note:'a bright rainbow / red carpet runner from above (Happy Place bridge, Spaceballs paths)'},
 boost:{kind:'flat',size:[256,256],w:14,note:'Ludicrous Speed boost pad: glowing chevrons pointing UP the picture'},
 // things on the green
 flag:{kind:'prop',size:[160,512],foot:[40,500],w:3.4,note:'flagstick with a waving flag (pin at x 40, bottom at y 500)'},
 cup:{kind:'flat',size:[128,128],w:5.6,note:'the cup seen from above: dark hole with a white liner rim'},
 ball:{kind:'flat',size:[256,256],w:2,note:'a white golf ball seen from above, dimples, soft shading; leave the middle plain (the player\'s face is printed there)'},
 'lost-ball':{kind:'flat',size:[128,128],w:3,note:'a lost golf ball collectible (old, scuffed, sparkly), Walkabout style'},
 bumper:{kind:'flat',size:[256,256],w:7,note:'pinball mushroom bumper from above (round, chrome ring)'},
 tunnel:{kind:'flat',size:[256,256],w:7,note:'a pipe / tunnel mouth from above (dark hole)'},
 portal:{kind:'flat',size:[256,256],w:7,note:'Spaceballs Schwartz portal ring from above (glowing)'},
 tramp:{kind:'flat',size:[256,256],w:7,note:'trampoline from above (round, springy)'},
 gopher:{kind:'sheet',size:[768,256],frame:[256,256],w:5,foot:[128,236],note:'the gopher popping out of its hole: 3 frames (head peeking, half out, fully up and grinning)'},
 'gopher-hole':{kind:'flat',size:[128,128],w:4,note:'a gopher hole from above (dirt ring, dark middle)'},
 gator:{kind:'sheet',size:[1024,256],frame:[512,256],w:16,note:'alligator swimming, seen from above, head to the RIGHT: 2 frames (tail left / tail right)'},
 spinner:{kind:'flat',size:[512,96],w:22,note:'a spinning bar seen from above, pivot in the middle'},
 slider:{kind:'flat',size:[256,96],w:16,note:'a sliding block seen from above (wood or metal crate, long side left-right)'},
 magnet:{kind:'prop',size:[512,512],foot:[256,500],w:18,note:'Mega Maid\'s giant vacuum nozzle standing over the black hole'},
 'black-hole':{kind:'flat',size:[256,256],w:14,note:'a swirling black hole on the floor (seen from above)'},
 conveyor:{kind:'tile',size:[256,256],world:12,note:'conveyor belt from above, ridges across, moving UP the picture'},
 'windmill-house':{kind:'prop',size:[640,640],foot:[320,630],w:28,door:[[272,630],[368,630]],hub:[320,294],note:'Dutch windmill house seen from the front; the DOOR opening at the bottom middle between x 272 and 368 stays open (the ball rolls through); the sails turn on the hub mount at (320,294). The game sizes the picture so its door is exactly the lane\'s door'},
 'windmill-blades':{kind:'prop',size:[640,640],hub:[320,320],reach:.986,w:34,note:'the four windmill sails, hub in the middle (the game spins this picture; reach = sail tip / half the width)'},
 'clown-head':{kind:'prop',size:[640,520],foot:[320,510],w:24,mouth:[[250,510],[390,510]],note:'a giant mini-golf clown head seen from the front; the MOUTH opening at the bottom middle (x 262-378) stays open (the ball rolls in)'},
 'clown-teeth':{kind:'prop',size:[256,96],foot:[128,92],w:9.5,note:'the clown\'s teeth / jaw bar that opens and shuts the mouth'},
 // scenery
 oak:{kind:'prop',size:[512,640],foot:[256,620],w:20,note:'a big leafy oak (country club)'},
 pine:{kind:'prop',size:[384,640],foot:[192,620],w:14,note:'a pine tree'},
 bush:{kind:'prop',size:[384,256],foot:[192,240],w:10,note:'a round trimmed bush'},
 flowers:{kind:'prop',size:[384,192],foot:[192,180],w:10,note:'a flower bed'},
 cart:{kind:'prop',size:[512,384],foot:[256,370],w:14,note:'a golf cart (no brand)'},
 sign:{kind:'prop',size:[384,384],foot:[192,370],w:10,note:'a wooden sign on two posts, BLANK board (the game writes the hole name on it)'},
 palm:{kind:'prop',size:[384,640],foot:[192,620],w:16,note:'a putt-putt park palm tree'},
 castle:{kind:'prop',size:[512,512],foot:[256,500],w:18,note:'a kitschy fibreglass putt-putt castle'},
 hockey:{kind:'prop',size:[512,384],foot:[256,370],w:16,note:'a hockey net with a stick leaning on it (Happy Gilmore was a hockey player)'},
 cloud:{kind:'prop',size:[512,320],foot:[256,300],w:20,note:'a fluffy dream cloud (Happy Place)'},
 rock:{kind:'prop',size:[384,256],foot:[192,240],w:10,note:'a space rock / asteroid'},
 crystal:{kind:'prop',size:[256,384],foot:[128,370],w:7,note:'glowing space crystals'},
 beacon:{kind:'prop',size:[256,512],foot:[128,500],w:6,note:'a blinking space beacon on a pole'},
 dish:{kind:'prop',size:[384,384],foot:[192,370],w:12,note:'a satellite dish'},
 // the trick courses (Isla Nublar Links, Hill Valley Speedway, Crystal Lake After Dark)
 fern:{kind:'prop',size:[384,256],foot:[192,244],w:11,note:'a big tropical fern'},
 jeep:{kind:'prop',size:[512,384],foot:[256,366],w:17,note:'a red and yellow park tour car with roof lamps, side view, no logo'},
 bones:{kind:'prop',size:[512,384],foot:[256,352],w:17,note:'a small dinosaur skeleton on display, side view'},
 gatepost:{kind:'prop',size:[256,512],foot:[128,500],w:9,note:'a tall wooden park gate post with a burning torch on top'},
 cartree:{kind:'prop',size:[640,768],foot:[320,756],w:24,note:'a jungle tree with a red tour car stuck in its branches'},
 lamp:{kind:'prop',size:[128,512],foot:[64,500],w:4.6,note:'an old small-town street lamp, lit'},
 billboard:{kind:'prop',size:[512,448],foot:[256,440],w:17,note:'a roadside billboard with a picture of a silver sports car and a sunburst, no words'},
 clocktower:{kind:'prop',size:[512,768],foot:[256,756],w:24,note:'a small-town courthouse with columns and a clock tower stopped at 10:04, a lightning rod on top'},
 tires:{kind:'prop',size:[384,256],foot:[192,246],w:10,note:'a small stack of racing tires with white rings'},
 deadtree:{kind:'prop',size:[512,640],foot:[262,630],w:18,note:'a bare dead tree at night, two eyes glowing in a hole in the trunk'},
 grave:{kind:'prop',size:[256,288],foot:[128,284],w:7,note:'a weathered gravestone that says R.I.P.'},
 pumpkin:{kind:'prop',size:[256,224],foot:[128,214],w:7,note:'a glowing jack-o-lantern'},
 cabin:{kind:'prop',size:[640,512],foot:[320,500],w:26,note:'a log cabin at a summer camp at night, lit windows'},
 'trex-head':{kind:'prop',size:[768,512],foot:[300,410],w:26,note:'a T. rex head and neck from the side, facing LEFT, mouth a little open, neck leaving the picture at the top right'},
 runner:{kind:'sheet',size:[768,384],frame:[384,384],w:12,foot:[192,368],note:'a running ostrich-like dinosaur, facing RIGHT: 2 frames of the run'},
 axe:{kind:'prop',size:[256,640],foot:[128,20],w:9,note:'a giant swinging pendulum axe, hanging straight down: pivot at the top (128,20), blade at the bottom'},
 pendulum:{kind:'prop',size:[256,640],foot:[128,20],w:9,note:'a golden clock pendulum hanging straight down: pivot at the top (128,20), round weight at the bottom'},
 cannon:{kind:'prop',size:[512,384],foot:[210,366],w:15,note:'a cartoon cannon on a red carriage with a lit fuse, barrel up to the right'},
 coffin:{kind:'prop',size:[320,512],foot:[160,500],w:9,note:'a wooden coffin standing upright, golden cross on the lid'},
 hoop:{kind:'prop',size:[512,512],foot:[256,256],w:10,note:'a big golden ring to fly through, seen from the front, open middle, little lights on it'},
 'bumper-egg':{kind:'flat',size:[256,256],w:7,note:'a dinosaur egg in a round nest seen from above (it works as a pinball bumper)'},
 'bumper-tire':{kind:'flat',size:[256,256],w:7,note:'a racing tire lying flat, seen from above (it works as a pinball bumper)'},
 'bumper-pumpkin':{kind:'flat',size:[256,256],w:7,note:'a pumpkin seen from above (it works as a pinball bumper)'},
 'bumper-balloon':{kind:'flat',size:[256,256],w:7,note:'a shiny red balloon seen from above (it works as a pinball bumper)'},
 // screens
 logo:{kind:'pic',size:[1200,520],note:'SITABOUT MINI GOLF title lettering, transparent'},
 'title-bg':{kind:'pic',size:[1920,1080],focus:[.38,.45],note:'title screen backdrop: a sunny mini golf park at golden hour, lots of sky in the middle for the logo'},
 scorecard:{kind:'pic',size:[1024,640],note:'a paper scorecard texture (cream paper, faint pencil lines, a little coffee ring); the game writes the scores on it'},
 ...Object.fromEntries(C3.map(c=>[`${c}-card`,{kind:'pic',size:[960,540],note:`course picture for the course picker (${LOOKS[c][2]})`}])),
};
const url=name=>USER['minigolf:'+name]||null;
const has=name=>!!url(name);
const imgs=new Map();let ver=0;
// version(): bumps every time a picture finishes loading (the game's cached layers and sprites repaint then)
const version=()=>ver;
// a picture counts as loaded only once it is decoded (img.decode() runs off the main thread; the first drawImage of a
// picture that is only "loaded" decodes it right there, a visible hitch for the big ones)
function load(name){
 const u=url(name);if(!u||typeof Image==='undefined')return null;
 let e=imgs.get(name);if(!e){e={img:new Image(),ok:false,done:false};imgs.set(name,e);const ok=()=>{if(e.done)return;e.done=true;e.ok=!!(e.img.naturalWidth);if(e.ok)ver++;};
  e.img.decoding='async';e.img.src=u;if(e.img.decode)e.img.decode().then(ok,()=>{e.img.complete?ok():e.img.addEventListener('load',ok,{once:true});e.img.addEventListener('error',()=>{e.done=true;},{once:true});});else{e.img.onload=ok;e.img.onerror=()=>{e.done=true;};}}
 return e;}
function picture(name){const e=load(name);return e?e.ok?e.img:null:TA().standIn(name);}
function preloadMinigolf(){for(const k of Object.keys(USER))if(k.startsWith('minigolf:'))load(k.slice(9));}
// wait until these pictures (the ones that exist) are decoded, or failed, or ms have passed; onProgress(done,total)
function readyMinigolf(names,ms=10000,onProgress){
 const list=names.filter(has).map(load).filter(Boolean),t0=Date.now();
 return new Promise(res=>{const tick=()=>{const n=list.filter(e=>e.done).length;onProgress&&onProgress(n,list.length);if(n>=list.length||Date.now()-t0>ms)return res(n>=list.length);setTimeout(tick,50);};tick();});}
// the pictures a course's holes use (ground per course + everything shared), and the course picker's
const coursePictures=cid=>Object.keys(PICTURES).filter(n=>{const d=PICTURES[n];if(d.kind==='pic')return false;const c=C3.find(c=>n.startsWith(c+'-'));return !c||c===cid||/^tour/.test(cid);});
const MENU_PICTURES=['title-bg','logo',...C3.map(c=>c+'-card')];
Object.assign(exports,{PICTURES,has,url,picture,preloadMinigolf,readyMinigolf,coursePictures,MENU_PICTURES,version});
