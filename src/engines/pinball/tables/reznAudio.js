// REZN's recorded audio: empty until the owner sends songs. Drop mp3s in as assets/music/rzpin-<slug>.mp3 (slugs below: one or more songs a
// record) and they replace the synth band by themselves: played all through at first; cut them into sections (1 chill, 2 play, 3 crazy) like
// tables/gizzardAudio.js once we know them. Without the files the table keeps its synth songs (reznMusic.js).
const songs={'let-it-burn':{title:'Let It Burn',album:'Let It Burn'},'calm-black-water':{title:'Calm Black Water',album:'Calm Black Water'},'chaotic-divine':{title:'Chaotic Divine',album:'Chaotic Divine'},'solace':{title:'Solace',album:'Solace'},'burden':{title:'Burden',album:'Burden'},'cycles':{title:'Cycles',album:'Cycles in the Infinite Dream'}};
const sections=Object.fromEntries(Object.keys(songs).map(k=>[k,[[0,3600,[1,2,3]]]]));
const roles={burn:{song:'let-it-burn',from:0},black:{song:'calm-black-water',from:0},chaotic:{song:'chaotic-divine',from:0},solace:{song:'solace',from:0},burden:{song:'burden',from:0},cycles:{song:'cycles',from:0}};
const audio={prefix:'rzpin',artist:'REZN',songs,sections,roles};
Object.assign(exports,{audio});
