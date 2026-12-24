// Card table games. Resolve the engine only when the game launches (requiring it while packs load creates a registry cycle).
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={rummy:lazy('src/engines/rummyGame.js','rummy')};
const games=[{id:'goldfinger-rummy',engine:'rummy',title:'Goldfinger’s Rummy',source:'Goldfinger',srcLabel:'Goldfinger',icon:'🃏',category:'strategy',level:'mind',
 duration:'one hand, or first to 25 or 50',soloKind:'cpu',noBleed:true,
 rules:'Rummy by the pool in Miami Beach, at Goldfinger’s own table. Ten cards each. On your turn draw one (from the deck, or the top of the pile), lay down any sets (three or four of a rank) or runs (three or more in a row of one suit), add cards to anything already on the table, then throw one on the pile. First with no cards wins the hand and scores what the other still holds: aces 1, pictures 10, the rest their number. All ten down in one turn is RUMMY and counts double. The loser gets painted gold.'}];
Object.assign(exports,{engines,games,events:[]});
