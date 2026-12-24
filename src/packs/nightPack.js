// The Dec 24 evening round (R120-R139): new games on the act kit. Engines are resolved when a game opens (packs must stay light).
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={shambofpersia:lazy('src/engines/shambOfPersia.js','shambOfPersia')};
const N={noBleed:true};
const games=[
 {...N,id:'shamb-of-persia',engine:'shambofpersia',title:'The Shamb of Persia',source:'Prince of Persia',icon:'🕌',category:'arcade',level:'body',duration:'ten floors, 45 minutes of sand',soloKind:'levels',
  rules:'A palace, a princess, an adviser with plans, and an hourglass. Push the stick a little to creep (you never step off an edge, and spikes do not mind), all the way to run. JUMP goes straight up to grab a ledge, or leaps when you are moving; hands catch the next edge by themselves. UP climbs, DOWN lets go. Green plates open gates for a while, red ones shut them, the golden one opens the way out. In a duel SWORD strikes and JUMP parries: parry, then strike back for double. Alone there are ten floors against one clock; two players take the same floor one after the other for points.'}];
Object.assign(exports,{engines,games,events:[]});
