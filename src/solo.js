// Single-player (1P) Arcade mode: settings, which games support it, CPU skill and best-run records.
// Kinds: 'levels' = one player plays level after level until the run ends or they bank it;
//        'rounds' = timed turn game replayed in harder rounds (turnRunner / arcadeRounds handle it);
//        'turns' = pass-and-play engine the launcher runs once per round (soloTurnRounds); 'cpu' = player 2 is a CPU;
//        'alone' = a co-op game played by one player, no CPU teammate (the engine thins out the enemies);
//        'game' = one whole game on your own (pinball: 3 balls, beat the replay score; engine calls soloFinish).
const SOLO_LEVELS=['easy','normal','hard'];
const SOLO_LEVEL_NAMES={easy:'Easy',normal:'Normal',hard:'Hard'};
// CPU skill 0..1 per difficulty; engines scale reaction time, aim error and speed from it.
const SOLO_SKILL={easy:.35,normal:.65,hard:.9};
const SOLO_IDS={
 'broforce':'levels','broforce-jungle':'levels','broforce-factory':'levels','broforce-city':'levels','broforce-desert':'levels','broforce-space':'levels','broforce-hell':'levels','broforce-dimension':'levels','broforce-games':'levels',
 'smb-world-1':'levels','smb-coin-rush':'levels','smb-castle-dash':'levels',
 'sonic-ring-rush':'levels','sonic-goal-dash':'levels','sonic3-test':'game','sonic3-zone1':'game','sonic3-zone1-act2':'game','sonic3-zone1-act3':'game','sonic3-zone2':'game','sonic3-zone2-act2':'game','sonic3-zone2-act3':'game',
 'cv-vampire-killer':'levels','cv-candle-hunt':'levels','cv-symphony':'levels',
 'bricks-breaker-quest':'levels','doom':'levels','doom-2':'levels','paddys-hole':'levels','megatouch-photohunt':'levels',
 'kart-grand-prix-pass':'levels','kart-time-trial':'levels','rainbow-road-kart':'cpu',
 // batch 2: timed turn games replayed in faster rounds (retroKit turnRunner → soloTurnRuns)
 'warriors-brawl':'levels','paddys-darts':'cpu','duck-hunt-turn':'rounds','snake-run':'rounds','mars-missile-defense':'rounds',
 'moonraker-lander':'rounds','t800-scan-long':'levels','bond-facility':'rounds','major-league-bats':'cpu','asteroid-drift':'rounds',
 'breakout-party':'rounds','banana-money-grab':'levels',
 // arcadeRounds (arcade.js → soloArcadeRounds)
 'radical-bike':'levels','flappy-disaster':'game','crossy-chaos':'rounds','frogger-heads':'rounds','gopher-hunt':'rounds','wind-archery':'rounds',
 // pass-and-play engines run once per round by the launcher (soloTurnRounds); the hand-off to P2 ends the round
 'taskmaster-fruit-ninja':'turns','angry-heads':'levels','neon-ball-storm':'turns','home-alone-paint-can':'levels','tm-cones':'levels',
 'paper-route':'levels','warehouse-shift':'turns','matrix-hardline-hack':'levels','alien-sonar-grid':'turns','kitchen-service':'turns',
 'space-swarm':'game','taskmaster-micro-relay':'turns','kingpin-bowling':'cpu','lebowski-bowling':'cpu',
 'major-league-fielding':'cpu','flipadelphia-cup':'cpu','office-hockey-shootout':'turns','chutes-spinner-showdown':'cpu',
 'smb3-spade-slots':'turns',
 // batch 3: CPU opponents (cpuKit / cpuBoards)
 'matrix-ultimate':'cpu','greed-island-mancala':'cpu','deadite-checkers':'cpu','ten-forward-chess':'cpu','office-dots-boxes':'cpu',
 'four-lights':'cpu','strategema-grid':'cpu','wopr-grid':'cpu','trek-mini-chess':'cpu',
 'pong-duel':'cpu','rink-rivals':'cpu','taskmaster-sumo':'cpu','fast-quarter-mile':'cpu','snake-v-snake':'cpu','kill-bill-duel':'cpu',
 'raiders-ball-run':'cpu','battle-royale-island':'cpu','metal-gear-tank-duel':'cpu',
 'league-penalties':'cpu','brawndo-fruit-merge':'cpu','terminator-scan':'cpu','review-pancakes':'cpu','tarantino-standoff':'cpu',
 'tarantino-twist':'cpu','tarantino-adrenaline':'cpu','tarantino-crazy88':'cpu','tarantino-bounty':'cpu','tarantino-chase':'cpu',
 'hungry-hungry-heads':'cpu','snowball-fight':'cpu','disc-duel':'cpu','arrow-arena':'cpu','driller-duel':'levels','bubble-battle':'cpu',
 'sp-dodgeball':'cpu','sp-cheesy-poofs':'cpu','sp-killed-kenny':'cpu','bond-laser-vault':'cpu','little-buff-boys':'cpu','wheel-of-fortune':'cpu','mega-money-quiz':'cpu','family-squabble':'cpu','newlywed-spirit':'cpu','hidden-temple':'cpu','deal-or-no-deal':'cpu','bond-golden-gun':'cpu','bond-goldfinger-bomb':'cpu',
 'hyrule-rupee-rush':'cpu','hyrule-sword-duel':'cpu','chutes-ladder-rush':'cpu','candy-gumdrop-catch':'cpu','candy-color-dash':'cpu',
 'derezzed-cycles':'cpu','bomber-duel':'cpu','pac-maze-duel':'cpu','block-battle':'cpu','shred-hero':'cpu','underdog-dodgeball':'cpu','fight-night':'levels',
 'color-of-money':'cpu','paddys-eight-ball':'cpu','task-tallest-thing':'cpu','bug-artillery':'cpu','taskmaster-curling':'cpu','happy-gilmore-golf':'cpu','space-swarm-versus':'cpu',
 'sewer-clash':'levels','mcgavin-pro-tour':'cpu','paddys-beer-pong':'cpu','baseketball-shootout':'levels','baseketball-hoop-jones':'levels','django-hangman':'cpu','django-hangman-showdown':'cpu',
 // batch 4: trivia, cards, dice and table games vs CPU
 'trivia-mixed':'cpu','trivia-nick90':'cpu','trivia-dbz':'cpu','trivia-hxh':'cpu','trivia-sitcom':'cpu','trivia-hardcore':'cpu',
 'trivia-lightning':'cpu','trivia-wager':'cpu','trivia-survival':'cpu',
 'blackjack':'cpu','five-card':'cpu','roulette':'cpu','bond-baccarat':'cpu','full-shambyahtzee':'cpu','cheaters-yahtzee':'cpu',
 'shamb-uno':'cpu','traitors-guess-who':'cpu','liars-dice':'cpu','battleship-fog':'cpu','simon-faceoff':'cpu','price-bid-off':'cpu','game-show-guide':'cpu','plinko-show':'cpu','big-wheel':'cpu','cliff-hangers':'cpu','contestants-row':'cpu','range-game':'cpu','safe-crackers':'cpu','pathfinder':'cpu','ten-chances':'cpu','cover-up':'cpu','golden-road':'cpu','any-number':'cpu','dice-game':'cpu','money-game':'cpu','grocery-game':'cpu','shell-game':'cpu','lucky-seven':'cpu','bonkers':'cpu','switch-game':'cpu','squeeze-play':'cpu','hole-in-one':'cpu','three-strikes':'cpu','hi-lo':'cpu','race-game':'cpu','punch-a-bunch':'cpu','clock-game':'cpu',
 'clue-whodunit':'cpu','clue-lineup':'cpu','monopoly-speed-die':'cpu','monopoly-auction':'cpu','smb3-nspade':'cpu',
 'django-hangman-wanted':'cpu','microgame-rush':'cpu','rush-marathon':'cpu',
 // batch 5: co-op games with a take-turns version (Space Swarm plays solo) keep a CPU teammate (engine sets s.solo.coop +
 // s.solo.won); co-op games without one are played alone. Rainbow Rivals runs leg after leg, Balloon Battle is vs a CPU kart
 'living-dead-horde':'alone','traitors-keep':'alone','paddys-story':'alone','midwest':'alone','bucketheadland-pinball':'game','space-swarm-coop':'cpu','rainbow-rivals':'levels','rainbow-balloon-battle':'cpu',
};
// Purely social games (they need two real people) are hidden from the 1P Arcade list.
const SOLO_HIDDEN=new Set(['roast-battle','draw-it']);
const soloHidden=game=>!!game&&SOLO_HIDDEN.has(game.id);
// Co-op games where the 'cpu' is a teammate, not an opponent.
const SOLO_COOP=new Set(['space-swarm-coop']);
const soloCoop=game=>!!game&&SOLO_COOP.has(game.id);
const soloKind=game=>game?SOLO_IDS[game.id]||game.soloKind||null:null;
function soloSettings(profile){const s=profile?.settings?.solo||{};return {on:s.on===true,who:s.who===1?1:0,level:SOLO_LEVELS.includes(s.level)?s.level:'normal'};}
function setSolo(profile,patch){profile.settings.solo={...soloSettings(profile),...patch};return profile.settings.solo;}
function normalizeSoloSettings(saved){if(!saved||typeof saved!=='object')return undefined;return {on:saved.on===true,who:saved.who===1?1:0,level:SOLO_LEVELS.includes(saved.level)?saved.level:'normal'};}
// Best solo run per game id: {score, level} (level = levels cleared / rounds reached).
function normalizeSoloBest(saved){if(!saved||typeof saved!=='object'||Array.isArray(saved))return {};const out={};for(const [id,v] of Object.entries(saved)){if(typeof id!=='string'||id.length>64||!v||typeof v!=='object')continue;const score=Number.isFinite(v.score)&&v.score>=0?Math.floor(v.score):0,level=Number.isFinite(v.level)&&v.level>=0?Math.min(9999,Math.floor(v.level)):0;out[id]={score,level};}return out;}
function soloBest(profile,id){return profile?.soloBest?.[id]||null;}
function recordSolo(profile,id,{score=0,level=0}={}){const book=profile.soloBest||={},old=book[id]||{score:0,level:0};const best={score:Math.max(old.score,Math.floor(score)||0),level:Math.max(old.level,Math.floor(level)||0)};const newBest=(score>old.score)||(level>old.level);book[id]=best;return {best,old,newBest};}
function soloBestText(profile,id){const b=soloBest(profile,id);if(!b||!(b.score||b.level))return '';return `BEST ${b.score.toLocaleString()}${b.level?` · ${b.level} CLEARED`:''}`;}
// Session helpers for engines. s.solo is set by the launcher on a solo run: {kind, who, level, skill}.
const isSolo=s=>!!s?.solo;
const cpuSkill=s=>s?.solo?.skill??SOLO_SKILL.normal;
// Engines keep s.soloProgress = {score, level, label} current so Exit can bank the run.
function soloProgress(s,score,level,label=''){if(s?.solo)s.soloProgress={score:Math.max(0,Math.floor(score)||0),level:Math.max(0,Math.floor(level)||0),label};}
// End a solo run: scores [player, 0]; won = cleared at least one level (or beat the CPU).
// 1P 'cpu' games that also make sense on your own (owner, Nov 23): the launcher asks Play alone / Vs CPU. Alone = one player,
// kind 'game', the engine plays a whole game for one; won = a new personal best.
const SOLO_ALONE_ENGINES=new Set(['bowling','trivia','millionaire','wheel','megaquiz','squabble','partyNewlywed','hiddentemple','dealshow','buffboys','partyPrice','fruitmerge','pacmaze','entrapment','linkbattle']);
// The TV guide's shows (guideOnly): 1 player is ALWAYS you alone among the show's own contestants, never a "(CPU)" player 2 and never
// a question (owner, Dec 23: "there's always cpu players anyways... no vs cpu 1p option at all").
const soloAloneOK=g=>!!g&&soloKind(g)==='cpu'&&SOLO_ALONE_ENGINES.has(g.engine);
function soloFinish(s,score,level,label,won=level>0){if(!s?.solo||!s.alive)return;soloProgress(s,score,level,label);s.solo.won=!!won;s.finish([Math.max(0,Math.floor(score)||0),0],label);}
// Between levels: a card with the run so far. Resolves true to keep going (Exit on the card banks the run).
async function soloNext(s,{title='Level cleared!',body='',level=1,score=0,label='Next level'}={}){if(!s?.alive)return false;return s.pass(0,body,label,{summary:`${title} Level ${level} · ${Number(score).toLocaleString()} points so far.`,soloTitle:title});}

// Online duels (src/duel.js): both phones play the 1P version from the same seed and compare scores, so only games whose
// solo run ends in a score qualify; CPU-opponent games need real head-to-head play: those whose engine plays natively
// online (src/netPlay.js: both phones run the 2P game, each plays its own player) are listed in NET_NATIVE.
const DUEL_KINDS=new Set(['levels','rounds','turns','game','alone']);
const NET_NATIVE=new Set(['flappy-disaster','angry-heads','banana-money-grab','major-league-fielding','major-league-bats','trivia-mixed','trivia-nick90','trivia-dbz','trivia-hxh','trivia-sitcom','trivia-hardcore','trivia-lightning','trivia-wager','trivia-survival',
 'paddys-beer-pong','flipadelphia-cup','shamb-uno','ten-forward-chess','deadite-checkers',
 'four-lights','strategema-grid','full-shambyahtzee','cheaters-yahtzee',
 'blackjack','five-card','roulette','bond-baccarat','traitors-guess-who','traitors-keep','battleship-fog',
 'liars-dice','clue-whodunit','monopoly-speed-die','monopoly-auction',
 'simon-faceoff','price-bid-off','plinko-show','big-wheel','cliff-hangers','clock-game','contestants-row','range-game','safe-crackers','pathfinder','ten-chances','cover-up','golden-road','any-number','dice-game','money-game','grocery-game','shell-game','lucky-seven','bonkers','switch-game','squeeze-play','three-strikes','hole-in-one','hi-lo','race-game','punch-a-bunch','paddys-darts','django-hangman-showdown','django-hangman-wanted',
 'matrix-ultimate','greed-island-mancala','office-dots-boxes',
 'pokemon-link-battle','paper-route','tequila-bar','pokemon-elite-four','aggro-crag','housewives-pump','trek-mini-chess','radical-bike','tm-cones','home-alone-paint-can','color-sort','griswold-lights','insane-aquarium','crash-chase','shamb-fighter','mega-shamb','louder-than-hell','thunder-rally','gate-army','lucy-chocolates','sur-last-call','get-weird','movie-link','box-office-bomb','redrum-words','shamb-golf-story','shamb-of-persia','matrix-hardline-hack','goldfinger-rummy','egyptian-rat-screw','wopr-grid','smb3-nspade','sqwordle','words-n-shit','crappy-crush','clue-lineup','django-hangman',
 'taskmaster-curling','bug-artillery','happy-gilmore-golf','color-of-money','paddys-eight-ball','kingpin-bowling','lebowski-bowling','baseketball-shootout','baseketball-hoop-jones',
 'task-tallest-thing','fast-quarter-mile','block-battle','shred-hero','candy-color-dash','chutes-ladder-rush','chutes-spinner-showdown','mcgavin-pro-tour',
 'brawndo-fruit-merge','candy-gumdrop-catch','review-pancakes','terminator-scan','microgame-rush','rush-marathon',
 'pong-duel','derezzed-cycles','snake-v-snake','metal-gear-tank-duel','kill-bill-duel',
 'arrow-arena','battle-royale-island','bomber-duel','pac-maze-duel',
 'driller-duel','bubble-battle','snowball-fight','disc-duel',
 'rink-rivals','taskmaster-sumo','hungry-hungry-heads','underdog-dodgeball',
 'tarantino-standoff','tarantino-twist','tarantino-adrenaline','tarantino-bounty','tarantino-crazy88','tarantino-chase',
 'sp-dodgeball','sp-cheesy-poofs','sp-killed-kenny',
 'bond-laser-vault','bond-golden-gun','bond-goldfinger-bomb','little-buff-boys','newlywed-spirit','hidden-temple',
 'space-swarm-versus','space-swarm-coop',
 'rainbow-road-kart','rainbow-balloon-battle','kart-time-trial','kart-grand-prix-pass',
 // online co-op / live races (Oct 26): one shared world instead of two separate solo runs
 'sonic-ring-rush','sonic-goal-dash','smb-world-1','smb-coin-rush','smb-castle-dash','sonic3-zone1','sonic3-zone1-act2','sonic3-zone1-act3','sonic3-zone2','sonic3-zone2-act2','sonic3-zone2-act3','sonic3-test',
 'broforce','broforce-jungle','broforce-factory','broforce-city','broforce-desert','broforce-space','broforce-hell','broforce-dimension','broforce-games','cv-vampire-killer','cv-candle-hunt','cv-symphony','warriors-brawl','megatouch-photohunt','doom','doom-2',
 'raiders-ball-run','sewer-clash','league-penalties','fight-night','hyrule-rupee-rush','hyrule-sword-duel']);
// whole engines that play natively online (every boss fight is co-op on two phones; pinball = one machine, balls
// alternate between the phones like a real one)
const NET_ENGINES=new Set(['bossfight','horde','pinball']);
const netNative=g=>!!g&&(NET_NATIVE.has(g.id)||NET_ENGINES.has(g.engine));
function duelOK(g){return !!g&&!g.pokemon&&!SOLO_HIDDEN.has(g.id)&&(DUEL_KINDS.has(soloKind(g))||netNative(g));}
// 1P board game (src/cpuBoard.js): the human plays games with a real CPU opponent ('cpu') or co-op games alone ('alone':
// bosses, the horde); score-attack kinds can't decide a head-to-head board game, and CPU-teammate games are left out.
function boardCpuKind(g){const k=soloKind(g);return !!g&&!g.pokemon&&!SOLO_HIDDEN.has(g.id)&&!SOLO_COOP.has(g.id)&&(k==='cpu'||k==='alone')?k:null;}
Object.assign(exports,{soloAloneOK,boardCpuKind,duelOK,netNative,NET_NATIVE,SOLO_LEVELS,SOLO_LEVEL_NAMES,SOLO_SKILL,soloKind,soloHidden,soloCoop,soloSettings,setSolo,normalizeSoloSettings,normalizeSoloBest,soloBest,recordSolo,soloBestText,isSolo,cpuSkill,soloProgress,soloFinish,soloNext});
