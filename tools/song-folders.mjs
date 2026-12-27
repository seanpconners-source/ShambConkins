// Writes assets/music/<game>/README.md and one README.md per song folder from the game's song slots (src/data/*Songs.js), so every
// folder exists on GitHub before it has a song. Usage: node tools/song-folders.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), check = process.argv.includes('--check'); let bad = 0;
const mod = f => {const m = {}; new Function('require', 'exports', fs.readFileSync(path.join(root, f), 'utf8'))(() => ({}), m); return m;};
const BASE = 'https://github.com/seanpconners-source/ShambConkins/';
const out = (f, t) => {const p = path.join(root, f), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; if (old === t) return; if (check) {bad++; console.log('out of date:', f); return;} fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, t); console.log('wrote', f);};
for (const {SONGS: S} of [mod('src/data/metalSongs.js')]) {
  const dir = `assets/music/${S.key}`;
  out(`${dir}/README.md`, `# Songs for ${S.title}

Put a song in the folder of the level, boss or cutscene where it should play. Any file name works (mp3 is best; m4a, ogg, wav and flac work too).
The game looks here every time it opens, so a new song plays the next time you open the game: no build, no release.

1. Open the folder's **add a song** link below (signed in to GitHub), choose the file, press **Commit changes**.
2. Close and reopen the game. **SONGS** on its menu shows what it found, and tapping a song there plays it.

- **Swap a song:** add the new one and delete the old one (open the file on GitHub, the ··· menu, Delete file).
- **Several songs in one folder** take turns. On the game's SONGS page you can tap one to hear only that one on your phone.
- **An empty folder** plays the game's built-in tune. An empty boss folder plays what's in \`${S.anyBoss}\` first.
- **An empty cutscene folder** plays what's in \`${S.anyScene}\`; without that, the music from before goes on.
- **Where a song starts:** put the time at the end of the file's name: \`Mars - Holst @1-05.mp3\` starts at 1:05 for everybody. The slider on
  the SONGS page does the same on your phone only, and tells you the name to use here.
- The game evens out the volume, skips silence at the start and end, and loops by itself.
- Keep files under 25 MB.
- **These folders are public.** Only put in songs you may share. A song you own but may not share can be tried with **+ This phone** on the
  SONGS page: it stays on that phone and is never uploaded.

From the film: levels and bosses = songs of the soundtrack album, cutscenes = tracks of Elmer Bernstein's orchestra score (its own album).

| Folder | Plays | From the film I'd use | A sound-alike should be |
|---|---|---|---|
${S.slots.map(q => `| \`${q.f}\`<br>[add a song](${BASE}upload/main/${dir}/${q.f}) | ${q.name}<br>(${q.tag}) | ${q.film}${q.why ? `<br>(${q.why})` : ''} | ${q.like} |`).join('\n')}
`);
  for (const q of S.slots) out(`${dir}/${q.f}/README.md`, `# ${q.name} (${q.tag})

Songs in this folder play here in ${S.title}. [Add a song](${BASE}upload/main/${dir}/${q.f}), then reopen the game.

- ${q.scene ? "From Elmer Bernstein's score I'd use" : "From the film I'd use"}: ${q.film}${q.why ? ` (${q.why})` : ''}
- A sound-alike should be: ${q.like}
`);
}
if (check) {console.log(bad ? 'SONG FOLDERS BAD' : 'SONG FOLDERS OK'); process.exit(bad ? 1 : 0);}
