// WHO WANTS TO BE A MILLIONAIRE (trivia-hardcore) art slots: the Regis-era US show (1999-2002) shot like the broadcast.
// Every picture is optional: assets/millionaire/<slot>.webp|png -> USER_PORTRAITS['wm:<slot>'] (tools/build.mjs); a missing
// one is drawn by the game. Brief docs/art-for-gpt/MILLIONAIRE-ART.md, templates: python3 tools/millionaire-templates.py.
//
// The look: the dark studio in the round, glass floor with the blue/purple glow, chrome arches and the moving light rig
// overhead, the two tall chrome hot-seat chairs facing each other with a monitor in front of each, the audience all around
// in the dark. Photoreal, like a still from the broadcast. Regis wears his famous monochrome look: dark suit with a shirt
// and tie in the SAME dark color. Contestants, the Fastest Finger ten, the family and the audience are HEADLESS: the game
// puts our characters' faces in the FACE circle, so the neck goes exactly under the circle in every pose.
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
// screen shapes for backdrops: wide (16:9 landscape), tall (9:16 phone), fold (open Galaxy Fold)
const SHAPES={wide:[1920,1080],tall:[1080,1920],fold:[1504,1670]};
// Backdrops (opaque). `cover` = how far down the screen the question graphic reaches up to (it covers the bottom part during
// questions); spots are fractions of the picture: floor = y of the floor line where the game stands/sits people, chairs =
// x of the two hot-seat chairs (L = Regis, R = contestant), desks = Fastest Finger desk spots [x,y,scale], seats = family/
// audience seat spots [x,y,scale], path = walk-on line [[x,y],[x,y]], rows = audience seat-back lines (y).
const BACKDROPS={
 'title-bg':{desc:'the attract/title screen: the empty studio from high above in the dark, a single beam down on the empty hot seats, logo light painted on the floor. Calm middle (the logo sits on top)',
  wide:{},tall:{},fold:{}},
 'set-wide':{desc:'THE CRANE SHOT: the whole set in the round from above the audience. Glass floor ring glowing blue, the two empty hot-seat chairs in the middle facing each other (side view to the camera), chrome arches, light rig, audience rows all around in the dark',
  wide:{cover:.64,floor:.6,chairs:[.455,.545],scale:.09},tall:{cover:.56,floor:.38,chairs:[.42,.58],scale:.06},fold:{cover:.6,floor:.44,chairs:[.43,.57],scale:.075}},
 'set-hotseat':{desc:'THE TWO-SHOT: the hot-seat stage seen from the side, chairs NOT painted (the game draws them), Regis\'s spot on the LEFT, the contestant\'s on the RIGHT, the two monitors on low stands between them facing each seat, glass floor glowing, audience in the dark behind, light rig above',
  wide:{cover:.64,floor:.88,chairs:[.3,.7],scale:.58},tall:{cover:.56,floor:.52,chairs:[.27,.73],scale:.27},fold:{cover:.6,floor:.6,chairs:[.28,.72],scale:.37}},
 'set-hotseat-hi':{desc:'the same two-shot for the BIG money ($64,000 and up): the house lights down, tight spotlights on the two seats only, everything else almost black, the floor glow deep blue-purple',
  wide:{cover:.64,floor:.88,chairs:[.3,.7],scale:.58},tall:{cover:.56,floor:.52,chairs:[.27,.73],scale:.27},fold:{cover:.6,floor:.6,chairs:[.28,.72],scale:.37}},
 'set-ff':{desc:'FASTEST FINGER: the raised curved riser at the edge of the set where the ten contestants sit, seen from the front; the desks are NOT painted (the game draws the ten desks with the people), a lit strip along the riser edge, the arches and audience behind',
  wide:{cover:1,floor:.74,desks:[[.07,.7,.62],[.17,.68,.6],[.27,.665,.58],[.37,.655,.57],[.46,.65,.56],[.54,.65,.56],[.63,.655,.57],[.73,.665,.58],[.83,.68,.6],[.93,.7,.62]]},
  tall:{cover:1,floor:.62,desks:[[.12,.42,.36],[.31,.41,.35],[.5,.405,.35],[.69,.41,.35],[.88,.42,.36],[.12,.6,.42],[.31,.59,.41],[.5,.585,.41],[.69,.59,.41],[.88,.6,.42]]},
  fold:{cover:1,floor:.66,desks:[[.1,.44,.38],[.3,.43,.37],[.5,.425,.37],[.7,.43,.37],[.9,.44,.38],[.1,.64,.44],[.3,.63,.43],[.5,.625,.43],[.7,.63,.43],[.9,.64,.44]]}},
 'set-walk':{desc:'THE WALK DOWN: the aisle/steps from the Fastest Finger riser down onto the glass stage, the hot seats in the background on the right; the winner walks in from the LEFT and Regis meets them on the RIGHT',
  wide:{cover:1,floor:.86,path:[[.08,.8],[.7,.88]],host:.82},tall:{cover:1,floor:.7,path:[[.1,.64],[.62,.72]],host:.8},fold:{cover:1,floor:.74,path:[[.1,.68],[.62,.76]],host:.8}},
 'set-family':{desc:'THE FAMILY: a front-row section of the audience close up, three EMPTY seats in a row (the contestant\'s companion sits in the middle), a low chrome rail in front at the bottom edge, other audience softly out of focus behind',
  wide:{cover:.64,floor:.92,seats:[[.3,.92,.5],[.5,.92,.5],[.7,.92,.5]],rail:.86},tall:{cover:.56,floor:.54,seats:[[.2,.54,.3],[.5,.54,.3],[.8,.54,.3]],rail:.5},fold:{cover:.6,floor:.62,seats:[[.22,.62,.36],[.5,.62,.36],[.78,.62,.36]],rail:.58}},
 'set-audience':{desc:'THE AUDIENCE: four rising rows of EMPTY studio seats seen from the stage, lit low with blue, the keypads on the armrests; the game seats our characters in them',
  wide:{cover:.64,rows:[.4,.55,.71,.88],seats:8,scale:[.2,.25,.31,.38]},tall:{cover:.56,rows:[.18,.28,.39,.51],seats:5,scale:[.1,.13,.16,.2]},fold:{cover:.6,rows:[.22,.33,.45,.58],seats:6,scale:[.12,.15,.19,.23]}},
 'cu-host-bg':{desc:'behind REGIS\'s close-up: the out-of-focus studio behind the host\'s chair (arches, lights, dark audience), bokeh, no people in focus',wide:{cover:.64},tall:{cover:.56},fold:{cover:.6}},
 'cu-con-bg':{desc:'behind the CONTESTANT\'s close-up: the out-of-focus studio from the other side (light rig, glowing floor edge, dark audience), bokeh',wide:{cover:.64},tall:{cover:.56},fold:{cover:.6}}};
// People. Canvas kinds: w,h, feet line (null = cut off below the frame), seat line (seated kinds), face circle [x,y,diameter]
// (headless kinds only; Regis keeps his own painted face). Facing: the direction the body faces.
const KINDS={
 hostSit:{w:768,h:1024,feet:1000,seat:600,face:null,facing:'right',desc:'Regis SEATED on the hot seat (the chair is drawn separately, under him), whole body, side-on, facing RIGHT toward the contestant'},
 hostCU:{w:1024,h:1024,feet:null,face:null,facing:'right',desc:'Regis CLOSE-UP, chest up, three-quarter view turned a little to the RIGHT, transparent around him'},
 hostStand:{w:640,h:1280,feet:1250,face:null,facing:'front',desc:'Regis STANDING, whole body'},
 conSit:{w:768,h:1024,feet:1000,seat:600,face:[400,190,190],facing:'left',desc:'contestant SEATED on the hot seat (chair drawn separately), side-on, facing LEFT toward Regis, HEADLESS'},
 conCU:{w:1024,h:1024,feet:null,face:[512,350,320],facing:'left',desc:'contestant CLOSE-UP, chest up, three-quarter turned a little to the LEFT, HEADLESS'},
 conStand:{w:640,h:1280,feet:1250,face:[320,175,150],facing:'right',desc:'contestant STANDING / walking, whole body, HEADLESS'},
 crowd:{w:2048,h:512,cells:8,feet:null,face:[128,110,92],desc:'a strip of 8 poses, 256 px apart, of ONE seated person from the waist up (below the waist is hidden by the desk/row in front), facing the camera, HEADLESS'}};
const HOST_SIT={neutral:'sitting upright, hands loosely together on his knee, listening',lean:'leaning toward the contestant, elbows on knees, eyebrows up: "Is that your FINAL answer?"',
 smile:'big warm smile, relaxed back in the chair',laugh:'throwing his head back laughing, hand on his knee',stare:'the long dramatic stare at the contestant before revealing the answer, dead serious',
 chin:'hand on his chin, thinking it over with the contestant',point:'pointing at the monitor in front of him',sad:'sympathetic wince, hand raised a little: "Oh, I\'m sorry"',clap:'clapping, delighted'};
const HOST_CU={neutral:'listening, a slight smile',final:'leaning in, eyebrows up, intense: "Is that your final answer?"',smile:'warm smile',laugh:'laughing',stare:'the dramatic poker-face stare',sad:'sorry, sympathetic',shout:'excited, mouth open: "You just won a MILLION DOLLARS!"'};
const HOST_STAND={welcome:'arms open wide welcoming the audience, facing the camera',walk1:'walking to the RIGHT, side-on, left foot forward',walk2:'walking to the RIGHT, side-on, right foot forward',
 point:'pointing out to the audience, facing the camera',clap:'clapping, facing the camera',shake:'turned to the LEFT, right hand out for a handshake',check:'turned a little to the LEFT holding up the left end of a giant check with both hands (the check is drawn separately, at chest height)',bye:'waving goodbye to the camera'};
const CON_SIT={neutral:'sitting upright, hands on knees, facing Regis',think:'hand on the chin, eyes on the monitor (thinking)',nervous:'hands clasped tight in front of the chest, tense shoulders',
 lean:'leaning in toward the monitor, elbows on knees',final:'pointing at the monitor: "Final answer"',happy:'fist pump, beaming',shock:'both hands on the head, stunned',sad:'slumped, head down, defeated',cheer:'both arms up in the air: won!'};
const CON_CU={neutral:'facing Regis, listening',think:'hand on the chin, thinking hard',nervous:'biting a knuckle, nervous',happy:'pumping a fist, delighted',shock:'hands to the cheeks, stunned',sad:'head down, crushed'};
const CON_STAND={walk1:'walking to the RIGHT, side-on, left foot forward',walk2:'walking to the RIGHT, side-on, feet passing',walk3:'walking to the RIGHT, right foot forward',walk4:'walking to the RIGHT, feet passing',
 wave:'waving to the audience, facing the camera',jump:'jumping with both arms up (just won Fastest Finger)',shake:'turned to the RIGHT, right hand out for a handshake',check:'turned a little to the RIGHT holding up the right end of a giant check (drawn separately)'};
const CROWD_POSES={ff:['sitting at the desk, hands on the keypad','typing fast on the keypad','thinking, finger raised over the keypad','looking up at the big screen','both arms up: WON!','slumped back: lost','clapping','hands over the mouth'],
 family:['sitting, smiling','clapping','hands over the mouth, nervous','cheering, arms up','sad, hand on the forehead','waving at the camera','praying hands, eyes shut','pointing at the stage, excited'],
 aud:['sitting, watching','clapping','voting on the armrest keypad','gasping, hand on the chest','laughing','cheering','leaning forward, tense','standing ovation (from the waist up)']};
const BODIES={a:'a man in a smart casual button-down shirt and slacks (1999 TV contestant)',b:'a woman in a smart blouse and trousers (1999 TV contestant)'};
const CROWDS={'ff-body-1':['ff','a man in a polo shirt'],'ff-body-2':['ff','a woman in a sweater'],'ff-body-3':['ff','a man in a sport coat'],'ff-body-4':['ff','a woman in a blazer'],
 'family-body-1':['family','a woman in a dressy top'],'family-body-2':['family','a man in a sweater'],'family-body-3':['family','a teenager in a hoodie'],
 'aud-body-1':['aud','a man in a flannel shirt'],'aud-body-2':['aud','a woman in a cardigan'],'aud-body-3':['aud','a man in a suit jacket'],'aud-body-4':['aud','a woman in a turtleneck']};
// Cut-out props and the on-screen graphics (transparent around them). win = the window the game fills with text/a face.
const PROPS={
 'hotseat-chair':{w:512,h:768,feet:740,seat:430,desc:'ONE empty hot-seat chair, side view, facing RIGHT: the tall chrome frame, the black seat and backrest, the foot ring; the game mirrors it for the other seat. Seat top on the seat line'},
 'ff-desk':{w:512,h:384,desc:'ONE Fastest Finger desk seen from the front: the curved console with its small monitor and keypad facing the player, lit edge; the person sits behind it (the desk covers them below the chest)'},
 'aud-seatrow':{w:1920,h:220,desc:'a row of EMPTY studio seat BACKS seen from behind (the row in front), tiles side to side, dark with chrome edges; the game draws it over each audience row'},
 logo:{w:1400,h:1400,desc:'the show logo: WHO WANTS TO BE A MILLIONAIRE in the classic circular badge with the gold lettering and the blue/purple swirl'},
 'q-frame':{w:1800,h:300,win:[150,40,1500,220],desc:'the long QUESTION lozenge: the dark blue panel with the pointed ends and the silver/gold rim, a thin line running out of both ends; the window is left plain (the game writes the question there)'},
 'a-frame':{w:900,h:150,win:[110,25,700,100],desc:'one ANSWER lozenge, the same style, plain dark blue, the game writes "A: answer"'},
 'a-frame-sel':{w:900,h:150,win:[110,25,700,100],desc:'the answer lozenge LOCKED IN: orange/amber'},
 'a-frame-right':{w:900,h:150,win:[110,25,700,100],desc:'the answer lozenge when it is RIGHT: bright green'},
 'money-tree':{w:620,h:1240,win:[60,60,500,1120],desc:'the MONEY TREE panel: dark blue glassy panel, 15 rows (the game writes the amounts and lights the row), the three lifeline ovals at the top are drawn separately'},
 'tree-row':{w:500,h:72,desc:'the highlight bar for the current row of the money tree: the orange lozenge'},
 'life-fifty':{w:300,h:200,desc:'the 50:50 lifeline oval (blue oval, white 50:50)'},'life-fifty-used':{w:300,h:200,desc:'50:50 used: the same oval with a red X over it'},
 'life-audience':{w:300,h:200,desc:'the ASK THE AUDIENCE lifeline oval (people icon)'},'life-audience-used':{w:300,h:200,desc:'ask the audience used: red X'},
 'life-phone':{w:300,h:200,desc:'the PHONE A FRIEND lifeline oval (old phone receiver icon)'},'life-phone-used':{w:300,h:200,desc:'phone a friend used: red X'},
 'phone-screen':{w:1200,h:900,win:[420,220,360,360],desc:'the PHONE A FRIEND screen: the 30-second clock ring (the game sweeps it), the phone-a-friend badge, a round window for the friend\'s face (the game puts our character there) and a name bar under it'},
 'aud-chart':{w:1200,h:900,win:[150,120,900,620],desc:'the ASK THE AUDIENCE result panel: four empty columns A B C D (the game grows the bars and writes the percentages)'},
 check:{w:1800,h:760,win:[300,330,1300,170],desc:'the giant novelty CHECK: "Pay to the order of" line and a big AMOUNT box left plain (the game writes the name and amount), the show logo in the corner'}};
const SLOTS={};
for(const [k,b] of Object.entries(BACKDROPS))for(const sh of Object.keys(SHAPES)){const n=sh==='wide'?k:`${k}-${sh}`;SLOTS[n]={type:'bg',w:SHAPES[sh][0],h:SHAPES[sh][1],shape:sh,base:k,spots:b[sh],desc:b.desc};}
// a few poses move the head: their face circle is moved with it
const FACE_POSE={'conSit:lean':[330,250,190],'conSit:sad':[385,240,190],'conCU:sad':[512,400,320],'conStand:jump':[320,150,150]};
const person=(n,kind,pose,desc)=>{SLOTS[n]={type:'person',kind,pose,...KINDS[kind],face:FACE_POSE[kind+':'+pose]||KINDS[kind].face,desc:desc||KINDS[kind].desc};};
for(const [p,d] of Object.entries(HOST_SIT))person('host-sit-'+p,'hostSit',p,d);
for(const [p,d] of Object.entries(HOST_CU))person('host-cu-'+p,'hostCU',p,d);
for(const [p,d] of Object.entries(HOST_STAND))person('host-stand-'+p,'hostStand',p,d);
for(const b of Object.keys(BODIES)){for(const [p,d] of Object.entries(CON_SIT))person(`con-${b}-sit-${p}`,'conSit',p,d);for(const [p,d] of Object.entries(CON_CU))person(`con-${b}-cu-${p}`,'conCU',p,d);for(const [p,d] of Object.entries(CON_STAND))person(`con-${b}-stand-${p}`,'conStand',p,d);}
for(const [n,[group,who]] of Object.entries(CROWDS))SLOTS[n]={type:'strip',kind:'crowd',group,who,poses:CROWD_POSES[group],...KINDS.crowd};
for(const [n,p] of Object.entries(PROPS))SLOTS[n]={type:'prop',...p};
// made here, not by GPT: his walking cycle out of host-stand-walk1 (tools/millionaire/regis-walk.py)
const MADE=['host-walk'];
// Tiers for GPT (what makes the show work first). Everything else = tier 3.
const TIER1=['set-hotseat','set-hotseat-tall','set-hotseat-fold','hotseat-chair','host-sit-neutral','host-sit-lean','host-sit-smile','host-sit-stare','host-cu-neutral','host-cu-final','host-cu-smile',
 'con-a-sit-neutral','con-a-sit-think','con-a-sit-happy','con-a-sit-sad','con-b-sit-neutral','con-b-sit-think','con-b-sit-happy','con-b-sit-sad','logo','q-frame','a-frame','a-frame-sel','a-frame-right','money-tree','tree-row',
 'life-fifty','life-fifty-used','life-audience','life-audience-used','life-phone','life-phone-used','cu-host-bg','cu-host-bg-tall','cu-host-bg-fold','cu-con-bg','cu-con-bg-tall','cu-con-bg-fold','con-a-cu-neutral','con-b-cu-neutral'];
const TIER2=['set-wide','set-wide-tall','set-wide-fold','set-ff','set-ff-tall','set-ff-fold','ff-desk','ff-body-1','ff-body-2','ff-body-3','ff-body-4','set-walk','set-walk-tall','set-walk-fold',
 'con-a-stand-walk1','con-a-stand-walk2','con-a-stand-walk3','con-a-stand-walk4','con-b-stand-walk1','con-b-stand-walk2','con-b-stand-walk3','con-b-stand-walk4','host-stand-shake','con-a-stand-shake','con-b-stand-shake',
 'set-family','set-family-tall','set-family-fold','family-body-1','family-body-2','family-body-3','set-audience','set-audience-tall','set-audience-fold','aud-body-1','aud-body-2','aud-body-3','aud-body-4','aud-seatrow',
 'phone-screen','aud-chart','check','host-stand-check','con-a-stand-check','con-b-stand-check','host-stand-welcome'];
const tierOf=n=>TIER1.includes(n)?1:TIER2.includes(n)?2:3;
const SLOT_NAMES=Object.keys(SLOTS);
const imgs=new Map();
function picture(name){const url=USER['wm:'+name];if(!url||typeof Image==='undefined')return null;let r=imgs.get(name);if(!r){const im=new Image();r={im,ok:false};im.onload=()=>{r.ok=true;};im.src=url;imgs.set(name,r);}return r.ok?r.im:null;}
const has=name=>!!USER['wm:'+name];
const urlOf=name=>USER['wm:'+name]||null;
// the backdrop for this screen: its own shape first, then the nearest one
function backdrop(base,W,H){const a=W/H,sh=a<.78?'tall':a>1.3?'wide':'fold',order={tall:['tall','fold','wide'],fold:['fold','wide','tall'],wide:['wide','fold','tall']}[sh];
 for(const s of order){const n=s==='wide'?base:`${base}-${s}`;const im=picture(n);if(im)return {im,slot:SLOTS[n],shape:s};}return {im:null,slot:SLOTS[sh==='wide'?base:`${base}-${sh}`],shape:sh};}
function ready(names=[...SLOT_NAMES,...MADE],ms=4000){names=require('src/bgShape.js').forShape([...names].filter(n=>has(n)));for(const n of names)if(has(n))picture(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(names.every(n=>!has(n)||imgs.get(n)?.ok)||Date.now()-t0>ms)return r();setTimeout(go,60);};go();});}
Object.assign(exports,{SLOTS,SLOT_NAMES,SHAPES,BACKDROPS,KINDS,BODIES,CROWDS,PROPS,HOST_SIT,HOST_CU,HOST_STAND,CON_SIT,CON_CU,CON_STAND,CROWD_POSES,TIER1,TIER2,tierOf,picture,has,urlOf,backdrop,ready});
