// One-off gifts for a particular friend's phone (owner, Nov 12). Saves live on each phone, so a gift finds its phone by the
// player names saved there (Characters / New Game names, the saved run): Lydia holds the Hole.it record as "Lyd" (owner's screenshot, Nov 12): "Lyd" or "Lydia" matches.
// Stage 1, the next time the game starts on her phone: `give` joins BOTH rosters (so either player slot can pick them).
// Stage 2, when she leaves Characters (or starts a New Game) with every `pair` character among players 1 and 2: `then`
// joins too, with its own message. Each stage happens once (profile.gifts[id] = 'given' → 'done'). Everyone else unlocks
// these characters the normal way. A gift with no `then` is done after stage 1. Pure data + rules here; app.js shows the dialogs.
const {characterIdentity}=require("src/characters.js");
const GIFTS=[
 {id:'lydia-crew',who:/^\s*lyd(ia)?\b/i,give:['uss-lydia','houston'],pair:['uss-lydia','houston'],then:['ezra'],
  hello:{title:'Hey Lydia!',body:'A little something for the Hole.it champion: Lydia and Houston just joined your roster. Pick the two of them as players 1 and 2 on Characters and see who turns up…'},
  reveal:{title:'Somebody heard the crew was back together',body:'Lydia and Houston, together again — and look who came along. Ezra joins your roster!'}},
 // Hannah (owner, Nov 12): her saved name is "Hannah". Hannah joins at start; picking Hannah as player 1 OR 2 brings Carson (owner: the hello must NOT hint at Carson).
 {id:'hannah-lab',who:/^\s*hannah\b/i,give:['uss-hannah'],pair:['uss-hannah'],then:['uss-carson'],
  hello:{title:'Hey Hannah!',body:'Welcome back to the lab! Hannah just joined your roster. Have fun!'},
  reveal:{title:'Somebody followed you out of the lab',body:'Hannah’s on the team — and look who came along. Carson joins your roster!'}},
 // Zach Godsey (owner, Nov 24): his saved name is "Zach". Zach joins at start; one stage only (no `then`)
 {id:'zach-lab',who:/^\s*zach\b/i,give:['uss-zach'],
  hello:{title:'Hey Zach!',body:'Fresh out of the Unlimited Savory Systems lab: Zach just joined your roster. Pick him on Characters and have fun!'}},
 // Nikki (owner, Nov 27): her saved name is "Nikki". Nikki joins at start; one stage only
 {id:'nikki-gift',who:/^\s*nikki\b/i,give:['nikki'],
  hello:{title:'Hey Nikki!',body:'Surprise! You\'re in the game: Nikki just joined your roster. Pick yourself on Characters and have fun!'}}
];
// TIMED DROPS (owner, Dec 24): the owner's phone gets the character the next time the game opens there; that opening also starts
// a window on the game's site (cloudflare/worker.js /gifts/<id>, `hours` there), and every phone that opens the game inside it
// gets the character too, to keep. The window starts once and never moves. After it the character is a normal unlock.
// profile.gifts['drop-<id>']: 'given' = the owner has him but the site hasn't been told yet (offline: tried again at each
// start) → 'done' = nothing left to do on this phone (given, or the window is over). src/drops.js does the talking.
const DROPS=[
 {id:'derrick',give:['derrick'],who:/^\s*sean\b/i,sure:/^\s*sean\s+c/i,
  host:{title:'Derrick is in the game!',body:'He just joined your roster.'},
  guest:{title:'Derrick is in the game!',body:'You opened ShambConkins at the right time: he joins your roster, and he’s yours to keep. Pick him on Characters.'}},
 {id:'vito',give:['vito'],who:/^\s*sean\b/i,sure:/^\s*sean\s+c/i,
  host:{title:'Vito is in the game!',body:'Vito just joined your roster.'},
  guest:{title:'Vito is in the game!',body:'You opened ShambConkins at the right time: Vito joins your roster, to keep. Pick Vito on Characters.'}}
];
// "Sean" is also player 1's name on every new phone, so the name alone doesn't make it the owner's: it has to come with dev mode
// or a Test Game save (only he uses those), or a long history (30 different games) on a phone that plays 1P as Sean, not
// Amber. A name like "Sean C" counts by itself. facts = {testGame, who} (app.js reads them off the phone).
const HISTORY=30;
function ownerPhone(d,profile,names,facts={}){const named=re=>names.some(n=>typeof n==='string'&&re.test(n));
 return named(d.sure)||named(d.who)&&(!!facts.testGame||profile.settings?.devMode===true||(profile.played||[]).length>=HISTORY&&facts.who!==1);}
const dropKey=d=>'drop-'+d.id,dropState=(profile,d)=>profile.gifts?.[dropKey(d)]||null;
const setDrop=(profile,d,v)=>{(profile.gifts||={})[dropKey(d)]=v;};
const has=(profile,id)=>[...profile.shared,...Object.values(profile.rosters||{}).flat()].some(c=>characterIdentity(c)===characterIdentity(id));
const add=(profile,ids)=>{const out=[];for(const id of ids)if(!profile.shared.some(c=>characterIdentity(c)===characterIdentity(id))){profile.shared.push(id);out.push(id);}return out;};
const matches=(g,names)=>names.some(n=>typeof n==='string'&&g.who.test(n));
// Stage 1 at start-up: gifts for this phone not given yet → [{gift, added:[ids]}] (profile changed; save it)
function startGifts(profile,names){const out=[];profile.gifts||={};
 for(const g of GIFTS){if(profile.gifts[g.id]||!matches(g,names))continue;profile.gifts[g.id]=g.then?.length?'given':'done';out.push({gift:g,added:add(profile,g.give)});}return out;}
// Stage 2 when the picks are set: picked = the two character ids → [{gift, added}] for gifts whose pair is now picked
function pickGifts(profile,picked){const out=[],ids=picked.map(id=>characterIdentity(id));
 for(const g of GIFTS){if(profile.gifts?.[g.id]!=='given'||!g.then?.length)continue;if(!g.pair.every(id=>ids.includes(characterIdentity(id))))continue;
  profile.gifts[g.id]='done';out.push({gift:g,added:add(profile,g.then)});}return out;}
Object.assign(exports,{GIFTS,DROPS,startGifts,pickGifts,has,give:add,ownerPhone,dropState,setDrop});
