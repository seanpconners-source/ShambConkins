// Mega Mylo: how hard it is (owner, Dec 30). STORY = "you basically wont die unless you stand still or jump down every pit", EASY for somebody new to these games, MEDIUM = the game as
// it was built (every number 1), HARD opens when medium is beaten, EXTREME is not even mentioned until hard is beaten: harder still, and "every enemy now is doubled just behind them".
//   hit = what a blow costs · foe / elite / boss = how much they can take · pit = a fall costs this much and puts you back (0 = it is the end) · heal = one health back every so many steps
//   slow / fast = every n-th step of the machines is left out / done twice · shot = how fast their shots fly · chase = how fast what hunts you runs · drops = how often something is left lying
const D={
 story:{n:0,name:'STORY',note:'FOR THE STORY. YOU CAN HARDLY DIE',hit:.2,foe:.5,elite:.45,boss:.45,pit:2,heal:70,slow:3,shot:.75,chase:.86,drops:1.7},
 easy:{n:1,name:'EASY',note:'NEW TO THIS? START HERE',hit:.55,foe:.8,elite:.7,boss:.72,pit:7,heal:0,slow:6,shot:.88,chase:.93,drops:1.35},
 medium:{n:2,name:'MEDIUM',note:'THE WAY IT IS MEANT TO BE',hit:1,foe:1,elite:1,boss:1,pit:0,heal:0,shot:1,chase:1,drops:1},
 hard:{n:3,name:'HARD',note:'THEY HIT HARDER AND TAKE MORE',lock:'BEAT THE GAME ON MEDIUM FIRST',need:'medium',hit:1.5,foe:1.6,elite:1.3,boss:1.3,pit:0,heal:0,fast:7,shot:1.12,chase:1,drops:.75},
 extreme:{n:4,name:'EXTREME',note:'TWICE AS MANY. NO MERCY',need:'hard',secret:1,hit:1.8,foe:1.8,elite:1.15,boss:1.5,pit:0,heal:0,fast:5,shot:1.2,chase:1.04,drops:.7,twin:1}};
const KEYS=Object.keys(D);
// what a stage without a named level gets (the board game, two players, the tests): only the old number
const of=(k,hard=1)=>D[k]||{...D.medium,hit:hard,foe:hard>1?1.25:1,elite:hard>1?1.25:1,boss:hard>1?1.2:hard<1?.85:1};
// which ones the menu shows: beaten = {medium:1,...}. A harder one beaten counts for the easier ones too
const beat=(b,k)=>KEYS.slice(D[k].n).some(q=>b?.[q]),open=(b,k)=>!D[k].need||beat(b,D[k].need),shown=b=>KEYS.filter(k=>!D[k].secret||open(b,k));
Object.assign(exports,{D,KEYS,of,beat,open,shown});
