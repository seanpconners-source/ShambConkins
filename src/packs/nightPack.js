// The Dec 24 evening round (R120-R139): new games on the act kit. Engines are resolved when a game opens (packs must stay light).
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={shambofpersia:lazy('src/engines/shambOfPersia.js','shambOfPersia'),
 megashamb:lazy('src/engines/megaShamb.js','megaShamb'),
 louderthanhell:lazy('src/engines/louderThanHell.js','louderThanHell')};
const N={noBleed:true};
const games=[
 {...N,id:'shamb-of-persia',engine:'shambofpersia',title:'The Shamb of Persia',source:'Prince of Persia',icon:'🕌',category:'arcade',level:'body',duration:'ten floors, 45 minutes of sand',soloKind:'levels',
  rules:'A palace, a princess, an adviser with plans, and an hourglass. Push the stick a little to creep (you never step off an edge, and spikes do not mind), all the way to run. JUMP goes straight up to grab a ledge, or leaps when you are moving; hands catch the next edge by themselves. UP climbs, DOWN lets go. Green plates open gates for a while, red ones shut them, the golden one opens the way out. In a duel SWORD strikes and JUMP parries: parry, then strike back for double. Alone there are ten floors against one clock; two players take the same floor one after the other for points.'},
 {...N,id:'mega-shamb',engine:'megashamb',title:'Mega Shamb: Rise of the Machines',source:'Mega Man',icon:'🤖',category:'arcade',level:'body',duration:'eight machines, then the core',soloKind:'levels',
  rules:'Nine film machines have a stage each: a law-and-order droid, a steel mill that will be back, a ship that is sorry about this. Stick to run, climb and duck, JUMP (longer = higher), FIRE (hold it for a big shot), down + JUMP slides under things. Scrap a machine and its weapon is yours; every weapon is what another machine hates. Shoot the cage in each stage and somebody joins you. Two players take the same stage one after the other for points.'},
 {...N,id:'louder-than-hell',engine:'louderthanhell',title:'Heavy Metal: Louder Than Hell',source:'Heavy Metal',icon:'🤘',category:'arcade',level:'body',duration:'six tracks, about two minutes each',soloKind:'levels',
  rules:'Fly a winged beast through six album covers. The stick steers. Hold FIRE to shoot, sweep the sight over a pack to mark up to eight of them and let go for lightning. ROLL throws you through shots and knocks them back, DROP is a bomb. Fly through rings for energy; three golden ones make you bigger. A headliner waits at the end of every track: shoot the bright parts. Two players fly the same track one after the other for points.'}];
Object.assign(exports,{engines,games,events:[]});
