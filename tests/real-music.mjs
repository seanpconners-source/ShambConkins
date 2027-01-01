// The recorded music (src/realMusic.js, src/data/gameMusic.js, tools/music/songs.json): every tune an engine asks for has songs, every song has a file,
// a licence that lets a game ship it and a credit, and nothing lies around unused. Plain Node, part of test:core.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),R=f=>fs.readFileSync(path.join(root,f),'utf8');
let bad=0;const check=(ok,m)=>{if(!ok){bad++;console.log('FAIL '+m);}};
const mods={},load=id=>{if(mods[id])return mods[id];const e=mods[id]={};new Function('require','exports',R(id))(load,e);return e;};
const {TUNES,GAME_TUNES,TRACKS}=load('src/data/gameMusic.js'),{RHYTHM}=load('src/data/rhythmSongs.js');
const J=JSON.parse(R('tools/music/songs.json')),RH=JSON.parse(R('tools/music/rhythm.json')),credits=R('docs/CREDITS.md'),sources=R('docs/SOUND-SOURCES-MUSIC.md');
// ---- the names the game asks for
const zones=['home','mind','body','spirit','horror','upside-down'];
{const m=load('src/musicGen.js');for(const k of Object.keys(m.STYLES||{}))if(!zones.includes(k)&&k!=='kanto')zones.push('warp-'+k);}
const clips=['mind','body','spirit','horror','warp','upside-down','boss'].map(k=>'card-'+k).concat('strings-open','strings-close','fanfare');
const asked=new Set([...zones,...clips,...Object.values(GAME_TUNES).flat()]);
for(const n of asked)check((TUNES[n]||[]).length>0,`the tune "${n}" has no song`);
for(const n of Object.keys(TUNES))check(asked.has(n),`nobody asks for the tune "${n}" (GAME_TUNES or a board zone)`);
// ... and every composed tune in the engines is on a game's list, so its songs come down with that game
{const listed=new Set(Object.values(GAME_TUNES).flat()),keep=new Set(['mt-','mt-b']);const walk=d=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):e.name.endsWith('.js')?[d+'/'+e.name]:[]);
 for(const f of walk('src/engines')){const s=R(f);if(!/makeSong|createTune/.test(s))continue;
  for(const m of s.matchAll(/makeSong\(\{id:'([\w-]+)'(\+)?/g))check(m[2]?[...listed].some(n=>n.startsWith(m[1])):listed.has(m[1])||keep.has(m[1]),`${f}: the tune "${m[1]}" is on no game's list in src/data/gameMusic.js`);}}
// ---- Mega Mylo: every song the engine names is made, every loop fits into its song, nothing is made and never played
{const {SONGS}=load('src/data/megaSongs.js'),eng=R('src/engines/megaShamb.js')+R('src/engines/mega/finale.js'),named=new Set([...eng.matchAll(/moment\('(\w+)'/g),...eng.matchAll(/\.folder='(\w+)'/g),...R('src/data/megaStory.js').matchAll(/song:'(\w+)(?:@[\d.]+)?'/g)/* 'name@7.2' = from 7.2 s in */].map(m=>m[1]));
 for(const o of ['OWN','SCENE'])for(const m of eng.match(new RegExp(o+'=\\{([^}]*)\\}'))[1].matchAll(/:'(\w+)'/g))named.add(m[1]);for(const n of ['vile1','boss1','select','select2'])named.add(n);
 for(const n of named)check(SONGS[n],`Mega Mylo asks for the song "${n}", tools/mega/songs.py doesn't make it`);for(const [n,[at,back]] of Object.entries(SONGS)){check(named.has(n),`mm-${n} plays nowhere`);check(at===0||back>4&&at-back>1,`mm-${n}: a loop from ${at} back ${back}`);check(fs.existsSync(path.join(root,`assets/music/mm-${n}.mp3`)),`assets/music/mm-${n}.mp3 is missing`);}}
// ---- the songs
const used=new Set(Object.values(TUNES).flat());let mb=0;
for(const n of used)check(TRACKS[n],`"${n}" plays somewhere but was never made (tools/music/band.py)`);
for(const n of Object.keys(TRACKS))check(used.has(n),`"${n}" is made but plays nowhere`);
const free=/^(CC0|PD|CC BY( [2-4]\.\d)?|CC BY-SA( [2-4]\.\d)?|OGA-BY 3\.0)$/;
for(const [slug,q] of [...Object.entries(J.songs),...Object.entries(RH)]){const f=`assets/music/${q.out||(slug.startsWith('mc-')?'':'jb-')+slug}.mp3`,p=path.join(root,f),there=fs.existsSync(p);
 check(there,`${f} is missing`);if(there){const n=fs.statSync(p).size;mb+=n;check(n<24e6,`${f} is over 24 MB`);if(RH[slug])check(n<=1e6,`${f}: rhythm songs must stay under 1 MB (they are decoded, not streamed)`);}
 check(free.test(q.licence||''),`${slug}: the licence "${q.licence}" may not ship`);check(/^https:\/\//.test(q.page||''),`${slug}: no page to look it up`);
 if(!/^(CC0|PD)$/.test(q.licence))check(credits.includes(q.title),`docs/CREDITS.md doesn't name "${q.title}" by ${q.artist}`);
 check(sources.includes(q.title),`docs/SOUND-SOURCES-MUSIC.md doesn't list "${q.title}" (run tools/music/band.py)`);}
for(const f of fs.readdirSync(path.join(root,'assets/music')))if(/^(jb|mc)-.*\.mp3$/.test(f)){const k=f.replace(/^jb-/,'').slice(0,-4);check(TRACKS[k]||RHYTHM[k],`assets/music/${f} belongs to nothing`);}
for(const [k,q] of Object.entries(RHYTHM))check(q.grid.length===q.bars*16&&q.bpm>60,`${k}: the note grid doesn't match its ${q.bars} bars`);
// ---- the rhythm games' notes: playable, inside the song
{mods['src/data/userPortraits.js']={USER_PORTRAITS:{}};mods['src/state.js']={store:{}};const B=load('src/engines/beatSong.js');
 for(const [k,q] of Object.entries(RHYTHM))if(q.game!=='buff'){let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647,c=B.songChart(q,rnd,{from:2,rate:[1.5,2.9]});
  check(c.length>70,`${k}: only ${c.length} notes`);check(c.at(-1).t<q.secs,`${k}: notes after the end`);check(new Set(c.map(n=>n.lane)).size===4,`${k}: not all four lanes`);
  for(let i=1;i<c.length;i++)if(c[i].t-c[i-1].t<.12){check(false,`${k}: two notes ${(c[i].t-c[i-1].t).toFixed(2)} s apart`);break;}}}
console.log(bad?`${bad} FAILED`:`real music ok: ${asked.size} tunes, ${used.size} songs, ${Math.round(mb/1e6)} MB`);process.exit(bad?1:0);
