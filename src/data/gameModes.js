// One Arcade tile per game (ROADMAP R81, owner Dec 14: "one entry per game, everywhere"). A game that comes in versions
// (Space Invaders solo/versus/co-op, Shamb Kart's four modes, the Seanic acts...) shows ONE tile; its title screen
// (src/titleScreen.js) and the 2-player start card list the modes. Each set: [key, tile title, word for the chips, [[id,label]...]].
// The first id leads: the others get arcadeAs = lead (hidden from the Arcade lists, recent/favorites go to the lead).
// Ids never change, so saves, scores and the board keep working; the board still deals each mode on its own.
const MODE_SETS=[
 ['hangman','Hangman Unchained','Mode',[['django-hangman','Quick Draw'],['django-hangman-showdown','Showdown'],['django-hangman-wanted','Wanted']]],
 ['invaders','Space Invaders','Mode',[['space-swarm','Solo'],['space-swarm-versus','Versus'],['space-swarm-coop','Co-op']]],
 ['traitors','The Traitors','Game',[['traitors-keep','Traitors’ Keep'],['traitors-guess-who','Find the Traitor']]],
 ['horde','Horde','Level',[['living-dead-horde','1 · The Living Dead'],['drop-zone-six','2 · Drop Zone Six']]],
 ['kart','Shamb Kart','Cup',[['rainbow-road-kart','Grand Prix'],['kart-grand-prix-pass','GP Pass & Play'],['kart-time-trial','Time Trials'],['rainbow-balloon-battle','Balloon Battle']]],
 ['seanic','Seanic the Hedgehog','Act',[['sonic3-zone1','Act 1'],['sonic3-zone1-act2','Act 2'],['sonic3-zone1-act3','Act 3'],['sonic3-zone2','Zone 2 Act 1'],['sonic3-zone2-act2','Zone 2 Act 2'],['sonic3-zone2-act3','Zone 2 Act 3']]],
 ['trivia','Trivia Night','Show',[['trivia-mixed','Reference Roulette'],['trivia-lightning','Lightning'],['trivia-wager','Risk & Reward'],['trivia-survival','Three Strikes'],['trivia-sitcom','Sitcoms'],['trivia-nick90','Slime Time'],['trivia-dbz','World Tournament'],['trivia-hxh','Written Exam']]],
 ['casino','Casino Night','Table',[['blackjack','Blackjack'],['five-card','Poker'],['roulette','Roulette'],['bond-baccarat','Baccarat'],['liars-dice',"Liar's Dice"]]],
 ['rush','Microgame Rush','Mode',[['microgame-rush','Rush'],['rush-marathon','Marathon']]],
 ['hyrule','The Legend of Zelda','Mode',[['hyrule-rupee-rush','Rupee Rush'],['hyrule-sword-duel','Sword Duel']]],
 ['clue','Clue','Mode',[['clue-whodunit','Whodunit'],['clue-lineup','Eyewitness']]],
 ['monopoly','Monopoly','Mode',[['monopoly-speed-die','Speed Die'],['monopoly-auction','Auction']]],
 ['candy','Candy Land','Mode',[['candy-gumdrop-catch','Gumdrop Catch'],['candy-color-dash','Color Card Dash']]],
 ['baseball','Major League Baseball','Mode',[['major-league-fielding','Bat & Field'],['major-league-bats','Home Run Derby']]],
 ['trek','Star Trek Game Night','Board',[['ten-forward-chess','Chess'],['trek-mini-chess','Tri-D Chess']]],
 ['cv-nes','Castlevania','Mode',[['cv-vampire-killer','Vampire Killer'],['cv-candle-hunt','Night of the Candles']]],
 ['smb3','Super Mario Bros. 3','Mode',[['smb3-nspade','N-Spade'],['smb3-spade-slots','Spade Panel']]],
 ['pinball','Pinball','Table',[['bucketheadland-pinball','Bucketheadland'],['black-sabbath-pinball','Black Sabbath'],['king-gizzard-pinball','King Gizzard'],['rezn-pinball','REZN']]],
 ['bowling','Kingpin Bowling','Alley',[['kingpin-bowling','Ocelot Lanes'],['lebowski-bowling','Hollywood Star Lanes']]]];
const SET_OF=new Map();for(const s of MODE_SETS)for(const [id] of s[3])SET_OF.set(id,s);
// {key, title, word, lead, modes:[{id,label}]} for a game id, or null
function modesOf(id){const s=SET_OF.get(id);return s?{key:s[0],title:s[1],word:s[2],lead:s[3][0][0],modes:s[3].map(([id,label])=>({id,label}))}:null;}
const modeLead=id=>SET_OF.get(id)?.[3][0][0]||null;
// the mode last played from this tile (so the tile opens where you left off)
function lastMode(id){const m=modesOf(id);if(!m)return id;try{const v=localStorage.getItem('sc-mode-'+m.key);return m.modes.some(x=>x.id===v)?v:id;}catch{return id;}}
function rememberMode(id){const m=modesOf(id);if(!m)return;try{localStorage.setItem('sc-mode-'+m.key,id);}catch{}}
Object.assign(exports,{MODE_SETS,modesOf,modeLead,lastMode,rememberMode});
