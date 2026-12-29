// Arcade as a console home screen (ROADMAP M1/M3/M4, owner's pick from the Nov 3 look book: "Console Home" layout,
// Clean Console colours, Neon-outline pictures, Comic lettering). One big hero for the focused game (its character
// cut out with a glowing outline, its own colour wash), category pills on top, one scrolling row of tiles at the bottom.
// Versions of one game (Broforce's 4 missions, the 3 pinball tables, every boss…) share ONE tile; its hero opens a
// version page laid out as tiles. ui.js catalogHTML still decides what is listed and how each game is played
// (`partsFor` gives the play button, info line and medals), so 1P / online / dev mode work as before.
const {ART}=require("src/data/art.js");
const {KEY_SCREENS,KEY_PLACE}=require("src/data/keyPlacements.js");
const {USER_PORTRAITS,isRasterArt}=require("src/data/userPortraits.js");
const {CHARACTERS}=require("src/characters.js");
const {bossById}=require("src/data/bosses.js");
const {escapeHTML:e}=require("src/utils.js");
const {store}=require("src/state.js");
const {tone}=require("src/audio.js");
const {saveProfile,toggleFavorite}=require("src/profile.js");
const {cachedTop,loadTop}=require("src/scores.js");
const {portraitURL,setTileFamily}=require("src/assets.js");
const {modesOf,lastMode,rememberMode}=require("src/data/gameModes.js");

// Families: [key, title, subtitle, hero character, member ids]. The tile/hero uses the family; the version page lists members.
const FAMILIES=[
 ['bosses','Boss Select','Every boss you have beaten','king-kandy',null],
 ['pinball','Pinball Tables','Bucketheadland · Black Sabbath · King Gizzard · REZN','buckethead',['bucketheadland-pinball','black-sabbath-pinball','king-gizzard-pinball','rezn-pinball']],
 ['smb','Super Mario Bros.','Worlds 1-8, N-Spade, Spade Panel','mario',['smb-world-1','smb-coin-rush','smb-castle-dash','smb3-nspade','smb3-spade-slots']],
 ['kart','Shamb Kart','20 courses, cups, time trials, battle','bowser',['rainbow-road-kart','kart-grand-prix-pass','kart-time-trial','rainbow-balloon-battle']],
 ['castlevania','Castlevania','NES and Symphony of the Night','alucard',['cv-symphony','cv-vampire-killer','cv-candle-hunt']],
 ['sonic','Seanic the Hedgehog','Green Hill Zone',null,['sonic-ring-rush','sonic-goal-dash','sonic3-zone1','sonic3-zone1-act2','sonic3-zone1-act3','sonic3-zone2','sonic3-zone2-act2','sonic3-zone2-act3','sonic3-test']],
 ['doom','DOOM','DOOM and DOOM II',null,['doom']],
 ['hangman','Hangman Unchained','Quick Draw, Showdown, Wanted','dj-django',['django-hangman','django-hangman-showdown','django-hangman-wanted']],
 ['invaders','Space Invaders','Solo, versus and co-op',null,['space-swarm','space-swarm-versus','space-swarm-coop']],
 ['tarantino','Tarantino Night','Seven Tarantino games','kb-the-bride',['tarantino-crazy88','kill-bill-duel','tarantino-standoff','tarantino-twist','tarantino-adrenaline','tarantino-bounty','tarantino-chase']],
 ['southpark','South Park','Dodgeball, Poofs, Kenny, snowballs','cartman',['sp-dodgeball','sp-cheesy-poofs','sp-killed-kenny','snowball-fight']],
 ['bond','007 Missions','GoldenEye and the Bond lair',null,['bond-facility','bond-laser-vault','bond-golden-gun','bond-goldfinger-bomb']],
 ['paddys',"Paddy's Pub",'Beer pong, flip cup, darts','charlie',['paddys-beer-pong','flipadelphia-cup','paddys-darts']],
 ['casino','Casino Night','Cards, wheels and dice',null,['blackjack','five-card','roulette','bond-baccarat','liars-dice']],
 ['trivia','Trivia Night','Eight quiz nights',null,['trivia-mixed','trivia-lightning','trivia-wager','trivia-survival','trivia-sitcom','trivia-nick90','trivia-dbz','trivia-hxh']],
 ['taskmaster','Taskmaster','Two tasks',null,['taskmaster-micro-relay','taskmaster-sumo']],
 ['trek','Star Trek Game Night','Chess and Tri-D chess',null,['ten-forward-chess','trek-mini-chess']],// Strategema (Reversi) and Four Lights (Connect 4) have their own tiles (owner, Nov 10: R20)
 ['rush','Microgame Rush','Rush and Marathon',null,['microgame-rush','rush-marathon']],
 ['hyrule','The Legend of Zelda','Rupee Rush and Sword Duel',null,['hyrule-rupee-rush','hyrule-sword-duel']],
 ['clue','Clue','Whodunit and Lineup',null,['clue-whodunit','clue-lineup']],
 ['monopoly','Monopoly','Speed Die and Auction',null,['monopoly-speed-die','monopoly-auction']],
 ['chutes','Chutes and Ladders','Strands & Ladders, the Death Stranding edition',null,['chutes-spinner-showdown']],
 ['candy','Candy Land','Gumdrop Catch and Color Card Dash',null,['candy-gumdrop-catch','candy-color-dash']],
 ['baseball','Major League','Home Run Derby and Bat & Field',null,['major-league-bats','major-league-fielding']],
 ['pool',"Paddy's Pool",'8-ball, 9-ball and the Pool Hall',null,['paddys-eight-ball','color-of-money']],
 ['ducks','The Mighty Ducks','Air hockey and shootout',null,['rink-rivals','office-hockey-shootout']],
 ['matrix','The Matrix','Nine Realities and Hardline Hack','neo',['matrix-ultimate','matrix-hardline-hack']],
 ['terminator','Terminator','Skynet scan and freeway chase','terminator',['terminator-scan','t800-scan-long']],
 ['pokemon','Pokémon Battles','Link battles, wild ones and trainers','pikachu',['pokemon-link-battle','pkmn-wild','pkmn-trainer']]];
const FAMILY=new Map(FAMILIES.map(([key,title,sub,hero,ids])=>[key,{key,title,sub,hero,ids}]));
const FAMILY_OF=new Map();for(const f of FAMILY.values())for(const id of f.ids||[])FAMILY_OF.set(id,f.key);
FAMILY_OF.set('game-show-guide','shows');// the Game Shows tile keeps the old collection's picture, logo and icon (picker-locked as 'shows')
const familyOf=g=>g.bossId?'bosses':FAMILY_OF.get(g.id)||null;
// COLLECTIONS (owner, Nov 11): the top shelves of the Arcade. Each holds games and franchise groups (FAMILIES, '@key'), so
// Console Classics › Seanic the Hedgehog › Act 1/2/3. Every game sits in exactly one place (tests/arcade-groups.mjs). A group
// (collection or franchise) opens as the same Arcade screen: its own tiles along the bottom, the picture and logo of the one
// in focus. A franchise is ONE tile everywhere (Home, Favorites, categories, All games); its versions only show inside it.
// [key, title, subtitle, cover game (its picture stands for the collection until keyart:<key> exists), children]
const COLLECTIONS=[
 ['console','Console Classics','The big ones from the consoles','sonic3-zone1',['pokemon-elite-four','shamb-golf-story','lucy-chocolates','thunder-rally','louder-than-hell','mega-shamb','@sonic','@smb','@kart','@castlevania','@hyrule','@doom','broforce','sundown-showdown','warriors-brawl','@pokemon','living-dead-horde','battle-royale-island','radical-bike','crash-chase','shamb-fighter','shamb-of-persia','shred-hero','midwest']],
 ['arcadecl','Arcade Classics','Atari, Namco and the arcade greats','pong-duel',['pong-duel','breakout-party','task-tallest-thing','asteroid-drift','@invaders','pac-maze-duel','frogger-heads','mars-missile-defense','moonraker-lander','metal-gear-tank-duel','duck-hunt-turn','block-battle','derezzed-cycles','paper-route','banana-money-grab','driller-duel','bubble-battle','bomber-duel','neon-ball-storm','arrow-arena','disc-duel','sewer-clash','simon-faceoff','bug-artillery']],
 ['boardgames','Board Games','Cards, boards and dice at the table','greed-island-mancala',['greed-island-mancala','@trek','deadite-checkers','shamb-uno','goldfinger-rummy','egyptian-rat-screw','traitors-keep','traitors-guess-who','battleship-fog','four-lights','strategema-grid','full-shambyahtzee','office-dots-boxes','wopr-grid','@matrix','@clue','@monopoly','@candy','@chutes']],
 ['mobile','Mobile Hits','The games everyone had on their phone','paddys-hole',['sur-last-call','get-weird','gate-army','crappy-crush','sqwordle','words-n-shit','taskmaster-fruit-ninja','flappy-disaster','crossy-chaos','paddys-hole','bricks-breaker-quest','brawndo-fruit-merge','angry-heads','snake-run','snake-v-snake','home-alone-paint-can','insane-aquarium','color-sort']],
 ['sports','Sports','Ballparks, rinks, lanes and greens','major-league-bats',['@baseball','mcgavin-pro-tour','kingpin-bowling','league-penalties','happy-gilmore-golf','taskmaster-curling','@ducks','underdog-dodgeball','fight-night','baseketball-shootout','wind-archery','fast-quarter-mile']],
 ['paddys',"Paddy's Pub",'Beer pong, flip cup, darts, pool and the bar machine','paddys-beer-pong',['paddys-story','@pool','paddys-beer-pong','flipadelphia-cup','paddys-darts','megatouch-photohunt']],
 ['party','Party Games','Quick, loud and stupid','taskmaster-micro-relay',['aggro-crag','housewives-pump','tequila-bar','@taskmaster','@rush','@southpark','hungry-hungry-heads','review-pancakes','roast-battle','draw-it','kitchen-service','gopher-hunt','warehouse-shift','rainbow-rivals']],
 // GAME SHOWS (owner, Dec 21): ONE tile, the Game Show Channel (the TV guide) = the only way into The Price Is Right,
 // Millionaire, Little Buff Boys and the rest (their games are guideOnly in gameRegistry); Trivia Night is its own tile
 ['!game-show-guide'],['@trivia'],
 ['movies','Movie Night','Tarantino, Bond, Terminator and friends','tarantino-crazy88',['redrum-words','box-office-bomb','movie-link','@tarantino','@bond','@terminator','@hangman','raiders-ball-run','alien-sonar-grid','sean-of-the-dead','tm-cones','griswold-lights']],
 ['@casino'],['@pinball'],['@bosses']];
// A collection that is just one franchise ('@casino') puts that franchise on the top shelf as it is.
const GROUP=new Map();// key -> {key,title,sub,hero,cover,kids:[{f:key}|{id}],collection}
for(const f of FAMILIES)GROUP.set(f[0],{key:f[0],title:f[1],sub:f[2],hero:f[3],cover:f[4]?.[0]||null,kids:(f[4]||[]).map(id=>({id}))});
const TOP=[],PARENT=new Map(),GAME_GROUP=new Map();// group -> parent group; game id -> its nearest group
for(const [key,title,sub,cover,kids] of COLLECTIONS){
 if(key[0]==='!'){TOP.push(key);continue;}// one game on the top shelf as it is
 if(!title){TOP.push(key.slice(1));continue;}
 GROUP.set(key,{key,title,sub,hero:null,cover,collection:true,kids:kids.map(k=>k[0]==='@'?{f:k.slice(1)}:{id:k})});TOP.push(key);
 for(const k of kids)if(k[0]==='@')PARENT.set(k.slice(1),key);}
for(const g of GROUP.values())for(const k of g.kids)if(k.id)GAME_GROUP.set(k.id,g.key);
const groupOf=g=>g.bossId?'bosses':GAME_GROUP.get(g.id)||null;
// the groups above a game, top shelf first: Console Classics, Seanic the Hedgehog
function pathTo(g){const out=[];let k=groupOf(g);while(k){out.unshift(k);k=PARENT.get(k);}return out;}
// Arcade categories (owner, Nov 3: "make way more sense"): what a player would look for, not the engine's old tags.
// A game can sit in more than one. Old filter ids (arcade/strategy/skill/sports/dice) are mapped for old links.
// Home = recently played first, then the featured games (owner, Nov 7: no Recent shelf; consoles call the first screen Home).
// Home, Favorites and All games are pills; every other category sits in one dropdown (MAIN_PILLS) so nothing scrolls.
const CATEGORIES=[['featured','Home'],['favorites','Favorites'],['all','All games'],['action','Action'],['retro','Retro arcade'],['versus','Head to head'],['sports','Racing & sports'],['board','Board & cards'],['puzzle','Puzzle'],['party','Party'],['trivia','Trivia & shows'],['casino','Casino & dice'],['pinball','Pinball'],['coop','Co-op'],['boss','Bosses'],['pokemon','Pokémon'],['variants','Encounter variants']];
const CAT_IDS={
 action:'pokemon-elite-four aggro-crag housewives-pump tequila-bar get-weird sur-last-call lucy-chocolates gate-army thunder-rally louder-than-hell mega-shamb broforce shamb-of-persia crash-chase shamb-fighter smb-world-1 smb-coin-rush smb-castle-dash cv-vampire-killer cv-candle-hunt cv-symphony sonic-ring-rush sonic-goal-dash sonic3-zone1 sonic3-zone1-act2 sonic3-zone1-act3 sonic3-zone2 sonic3-zone2-act2 sonic3-zone2-act3 sonic3-test doom doom-2 warriors-brawl bond-facility hyrule-rupee-rush hyrule-sword-duel tarantino-crazy88 tarantino-bounty kill-bill-duel living-dead-horde battle-royale-island raiders-ball-run',
 retro:'frogger-heads pong-duel breakout-party task-tallest-thing asteroid-drift space-swarm space-swarm-versus space-swarm-coop snake-run pac-maze-duel moonraker-lander mars-missile-defense duck-hunt-turn crossy-chaos block-battle t800-scan-long driller-duel bubble-battle flappy-disaster paper-route banana-money-grab metal-gear-tank-duel derezzed-cycles snake-v-snake bomber-duel sewer-clash neon-ball-storm smb-world-1 cv-vampire-killer doom',
 sports:'aggro-crag shamb-golf-story thunder-rally rainbow-road-kart taskmaster-curling kart-grand-prix-pass kart-time-trial rainbow-balloon-battle fast-quarter-mile radical-bike major-league-bats major-league-fielding league-penalties baseketball-shootout color-of-money paddys-eight-ball happy-gilmore-golf kingpin-bowling underdog-dodgeball fight-night wind-archery disc-duel rink-rivals office-hockey-shootout taskmaster-curling sp-dodgeball',
 board:'shamb-uno goldfinger-rummy egyptian-rat-screw traitors-keep paddys-story traitors-guess-who matrix-ultimate greed-island-mancala deadite-checkers ten-forward-chess office-dots-boxes wopr-grid trek-mini-chess strategema-grid four-lights battleship-fog clue-whodunit clue-lineup monopoly-speed-die monopoly-auction chutes-ladder-rush chutes-spinner-showdown candy-color-dash smb3-nspade full-shambyahtzee',
 puzzle:'pokemon-elite-four redrum-words movie-link color-sort griswold-lights insane-aquarium crappy-crush sqwordle words-n-shit megatouch-photohunt brawndo-fruit-merge warehouse-shift matrix-hardline-hack alien-sonar-grid paddys-hole bricks-breaker-quest tm-cones simon-faceoff django-hangman django-hangman-showdown django-hangman-wanted bubble-battle block-battle',
 party:'aggro-crag housewives-pump tequila-bar taskmaster-micro-relay taskmaster-fruit-ninja taskmaster-sumo tm-cones microgame-rush rush-marathon review-pancakes roast-battle draw-it kitchen-service paddys-beer-pong flipadelphia-cup paddys-darts terminator-scan hungry-hungry-heads home-alone-paint-can angry-heads gopher-hunt tarantino-twist tarantino-adrenaline tarantino-standoff tarantino-chase bond-laser-vault bond-golden-gun bond-goldfinger-bomb sp-cheesy-poofs sp-killed-kenny snowball-fight candy-gumdrop-catch smb3-spade-slots',
 trivia:'box-office-bomb movie-link price-bid-off',
 casino:'blackjack five-card roulette bond-baccarat liars-dice full-shambyahtzee',
 pinball:'bucketheadland-pinball black-sabbath-pinball king-gizzard-pinball rezn-pinball',
 coop:'pokemon-elite-four living-dead-horde space-swarm-coop rainbow-rivals'};
const CAT_OF=new Map();for(const [cat,ids] of Object.entries(CAT_IDS))for(const id of ids.split(' '))(CAT_OF.get(id)||CAT_OF.set(id,new Set()).get(id)).add(cat);
const BASE={puzzle:'puzzle',strategy:'board',skill:'party',sports:'sports',trivia:'trivia',casino:'casino',dice:'casino',duel:'versus',coop:'coop',arcade:'retro'};
const OLD={arcade:'retro',strategy:'board',skill:'party',dice:'casino'};
function categoriesOf(g){const out=new Set(CAT_OF.get(g.id)||[]);if(g.category==='duel'||g.engine==='trivia')out.add(BASE[g.category]);if(!out.size&&BASE[g.category])out.add(BASE[g.category]);if(g.category==='coop'||g.cooperative)out.add('coop');return out;}
const inCategory=(g,cat)=>cat==='all'||categoriesOf(g).has(OLD[cat]||cat);
const CAT_NAME=Object.fromEntries(CATEGORIES);
const MAIN_PILLS=new Set(['featured','favorites','all']);

// Characters picked by hand where the source match would choose someone odd.
const HERO={broforce:'rambo','bucketheadland-pinball':'buckethead','black-sabbath-pinball':'ozzy-osbourne','cv-symphony':'alucard','kill-bill-duel':'kb-the-bride','tarantino-crazy88':'kb-the-bride','tarantino-bounty':'dj-django','pac-maze-duel':'pac-man','pkmn-wild':'pikachu','pkmn-trainer':'ash-ketchum','paddys-beer-pong':'charlie','flipadelphia-cup':'charlie','terminator-scan':'terminator','t800-scan-long':'terminator','matrix-hardline-hack':'neo','evil-dead-cabin':'ash','django-hangman':'dj-django','django-hangman-showdown':'dj-king-schultz','django-hangman-wanted':'dj-django','sewer-clash':'leonardo-tmnt','snake-run':'snake','shred-hero':'buckethead','king-gizzard-pinball':'ref-stumackenzie','rezn-pinball':'rob-mcwilliams','deadite-checkers':'ash','tarantino-chase':'dp-stuntman-mike','tarantino-adrenaline':'pf-vincent','tarantino-twist':'pf-jules','tarantino-standoff':'pf-jules'};

// ---- pictures ----
const own=id=>{const u=id&&USER_PORTRAITS['photo:char:'+id];return isRasterArt(u)?u:null;};
const norm=s=>String(s||'').toLowerCase().replace(/^the /,'').replace(/[^a-z0-9]+/g,'');
let bySource=null;
function sourceIndex(){if(bySource)return bySource;bySource=new Map();for(const c of CHARACTERS){if(!own(c.id))continue;const k=norm(c.source);if(!k)continue;if(!bySource.has(k))bySource.set(k,[]);bySource.get(k).push(c.id);}return bySource;}
const heroCache=new Map();
function heroId(g){
 if(heroCache.has(g.id))return heroCache.get(g.id);
 let id=HERO[g.id]&&own(HERO[g.id])?HERO[g.id]:null;
 if(!id&&g.bossId){const b=bossById(g.bossId);for(const c of [b?.unlockId,g.bossId])if(own(c)){id=c;break;}}
 if(!id){const k=norm(g.source),idx=sourceIndex();const hit=idx.get(k)||[...idx.entries()].find(([s])=>k.length>3&&s.length>3&&(s.startsWith(k)||k.startsWith(s)))?.[1];if(hit?.length)id=hit[Math.abs(hash(g.id))%hit.length];}
 if(!id){const f=FAMILY.get(familyOf(g));if(f&&own(f.hero))id=f.hero;}
 heroCache.set(g.id,id||null);return id||null;
}
function hash(s){let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return h;}
const hue=s=>((hash(norm(s))%360)+360)%360;
// The cut-out with the neon outline; games without a character fall back to their own art, then their icon.
// Owner's own tile art wins: assets/tiles/<game id>.webp, or <family key>.webp for a family tile.
const dropArt=(kind,k)=>{const u=k&&USER_PORTRAITS[kind+':'+k];return u&&(isRasterArt(u)||/^data:image\/svg|\.svg$/i.test(u))?u:null;};
const tileArt=k=>dropArt('tile',k);
// Key art: a big picture for the hero (assets/keyart/<game id or family key>.*), shown full-bleed behind the selected game.
// a game with modes (R81) shows the picked mode's own picture/logo when it has one (owner, Dec 20)
const artId=g=>{const m=g?.modeCount&&modesOf(g.id);return m?lastMode(m.lead):g?.id;};
const keyArt=it=>it&&(dropArt('keyart',it.fam?.key)||dropArt('keyart',artId(it.g))||dropArt('keyart',it.g?.id)||dropArt('keyart',it.g&&familyOf(it.g)));   // a version listed on its own uses its family's picture
// What must stay in view in each big picture: [x0,y0,x1,y1] as fractions of the picture, drawn tight round Sean's and Amber's
// faces (owner, Nov 3: "backgrounds still cut off the faces"; check with a contact sheet of the boxes drawn on the pictures).
// placeKey() sizes and moves the picture so this box is always fully on screen on any phone/tablet/desktop, beside the
// text on wide screens and above it on tall ones; it zooms out (edges fade into the backdrop) rather than cut it off.
// New key art: add its box here (slot = game id or family key); without one the middle of the picture is kept.
const KEY_BOX={ 'mega-shamb':[0.255,0.205,0.685,0.467], 'mcgavin-pro-tour':[0.265,0.055,0.685,0.445], 'louder-than-hell':[0.385,0.01,0.61,0.27], 'aggro-crag':[0.415,0.12,0.67,0.425], 'bond-laser-vault':[0.32,0.02,0.7,0.485], 'smb3-nspade':[0.5,0.1,0.91,0.62], 'smb3-spade-slots':[0.3,0.16,0.7,0.84], 'task-tallest-thing':[0.24,0.03,0.77,0.9], 'taskmaster-fruit-ninja':[0.12,0.04,0.8,0.82], 'crappy-crush':[0.2,0.19,0.8,0.62], 'shows':[0.16,0.21,0.82,0.63], 'movies':[0.17,0.24,0.82,0.68], 'pinball':[0.1,0.21,0.53,0.72], 'paddys':[0.14,0.08,0.95,0.78], 'paddys-beer-pong':[0.02,0.07,0.36,0.63], 'flipadelphia-cup':[0.08,0.16,0.53,0.68], 'words-n-shit':[0.17,0.21,0.86,0.59], 'console':[0.14,0.1,0.53,0.48], 'sports':[0.3,0.07,0.67,0.68], 'mobile':[0.28,0.06,0.67,0.45], 'party':[0.25,0.1,0.7,0.53], 'boardgames':[0.12,0.09,0.69,0.62], 'arcadecl':[0.4,0.11,0.84,0.6], 'pool':[0.36,0.15,0.85,0.58], 'paddys-darts':[0.22,0.04,0.52,0.48],'alien-sonar-grid':[0.23,0.2,0.83,0.75], 'arrow-arena':[0.23,0.17,0.68,0.92], 'asteroid-drift':[0.3,0.02,0.86,0.82], 'battle-royale-island':[0.36,0.2,0.78,0.65], 'block-battle':[0.45,0.18,0.88,0.75], 'bomber-duel':[0.38,0.04,0.76,0.55], 'breakout-party':[0.12,0.2,0.66,0.75], 'bubble-battle':[0.19,0.17,0.66,0.71], 'bug-artillery':[0.3,0.26,0.78,0.92], 'color-of-money':[0.09,0.05,0.77,0.78], 'crossy-chaos':[0.35,0.25,0.75,0.7], 'disc-duel':[0.05,0.2,0.92,0.8], 'draw-it':[0.33,0.22,0.82,0.73], 'driller-duel':[0.14,0.15,0.86,0.56], 'duck-hunt-turn':[0.19,0.02,0.87,0.8], 'fight-night':[0.34,0.1,0.92,0.84], 'four-lights':[0.1,0.42,0.85,0.84], 'frogger-heads':[0.03,0.06,0.76,0.8], 'full-shambyahtzee':[0.09,0.12,0.97,0.75], 'gopher-hunt':[0.23,0.33,0.82,0.74], 'happy-gilmore-golf':[0.37,0.03,0.67,0.72], 'hungry-hungry-heads':[0,0.2,0.91,0.62], 'kingpin-bowling':[0.3,0.12,0.65,0.67], 'kitchen-service':[0.2,0.18,0.63,0.68], 'mars-missile-defense':[0.32,0.27,0.81,0.68], 'metal-gear-tank-duel':[0.58,0.15,0.96,0.6], 'moonraker-lander':[0.28,0.13,0.69,0.64], 'newlywed-spirit':[0.2,0.24,0.74,0.78], 'paper-route':[0.52,0.06,0.8,0.55], 'pong-duel':[0.18,0.05,0.97,0.65], 'price-bid-off':[0.22,0.18,0.65,0.87], 'raiders-ball-run':[0.42,0.11,0.82,0.72], 'rainbow-rivals':[0.45,0.12,0.82,0.6], 'review-pancakes':[0.36,0.16,0.83,0.55], 'roast-battle':[0.04,0.15,0.96,0.78], 'sean-of-the-dead':[0.11,0.07,0.66,0.94], 'shred-hero':[0.28,0.16,0.75,0.48], 'simon-faceoff':[0.14,0.15,0.82,0.7], 'snake-run':[0.39,0.04,0.78,0.63], 'sqwordle':[0.14,0.2,0.56,0.7], 'strategema-grid':[0.2,0.06,0.77,0.73], 'underdog-dodgeball':[0.18,0.24,0.86,0.72], 'warehouse-shift':[0.37,0.29,0.81,0.72], 'warriors-brawl':[0.43,0.12,0.73,0.72], 'wind-archery':[0.03,0,0.35,0.75], baseball:[.32,.13,.55,.46], 'black-sabbath-pinball':[.674,.299,.887,.533], bond:[.302,.394,.608,.762], bosses:[.296,.501,.58,.828],
 'bricks-breaker-quest':[.77,.478,.947,.656], broforce:[.579,.308,.816,.542], 'bucketheadland-pinball':[.387,.391,.799,.713], candy:[.668,.342,.795,.442],
 casino:[.412,.299,.688,.516], castlevania:[.555,.542,.758,.691], clue:[.746,.524,.827,.619], doom:[.526,.168,.831,.506], 'doom-2':[.454,.302,.731,.502],
 ducks:[.604,.352,.916,.519], 'greed-island-mancala':[.331,.034,.677,.251], hangman:[.258,.1,.709,.617], hyrule:[.565,.478,.77,.638],
 invaders:[.47,.63,.818,.805], kart:[.47,.258,.787,.601], 'king-gizzard-pinball':[.351,.305,.583,.668], matrix:[.6,.442,.826,.606],
 monopoly:[.647,.29,.929,.598], 'pac-maze-duel':[.374,.666,.902,.935],  'paddys-hole':[.30,.18,.86,.86], 'sundown-showdown':[.28,.17,.78,.93], 'battleship-fog':[.45,.05,.95,.58], 'office-dots-boxes':[.30,.05,.98,.70],  rush:[.287,0,.738,.58],
 smb:[.296,.493,.494,.792], sonic:[.597,.37,.836,.773], southpark:[.514,.395,.934,.794], tarantino:[.54,.483,.785,.626], taskmaster:[.619,.446,.819,.582],
 terminator:[.474,.378,.772,.597], trek:[.454,.218,.748,.478], trivia:[.44,.244,.829,.57],
 'angry-heads':[.51,.08,.84,.62], chutes:[.53,.04,.77,.40], 'deadite-checkers':[.70,.17,.93,.67], 'living-dead-horde':[.52,.03,.84,.86],
 'megatouch-photohunt':[.47,.06,.75,.70], 'neon-ball-storm':[.65,.04,.93,.55], pokemon:[.50,.08,.86,.73], 'shamb-uno':[.34,.02,.90,.56], 'traitors-guess-who':[.40,.18,.69,.73],
 // Arcade art batch 02 (GPT, Nov 13): main face of each picture
 'radical-bike':[.53,.01,.81,.39], 'flappy-disaster':[.66,.19,.90,.78], 'wopr-grid':[.58,.15,.86,.73], 'sewer-clash':[.61,.05,.81,.51], 'derezzed-cycles':[.44,.08,.87,.60], 'brawndo-fruit-merge':[.43,.02,.80,.66], 'home-alone-paint-can':[.62,.07,.85,.52], 'league-penalties':[.51,.18,.95,.66], 'fast-quarter-mile':[.75,.13,.91,.54], 'snake-v-snake':[.34,.19,.81,.71], 'banana-money-grab':[.56,.02,.88,.63], 'baseketball-shootout':[.39,.11,.72,.37]};
const KEY_BOX_DEFAULT=[.28,.15,.72,.85];
const keyBox=it=>KEY_BOX[it.fam?.key]||KEY_BOX[it.g?.id]||KEY_BOX[familyOf(it.g)]||KEY_BOX_DEFAULT;
// Behind the picture: a blurred copy covering the whole screen, shown only when the picture had to zoom out (no bare backdrop).
const keySlot=it=>it&&[it.fam?.key,it.g?.id,it.g&&familyOf(it.g)].find(k=>k&&dropArt('keyart',k));
const keyImg=it=>{const b=keyBox(it),u=e(keyArt(it));return `<canvas class="arc-keyfill" width="2" height="2" hidden></canvas><img src="${u}" alt="" data-box="${b.join(',')}" data-slot="${e(keySlot(it)||'')}">`;};
// The soft fill behind a picture that doesn't reach every edge: the picture shrunk to 32 px wide and darkened, stretched back
// up by the browser (that IS the blur). A live CSS blur of a full-screen picture was the phone's undoing (owner's video, Nov 5:
// whole screen blank for 3 frames when tapping fast, it ran out of graphics memory).
// The small copy is made off the main thread from the file (createImageBitmap with a resize) and kept per picture: drawing the
// full-size <img> into the canvas made the phone decode the whole 1600 px picture on the main thread, ~120 ms, at the moment a
// swipe let go (owner's video, Nov 5: "choppy"). Browsers without it draw the picture itself, later, off the swipe's frame.
const fills=new Map();
function fillFor(u,iw,ih){let p=fills.get(u);if(p)return p;const w=32,h=Math.max(2,Math.round(32*ih/iw));
 p=(typeof createImageBitmap==='function'&&typeof fetch==='function'?fetch(u).then(r=>r.blob()).then(b=>createImageBitmap(b,{resizeWidth:w,resizeHeight:h,resizeQuality:'low'})):Promise.reject()).catch(()=>null);
 fills.set(u,p);return p;}
function drawFill(cv,img){if(!cv||!img.naturalWidth||cv.dataset.src===img.currentSrc)return;const u=img.currentSrc||img.src;cv.dataset.src=u;
 fillFor(u,img.naturalWidth,img.naturalHeight).then(bm=>{if(cv.dataset.src!==u)return;const w=32,h=Math.max(2,Math.round(32*img.naturalHeight/img.naturalWidth));
  const paint=()=>{if(cv.dataset.src!==u)return;cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(bm||img,0,0,w,h);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,w,h);};
  if(bm)paint();else setTimeout(paint,400);});}
// Backgrounds kept ready (owner, Nov 3: "it should be immediate"): every picture is fetched once and held, so a new <img> of it
// has its bytes at once; the ones next to the focused tile are decoded too. Held images let the browser drop decoded pixels
// under memory pressure, so swapKeyArt below still waits for its own decode.
const warmed=new Map();
function warmPic(u,decode=false){if(!u||typeof Image==='undefined')return Promise.resolve();let w=warmed.get(u);
 if(!w){const im=new Image();im.decoding='async';w={im,load:new Promise(r=>{im.onload=im.onerror=r;})};im.src=u;warmed.set(u,w);}
 if(decode&&!w.dec)w.dec=w.load.then(()=>w.im.decode?.()).then(()=>{if(w.im.naturalWidth)void fillFor(w.im.currentSrc||u,w.im.naturalWidth,w.im.naturalHeight);}).catch(()=>{});return w.dec||w.load;}
let warmRun=0;
async function warmKeyArt(){if(typeof Image==='undefined')return;const run=++warmRun,items=current?.items||[],at=Math.max(0,items.findIndex(x=>x.key===state.focus));
 const near=items.map((it,i)=>[Math.abs(i-at),keyArt(it)]).filter(x=>x[1]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const all=Object.keys(USER_PORTRAITS).filter(k=>k.startsWith('keyart:')&&!/-logo$|-word-/.test(k)).map(k=>USER_PORTRAITS[k]);
 const list=[...new Set([...near,...all])];
 for(let i=0;i<list.length;i++){await warmPic(list[i],i<3);if(run!==warmRun)return;await new Promise(r=>setTimeout(r,30));}}
const SPILL=1.3;   // how much bigger than its area the faces' box may get before the picture zooms out instead
// The owner's locked setting (Background Picker) for the screen nearest this one, by shape first, then size, with that
// screen's size ({z,fx,fy,w,h}); null = automatic. Screens with the other layout (text beside the picture vs under it) only
// count when no locked screen has this one's.
const sideLayout=(w,h)=>w>=700||(w>h&&h<=520);
function lockedPlace(slot,W,H){const t=slot&&KEY_PLACE[slot];if(!t)return null;let best=null,bd=1e9;
 for(const [id,w,h] of KEY_SCREENS){if(!t[id])continue;const d=3*Math.abs(Math.log((W/H)/(w/h)))+.5*Math.abs(Math.log((W*H)/(w*h)))+(sideLayout(w,h)!==sideLayout(W,H)?9:0);if(d<bd){bd=d;best=[id,w,h];}}
 return best&&{...t[best[0]],id:best[0],w:best[1],h:best[2]};}
// A locked setting moved onto a screen that isn't exactly the one it was locked on (owner, Nov 3: "pick closest one and scale
// smart based on that one"). Zoom and focus point alone are relative to the screen's centre, so on a shorter or longer phone
// the faces drifted under the text, which is pinned to the bottom. Instead the faces' box keeps its place relative to the
// free space between the controls and the text (tall) or right of the text (wide), as the owner saw it on the locked screen:
// same share of the width, same gap above the text; with less height it first uses up the room above the faces and only
// then gets smaller, with more height the extra room is shared out like the room above and below them was. Edges the
// picture covered there stay covered when a small zoom or nudge does it. On the locked screen itself this gives exactly the
// locked placement. free = this screen's {x0,x1,y0,y1} free space; the locked screen's is worked out from it: the controls
// keep their height, the text and tiles their distance from the bottom and (wide) the text column its share of the width.
function mapLock(lock,box,iw,ih,W,H,free,side){
 const {w:Wr,h:Hr}=lock,cr=Math.max(Wr/iw,Hr/ih),sr=cr*lock.z,dwr=iw*sr,dhr=ih*sr,Lr=Wr/2-lock.fx*dwr,Tr=Hr/2-lock.fy*dhr;
 const ref={x0:side?free.x0*Wr/W:free.x0,x1:side?Wr-(W-free.x1)*Wr/W:Wr-(W-free.x1),y0:free.y0,y1:Hr-(H-free.y1)};
 const [bx0,by0,bx1,by1]=box,bcx=(bx0+bx1)/2;
 const By0=Tr+by0*dhr,BH=(by1-by0)*dhr,m0=By0-ref.y0,m1=ref.y1-(By0+BH),need=BH+m1+Math.min(m0,0),Ah=free.y1-free.y0;
 const k=Math.max(.55*W/Wr,Math.min(W/Wr,side?(free.x1-free.x0)/Math.max(1,ref.x1-ref.x0):9,need>1?Ah/need:9));   // never under 55% of the width ratio
 const slack=Ah-k*need,room=Math.max(m0,0)*k;
 const faceTop=free.y0+Math.min(m0,0)*k+(slack>=room?room+(slack-room)*(m0>0&&m1>0?m0/(m0+m1):.5):Math.max(0,slack));
 // across: the box's centre keeps its share of the free width
 const ux=(Lr+bcx*dwr-ref.x0)/Math.max(1,ref.x1-ref.x0),cx=free.x0+ux*(free.x1-free.x0);
 let s=sr*k;const cov={l:Lr<=.5,r:Lr+dwr>=Wr-.5,t:Tr<=.5,b:Tr+dhr>=Hr-.5};
 // an axis the picture filled there: zoom in a little (up to 12%, round the faces' centre) if that fills it here too
 const need2=Math.max(cov.l&&cov.r?W/(iw*s):1,cov.t&&cov.b?H/(ih*s):1),grow=need2>1&&need2<=1.12?need2:1;
 const fcy=faceTop+BH*k/2;s*=grow;
 const dw=iw*s,dh=ih*s;let L=cx-bcx*dw,T=fcy-(by0+by1)/2*dh;
 // covered edges stay covered, moving the picture at most a tenth of the screen and never pushing the faces further out of
 // the free space (on a short screen that nudge put them under the buttons)
 const pin=(p,d,len,lo,hi,f0,f1,a0,a1)=>{let q=p;if(lo&&hi&&d>=len)q=Math.min(0,Math.max(len-d,p));else if(lo)q=Math.min(p,0);else if(hi)q=Math.max(p,len-d);
  q=Math.max(p-Math.max(0,f0-a0),Math.min(p+Math.max(0,a1-f1),q));return Math.abs(q-p)<=len*.1?q:p;};
 L=pin(L,dw,W,cov.l,cov.r,L+bx0*dw,L+bx1*dw,free.x0,free.x1);T=pin(T,dh,H,cov.t,cov.b,T+by0*dh,T+by1*dh,free.y0,free.y1);
 return {s,left:L,top:T};}
const clampR=(v,lo,hi)=>lo>hi?(lo+hi)/2:Math.min(hi,Math.max(lo,v));
function placeKey(img,apply=true){
 const root=img?.closest?.('.arcade-console');if(!root||!img.naturalWidth||!img.dataset.box)return;
 const R=root.getBoundingClientRect(),W=R.width,H=R.height,iw=img.naturalWidth,ih=img.naturalHeight;if(!W||!H)return;
 const [bx0,by0,bx1,by1]=img.dataset.box.split(',').map(Number);
 const rel=sel=>{const el=root.querySelector(sel),r=el&&el.getBoundingClientRect();return r&&r.height?{l:r.left-R.left,t:r.top-R.top,r:r.right-R.left,b:r.bottom-R.top}:null;};
 const side=matchMedia('(min-width:700px),(orientation:landscape) and (max-height:520px)').matches;
 const info=rel('.arc-info'),row=rel('.arc-row-head')||rel('.arc-row');
 // clear of every control: below the top bar, the category pills and the player strip (and the search box when open)
 const top=Math.max(H*.06,...['.arc-top','.arc-pills','.arc-strip','.arc-search'].map(q=>rel(q)?.b||0))+8;
 // where the faces may go: tall = between the strip and the text; wide = right of the text (down to the tiles) or, when that
 // is narrow, the full width above the text; whichever lets the picture show biggest (closest to filling the screen)
 const bw=(bx1-bx0)*iw,bh=(by1-by0)*ih,cover=Math.max(W/iw,H/ih);
 const bot=(row?.t??H*.8)-8,areas=[];
 if(!side)areas.push([W*.02,top,W*.98,Math.max(top+60,info?info.t-6:H*.6)]);
 else{areas.push([info&&info.r<W*.75?info.r+12:W*.02,top,W*.98,Math.max(top+60,bot)]);if(info&&info.t-6-top>60)areas.push([W*.02,top,W*.98,info.t-6]);}
 const fitIn=a=>.95*Math.min((a[2]-a[0])/bw,(a[3]-a[1])/bh);
 const [ax0,ay0,ax1,ay1]=areas.reduce((a,b)=>fitIn(b)>fitIn(a)*1.02?b:a);
 // fill the screen first: the faces may spill a little past their area (into the text's edge, never the buttons) rather
 // than the picture zooming out and leaving empty space (owner, Nov 3: "a little covering isn't the end of the world")
 const s0=Math.min(cover,fitIn([ax0,ay0,ax1,ay1])*SPILL,.94*W/bw,.94*(H-top)/bh);   // but never past the screen's edges
 const lock=lockedPlace(img.dataset.slot,W,H);
 const mapped=lock&&mapLock(lock,[bx0,by0,bx1,by1],iw,ih,W,H,side?{x0:info&&info.r<W*.75?info.r+12:W*.02,x1:W*.98,y0:top,y1:Math.max(top+60,bot)}:{x0:0,x1:W,y0:top,y1:Math.max(top+60,info?info.t-6:H*.6)},side);
 const s=mapped?mapped.s:s0,dw=iw*s,dh=ih*s;
 // wide: the box sits right of the text when it fits there, else as far right as it can
 const cx=(ax0+ax1)/2,cy=(ay0+ay1)/2;
 // keep the box inside its area; cover the screen on an axis where the picture is big enough, else stay inside the screen
 // when the faces are bigger than their area, `bias` says where they spill: 0 = keep their top edge (spill down into the
 // text on tall screens), 1 = keep their right edge (spill left towards the text on wide ones)
 const solve=(want,d,L,b0,b1,a0,a1,bias)=>{const lo=a0-b0*d,hi=a1-b1*d,p=lo>hi?lo+(hi-lo)*bias:clampR(want,lo,hi);const c0=d>=L?L-d:0,c1=d>=L?0:L-d;
  const l2=Math.max(lo,c0),h2=Math.min(hi,c1);return l2<=h2?clampR(p,l2,h2):p;};
 const left=mapped?mapped.left:solve(cx-(bx0+bx1)/2*dw,dw,W,bx0,bx1,ax0,ax1,1),topP=mapped?mapped.top:solve(cy-(by0+by1)/2*dh,dh,H,by0,by1,ay0,ay1,side?.35:0);
 // edges that end on screen fade into the backdrop
 const f=(n,d)=>n?`${Math.round(d*.16)}px`:'0px',fl=left>1,fr=left+dw<W-1,ft=topP>1,fb=topP+dh<H-1;
 const mask=(fl||fr||ft||fb)?`linear-gradient(90deg,#0000,#000 ${f(fl,dw)},#000 calc(100% - ${f(fr,dw)}),#0000),linear-gradient(180deg,#0000,#000 ${f(ft,dh)},#000 calc(100% - ${f(fb,dh)}),#0000)`:'none';
 const fill=img.previousElementSibling;if(fill?.classList.contains('arc-keyfill')){fill.hidden=!(fl||fr||ft||fb);if(!fill.hidden)drawFill(fill,img);}
 Object.assign(img.style,{left:left+'px',top:topP+'px',width:dw+'px',height:dh+'px',maskImage:mask,webkitMaskImage:mask,maskComposite:'intersect',webkitMaskComposite:'source-in'});
 img.classList.add('placed');
 // the shade stays light over the faces' area (theme.css .has-key .arc-shade reads these)
 // a locked picture keeps the shade the owner saw in the Background Picker: clear from the controls down to the tiles
 // (wide) or to the text (tall)
 const sy0=lock?top:ay0,sy1=lock?(side?bot:(info?info.t-6:H*.6)):ay1;
 img._shade={above:!lock&&side&&ax0<W*.1,y0:(sy0/H*100).toFixed(1)+'%',y1:(sy1/H*100).toFixed(1)+'%'};if(apply)applyShade(img);
}
function applyShade(img){const root=img?.closest?.('.arcade-console'),sh=img?._shade;if(!root||!sh)return;root.classList.toggle('key-above',sh.above);
 root.style.setProperty('--key-y0',sh.y0);root.style.setProperty('--key-y1',sh.y1);}
const placeKeys=()=>{if(typeof document!=='undefined')document.querySelectorAll('.arc-keyart img').forEach(placeKey);};
if(typeof document!=='undefined'){document.addEventListener('load',ev=>{if(ev.target?.closest?.('.arc-keyart'))placeKey(ev.target,!!ev.target.closest('.arc-key-front'));},true);
 let rz=0;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(placeKeys);});}
// A game's own logo (assets/keyart/<game id or family key>-logo.*, transparent) replaces the plain title on the hero, the version page and the tile.
const logoOf=it=>it&&(it.fam?.collection?dropArt('keyart',it.fam.key+'-logo'):dropArt('keyart',it.fam?.key&&it.fam.key+'-logo')||dropArt('keyart',it.g&&artId(it.g)+'-logo')||dropArt('keyart',it.g?.id&&it.g.id+'-logo')||(it.g&&familyOf(it.g)&&dropArt('keyart',familyOf(it.g)+'-logo')));
const titleHTML=(title,logo)=>logo?`<h2 class="arc-title arc-title-logo"><span>${e(title)}</span><img src="${e(logo)}" alt="" draggable="false"></h2>`:`<h2 class="arc-title">${e(title)}</h2>`;
function art(g,{fam=null,size=''}={}){
 const drop=tileArt(fam?.key)||tileArt(g?.id)||(g?.id&&tileArt(familyOf(g)));if(drop)return `<img class="arc-cut arc-drop${size}" src="${e(drop)}" alt="" loading="lazy" draggable="false">`;
 const cid=fam?.hero&&own(fam.hero)?fam.hero:g?.id?heroId(g):null;
 if(cid)return `<img class="arc-cut${size}" src="${e(own(cid))}" alt="" loading="lazy" draggable="false">`;
 const gameArt=g&&g.id!=='wopr-grid'&&ART[`game:${g.id}`];
 if(gameArt)return `<img class="arc-card-art${size}" src="${e(gameArt)}" alt="" loading="lazy" draggable="false">`;
 return `<span class="arc-emoji${size}" aria-hidden="true">${e(g?.icon||'🎮')}</span>`;
}

// ---- the screen ----
const state={focus:null,grid:false,scores:null,path:[]};// path = the groups opened, top first
let current=null;
// opts: {list, partsFor(g), filter, filters:[[id,label]], query, strip (1P/online strip HTML), devStrip, extraBosses}
function arcadeConsoleHTML(opts){
 const {list,filter,filters,query,strip,devStrip,pool=list,extraBosses=[]}=opts;
 const byId=new Map();for(const g of pool)byId.set(g.id,g);for(const g of list)if(!byId.has(g.id))byId.set(g.id,g);
 byId.bosses=[...pool.filter(g=>g.bossId),...extraBosses.filter(g=>!byId.has(g.id))];
 // a group that has nothing left to show (1P / online hides games) closes itself
 while(state.path.length&&!kidItems(state.path.at(-1),byId).length)state.path.pop();
 let items;
 if(state.path.length)items=kidItems(state.path.at(-1),byId);
 else if(query||['boss','pokemon','variants'].includes(filter))items=list.map(g=>({key:'g:'+g.id,g}));// a search and these lists show the games themselves
 else if(filter==='all'){items=TOP.map(k=>k[0]==='!'?byId.get(k.slice(1))&&{key:'g:'+k.slice(1),g:byId.get(k.slice(1))}:groupItem(k,byId)).filter(Boolean);for(const g of list)if(!pathTo(g).length&&!TOP.includes('!'+g.id))items.push({key:'g:'+g.id,g});}
 else{items=[];const seen=new Set();// Home, Favorites, categories: a franchise is one tile (its group), anything else the game
  for(const g of list){const k=groupOf(g),it=k&&!GROUP.get(k).collection?groupItem(k,byId):{key:'g:'+g.id,g};if(it&&!seen.has(it.key)){seen.add(it.key);items.push(it);}}}
 const inGroup=state.path.length?GROUP.get(state.path.at(-1)):null;
 current={...opts,items,byId,inGroup};
 let at=items.findIndex(it=>it.key===state.focus);if(at<0){at=0;state.focus=items[0]?.key||null;}
 const main=filters.filter(([id])=>MAIN_PILLS.has(id)),more=filters.filter(([id])=>!MAIN_PILLS.has(id)),inMore=more.some(([id])=>id===filter);
 const pills=main.map(([id,label])=>`<button class="arc-pill${id===filter?' on':''}" data-action="filter" data-id="${e(id)}">${e(label)}</button>`).join('')
  +(more.length?`<label class="arc-pill arc-more${inMore?' on':''}"><select class="arc-cat-select" aria-label="More categories"><option value=""${inMore?'':' selected'}>Categories</option>${more.map(([id,label])=>`<option value="${e(id)}"${id===filter?' selected':''}>${e(label)}</option>`).join('')}</select></label>`:'');
 const tiles=items.map((it,i)=>tileHTML(it,i,i===at)).join('');const root0=items[at];
 return `<main class="arcade-console${root0&&keyArt(root0)?' has-key':''}${inGroup?' in-group':''}" style="${heroVars(items[at])}"><div class="arc-wash" aria-hidden="true"></div>
  <div class="arc-keyart" aria-hidden="true"><div class="arc-layer arc-key-front">${items[at]&&keyArt(items[at])?keyImg(items[at]):''}</div><div class="arc-layer"></div></div>
  <div class="arc-hero-art" aria-hidden="true">${items[at]&&!keyArt(items[at])?`<div class="arc-layer">${heroArt(items[at])}</div>`:''}</div><div class="arc-shade" aria-hidden="true"></div>
  <header class="arc-top">${inGroup?`<button class="arc-icon" data-arc-up aria-label="Back">←</button><b class="arc-brand arc-brand-group">${e(inGroup.title)}</b>`:'<button class="arc-icon" data-action="home" aria-label="Back to the title screen">←</button><b class="arc-brand">Arcade</b>'}
   <span class="arc-top-r"><button class="arc-icon" data-action="arcade-random" aria-label="Random game" title="Random game">🎲</button><button class="arc-icon arc-search-btn${query?' on':''}" data-arc-search aria-label="Search games">⌕</button></span></header>
  <div class="arc-search"${query?'':' hidden'}><input id="catalog-search" type="search" value="${e(query)}" placeholder="Search games or shows…" aria-label="Search games" autocomplete="off"></div>
  <nav class="arc-pills" aria-label="Game categories">${pills}</nav>
  <div class="arc-strip">${strip||''}</div>
  <section class="arc-info arc-info-in" aria-live="polite">${items[at]?infoHTML(items[at]):`<p class="arc-empty">${query?'Nothing here yet. Try another category.':filter==='favorites'?'Tap ☆ on any game to keep it here.':'Nothing here yet. Try another category.'}</p>`}</section>
  <div class="arc-row-head"><span class="arc-row-label">${e(inGroup?inGroup.title:filters.find(f=>f[0]===filter)?.[1]||'Games')} · ${items.length}</span>${items.length>1?'<button class="arc-viewall" data-arc-all>View all ▸</button>':''}</div>
  <div class="arc-row" role="listbox" aria-label="Games">${tiles}${!query&&filter!=='all'&&!inGroup?`<button class="arc-tile arc-tile-all" data-arc-all aria-label="View all games"><span class="arc-tile-allart" aria-hidden="true">▦</span><span class="arc-tile-name"><span>View all</span></span></button>`:''}</div>
  ${devStrip?`<div class="arc-dev">${devStrip}</div>`:''}
  <section class="arc-grid-page"${state.grid?'':' hidden'} aria-label="All games">${state.grid?gridHTML():''}</section></main>`;
}
// Everything a group holds (all levels down) that this list can show; bosses = beaten + still locked.
function membersOf(key,byId){const gr=GROUP.get(key);if(!gr)return [];if(key==='bosses')return byId.bosses;const out=[];
 for(const k of gr.kids){if(k.id){const g=byId.get(k.id);if(g)out.push(g);}else out.push(...membersOf(k.f,byId));}return out;}
// The tiles inside a group, in the table's order: its games and its sub-groups.
function kidItems(key,byId){const gr=GROUP.get(key);if(!gr)return [];if(key==='bosses')return byId.bosses.map(g=>({key:'g:'+g.id,g}));
 return gr.kids.map(k=>k.id?byId.get(k.id)&&{key:'g:'+k.id,g:byId.get(k.id)}:groupItem(k.f,byId)).filter(Boolean);}
// One tile for a group (a franchise with just one game showing is that game's own tile).
function groupItem(key,byId){const fam=GROUP.get(key),members=membersOf(key,byId);if(!fam||!members.length)return null;
 if(members.length===1&&!fam.collection&&key!=='bosses')return {key:'g:'+members[0].id,g:members[0]};
 return {key:'f:'+key,fam,members,g:members.find(g=>g.id===fam.cover)||members[0],count:key==='bosses'?members.length:kidItems(key,byId).length};}
function heroVars(it){const g=it?.g,h=hue(it?.fam?.title||g?.source||'');return `--arc-h:${h}`;}
function heroArt(it){return art(it.g,{fam:it.fam,size:' big'});}
// A collection's tile (until it has its own tile art) = a 2x2 mosaic of the first four things inside it, so it never looks
// like the one game whose picture stands in for it.
function collage(it){const kids=kidItems(it.fam.key,current.byId).slice(0,4);
 return `<span class="arc-collage n${kids.length}" aria-hidden="true">${kids.map(k=>`<span>${tileArt(k.fam?.key)||tileArt(k.g.id)||(!k.fam&&tileArt(familyOf(k.g)))?`<img src="${e(tileArt(k.fam?.key)||tileArt(k.g.id)||tileArt(familyOf(k.g)))}" alt="" loading="lazy" draggable="false">`:art(k.g,{fam:k.fam})}</span>`).join('')}</span>`;}
const tileArtOf=it=>it.fam?.collection&&!tileArt(it.fam.key)?collage(it):art(it.g,{fam:it.fam});
// inside a franchise, versions that share its picture and logo get their own name on the tile (Act 1, Act 2, ...)
// (words every version shares are left off: "Hungover Hill Zone Act 1/2/3" → "Act 1")
function verName(g,f){const own=shortTitle(g,f),sib=(current?.items||[]).filter(x=>!x.fam&&x.g).map(x=>shortTitle(x.g,f).split(' '));
 if(sib.length<2)return own;const w=own.split(' ');let n=0;while(n<w.length-1&&sib.every(s=>s[n]===w[n]))n++;if(n&&/^[\dIVX]+$/.test(w.slice(n).join(' ')))n--;return w.slice(n).join(' ');}// keep 'Act' before a bare number
const ownLook=g=>!!(dropArt('keyart',g.id+'-logo')||tileArt(g.id));// a version with its own logo or tile needs no name tag
const verTag=it=>{const f=current?.inGroup;if(!f||f.collection||it.fam||!it.g||ownLook(it.g))return '';return `<span class="arc-ver-tag" aria-hidden="true">${e(verName(it.g,f))}</span>`;};
function tileHTML(it,i,on){const g=it.g,locked=!it.fam&&!current.partsFor(g).open;
 return `<button class="arc-tile${on?' on':''}${locked?' locked':''}" role="option" aria-selected="${on}" data-arc-focus="${i}" style="--arc-h:${hue(it.fam?.title||g.source)};--i:${Math.min(i,14)}" aria-label="${e(it.fam?.title||g.arcadeTitle||g.title)}">${tileArtOf(it)}${verTag(it)}${it.fam?`<span class="arc-count">×${it.count}</span>`:''}${locked?'<span class="arc-lock" aria-hidden="true">🔒</span>':''}${logoOf(it)?`<span class="arc-tile-name has-logo" aria-hidden="true"><img src="${e(logoOf(it))}" alt="" loading="lazy" draggable="false"></span>`:`<span class="arc-tile-name" aria-hidden="true"><span>${e(tileName(it))}</span></span>`}</button>`;}
// The name on a tile: the family or game title, the separator dropped so it wraps cleanly on two lines.
const tileName=it=>(it.fam?.title||it.g.arcadeTitle||it.g.title).replace(/^Boss · /,'').replace(/ · /,' ');
// The genre line sits under the title/logo, above the chips (owner, Nov 3: above the logo it ran across the faces).
// A collection with a hub game (owner, Dec 20: Game Shows opens The Game Show Channel): its Start button plays the hub,
// "All games" still opens the shelf.
const HUB={shows:'game-show-guide'};
function hubPlay(key){const g=HUB[key]&&current?.byId.get(HUB[key]);if(!g)return '';const p=current.partsFor(g);return p.open&&/data-action="arcade-(game|solo)"/.test(p.play)?quick(p.play).replace(/>[^<>]*<\/button>\s*$/,'>Start game ▸</button>'):'';}
function infoHTML(it){
 if(it.fam){const f=it.fam,n=it.members.length,played=it.members.filter(g=>store.profile.played.includes(g.id)).length,kids=kidItems(f.key,current.byId);
  const names=kids.map(k=>k.fam?k.fam.title:shortTitle(k.g,f));
  return `${titleHTML(f.title,logoOf(it))}<div class="arc-src">${e(f.sub)}</div><div class="arc-chips"><span>${n} ${f.key==='bosses'?'bosses':f.collection?'games':'versions'}</span>${played?`<span>${played} played</span>`:''}${f.key==='bosses'?`<span>${it.members.filter(g=>current.partsFor(g).open).length} beaten</span>`:''}</div>
   <p class="arc-rules">${e(names.slice(0,8).join(' · '))}${names.length>8?' …':''}</p>
   <div class="arc-actions">${hubPlay(f.key)}<button class="arc-cta${HUB[f.key]&&current.byId.get(HUB[f.key])?' arc-cta-2':''}" data-arc-open="${e(f.key)}">${HUB[f.key]&&current.byId.get(HUB[f.key])?'All games ▸':'Open ▸'}</button></div>`;}
 const g=it.g,p=current.partsFor(g),mid=artId(g),mg=mid!==g.id&&(current.byId.get(mid)||require("src/gameRegistry.js").gameById?.(mid))||g;   // the picked mode's own source and rules
 const f=current.inGroup,ver=f&&!f.collection&&!ownLook(g)?verName(g,f):'';
 return `${titleHTML(g.arcadeTitle||g.title,logoOf(it))}<div class="arc-src">${ver?`<b class="arc-ver-name">${e(ver)}</b> · `:''}${e(mg.srcLabel||mg.source)} · ${e(catName(g))}</div><div class="arc-chips">${p.chips.map(c=>`<span>${c}</span>`).join('')}${g.modeCount?`<span>${g.modeCount} MODES</span>`:''}${recordHTML(g.id)}</div>
  <p class="arc-rules">${e(mg.rules||g.rules||'')}</p>${modePickHTML(g)}<div class="arc-actions">${quick(p.play)}${starHTML(g)}${p.dev||''}</div>`;
}
// Games with modes (one tile per game, R81) pick the mode right on the hero: games with their own title screen
// (DOOM, Seanic, pinball, bowling...) no longer show our title screen with its mode chips (owner, Dec 20).
function modePickHTML(g){const m=g.modeCount&&modesOf(g.id);if(!m)return '';const cur=lastMode(m.lead);
 return `<div class="arc-modes" role="group" aria-label="${e(m.word)}"><small>${e(m.word)}</small><div>${m.modes.map(x=>`<button type="button" data-arc-mode="${e(x.id)}" class="${x.id===cur?'on':''}" aria-pressed="${x.id===cur}">${e(x.label)}</button>`).join('')}</div></div>`;}
// The ☆ next to a game's play button keeps it on the Favorites shelf.
// The shared scoreboard (ROADMAP I13, src/scores.js): a 🏆 chip with the record and who holds it (from the last copy this phone
// saw, refreshed when the game is focused); tapping it opens the top 10 from every phone.
const recordText=t=>t?.top?.length?`🏆 ${t.top[0].score.toLocaleString()} · ${t.top[0].name}`:'';
function recordHTML(id){const txt=recordText(cachedTop(id));return `<button class="arc-record" data-arc-scores="${e(id)}"${txt?'':' hidden'}>${e(txt)}</button>`;}
let recordRun=0;
async function refreshRecord(id){const run=++recordRun,t=await loadTop(id);if(run!==recordRun)return;
 document.querySelectorAll(`.arcade-console .arc-record[data-arc-scores="${CSS.escape(id)}"]`).forEach(b=>{const txt=recordText(t);if(b.textContent!==txt)b.textContent=txt;if(b.hidden!==!txt)b.hidden=!txt;});
 if(state.scores===id)drawScores(id,t);}
const CHAR_IDS=new Set(CHARACTERS.map(c=>c.id));
const myNames=()=>new Set((store.setupNames||[]).map(n=>String(n||'').trim().toLowerCase()).filter(Boolean));
const ago=at=>{const d=Math.floor((Date.now()-at)/86400000);return d<1?'today':d<2?'yesterday':d<30?`${d} days ago`:new Date(at).toLocaleDateString();};
function drawScores(id,t){const box=document.querySelector('.arcade-console .arc-scores');if(!box)return;const g=current?.items.map(x=>x.g).find(x=>x?.id===id),mine=myNames(),top=t?.top||[];
 box.innerHTML=`<div class="arc-scores-card" role="dialog" aria-label="Scoreboard"><header><h3>🏆 ${e(g?.title||'Scoreboard')}</h3><button class="arc-icon" data-arc-scores-close aria-label="Close">✕</button></header>
  ${top.length?`<ol>${top.map((r,i)=>{const face=own(r.character)||(CHAR_IDS.has(r.character)?portraitURL(r.character):null);return `<li class="${mine.has(String(r.name).toLowerCase())?'me':''}"><b>${i+1}</b>${face?`<img src="${e(face)}" alt="" loading="lazy">`:`<span class="arc-scores-face">${e(String(r.name||'?')[0])}</span>`}<span class="n">${e(r.name)}<small>${e(ago(r.at))}</small></span><span class="s">${Number(r.score).toLocaleString()}</span></li>`;}).join('')}</ol>`:`<p class="arc-scores-empty">${t?'No scores yet. Play it in 1 Player to set the first one.':'Loading…'}</p>`}
  <p class="arc-scores-note">${!t?'':t.fresh?'Best score of every player, from every phone. 1-player runs count.':`Offline: the board as this phone last saw it (${e(ago(t.at))}).`}</p></div>`;}
function openScores(id){const root=document.querySelector('.arcade-console');if(!root)return;let box=root.querySelector('.arc-scores');
 if(!box){box=document.createElement('div');box.className='arc-scores';root.append(box);}state.scores=id;box.hidden=false;const t=cachedTop(id);drawScores(id,t&&{...t,fresh:false});void refreshRecord(id);}
function closeScores(){state.scores=null;const box=document.querySelector('.arcade-console .arc-scores');if(box){box.hidden=true;box.innerHTML='';}}
function starHTML(g){const on=(store.profile.favorites||[]).includes(g.id);return `<button class="arc-star${on?' on':''}" data-arc-star="${e(g.id)}" aria-pressed="${on}" aria-label="${on?'Remove from favorites':'Add to favorites'}">${on?'★':'☆'}</button>`;}
// The console's Play buttons start the game at once (no Start/Back card; app.js passes quick to requestGame).
const quick=html=>String(html).replace(/data-action="arcade-(game|solo)"/,'data-quick="1" data-action="arcade-$1"');
const catName=g=>g.bossId?'Boss':g.pokemon?'Pokémon':[...categoriesOf(g)].map(c=>CAT_NAME[c]).filter(Boolean)[0]||'Game';
function shortTitle(g,f){const t=g.title.replace(/^Boss · /,'');const parts=t.split(' · ');return parts.length>1&&norm(parts[0]).includes(norm(f.title).slice(0,5))?parts.slice(1).join(' · '):t.replace(/^Broforce: /,'');}
// Focus a tile without rebuilding the screen (fast, keeps the row's scroll position).
// "View all": every tile of the current list as big blocks you scroll through (owner, Nov 3).
function gridHTML(){if(!current)return '';const lab=current.filters.find(f=>f[0]===current.filter)?.[1]||'Games';
 return `<header class="arc-fam-top"><button class="arc-icon" data-arc-grid-close aria-label="Back to the Arcade">←</button><div><div class="arc-src">${current.items.length} ${current.items.length===1?'game':'tiles'}</div><h2 class="arc-title">${e(lab)}</h2></div></header>
  <div class="arc-block-grid">${current.items.map((it,i)=>{const g=it.g,locked=!it.fam&&!current.partsFor(g).open;
   return `<button class="arc-block${locked?' locked':''}" data-arc-pick="${i}" style="--arc-h:${hue(it.fam?.title||g.source)};--i:${Math.min(i,16)}"><span class="arc-block-art">${tileArtOf(it)}${it.fam?`<span class="arc-count">×${it.count}</span>`:''}${locked?'<span class="arc-lock" aria-hidden="true">🔒</span>':''}</span><span class="arc-block-name">${e(it.fam?.title||g.title)}</span><span class="arc-block-sub">${e(it.fam?it.fam.sub:catName(g))}</span></button>`;}).join('')}</div>`;}
function openGrid(){const root=document.querySelector('.arcade-console');if(!root)return;state.grid=true;const s=root.querySelector('.arc-grid-page');s.classList.remove('arc-fam-out');s.innerHTML=gridHTML();s.hidden=false;s.scrollTop=0;restart(s,'arc-fam-in');}
function closeGrid(){state.grid=false;const s=document.querySelector('.arcade-console .arc-grid-page');if(!s)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){s.hidden=true;s.innerHTML='';return;}s.classList.add('arc-fam-out');setTimeout(()=>{if(state.grid)return;s.hidden=true;s.innerHTML='';s.classList.remove('arc-fam-out');},260);}
// Swap a picture layer: the new one slides/fades in while the old one fades out (direction follows the tile row).
// The hero picture (games without key art): at most the old and the new one exist; the new one is decoded off screen first,
// then fades in (opacity only) and the old one is removed. Nothing slides or scales: big moving layers made phones drop frames.
let heroRun=0;
function swapLayer(box,html){if(!box)return;const run=++heroRun,old=[...box.children];
 const drop=()=>old.forEach(o=>{o.classList.add('arc-fade-out');setTimeout(()=>o.remove(),240);});
 if(!html){drop();return;}const layer=document.createElement('div');layer.className='arc-layer arc-fade-in';layer.innerHTML=html;
 const imgs=[...layer.querySelectorAll('img')];imgs.forEach(im=>{im.loading='eager';});
 Promise.race([Promise.all(imgs.map(im=>Promise.resolve(im.decode?.()).catch(()=>{}))),new Promise(r=>setTimeout(r,300))]).then(()=>{
  if(run!==heroRun||!box.isConnected){return;}[...box.children].filter(c=>!old.includes(c)).forEach(c=>c.remove());box.append(layer);drop();});}
// The background: exactly two slots, reused for good (owner's video, Nov 5: every tap used to add another full-screen picture
// layer, with its own blurred copy and an endless zoom, and the old ones lingered; tapping fast stacked them until the phone ran
// out of graphics memory and showed a blank screen). The new picture goes into the hidden slot, is decoded and placed there,
// then the slots swap with a short opacity fade and the old slot is emptied. A tap during a fade finishes it at once.
let keySwap=0;
function keySlots(box){let [a,b]=box.children;if(!a){a=document.createElement('div');a.className='arc-layer arc-key-front';box.append(a);}
 if(!b){b=document.createElement('div');b.className='arc-layer';box.append(b);}return a.classList.contains('arc-key-front')?[a,b]:[b,a];}
const decodeImg=im=>Promise.resolve(im?.decode?.()).catch(()=>{}),waitMs=ms=>new Promise(r=>setTimeout(r,ms));
// The old front slot leaves: it fades, and after a swipe it carries on drifting the way it was thrown.
function keyOut(front,o){front.classList.remove('arc-key-front');
 if(o.dir){const cur=parseFloat(front.style.translate)||0;front.classList.add('arc-key-leaving');front.style.transition='opacity .28s ease,translate .36s cubic-bezier(.2,.7,.3,1)';front.style.translate=`${(cur-o.dir*o.W*.22).toFixed(0)}px 0`;front.style.opacity='';}
 front._clear=setTimeout(()=>{front.classList.remove('arc-key-leaving');if(!front.classList.contains('arc-key-front')){front.innerHTML='';front.style.translate='';front.style.transition='';front.style.opacity='';}},380);}
// o.pre = a swipe's prepared neighbour (its picture already in the hidden slot, decoded and placed while the finger moved)
function swapKeyArt(box,it,key,then,o={}){if(!box)return;const run=++keySwap;let [front,back]=keySlots(box);
 const pre=o.pre&&o.pre.back===back&&o.pre.key===key&&back.firstChild?o.pre:null;
 for(const l of [front,back])clearTimeout(l._clear);
 if(!pre){// finish whatever fade is running: the front shows, the other slot is empty
  for(const l of [front,back]){l.style.transition='none';l.classList.remove('arc-key-leaving');}back.classList.remove('arc-key-front');back.innerHTML='';back.style.translate='';back.style.opacity='';void box.offsetWidth;for(const l of [front,back])l.style.transition='';}
 if(!key){keyOut(front,o);then();return;}
 if(!pre)back.innerHTML=keyImg(it);const img=back.querySelector('img:not(.arc-keyfill)')||back.querySelector('img');
 const show=()=>{if(run!==keySwap||!box.isConnected)return;if(!pre?.placed)placeKey(img,!o.dir);if(o.dir)o.shade=img;then();
  // from the opacity the drag left it at to fully shown, on the stylesheet's fade
  back.style.transition=o.dir?'opacity .2s ease-out':'';back.style.opacity='';back.classList.add('arc-key-front');keyOut(front,o);};
 (pre?pre.dec:Promise.race([decodeImg(img),waitMs(1500)])).then(show);}
// The text block of a game, built off the page with its pictures (logo, chips) decoded, so it can go in whole in one frame.
function buildInfo(it){const tmp=document.createElement('div');tmp.innerHTML=infoHTML(it);const imgs=[...tmp.querySelectorAll('img')];for(const im of imgs)im.loading='eager';
 return {tmp,ready:Promise.race([Promise.all(imgs.map(decodeImg)),waitMs(300)])};}
let infoRun=0;
function swapInfo(info,it,dir=0){const run=++infoRun,b=buildInfo(it);
 b.ready.then(()=>{if(run!==infoRun||!info.isConnected)return;info.classList.remove('arc-info-in');info.replaceChildren(...b.tmp.childNodes);
  info.style.transition='';info.style.opacity='';info.style.transform='';});}
// After a swipe (owner, Nov 5: "choppy"): the old text carries on out the way it was thrown, at the finger's speed, then the new
// text (built while the finger was still moving) slides in from the other side. Both are compositor animations (transform and
// opacity only, Web Animations), nothing waits on a decode at the moment of release and nothing reads layout in between.
function swipeInfo(info,it,{dir,W,v=0,pre,dx=0}){const run=++infoRun,b=pre?.info||buildInfo(it);
 const cur=dx,op=Math.max(.25,1-Math.abs(dx)/(W*.7));   // where the drag left it (swipeMove), without reading styles back
 const sp=Math.max(1.2,Math.abs(v)),d=Math.round(Math.max(120,Math.min(200,W*.3/sp))),outX=cur-dir*Math.max(W*.22,sp*d*.6);
 info.style.transition='none';info.style.transform='';info.style.opacity='';
 const a=info.animate?.([{transform:`translateX(${cur}px)`,opacity:op},{transform:`translateX(${outX}px)`,opacity:0}],{duration:d,easing:'cubic-bezier(.25,.6,.6,1)',fill:'forwards'});
 Promise.all([b.ready,waitMs(d)]).then(()=>{if(run!==infoRun||!info.isConnected){a?.cancel();return;}info.classList.remove('arc-info-in');info.replaceChildren(...b.tmp.childNodes);a?.cancel();
  info.animate?.([{transform:`translateX(${(dir*W*.32).toFixed(0)}px)`,opacity:0},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'});});}
function restart(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
let tileRun=0;
function focusTile(i,{scroll=true,swipe=null}={}){
 const root=document.querySelector('.arcade-console');if(!root||!current)return;const it=current.items[i];if(!it)return;
 const was=current.items.findIndex(x=>x.key===state.focus);if(was===i)return;
 const pre=swipe?.pre&&swipe.pre.j===i?swipe.pre:null;if(prep&&prep!==pre)dropPrep(root);prep=null;
 state.focus=it.key;root.style.setProperty('--arc-dir',i>=was?1:-1);
 const key=keyArt(it),h=hue(it.fam?.title||it.g.source),ko=swipe?{pre,dir:swipe.dir,W:swipe.W}:{};
 swapKeyArt(root.querySelector('.arc-keyart'),it,key,()=>{if(!swipe)root.style.setProperty('--arc-h',h);root.classList.toggle('has-key',!!key);swapLayer(root.querySelector('.arc-hero-art'),key?'':heroArt(it));},ko);
 const info=root.querySelector('.arc-info');if(swipe)swipeInfo(info,it,{...swipe,pre});else swapInfo(info,it);
 if(store.profile?.settings.sound)tone(660+((i%5)*40),.05,.02,'triangle');
 // the rest (tile highlight, the row's scroll, the record chip, warming the neighbours) waits until a swipe's slide is done,
 // so none of it lands in the frames of the animation
 const run=++tileRun,rest=()=>{if(run!==tileRun||!root.isConnected)return;
  root.querySelectorAll('.arc-tile').forEach((t,j)=>{t.classList.toggle('on',j===i);t.setAttribute('aria-selected',String(j===i));});
  const tile=root.querySelectorAll('.arc-tile')[i];if(scroll&&tile)tile.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',inline:'center',block:'nearest'});
  if(swipe){root.style.setProperty('--arc-h',h);if(ko.shade)applyShade(ko.shade);}
  if(it.g)void refreshRecord(it.g.id);for(const d of [1,-1])warmPic(keyArt(current.items[i+d]),true);for(const d of [2,-2])warmPic(keyArt(current.items[i+d]));};
 if(swipe)setTimeout(rest,420);else rest();
}
// Open a group (owner, Nov 11): the same Arcade screen with the group's own tiles; ← goes back up a level.
function enterGroup(key){if(!GROUP.has(key))return;state.path.push(key);state.focus=null;state.grid=false;rebuild();}
function upGroup(){const k=state.path.pop();state.focus=k?'f:'+k:null;state.grid=false;rebuild();}
const rebuild=()=>setFilter(current?.filter||'featured',true);
// After a rebuild: put the focused tile in view (no animation) and reopen the version page if one was open.
function installArcadeConsole(){const root=document.querySelector('.arcade-console');if(!root||!current)return;placeKeys();warmKeyArt();
 const i=current.items.findIndex(it=>it.key===state.focus);if(current.items[i]?.g&&!current.items[i].fam)void refreshRecord(current.items[i].g.id);state.scores=null;const tile=root.querySelectorAll('.arc-tile')[i];if(tile){const row=root.querySelector('.arc-row');row.scrollLeft=tile.offsetLeft-row.clientWidth/2+tile.clientWidth/2;}}
// The dice button: this game's own page (its picture, rules and Play button), not the game itself. It stays on this list when the
// game has its own tile here; otherwise it returns the category to switch to, whose list shows every game on its own.
function focusArcadeGame(g){state.path=pathTo(g);state.focus='g:'+g.id;state.grid=false;
 if(!state.path.length){const i=current?current.items.findIndex(it=>it.key===state.focus):-1;if(i>=0&&document.querySelector('.arcade-console')){focusTile(i);return null;}}
 return state.path.length?current?.filter||'all':'all';}
function resetArcadeConsole(){state.focus=null;state.grid=false;state.path=[];}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{
 if(ev.target.closest?.('.arcade-console .arc-scores')&&!ev.target.closest('.arc-scores-card')||ev.target.closest?.('[data-arc-scores-close]')){closeScores();return;}
 const sb=ev.target.closest?.('.arcade-console [data-arc-scores]');if(sb){openScores(sb.dataset.arcScores);return;}
 const mb=ev.target.closest?.('.arcade-console [data-arc-mode]');if(mb){if(mb.classList.contains('on'))return;rememberMode(mb.dataset.arcMode);
  if(store.profile?.settings.sound)tone(700,.05,.02,'triangle');const i=current?current.items.findIndex(x=>x.key===state.focus):-1;if(i>=0){state.focus=null;focusTile(i,{scroll:false});}return;}
 const t=ev.target.closest?.('[data-arc-focus],[data-arc-open],[data-arc-up],[data-arc-search],[data-arc-all],[data-arc-pick],[data-arc-grid-close],[data-arc-star]');if(!t||!t.closest('.arcade-console'))return;
 if(t.dataset.arcStar){const id=t.dataset.arcStar,on=toggleFavorite(store.profile,id);saveProfile(store.profile);
  document.querySelectorAll('.arcade-console [data-arc-star]').forEach(b=>{if(b.dataset.arcStar!==id)return;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Remove from favorites':'Add to favorites');b.textContent=on?'★':'☆';});
  if(store.profile.settings.sound)tone(on?880:440,.06,.02,'triangle');return;}
 if(t.dataset.arcAll!==undefined){// View all = every game in the Arcade (owner, Nov 7), not just this shelf; back returns to the shelf
  if(current&&current.filter!=='all'&&!current.query&&!state.path.length){state.grid=true;state.gridBack=current.filter;state.focus=null;setFilter('all');return;}openGrid();return;}
 if(t.dataset.arcGridClose!==undefined){const back=state.gridBack;state.gridBack=null;closeGrid();if(back){state.focus=null;setTimeout(()=>setFilter(back),0);}return;}
 if(t.dataset.arcPick!==undefined){const i=+t.dataset.arcPick,it=current?.items[i];if(!it)return;state.gridBack=null;closeGrid();if(it.fam){enterGroup(it.fam.key);return;}focusTile(i);return;}
 if(t.dataset.arcFocus!==undefined){const i=+t.dataset.arcFocus;if(current?.items[i]?.key===state.focus&&current.items[i].fam)enterGroup(current.items[i].fam.key);else focusTile(i);}
 else if(t.dataset.arcOpen)enterGroup(t.dataset.arcOpen);
 else if(t.dataset.arcUp!==undefined)upGroup();
 else if(t.dataset.arcSearch!==undefined){const s=document.querySelector('.arcade-console .arc-search');s.hidden=!s.hidden;if(!s.hidden)s.querySelector('input').focus();}
});
// Change the shelf through the app's own 'filter' action (app.js keeps the list, query and dice pool in step).
function setFilter(id,keep=false){if(!keep)state.path=[];const b=document.createElement('button');b.dataset.action='filter';b.dataset.id=id;b.hidden=true;(document.querySelector('.arcade-console')||document.body).append(b);b.click();b.remove();}
// a shelf pill leaves any open group (rebuilds use setFilter(...,true))
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const b=ev.target.closest?.('.arcade-console .arc-pills [data-action="filter"]');if(b)state.path=[];},true);
if(typeof document!=='undefined')document.addEventListener('change',ev=>{const sel=ev.target.closest?.('.arcade-console .arc-cat-select');if(!sel||!sel.value)return;state.focus=null;setFilter(sel.value);});
// Swipe through the games (owner, Nov 4, M24): a sideways drag anywhere on the game's page (picture, logo, text, buttons)
// moves the picture and text with the finger; let go past ~22% of the width (or a quick flick) and the next game (drag left)
// or the previous one (drag right) comes in, like the arrow keys. Rows that scroll sideways themselves (tiles, category pills,
// player strip, search) and the version / View all pages keep their own touches. A drag that turned into a swipe doesn't
// also count as a tap on the button it started on. Vertical moves are left alone.
const SWIPE_SKIP='.arc-row,.arc-modes,.arc-pills,.arc-strip,.arc-search,.arc-fam,.arc-grid-page,.arc-scores,input,select,textarea';
let swipe=null,swallowClick=0;
// While the finger moves, the game it is heading for is made ready (prepSwipe): its picture goes into the hidden background
// slot, decoded and placed, and its text is built off the page. Its picture then fades in under the finger as the drag goes
// on, so letting go only finishes moves that are already running.
let prep=null;
function dropPrep(root){const p=prep;prep=null;if(!p?.back)return;const b=p.back;if(b.classList.contains('arc-key-front'))return;
 b.style.transition='opacity .2s ease';b.style.opacity='0';clearTimeout(b._clear);b._clear=setTimeout(()=>{if(!b.classList.contains('arc-key-front')&&prep?.back!==b){b.innerHTML='';b.style.opacity='';b.style.transition='';b.style.translate='';}},240);}
function prepSwipe(root,dir){const i=current.items.findIndex(x=>x.key===state.focus),j=i+dir;if(prep&&prep.j===j)return prep;dropPrep(root);
 const it=current.items[j];if(!it)return null;const key=keyArt(it),p={j,dir,key,info:buildInfo(it)};prep=p;
 const box=root.querySelector('.arc-keyart');
 if(key&&box){const [,back]=keySlots(box);clearTimeout(back._clear);back.style.transition='none';back.style.opacity='0';back.style.translate='';back.innerHTML=keyImg(it);p.back=back;
  const img=back.querySelector('img:not(.arc-keyfill)');p.dec=Promise.race([decodeImg(img),waitMs(1500)]).then(()=>{if(prep===p&&img.isConnected){placeKey(img,false);p.placed=true;if(swipe&&!swipe.done){back.style.transition='opacity .12s ease-out';back.style.opacity='1';}}});}
 return p;}
function swipeMove(root,dx,anim,W=swipe?.W||root.clientWidth||360){const tr=anim?'transform .22s cubic-bezier(.2,.8,.3,1),opacity .22s':'none';
 const info=root.querySelector('.arc-info');if(info){info.style.transition=tr;info.style.transform=dx?`translateX(${dx.toFixed(1)}px)`:'';info.style.opacity=dx?String(Math.max(.25,1-Math.abs(dx)/(W*.7))):'';}
 const hero=root.querySelector('.arc-hero-art');if(hero){hero.style.transition=tr;hero.style.transform=dx?`translateX(${(dx*.45).toFixed(1)}px)`:'';}
 const box=root.querySelector('.arc-keyart');if(box){const [front]=keySlots(box);front.style.transition=anim?'translate .22s cubic-bezier(.2,.8,.3,1),opacity .22s':'none';front.style.translate=dx?`${(dx*.45).toFixed(1)}px 0`:'';
  front.style.opacity=dx&&prep?.placed?String((1-Math.min(.22,Math.abs(dx)/(W*2.2))).toFixed(3)):'';
  if(prep?.back){prep.back.style.transition=anim?'opacity .22s':'opacity .12s ease-out';prep.back.style.opacity=prep.placed&&dx?'1':'0';}}}
if(typeof document!=='undefined'){
 document.addEventListener('pointerdown',ev=>{const root=ev.target.closest?.('.arcade-console');
  if(!root||!current||state.grid||ev.button>0||ev.target.closest(SWIPE_SKIP)||current.items.length<2)return;
  swipe={root,id:ev.pointerId,x:ev.clientX,y:ev.clientY,t:performance.now(),on:false,dx:0,W:root.clientWidth||360,i:current.items.findIndex(x=>x.key===state.focus)};},true);
 document.addEventListener('pointermove',ev=>{if(!swipe||ev.pointerId!==swipe.id)return;const dx=ev.clientX-swipe.x,dy=ev.clientY-swipe.y;
  if(!swipe.on){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){swipe=null;return;}if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.4)return;swipe.on=true;for(const el of [swipe.root.querySelector('.arc-info'),swipe.root.querySelector('.arc-hero-art')])if(el)el.style.willChange='transform,opacity';}
  const i=swipe.i,edge=(dx>0&&i<=0)||(dx<0&&i>=current.items.length-1);
  // the next game is made ready one frame after the drag starts, not inside the move that starts it
  swipe.dx=edge?dx*.3:dx;if(edge){if(prep)dropPrep(swipe.root);}else if(prep?.j!==i+(dx<0?1:-1)){const sw=swipe,d=dx<0?1:-1;requestAnimationFrame(()=>{if(swipe===sw)prepSwipe(sw.root,d);});}
  const now=performance.now();swipe.v=(ev.clientX-(swipe.lx??swipe.x))/Math.max(1,now-(swipe.lt??swipe.t));swipe.lx=ev.clientX;swipe.lt=now;
  swipeMove(swipe.root,swipe.dx,false);},true);
 const end=ev=>{if(!swipe||ev.pointerId!==swipe.id)return;const sw=swipe;swipe=null;if(!sw.on)return;swallowClick=performance.now();
  for(const el of [sw.root.querySelector('.arc-info'),sw.root.querySelector('.arc-hero-art')])if(el)el.style.willChange='';
  const W=sw.W,v=sw.dx/Math.max(1,performance.now()-sw.t),i=current?current.items.findIndex(x=>x.key===state.focus):-1,
   dir=ev.type==='pointercancel'?0:Math.abs(sw.dx)>W*.22||Math.abs(v)>.5&&Math.abs(sw.dx)>30?(sw.dx<0?1:-1):0,j=i+dir;
  if(dir&&current&&j>=0&&j<current.items.length){
   // the old hero picture stays where the finger left it (the box's offset moves onto its layer, which fades out under the
   // incoming one) instead of jumping back to the middle for a frame; the background's front slot already carries its own
   const hero=sw.root.querySelector('.arc-hero-art');if(hero){const off=sw.dx*.45;hero.style.transition='none';hero.style.transform='';for(const ch of hero.children)ch.style.translate=`${off.toFixed(1)}px 0`;}
   focusTile(j,{swipe:{dir,W,v:sw.v||v,pre:prep,dx:sw.dx}});}
  else{swipeMove(sw.root,0,true);dropPrep(sw.root);}};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true);
 // the tap that ended a swipe is not a click on whatever button it started on
 document.addEventListener('click',ev=>{if(performance.now()-swallowClick<350&&ev.target.closest?.('.arcade-console')){ev.stopPropagation();ev.preventDefault();swallowClick=0;}},true);
}
// Keyboard / controller-style browsing on desktop: left/right move the focus, Enter opens a family.
if(typeof document!=='undefined')document.addEventListener('keydown',ev=>{
 if(!document.querySelector('.arcade-console')||!current||ev.target.closest?.('input,textarea,dialog'))return;
 const i=current.items.findIndex(it=>it.key===state.focus);
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();focusTile(Math.max(0,Math.min(current.items.length-1,i+(ev.key==='ArrowRight'?1:-1))));}
 else if(ev.key==='Escape'&&state.scores)closeScores();
 else if(ev.key==='Escape'&&state.grid)closeGrid();
 else if(ev.key==='Escape'&&state.path.length)upGroup();
 else if(ev.key==='Enter'&&current.items[i]?.fam)enterGroup(current.items[i].fam.key);
});

setTileFamily(g=>{try{return familyOf(g);}catch{return null;}});   // start / result cards show the family's icon too
// Pictures for the title screen's Arcade tile (owner, Nov 3: "cycling through recently played or featured games so they are
// always changing"): the given games (recent + featured) in a fresh random order every time the title screen is built,
// each as its tile icon (game, else family) or character cut-out; a few other families fill in when the list is short.
function arcadeReel(n=10,games=[]){const out=[];const add=u=>{if(u&&!out.includes(u))out.push(u);};
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 for(const g of shuffle(games.filter(Boolean))){if(out.length>=n)break;add(tileArt(g.id)||tileArt(familyOf(g))||own(heroId(g)));}
 for(const f of shuffle([...FAMILY.values()])){if(out.length>=Math.min(n,6))break;add(tileArt(f.key)||own(f.hero));}
 return out.slice(0,n);}
Object.assign(exports,{COLLECTIONS,GROUP,TOP,groupOf,pathTo,warmKeyArt,focusArcadeGame,arcadeReel,CATEGORIES,categoriesOf,inCategory,arcadeConsoleHTML,installArcadeConsole,resetArcadeConsole,familyOf,heroId,FAMILIES,FAMILY,keyArt,tileArt,KEY_BOX});
