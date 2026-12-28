// REZN's recorded audio: empty until the owner sends songs. Drop mp3s in as assets/music/rzpin-<slug>.mp3 (slugs below: one or more songs a
// record) and they replace the synth band by themselves: played all through at first; cut them into sections (1 chill, 2 play, 3 crazy) like
// tables/gizzardAudio.js once we know them. Without the files the table keeps its synth songs (reznMusic.js).
const songs={'let-it-burn':{title:'Let It Burn',album:'Let It Burn'},'calm-black-water':{title:'Calm Black Water',album:'Calm Black Water'},'chaotic-divine':{title:'Chaotic Divine',album:'Chaotic Divine'},'solace':{title:'Solace',album:'Solace'},'burden':{title:'Burden',album:'Burden'},'cycles':{title:'Cycles',album:'Cycles in the Infinite Dream'}};
const sections=Object.fromEntries(Object.keys(songs).map(k=>[k,[[0,3600,[1,2,3]]]]));
const roles={burn:{song:'let-it-burn',from:0},black:{song:'calm-black-water',from:0},chaotic:{song:'chaotic-divine',from:0},solace:{song:'solace',from:0},burden:{song:'burden',from:0},cycles:{song:'cycles',from:0}};
// Until then other free bands play the slow heavy stuff (src/data/gameMusic.js, tunes 'rezn-<role>'), under their own names.
function standIns(){const {TUNES,TRACKS}=require("src/data/gameMusic.js"),of=r=>(TUNES['rezn-'+r]||[]).find(k=>TRACKS[k]),S={},R={};
 for(const r of [...Object.keys(roles),'main']){const k=of(r);if(!k)continue;S[k]={title:TRACKS[k][0],album:TRACKS[k][1]};if(r!=='main')R[r]={song:k,from:0};}
 return {prefix:'jb',artist:'',songs:S,sections:Object.fromEntries(Object.keys(S).map(k=>[k,[[0,3600,[1,2,3]]]])),roles:R};}
const {USER_PORTRAITS:UP}=require("src/data/userPortraits.js");
const audio=Object.keys(songs).some(k=>UP['music:rzpin-'+k])?{prefix:'rzpin',artist:'REZN',songs,sections,roles}:standIns();
Object.assign(exports,{audio});
