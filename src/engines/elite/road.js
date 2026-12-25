// The road to the Elite Four: eight gyms, the rival on Victory Road, the four and the champion. Who waits where, what they say (our own words),
// which kinds of fighters they bring (picked from the roster by type), what you can choose after a win.
const D=require('src/pkmn/pkmnData.js'),{seededRandom,shuffle}=require('src/utils.js');
// theme: the hall (elite/stage.js) · lvl: how strong they are · n: how many the leader brings besides themself
const STOPS=[
 {id:'rock',name:'PEWTER GYM',who:'brock',types:['ROCK','GROUND'],theme:'rock',lvl:14,n:2,badge:'THE PEBBLE',hi:'My fighters are as hard as rock. My feelings are not. Please be careful with those.',lose:'I will cook something. That always helps.',win:'A rock does not lose. It waits.'},
 {id:'water',name:'CERULEAN GYM',who:'misty',types:['WATER','ICE'],theme:'water',lvl:18,n:2,badge:'THE DROPLET',hi:'Take your shoes off, this is a pool. Also: somebody still owes me a bike.',lose:'Fine! Take the badge. The towels stay here.',win:'You are dripping on my floor.'},
 {id:'volt',name:'VERMILION GYM',who:'lt-surge',types:['ELECTRIC'],theme:'volt',lvl:22,n:3,badge:'THE SPARK PLUG',hi:'In my army nobody has eyebrows left. Step on the metal plate, babies!',lose:'You shorted me out! Me!',win:'And that is why we wear rubber boots.'},
 {id:'garden',name:'CELADON GYM',who:'erika-gym',types:['GRASS','BUG'],theme:'garden',lvl:26,n:3,badge:'THE PETAL',hi:'Oh... hello. I must have dozed off. Is it a fight? How lovely.',lose:'I shall press this day in a book.',win:'Do mind the flowers on your way out.'},
 {id:'poison',name:'FUCHSIA GYM',who:'koga-gym',types:['POISON','GHOST'],theme:'dojo',lvl:30,n:3,badge:'THE FUMES',hi:'You walked into four invisible walls to get here. I counted. I laughed.',lose:'A ninja never loses. He was never here.',win:'You will feel that in a minute.'},
 {id:'mind',name:'SAFFRON GYM',who:'sabrina-gym',types:['PSYCHIC'],theme:'mind',lvl:34,n:3,badge:'THE BENT SPOON',hi:'I saw this fight three years ago. You wore that then, too.',lose:'I saw that too. I hoped I was wrong.',win:'You already know what I am going to say.'},
 {id:'fire',name:'CINNABAR GYM',who:'blaine-gym',types:['FIRE'],theme:'fire',lvl:38,n:3,badge:'THE HOT SAUCE',hi:'What has no hair, two sunglasses and a volcano? Correct! Let’s go!',lose:'I am burned out. That was a joke. I am crying.',win:'Hot enough for you?'},
 {id:'boss',name:'VIRIDIAN GYM',who:'giovanni',types:['GROUND','DRAGON','FIGHTING'],theme:'boss',lvl:42,n:4,badge:'THE FAVOUR',hi:'This gym is a perfectly legal business. Please ignore the men with the R on their shirts.',lose:'We will never speak of this. I mean that as a threat.',win:'Nothing personal. I send a fruit basket.'},
 {id:'road',name:'VICTORY ROAD',who:'gary-oak',types:null,theme:'road',lvl:45,n:4,rival:1,badge:'THE LAST LAUGH',hi:'Took you long enough! I have been standing on this cliff since Tuesday, looking cool.',lose:'Whatever. I was going to go home anyway.',win:'Smell that? That is second place.'},
 {id:'ice',name:'ELITE FOUR I',who:'lorelei',types:['ICE','WATER'],theme:'ice',lvl:48,n:4,elite:1,hi:'Welcome to the Elite Four. Coats are over there. You will want one.',lose:'You two are warmer than you look.',win:'Cold feet?'},
 {id:'fists',name:'ELITE FOUR II',who:'bruno-elite',types:['FIGHTING','ROCK'],theme:'fists',lvl:50,n:4,elite:1,hi:'I live with my fighters. We eat gravel. Hoo hah!',lose:'I must go and shout at a waterfall.',win:'Hoo. Hah.'},
 {id:'ghosts',name:'ELITE FOUR III',who:'agatha-elite',types:['GHOST','POISON'],theme:'ghosts',lvl:52,n:4,elite:1,hi:'Children! In my day we fought uphill, in the dark, with the lights off.',lose:'You win, dearies. Now help me to my chair.',win:'I have cardigans older than you.'},
 {id:'dragon',name:'ELITE FOUR IV',who:'lance-dragon',types:['DRAGON','FLYING'],theme:'dragon',lvl:54,n:4,elite:1,hi:'I am the last of the four. I have dragons. I have a cape. What do YOU have?',lose:'Each other. I see. That is actually very sweet.',win:'It was the cape.'},
 {id:'champ',name:'THE CHAMPION',who:'ash-ketchum',types:null,theme:'champ',lvl:57,n:5,elite:1,champ:1,hi:'I have been ten years old for a very long time. I only want one thing: a really good fight!',lose:'That was the best battle of my life! Again! AGAIN!',win:'See you next season!'}];
const HELP=[['YOUNGSTER','LASS'],['SWIMMER','DIVER'],['SAILOR','ENGINEER'],['GARDENER','BEAUTY'],['JUGGLER','CHANNELER'],['PSYCHIC','CHANNELER'],['BURGLAR','SUPER NERD'],['ROCKET','ROCKET'],['COOLTRAINER','COOLTRAINER'],['SKIER','BOARDER'],['BLACK BELT','BLACK BELT'],['CHANNELER','MEDIUM'],['TAMER','BIRD KEEPER'],['FAN','FAN']];
let pools=null;
// everybody who can stand in a hall: an own picture first (it is seen from close by), sorted by type
function poolOf(type){if(!pools){pools={};const {ACTIVE_CATALOG}=require('src/contentPolicy.js'),HF=require('src/headFacts.js');let art=()=>true;try{const {isRasterArt,USER_PORTRAITS:U}=require('src/data/userPortraits.js');art=id=>isRasterArt(U['photo:char:'+id]);}catch{}
  const L=ACTIVE_CATALOG.characters.filter(c=>!['Home','ShambConkins'].includes(c.source)&&HF.headFacts(c.id,'normal'));const own=L.filter(c=>art(c.id));for(const c of (own.length>120?own:L))for(const t of [...D.speciesFor(c.id).types,'ANY'])(pools[t]||(pools[t]=[])).push(c.id);}
 return pools[type]||pools.ANY||[];}
// the fighters of a battle. part 0 = the two at the door, 1 = the leader (who steps in last). Same on both phones: only stop, part and seed count
function foesOf(n,part,seed,skip=[]){const S=STOPS[n],r=seededRandom(`road:${seed}:${n}:${part}`),used=new Set([...skip,S.who]),out=[],types=S.types||['FIRE','WATER','GRASS','ELECTRIC','PSYCHIC','FIGHTING'],k=part?S.n:2+(n>2?1:0)+(n>7?1:0),bags={};
 for(let i=0;i<k;i++){const t=types[i%types.length],b=bags[t]||(bags[t]=shuffle(poolOf(t),r)),id=b.find(q=>!used.has(q));if(id){used.add(id);out.push({id,lvl:Math.max(5,S.lvl-(part?1:2)+(i>=k-1?1:0))});}}
 if(part)out.push({id:S.who,lvl:S.lvl+2,ace:S.champ?3:S.elite?2:1});return out;}
// ---- after a win everybody takes one of three
const CARDS={
 train:{t:'TRAINING DAY',s:'Your whole team grows 1 level',f:(T)=>T.forEach(m=>m.lvl++)},
 star:{t:'STAR PUPIL',s:'Your first fighter grows 3 levels',f:T=>{T[0].lvl+=3;}},
 tutor:{t:'MOVE TUTOR',s:'One of yours swaps its weakest move for a strong one',f:(T,r)=>tutor(T,r)},
 spa:{t:'SPA DAY',s:'Your team is healed and rested',f:T=>T.forEach(m=>{m.hp=null;m.status=null;m.pp={};})},
 potion:{t:'TWO POTIONS',s:'Two more potions for the bag you share',bag:{potion:2}},
 revive:{t:'REVIVE',s:'One more revive for the bag you share',bag:{revive:1}},
 cure:{t:'FIRST AID KIT',s:'Two cures and a potion for the bag',bag:{cure:2,potion:1}},
 recruit:{t:'NEW FRIEND',s:'',f:(T,r,id,lvl)=>{if(id)T.push({id,lvl});}}};
const BIG={FIRE:['FLAMETHROWER','FIRE BLAST'],WATER:['SURF','HYDRO PUMP'],ELECTRIC:['THUNDERBOLT','THUNDER'],GRASS:['PETAL DANCE','SOLARBEAM'],ICE:['ICE BEAM','BLIZZARD'],FIGHTING:['HI JUMP KICK','SUBMISSION'],POISON:['SLUDGE'],GROUND:['EARTHQUAKE'],FLYING:['DRILL PECK','SKY ATTACK'],PSYCHIC:['PSYCHIC'],BUG:['PIN MISSILE'],ROCK:['ROCK SLIDE'],GHOST:['NIGHT SHADE'],DRAGON:['DRAGONBREATH'],NORMAL:['BODY SLAM','SWIFT','DOUBLE-EDGE']};
const val=(m,types)=>{const q=D.move(m);return q.power?(q.power*(q.multi?3:q.twice?2:1)*(types.includes(q.type)?1.5:1)*(q.acc?q.acc/100:1)):q.heal?60:34;};
function tutor(T,r){const m=T[Math.floor(r()*T.length)],sp=D.speciesFor(m.id),mv=(m.moves||D.movesAt(m.id,m.lvl)).slice(),pool=[...sp.types.flatMap(t=>BIG[t]||[]),...BIG[Object.keys(BIG)[Math.floor(r()*15)]]].filter(x=>!mv.includes(x)&&D.move(x).id===x);if(!pool.length)return null;const n=pool[Math.floor(r()*pool.length)];let w=0;mv.forEach((x,i)=>{if(val(x,sp.types)<val(mv[w],sp.types))w=i;});const old=mv[w];mv[w]=n;m.moves=mv;return {id:m.id,old,n};}
function offers(seat,n,part,seed,foes,T){const r=seededRandom(`offer:${seed}:${n}:${part}:${seat}`),L=shuffle(['train','star','tutor','potion','revive','cure',...(part?[]:['spa'])],r).slice(0,part?2:3),out=L.map(k=>({k}));const have=new Set(T.map(m=>m.id)),f=foes.filter(q=>!q.ace&&!have.has(q.id));if(f.length&&T.length<6)out[part?2:2]={k:'recruit',id:f[(seat*2+Math.floor(r()*f.length))%f.length].id,lvl:STOPS[n].lvl};return out;}
// levels after a won battle: everybody learns, whoever is behind learns more (so a new friend or a benched one is never useless)
const grow=(m,n)=>{const g=Math.max(1,Math.ceil((STOPS[n].lvl-1-m.lvl)*.42));m.lvl=Math.min(80,m.lvl+g);return g;};
// what carries over to the next battle: after a gym everybody is healed, at the door and between the Elite Four only a breather
function rest(m,n,part){const mx=D.statsAt(m.id,m.lvl).hp,S=STOPS[n];if(part&&!S.elite){m.hp=null;m.status=null;m.pp={};return;}const k=part?.6:.45,h=m.hp==null?mx:m.hp;m.hp=Math.min(mx,Math.round(h>0?h+mx*k:mx*k));m.status=null;for(const q of Object.keys(m.pp||{}))m.pp[q]=Math.min(D.move(q).pp,m.pp[q]+Math.ceil(D.move(q).pp*.4));}
Object.assign(exports,{grow,rest,STOPS,HELP,foesOf,poolOf,CARDS,offers,tutor});
