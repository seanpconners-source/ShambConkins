// Content pack: arenaPack. Split-screen real-time two-player games (both humans play at once).
// Engines live in src/engines/arena*.js; shared helpers in src/engines/arenaKit.js.
// Engines load lazily so this pack can be required early without circular module imports.
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={hippos:lazy("src/engines/arenaHippos.js","hippos"),snow:lazy("src/engines/arenaSnow.js","snow"),disc:lazy("src/engines/arenaDisc.js","disc"),arrow:lazy("src/engines/arrowArena.js","arrow"),driller:lazy("src/engines/digDuel.js","driller"),bubble:lazy("src/engines/arenaBubble.js","bubble")};
const games=[
 {id:'hungry-hungry-heads',engine:'hippos',title:'Hungry Hungry Hippos · Hungry Hungry Heads',source:'Hungry Hungry Hippos',icon:'🦛',category:'arcade',level:'body',duration:'60 seconds',
  rules:'Your head is the hippo. Tap your half to snap your neck out to that spot and chomp the marbles there; hold to keep your mouth open and steer it (it tires after a second). Clumps give bonus chomps, golden marbles are worth 5 and the last ten seconds count double. Most marbles wins. P1 WASD + Space, P2 arrows + Enter.'}
 ,{id:'snowball-fight',engine:'snow',title:'South Park · Snowball Fight',source:'South Park',icon:'⛄',category:'duel',level:'body',duration:'best of 3 rounds',
  rules:'Top-down snowy yard, three hearts each. Drag your half to run, flick to throw a snowball that way, hold a finger still to pack a bigger one (it smashes walls), tap to build a snow wall. A hit costs a heart and buries your rival\u2019s face in snow. Best of three rounds. P1 WASD + Space (hold = big) + E, P2 arrows + Enter + period.'}
 ,{id:'disc-duel',engine:'disc',title:'Windjammers · Disc Duel',source:'Windjammers',icon:'🥏',category:'sports',level:'body',duration:'first to 12 or 75s',
  rules:'One disc, two catchers. Drag to run, touch near the disc to dive for it. Holding it, swipe to throw: faster is harder, a curved swipe curves the disc, a tap lobs. Goals pay 3 in the corners and 5 in the middle; a lob that lands uncaught is 2. First to 12, or most points at 75 seconds. P1 WASD + Space, E lob; P2 arrows + Enter, period lob.'}
,{id:'arrow-arena',engine:'arrow',title:'TowerFall · Arrow Arena',source:'TowerFall',icon:'🏹',category:'duel',level:'body',duration:'first to 5 skulls',noBleed:true,
  rules:'Seven towers that wrap at the edges, three arrows each. Run and JUMP (off walls too), hold SHOOT, aim with the stick and let go. Arrows stick where they land: go and get them. DODGE through an arrow and it is yours; land on a head and it counts. Chests hold bombs, lasers, drills, seekers, shields and wings. DUEL, FOUR ARCHERS, or QUEST against fifteen waves of monsters. Keys: P1 WASD, Space, F, G; P2 arrows, /, period, comma.'}
 ,{id:'driller-duel',engine:'driller',title:'Dig Duel',source:'Dig Dug',icon:'⛏️',category:'arcade',level:'body',duration:'3-5 minutes',
  rules:'Dig Dug style. Drag to tunnel through four layers of dirt. PUMP fires your air hose down the tunnel: keep pumping a Mole Rat or Fire Newt until it pops (deeper = more points, a newt pumped sideways pays double). Dig under rocks to drop them on enemies. Enemies drift through dirt as ghost eyes; newts breathe fire along their row. Clear every enemy for the next round. 2P take turns on the same field; online you both dig at once. Most points wins.'}
 ,{id:'bubble-battle',engine:'bubble',title:'Puzzle Bobble · Bubble Battle',source:'Puzzle Bobble',icon:'🫧',category:'puzzle',level:'mind',duration:'90 seconds',
  rules:'Two mirrored bubble fields with identical bubbles. Drag to aim, release to fire, tap your cannon to swap. Match three or more to pop; bubbles left hanging drop and send grey garbage to your rival. A new row drops every 14 seconds and bubbles reaching the red line lose. Higher score at 90 seconds wins. P1 A/D aim, Space fire, S swap; P2 left/right, Enter, Down.'}
];
const events=[];
Object.assign(exports,{engines,games,events});
