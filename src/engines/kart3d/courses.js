// The kart courses: five cups of four. Every new one is our own layout, name and look, after a kind of film (time-travel comedy, creature feature, heist, ...). A course is drawn on a
// map: `plan` = its corners [x, z, radius, corner options], `e` = what stands on the way from corner to corner (track.js planPieces).
// F = the straight that takes what is left. Forks: the road is two roads for a while (L / R: lift, shift, ramps, gaps, open edges to
// drop from, their own boxes, pads, coins and hazards). Check a new course with node tests/kart-track.mjs <id> (closes, overlaps, bot laps).
const T=require("src/engines/kart3d/track.js");
const D=180/Math.PI,B=[-54,-18,18,54],B2=[-20,20];
const S=(len,o={})=>({len,...o}),F=(o={})=>({fill:true,len:0,...o});
const hill=(len,dy,o={},o2={})=>[{len:len/2,pitch:2*dy/len*D,...o},{len:len/2,pitch:0,...o2}];
// a kicker and the hole behind it (450); a big glider jump (350 + len)
const jump=(gap=220,o={})=>[S(110,{pitch:11,surf:'ramp',rail:0,lip:{kick:o.kick||44}}),S(gap,{pitch:-5,gap:true}),S(110,{pitch:0,rail:3,...o.land})];
// where a glider that left at normal speed is after `x` units, and the dive that brings the far road up under it
const fly=x=>{const t=x/345;return t<.67?126*t-94*t*t:42-56*Math.min(t-.67,.93)**2-Math.max(0,t-1.6)*105;};
const glide=(len=600,o={})=>{const dive=15-2*Math.atan((fly(len)-16)/len)*D,mid=.45*len,e=.45*.45*(3-.9);return [S(130,{pitch:15,surf:'glide',rail:0,lip:{kick:40,glide:true}}),S(len,{pitch:-dive,gap:true,ring:.45,ringH:Math.max(0,fly(mid)-mid*Math.tan((15-(15+dive)*.17)/D))+8}),S(220,{pitch:0,rail:3,...o.land})];};
const loop=(r=170,side=1)=>[S(110,{glue:true,pads:[[.5,0]]}),{loop:true,r,shift:side*200,glue:true,coins:[[.15,.85,0]]},S(110,{glue:true})];
const screw=(len=860,side=1)=>[S(70,{glue:true,pads:[[.5,0]]}),S(len,{roll:side*360,glue:true,coins:[[.15,.85,-26]],ring:.5}),S(70,{glue:true})];
const grid=(o={})=>S(360,{boxes:[[.9,B]],...o}),box=(len=150)=>S(len,{boxes:[[.5,B]]});
const C=(id,name,vibe,theme,cup,def)=>({id,name,vibe,theme,cup,build:()=>{const q=T.planPieces(def.plan,def.e,def.k||1,def.y);return T.buildCourse({half:84,rail:3,startS:80,...def,id,name,theme,...q});}});
const COURSES=[
// ------------------------------------------------ Matinee Cup
C('clock-tower-avenue','Clock Tower Avenue','Small-town time trouble','town',0,{offroad:34,
 plan:[[0,0,300],[1900,0,300,{coins:[[.1,.9,30]]}],[1900,1100,280],[2950,1100,300],[3400,2300,320,{coins:[[.1,.9,-24]]}],[1700,2750,320],[900,1900,280],[0,2350,300],[-950,1400,320],[-500,600,280]],
 y:[0,0,40,40,150,20,0,30,60,20],
 e:[[grid(),F(),S(200,{haz:[[.5,'train',{ph:0}]]}),S(200)],
  // Main Street forks: up over the mall overpass, or down past the shops
  [S(200,{fork:{L:{lift:[[.3,120],[.72,120]],pads:[[.32,0],[.6,0]],coins:[[.4,.62,0]],open:[[.36,.68]]},R:{shift:[[.36,-30],[.68,-30]],boxes:[[.45,B2]],haz:[[.3,'scooter',{ph:0}],[.62,'scooter',{ph:1.6}]],pads:[[.8,0]]}}}),F()],[F({join:true})],
  [box(),F(),jump(220)],
  // over the ravine by the unfinished bridge
  [S(120,{pads:[[.5,0]]}),glide(560),box(),F()],
  [F({coins:[[.1,.9,0]]})],[F({haz:[[.5,'train',{ph:3}]]})],[F()],[F({pads:[[.5,-30],[.5,30]]})],[F({coins:[[.1,.9,0]]})]]}),
C('shark-fin-pier','Shark Fin Pier','Summer beach thriller','pier',0,{offroad:30,rail:3,
 plan:[[0,0,300],[1800,0,320,{coins:[[.1,.9,-20]]}],[2500,750,300],[3700,500,300],[4100,1550,320],[2900,2150,300],[2100,1600,280],[1250,2350,300],[100,2150,300],[-750,1100,320]],
 y:[0,0,0,0,10,20,40,90,150,20],
 e:[[grid(),hill(360,28,{coins:[[.2,.9,0]]},{rail:0}),F({rail:0,haz:[[.5,'shark',{ph:0}]]})],[F({off:0})],
  // out on the pier: the boardwalk on top, the wet sand below it
  [S(200,{off:0,fork:{L:{lift:[[.24,96],[.78,96]],boxes:[[.4,B2]],pads:[[.25,0],[.55,0]],haz:[[.62,'barrel',{ph:0}]],open:[[.35,.7]]},R:{lift:[[.3,-24],[.7,-24]],shift:[[.35,-30],[.7,-30]],coins:[[.25,.75,0]],haz:[[.35,'crab',{ph:0}],[.55,'shark',{ph:1.2}],[.7,'crab',{ph:2}]],pads:[[.85,0]]}}}),F()],[F({join:true})],
  [box(),jump(230),F()],[F({haz:[[.5,'barrel',{ph:1}]]})],[F({off:0,haz:[[.6,'shark',{ph:2}]]})],
  [F({pads:[[.5,0]]})],[glide(440),box(),F()],[F({haz:[[.4,'crab',{ph:1}]]})]]}),
C('sugar-works','Sugar Works','A candy factory tour gone wrong','candy',0,{
 plan:[[0,0,300],[1900,0,300],[3300,1500,320],[4500,1500,300,{coins:[[.1,.9,-24]]}],[4500,100,300],[3300,100,300],[1500,1700,320],[300,1700,300],[-700,1200,300,{coins:[[.1,.9,24]]}],[-700,200,260]],k:.93,
 y:[0,0,0,30,90,190,190,40,60,20],
 e:[[grid(),F({haz:[[.35,'gum',{d:-34}],[.6,'gum',{d:30}],[.85,'gum',{d:0}]]}),S(100)],[box(),F(),S(200),S(300)],[jump(220),F()],[F({haz:[[.4,'piston',{d:-34,ph:0}],[.7,'piston',{d:34,ph:1.6}]]})],
  [F()],
  // the two pipes over the factory floor cross each other
  [S(200,{fork:{L:{lift:[[.22,60],[.86,60]],shift:[[.28,-40],[.52,230],[.78,-40]],pads:[[.25,0],[.66,0]],coins:[[.3,.7,0]]},R:{shift:[[.28,40],[.52,-190],[.78,40]],lift:[[.26,-44],[.82,-44]],boxes:[[.5,B2]],haz:[[.36,'gum',{d:-16}],[.45,'gum',{d:18}],[.64,'gum',{d:0}]]}}}),F(),S(100,{join:true}),S(120)],
  [glide(500)],[box(),F()],[F()],[F({coins:[[.1,.9,0]]})]]}),
C('patchwork-lane','Patchwork Lane','Storybook storm country','oz',0,{offroad:46,
 plan:[[0,0,320],[2200,0,340],[3000,900,320,{coins:[[.1,.9,-20]]}],[2300,1750,300],[1250,1300,300],[500,1950,280],[950,2800,320],[-300,3150,320],[-1250,2200,320],[-900,900,320]],
 y:[0,0,30,40,20,40,110,190,60,20],
 e:[[grid(),hill(360,60),hill(360,-40,{coins:[[.1,.9,14]]}),F()],[F({haz:[[.5,'twister',{ph:0}]]})],[jump(210),F()],
  // the haunted forest below, the rainbow bridge above
  [S(200,{fork:{L:{lift:[[.32,150],[.68,150]],coins:[[.15,.85,0]],pads:[[.12,0]],open:[[.42,.64]]},R:{shift:[[.35,-34],[.65,-34]],haz:[[.3,'barrel',{ph:0}],[.5,'barrel',{ph:1.4}]],boxes:[[.4,B2]],pads:[[.7,0],[.85,0]]}}}),F()],[F({join:true})],
  [box(),F()],[F()],[S(60,{pads:[[.5,0]]}),glide(500)],[box(),F({haz:[[.6,'twister',{ph:2}]]})],[F({haz:[[.5,'gum',{d:0}]],pads:[[.8,-30],[.8,30]]})]]}),
// ------------------------------------------------ Thriller Cup
C('high-rise-heights','High-Rise Heights','Skyscraper night shift','tower',1,{
 plan:[[0,0,250],[1900,0,250],[1900,1000,240],[3000,1000,250],[3000,-500,250],[4300,-500,260,{wall:1}],[4300,2100,280],[2500,2100,240],[2500,3000,250],[700,3000,260],[700,1900,240],[-700,1900,250],[-700,0,250]],k:.86,
 y:[0,0,20,20,60,120,220,210,190,60,40,60,20],
 e:[[grid(),jump(220),F()],[F()],[box(),F()],
  // through the offices, or round the outside on the window washers' rig
  [S(150,{fork:{L:{shift:[[.25,-110],[.75,-110]],lift:[[.3,40],[.7,40]],pads:[[.28,0],[.5,0],[.72,0]],coins:[[.3,.7,0]]},R:{haz:[[.35,'blast',{ph:0}],[.55,'blast',{ph:1.2}],[.7,'blast',{ph:2.4}]],boxes:[[.45,B2]],shift:[[.3,60],[.7,60]]}}}),F()],[F({join:true}),S(60,{glue:true})],
  [S(60,{glue:true,pads:[[.5,0]]}),box(),jump(240),F()],[screw(820,-1),F()],[F({pads:[[.5,0]]})],[glide(560),F()],[F({haz:[[.35,'blast',{ph:.6}],[.7,'blast',{ph:2}]]})],[F({coins:[[.1,.9,0]]})],[box(),F({haz:[[.5,'blast',{ph:1}]]})],[F()]]}),
C('dino-rapids','Dino Rapids','Lost-world safari','jungle',1,{offroad:40,
 plan:[[0,0,320],[1700,-250,320],[2650,550,300],[3900,150,320,{coins:[[.1,.9,24]]}],[4350,1400,320],[3300,2150,320],[2300,1500,300],[1200,2500,320],[-250,2250,300],[-900,1100,320]],
 y:[0,10,20,60,110,170,190,40,20,30],
 e:[[grid(),F({haz:[[.5,'raptor',{ph:0}]]})],[F({haz:[[.6,'foot',{d:-30,ph:0}]]})],
  // treetop walkway or river bed
  [S(200,{fork:{L:{lift:[[.25,116],[.8,116]],boxes:[[.45,B2]],pads:[[.24,0],[.55,0]],open:[[.35,.68]]},R:{lift:[[.25,-46],[.75,-46]],shift:[[.35,-34],[.7,-34]],coins:[[.25,.75,0]],haz:[[.4,'raptor',{ph:.8}],[.6,'raptor',{ph:2.2}]],pads:[[.8,0]]}}}),F()],[F({join:true})],
  [box(),F()],[F({haz:[[.35,'foot',{d:26,ph:1}],[.7,'foot',{d:-26,ph:2.4}]]})],[S(50,{pads:[[.5,0]]}),glide(560),F()],
  [box(),jump(230),F()],[F()],[F({haz:[[.5,'raptor',{ph:3}]]})]]}),
C('rust-canyon','Rust Canyon','Wasteland road war','canyon',1,{offroad:50,
 plan:[[0,0,340],[2700,0,340],[3500,1000,320,{coins:[[.1,.9,-24]]}],[2350,1750,320],[3200,2600,320],[1700,3200,340],[300,2500,320],[1000,1500,300],[-1300,1000,320]],
 y:[0,20,-20,10,0,40,120,200,50],
 e:[[grid(),F({haz:[[.25,'jet',{d:-46,ph:0}],[.25,'jet',{d:46,ph:0}],[.6,'jet',{d:0,ph:1.4}]]}),jump(260,{kick:52}),S(120)],[hill(380,-60),F({boxes:[[.5,B]]})],[F({haz:[[.5,'rock',{ph:0}]]})],[F({coins:[[.1,.9,0]]})],
  // the ridge or the gorge
  [S(200,{fork:{L:{lift:[[.24,40],[.76,40]],haz:[[.3,'rock',{ph:0}],[.62,'jet',{d:0,ph:1}]],boxes:[[.42,B2]],shift:[[.32,34],[.7,34]],pads:[[.8,0]]},R:{lift:[[.24,170],[.76,170]],pads:[[.2,0],[.45,0]],coins:[[.3,.7,0]],open:[[.32,.7]]}}}),F()],[F({join:true})],
  [box(),F()],[S(60),glide(640),F()],[F({haz:[[.6,'jet',{d:-30,ph:0}],[.6,'jet',{d:30,ph:1.2}]]})]]}),
C('runaway-mine','Runaway Mine','Treasure hunter serial','mine',1,{
 plan:[[-900,0,280],[2500,0,290,{roll:14}],[2500,1950,290],[500,1950,270],[500,980,250],[1550,980,260,{coins:[[.1,.9,20]]}],[1550,-1050,290],[-900,-1050,290]],k:.95,
 y:[0,-60,-90,-60,20,160,230,60],
 e:[[grid(),F({haz:[[.7,'rock',{ph:0}]]}),jump(230)],
  // two mine tracks, one over the lava, that cross twice
  [S(150,{fork:{L:{lift:[[.2,100],[.5,140],[.8,100]],shift:[[.25,-60],[.5,230],[.75,-60]],pads:[[.2,0],[.5,0],[.74,0]],coins:[[.25,.75,0]]},R:{shift:[[.25,60],[.5,-190],[.75,60]],boxes:[[.4,B2]],haz:[[.3,'piston',{d:0,ph:0}]]}}}),F({join:true})],
  [box(),F(),S(100)],[F({haz:[[.5,'piston',{d:-34,ph:0}]]})],[F({coins:[[.1,.9,0]]})],[F({boxes:[[.5,B]]})],[glide(560),screw(660,1),F()],[F()]]}),
// ------------------------------------------------ Midnight Cup
C('snowbound-maze','Snowbound Maze','Haunted hotel in winter','maze',2,{
 plan:[[0,0,220],[1400,0,210],[1400,800,210],[2300,800,210,{coins:[[.1,.9,20]]}],[2300,-300,230],[3900,-300,230],[3900,1700,230],[2900,1700,210],[2900,2600,220],[1300,2600,220],[1300,1700,210],[0,1700,210],[0,2700,220],[-1100,2700,230],[-1100,0,230]],k:.84,
 y:[0,0,20,20,40,60,40,20,30,60,100,140,170,180,40],
 e:[[grid(),F({coins:[[.2,.8,0]]})],[F()],[F({haz:[[.5,'axe',{ph:.5}]]})],[box(),F()],
  // the maze: pick a hedge row, twice
  [S(120,{fork:{L:{shift:[[.25,-120],[.6,-170],[.8,-60]],pads:[[.2,0],[.45,0]],boxes:[[.6,B2]]},R:{shift:[[.25,120],[.6,60],[.8,120]],coins:[[.2,.8,0]],haz:[[.4,'axe',{ph:0}],[.65,'axe',{ph:1.1}]],pads:[[.8,0]]}}}),F({join:true})],
  [box(),jump(230),F({haz:[[.6,'snowcat',{ph:2}]]})],[F({coins:[[.1,.9,0]]})],[F({haz:[[.5,'axe',{ph:.2}]]})],
  [S(120,{fork:{L:{lift:[[.3,96],[.7,96]],pads:[[.25,0]],coins:[[.3,.7,0]],open:[[.36,.66]]},R:{shift:[[.36,-30],[.66,-30]],haz:[[.35,'axe',{ph:.3}],[.6,'axe',{ph:1.4}]],boxes:[[.5,B2]],pads:[[.82,0]]}}}),F({join:true})],
  [F({boxes:[[.5,B]]})],[F()],[F({pads:[[.6,0]]})],[F()],[S(60),glide(560),box(),F({haz:[[.5,'snowcat',{ph:0}]]})],[F({coins:[[.1,.9,0]]})]]}),
C('boiler-nightmare','Boiler Nightmare','Midnight dream slasher','boiler',2,{
 plan:[[0,0,260],[2000,0,260,{roll:12}],[2000,1200,260],[3300,1200,260],[3900,300,260,{wall:1}],[4500,1300,280],[3900,2600,280],[2500,2300,260],[1500,3050,260],[100,2850,260],[800,1250,250],[-600,1000,260]],k:.96,
 y:[0,-60,-80,-60,20,60,80,120,180,200,70,30],
 e:[[grid(),F({haz:[[.3,'jet',{d:-40,ph:0}],[.55,'jet',{d:40,ph:.9}],[.8,'jet',{d:-10,ph:1.8}]]})],[F()],[box(),F({haz:[[.6,'firebar',{d:0,ph:0,len:58}]]})],[F(),S(60,{glue:true})],[S(60,{glue:true}),box(),F()],
  [S(150,{fork:{L:{lift:[[.24,-40],[.86,-40]],shift:[[.28,-40],[.52,190],[.78,-40]],haz:[[.35,'piston',{d:-10,ph:0}],[.55,'piston',{d:10,ph:1.3}]],boxes:[[.45,B2]],pads:[[.78,0]]},R:{lift:[[.22,96],[.86,96]],haz:[[.4,'jet',{d:0,ph:0}]],pads:[[.28,0],[.6,0]],coins:[[.3,.7,0]],shift:[[.28,40],[.52,-220],[.78,40]]}}}),F()],[F({join:true})],
  [box(),F()],[box(100),F()],[S(30,{pads:[[.5,0]]}),glide(480),F()],[F({haz:[[.3,'piston',{d:-36,ph:0}],[.6,'piston',{d:36,ph:1.4}]]})],[F({coins:[[.1,.9,0]]})]]}),
C('ghost-block','Ghost Block','Big-city ghost comedy','gozer',2,{
 plan:[[0,0,280],[2000,0,280,{coins:[[.1,.9,-24]]}],[2000,1000,270],[3100,1000,280],[3100,-300,280],[4400,-300,290,{wall:1}],[4400,2300,290],[2600,2300,270],[2600,3200,280],[400,3200,280],[400,2000,270],[-900,2000,280],[-900,0,280]],k:.84,
 y:[0,0,0,10,40,120,240,90,60,40,30,30,10],
 e:[[grid(),F({haz:[[.5,'ghost',{ph:0}]]})],[F({haz:[[.55,'duck',{d:0,ph:0}]]})],[box(),F()],[F({pads:[[.5,0]]})],[F(),S(60,{glue:true})],
  // up the tower to the temple and off the top
  [S(60,{glue:true}),box(),F({haz:[[.6,'ghost',{ph:1}]]})],[S(40,{pads:[[.5,0]]}),glide(520),F()],[F({coins:[[.1,.9,0]]})],
  // the avenue, or the elevated line above it
  [S(120,{fork:{L:{lift:[[.24,130],[.76,130]],pads:[[.25,0],[.62,0]],coins:[[.3,.7,0]],open:[[.36,.68]]},R:{haz:[[.32,'ghost',{ph:.6}],[.5,'duck',{d:0,ph:1.4}],[.7,'ghost',{ph:2.2}]],boxes:[[.42,B2]],shift:[[.36,-30],[.68,-30]],pads:[[.83,0]]}}}),F({join:true})],
  [box(),F()],[F({haz:[[.5,'duck',{d:-20,ph:2.4}]]})],[jump(220),F()],[F({haz:[[.5,'ghost',{ph:2}]]})]]}),
C('lantern-lake','Lantern Lake Loop','Summer camp scare','camp',2,{offroad:42,
 plan:[[0,0,300],[1600,0,300,{coins:[[.1,.9,-20]]}],[2300,-900,300],[3500,-700,320],[3900,500,300],[3200,1500,320],[3700,2500,300],[2300,2900,320],[1100,2300,300],[200,2900,300],[-900,2300,320],[-800,900,300]],
 y:[0,0,20,50,30,20,10,10,70,150,30,20],
 e:[[grid(),F({haz:[[.6,'axe',{ph:0}]]})],[F({coins:[[.1,.9,0]]})],[hill(300,50),F()],[box(),F({haz:[[.6,'barrel',{ph:0}]]})],[F({pads:[[.5,0]]})],[F({boxes:[[.5,B]]})],
  // over the lake on the docks (mind the hole), or round the shore
  [S(120,{fork:{L:{shift:[[.3,-60],[.7,-60]],ramp:[.42,56],gap:[[.424,.5]],pads:[[.32,0],[.62,0]],coins:[[.1,.36,0]],lift:[[.42,26],[.5,0]]},R:{shift:[[.3,170],[.7,170]],haz:[[.35,'axe',{ph:.4}],[.6,'axe',{ph:1.5}]],boxes:[[.45,B2]],pads:[[.75,0],[.88,0]]}}}),F()],[F({join:true})],
  [F()],[glide(470),F()],[box(),jump(230),F()],[F({haz:[[.6,'axe',{ph:1}]]})]]}),
// ------------------------------------------------ Cosmic Cup
C('neon-circuit','Neon Circuit','Inside the computer','grid',3,{
 plan:[[0,0,240],[2100,0,240],[2100,900,240],[3100,900,240],[3100,-700,240],[4500,-700,260,{wall:1}],[4500,1900,260],[3300,1900,240],[3300,3000,250],[300,3000,250],[300,1700,240],[-900,1700,240],[-900,0,240]],k:.87,
 y:[0,0,20,40,80,190,60,40,40,60,60,40,20],
 e:[[grid(),F({haz:[[.6,'cycle',{ph:0}]]}),loop(170,1)],[F({pads:[[.5,-30],[.5,30]]})],[box(),F({coins:[[.1,.9,0]]})],[F({haz:[[.35,'cycle',{ph:1}],[.75,'cycle',{ph:2.6}]]})],[box(),F(),S(60,{glue:true})],
  [S(60,{glue:true}),F(),glide(680)],[box(),F()],[jump(200,{kick:50}),F()],
  [S(140,{fork:{L:{lift:[[.2,120],[.5,200],[.8,120]],shift:[[.3,-60],[.5,240],[.7,-60]],pads:[[.2,0],[.5,0],[.8,0]],coins:[[.3,.7,0]]},R:{shift:[[.3,60],[.5,-200],[.7,60]],haz:[[.35,'cycle',{ph:.5}],[.66,'cycle',{ph:2}]],boxes:[[.5,B2]]}}}),F({join:true}),S(200)],
  [box(),F()],[F({coins:[[.1,.9,0]]})],[F({haz:[[.6,'cycle',{ph:1.4}]]})],[F()]]}),
C('orbit-ring','Orbit Ring','Deep-space voyage','space',3,{
 plan:[[0,0,300],[2200,0,300,{coins:[[.1,.9,-24]]}],[3000,900,300],[4300,600,300],[4900,1900,320],[3600,2700,300],[2300,2100,300],[1000,2800,320],[-500,2400,310,{wall:1}],[-900,900,300]],
 y:[0,40,130,10,0,20,60,100,120,50],
 e:[[grid(),F(),S(100,{glue:true}),{loop:true,r:230,shift:210,glue:true,coins:[[.1,.9,0]],pads:[[.3,0],[.7,0]]},S(110,{glue:true}),S(60)],[F({boxes:[[.5,B]]})],[S(40,{pads:[[.5,0]]}),glide(470,{dive:9}),F()],
  [S(150,{fork:{L:{lift:[[.25,150],[.75,150]],pads:[[.22,0],[.5,0],[.78,0]],open:[[.35,.68]]},R:{lift:[[.3,-60],[.7,-60]],shift:[[.35,-40],[.68,-40]],coins:[[.2,.8,0]],boxes:[[.45,B2]],haz:[[.35,'gum',{d:-14}],[.6,'gum',{d:14}]]}}}),F()],[F({join:true})],
  [box(),jump(290,{kick:58}),F()],[screw(900,-1),F()],[box(),F({haz:[[.35,'jet',{d:-40,ph:0}],[.7,'jet',{d:40,ph:1.2}]]}),S(60,{glue:true})],[S(60,{glue:true}),F()],[F({coins:[[.1,.9,0]]})]]}),
C('balloon-falls','Balloon Falls','Sky-high adventure','tepui',3,{offroad:36,
 plan:[[0,0,320],[1700,0,320],[2500,-900,320,{coins:[[.1,.9,20]]}],[3700,-700,320],[4300,600,320],[3300,1500,320],[3700,2700,320],[2200,3000,320],[1300,2000,320],[0,2500,320],[-1000,1300,330]],
 y:[0,20,90,190,40,20,20,40,90,170,30],
 e:[[grid(),hill(340,50,{coins:[[.1,.9,0]]}),F()],[F({haz:[[.5,'bird',{ph:0}]]})],[F({boxes:[[.6,B]]})],[S(40,{pads:[[.5,0]]}),glide(560,{dive:9}),F()],[F({haz:[[.5,'bird',{ph:1}]]})],
  // the balloon bridge or the cave behind the falls
  [S(150,{fork:{L:{lift:[[.3,-50],[.7,-50]],shift:[[.34,36],[.66,36]],boxes:[[.45,B2]],haz:[[.35,'bird',{ph:.4}],[.62,'bird',{ph:1.7}]],pads:[[.8,0]]},R:{lift:[[.5,190]],coins:[[.15,.85,0]],pads:[[.14,0]],open:[[.34,.66]]}}}),F()],[F({join:true})],
  [box(),jump(250,{kick:52}),F()],[F()],[glide(600),F({boxes:[[.5,B]]})],[F({haz:[[.6,'bird',{ph:2}]]})]]}),
C('jackpot-strip','Jackpot Strip','Desert road trip','vegas',3,{
 plan:[[0,0,280],[2400,0,280,{coins:[[.1,.9,-24]]}],[2400,900,270],[3500,900,280],[4200,-100,280],[5000,900,290],[4600,2300,300],[3000,2300,280],[2300,3100,290],[700,2900,280],[700,1800,270],[-1300,1800,290],[-1300,0,290]],k:.86,
 y:[0,0,10,20,50,40,30,30,70,130,190,40,10],
 e:[[grid(),F({haz:[[.35,'dice',{ph:0}]],pads:[[.7,0]]}),loop(175,1)],[F()],[F({haz:[[.35,'gum',{d:-30}],[.35,'gum',{d:30}],[.75,'gum',{d:0}]]})],[box(),F()],[jump(240),F()],[F({haz:[[.6,'dice',{ph:1}]]})],
  // casino floor or roller coaster
  [S(120,{fork:{L:{haz:[[.32,'roulette',{ph:0}],[.62,'roulette',{ph:1.5}]],boxes:[[.47,B2]],pads:[[.82,0]],shift:[[.5,-90]]},R:{lift:[[.25,120],[.5,30],[.75,140]],pads:[[.08,0],[.5,0]],coins:[[.1,.9,0]],shift:[[.5,90]]}}}),F()],[F({join:true})],
  [box(),screw(620,1),F()],[F()],[S(60,{pads:[[.5,0]]}),glide(600),F()],[box(),F({haz:[[.6,'dice',{ph:2.6}]]})],[F({coins:[[.1,.9,18]]})]]}),
// ------------------------------------------------ Classic Cup
...T.CLASSIC.map(c=>({...c,theme:c.id==='rainbow-road'?'rainbow':c.id==='moo-moo-meadows'?'meadow':c.id==='cheep-cheep-beach'?'beach':'castle',cup:4,vibe:{'rainbow-road':'Disco in the void','moo-moo-meadows':'Down on the farm','cheep-cheep-beach':'Tide in, tide out','bowsers-castle':'Lava and bad manners'}[c.id]}))
];
const CUPS=[{name:'Matinee Cup',col:['#ffb23a','#ff5a6a'],trophy:'#ffcf4a'},{name:'Thriller Cup',col:['#ff6a3a','#a8201a'],trophy:'#ff8a4a'},{name:'Midnight Cup',col:['#7a5cff','#1c1450'],trophy:'#b8a0ff'},{name:'Cosmic Cup',col:['#2ad4ff','#1a3a9a'],trophy:'#7ae8ff'},{name:'Classic Cup',col:['#3ad06a','#0c6a3a'],trophy:'#9af07a'}];
const courseById=id=>(COURSES.find(c=>c.id===id)||COURSES[0]).build();
Object.assign(exports,{COURSES,CUPS,courseById});
