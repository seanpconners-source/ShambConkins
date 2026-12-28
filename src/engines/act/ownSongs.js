// A game's own songs, without the SONGS page: G.book for a game whose songs are files with fixed places (Mega Mylo; data by tools/mega/songs.py).
//   G.book=ownBook('mm-',SONGS)   SONGS = {name:[jump at, seconds back, loudness]}   assets/music/<prefix><name>.mp3
// A tune with folder:'name' then plays that file (act/kit.js G.music): round and round from `jump` to `jump - back`, or once when there is no jump.
// Without its file the tune plays what it played before. has(name) = the file is in this build.
const {USER_PORTRAITS:UP}=require('src/data/userPortraits.js');
function ownBook(prefix,SONGS){const of=f=>{const q=SONGS[f],url=q&&UP['music:'+prefix+f];return url?[{id:prefix+f,name:f,url,a:0,b:0,g:q[2],loop:q[0]?[q[0],q[1]]:null,once:!q[0]}]:[];};
 return {pick:()=>'',songs:of,next:f=>of(f)[0]||null,file:async q=>q,has:f=>of(f).length>0};}
Object.assign(exports,{ownBook});
