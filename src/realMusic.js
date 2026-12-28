// REAL RECORDINGS INSTEAD OF THE BUILT-IN TUNES (owner, Dec 27: "replace the generated midi music in the menus and the boardgame and some games with awesome
// royalty free actual audio"). Every place that used to play a composed tune asks here by the tune's name ('uno', 'home', 'casino', 'kart-...'):
//   songsOf(name)          -> its recordings that are in this build (src/data/gameMusic.js: TUNES = name -> songs, TRACKS = what each file is)
//   realTune(s,name,opts)  -> a player with the same start / stop / level / pos as table/tunes.js, or null when the tune has no recording
//   clipOf(name)           -> a short one-shot (title card riff, fanfare, strings): {play(vol) -> seconds, stop()}
// Songs are streamed (gameAudio.js), several songs of one tune take turns and fade into each other, and one that can't be loaded (no connection,
// not on the phone yet) is tried again a little later: silence meanwhile, never the old beeps. Emulated consoles keep their own sound chips.
const {TRACKS,TUNES,GAME_TUNES}=require("src/data/gameMusic.js");
const {USER_PORTRAITS:UP}=require("src/data/userPortraits.js");
const {store}=require("src/state.js");
const VOL=.7;                       // the files are all levelled to -16 LUFS (tools/music/band.py); this puts them under the effects
// songs are assets/music/jb-<slug>.mp3 (streamed, not part of the install), the short ones for cards and fanfares mc-*.mp3 (installed, so they are there at once)
const keyOf=slug=>'music:'+(slug.startsWith('mc-')?'':'jb-')+slug,urlOf=slug=>UP[keyOf(slug)];
const infoOf=slug=>{const t=TRACKS[slug];return t&&{id:slug,name:t[0],artist:t[1],a:t[2]||0,b:t[3]||0,g:(t[4]??1)*VOL,secs:t[5]||0,url:urlOf(slug)};};
const songsOf=name=>(TUNES[name]||[]).map(infoOf).filter(q=>q&&q.url);
const hasReal=name=>songsOf(name).length>0;
const turn=new Map();               // whose turn it is in a tune with several songs; each visit starts with another one
function bookOf(rand){return {pick:()=>'',songs:songsOf,next(name,step){const L=songsOf(name);if(!L.length)return null;if(!turn.has(name))turn.set(name,Math.floor(rand()*L.length));const i=turn.get(name)%L.length;if(step)turn.set(name,i+1);return L[i];},file:async q=>q};}
const BOOK=bookOf(Math.random);
// s = a game session (or anything with alive, paused, cleanup). opts: {vol, on() = may it sound now, onSong(song), rate}
function realTune(s,name,opts={}){if(!hasReal(name))return null;const M=require("src/engines/act/songTune.js").songTune(s,BOOK,name,null,{retry:9,...opts});if(opts.rate)M.rate(opts.rate);return M;}
function clipOf(name){const q=BOOK.next(name,true);if(!q)return null;let a=null,stopped=false;return {secs:q.secs||Math.max(0,q.b-q.a),name:q.name,
  play(vol=1){const {Audio}=require("src/gameAudio.js");if(!Audio||!store.profile)return 0;a=new Audio(q.url);a.volume=Math.min(1,q.g*vol);a.play()?.catch?.(()=>{});return this.secs;},
  stop(fade=.18){if(!a||stopped)return;stopped=true;const v0=a.volume,t0=performance.now(),iv=setInterval(()=>{const k=(performance.now()-t0)/1000/Math.max(.02,fade);if(k>=1){clearInterval(iv);a.pause();}else a.volume=v0*(1-k);},30);}};}
// the recordings a game uses, as asset keys (pwa.js brings them in behind the game)
const keysOfTunes=names=>[...new Set(names.flatMap(n=>TUNES[n]||[]))].map(keyOf).filter(k=>UP[k]);
// ... of one game: by its engine, or by its own id when it has its own list
const keysOfGame=(id,engine)=>keysOfTunes([...(GAME_TUNES[id]||[]),...(GAME_TUNES[engine]||[])]);
Object.assign(exports,{keysOfGame,songsOf,hasReal,realTune,clipOf,keysOfTunes,infoOf,VOL});
