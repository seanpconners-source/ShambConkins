// Card table games. Resolve the engine only when the game launches (requiring it while packs load creates a registry cycle).
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={rummy:lazy('src/engines/rummyGame.js','rummy'),ratscrew:lazy('src/engines/ratScrewGame.js','ratScrew')};
const games=[{id:'goldfinger-rummy',engine:'rummy',title:'Goldfinger’s Rummy',source:'Goldfinger',srcLabel:'Goldfinger',icon:'🃏',category:'strategy',level:'mind',
 duration:'one hand, or first to 25 or 50',soloKind:'cpu',noBleed:true,
 rules:'Rummy by the pool in Miami Beach, at Goldfinger’s own table. Ten cards each. On your turn draw one (from the deck, or the top of the pile), lay down any sets (three or four of a rank) or runs (three or more in a row of one suit), add cards to anything already on the table, then throw one on the pile. First with no cards wins the hand and scores what the other still holds: aces 1, pictures 10, the rest their number. All ten down in one turn is RUMMY and counts double. The loser gets painted gold.'},
 {id:'egyptian-rat-screw',engine:'ratscrew',title:'The Gang Plays Egyptian Rat Screw',source:'Always Sunny',srcLabel:'It’s Always Sunny in Philadelphia',icon:'🐀',category:'party',level:'body',
  duration:'up to 3 minutes',soloKind:'cpu',noBleed:true,
  rules:'Charlie has turned Paddy’s basement into a tomb. The cards flip themselves onto the pile, faster and faster; all you do is SLAP. Slap when two cards match in a row (7 7) or with one between (7 2 7): first hand down takes the whole pile. The Whole Tomb adds bookends, king and queen, tens and four in a row. A wrong slap burns one of your cards. A jack, queen, king or ace is a challenge: the other side gets 1, 2, 3 or 4 cards to answer with a face card or loses the pile. Win all 52 cards, or have the most when the tomb closes. Two on one phone: each slaps their own half.'}];
Object.assign(exports,{engines,games,events:[]});
