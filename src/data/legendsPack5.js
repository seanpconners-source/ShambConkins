// Dec 12 roster additions (ROADMAP R93, R94, R94b): Ernest P. Worrell and Auntie Nelda (Jim Varney's old-lady character in
// the Ernest films), the Bad Santa cast, the Problem Child cast, and Michael Douglas and Sean Connery themselves (the game's
// `bond` is Connery's James Bond). Same row format as legendsPack4.js: [id, name, source, icon, photo page, perk, flavour
// line]. The flavour lines are our own words; real quotes live in characterQuotes.js.
const PERKS5={
 explorer:'Explorer: +1 point at every landmark.',
 competitor:'Competitor: +1 point on every minigame win.',
 survivor:'Survivor: starts every run with a shield.',
 scavenger:'Scavenger: bonus spaces pay +1 extra.'};
const ROWS5=[
 // ---- Ernest
 ['ernest','Ernest P. Worrell','Ernest Goes to Camp','🧢','Ernest P. Worrell','survivor','Denim vest, ball cap, and a face pressed against your window. Somehow nothing ever hurts him, Vern.'],
 ['auntie-nelda','Auntie Nelda','Ernest Scared Stupid','👵','Jim Varney','scavenger','Ernest in a housedress and a sun visor, passing as a sweet old lady. Nobody falls for it. Everybody falls for it.'],
 // ---- Bad Santa
 ['willie-soke','Willie T. Soke','Bad Santa','🎅','Billy Bob Thornton','scavenger','A department-store Santa who cracks the safe on Christmas Eve. Drunk, rude, and somehow the hero.'],
 ['marcus-skidmore','Marcus','Bad Santa','🧝','Tony Cox (actor)','competitor',"Willie's elf and the brains of the heist. He has had it with this Santa."],
 ['thurman-merman','Thurman Merman','Bad Santa','🥪','Brett Kelly (actor)','survivor','The kid who believes in this Santa no matter what. Bring him a sandwich.'],
 ['sue-bad-santa','Sue','Bad Santa','🍸','Lauren Graham','explorer','A bartender with a thing for Santa Claus.'],
 ['gin-slagel','Gin Slagel','Bad Santa','🕵️','Bernie Mac','competitor','Mall security chief who wants his cut of the take.'],
 ['bob-chipeska','Bob Chipeska','Bad Santa','👔','John Ritter','explorer','The nervous mall manager who cannot believe what his Santa just said.'],
 // ---- Problem Child
 ['junior-healy','Junior','Problem Child','😈','Michael Oliver (actor)','competitor','Seven years old, adopted, and a one-kid disaster. The pen pal of a serial killer.'],
 ['ben-healy','Ben Healy','Problem Child','👨','John Ritter','survivor','The nicest dad in the world, which is exactly the problem.'],
 ['flo-healy','Flo Healy','Problem Child','💁','Amy Yasbeck','explorer','Wanted a perfect family for the neighbours. Got Junior.'],
 ['big-ben-healy','Big Ben Healy','Problem Child','💰','Jack Warden','scavenger',"Ben's father: a sporting-goods tycoon running for mayor."],
 ['bow-tie-killer','The Bow Tie Killer','Problem Child','🎀','Michael Richards','competitor',"Martin Beck, escaped killer and Junior's pen pal."],
 ['igor-peabody','Mr. Peabody','Problem Child','📋','Gilbert Gottfried','scavenger','The adoption agent who will say anything to place this child.'],
 // ---- the men themselves
 ['michael-douglas','Michael Douglas','Wall Street','📈','Michael Douglas','competitor','Gordon Gekko, the man from Falling Down, Basic Instinct and Romancing the Stone, in person.'],
 ['sean-connery','Sean Connery','The Untouchables','🥃','Sean Connery','explorer','The first James Bond, Indiana Jones\'s dad, and an Oscar for The Untouchables. Here as himself.'],
 // ---- Entrapment (the laser gallery game)
 ['gin-baker','Gin Baker','Entrapment','💎','Catherine Zeta-Jones','scavenger','The insurance investigator who is really a thief. Catsuit, laser beams, and she bends under every one of them.'],
 ['robert-macdougal','Robert "Mac" MacDougal','Entrapment','🗝️','Sean Connery','explorer','The old master thief with a castle on a Scottish island and a rehearsal room strung with red cords and bells.'],
 ['catherine-zeta-jones','Catherine Zeta-Jones','Entrapment','🌹','Catherine Zeta-Jones','competitor','Swansea\'s own: Zorro\'s Elena, Chicago\'s Velma Kelly, and the catsuit in Entrapment. Here as herself.'],
];
const NEW_CHARACTERS5=ROWS5.map(([id,name,source,icon,actor,perk,line,extra={}])=>({
 id,name,source,icon,actor,assetKey:'char:'+id,unlockAt:999,perkType:perk,perk:PERKS5[perk]||PERKS5.competitor,unlockPhrase:line,
 unlockHint:extra.hint||`Win minigames or visit a ${source} landmark to recruit ${name}.`
}));
// the board landmarks for the sources that had none (src/data/iconicPlaces.js names them)
const NEW_SOURCES5=['Ernest Goes to Camp','Ernest Scared Stupid','Bad Santa','Problem Child','Wall Street','The Untouchables','Entrapment'];
Object.assign(exports,{NEW_CHARACTERS5,ROWS5,NEW_SOURCES5});
