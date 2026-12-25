#!/usr/bin/env node
// Arcade art for the new games: node tools/arcade-new-kit.mjs -> docs/art-for-gpt/ARCADE-NEW-GAMES.md (big picture, icon and logo per game; ✅ = in the game).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {req} from '../tests/load.mjs';
import {SCENES} from './arcade-scenes.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), {GAMES} = req('src/gameRegistry.js');
const has = (d, n) => fs.readdirSync(path.join(root, 'assets', d)).some(f => f.replace(/\.(webp|png|jpe?g)$/i, '') === n) ? '✅' : '⬜';
let n = 0;
const rows = Object.entries(SCENES).map(([id, [scene, icon, words, look, slot, redo]]) => {const g = GAMES.find(g => g.id === id); if (!g) throw new Error('no game ' + id); const at = slot || id, m = redo ? ['⬜', '⬜', '✅'] : [has('keyart', at), has('tiles', at), has('keyart', at + '-logo')]; n += m.filter(x => x === '⬜').length;
  return `### ${(g.arcadeTitle || g.title)}${redo ? `\n${redo}` : ''}\n- ${m[0]} \`${at}-art.png\` · 1600 x 900: ${scene}.\n- ${m[1]} \`${at}-icon.png\` · 512 x 512: ${icon}.\n- ${m[2]} \`${at}-logo.png\` · about 1100 wide: the words “${words}”, ${look}.`;});
fs.writeFileSync(path.join(root, 'docs/art-for-gpt/ARCADE-NEW-GAMES.md'), `# Arcade pictures for the new games

Made by \`node tools/arcade-new-kit.mjs\`: don't edit by hand. ${n} pictures still to make (⬜). Three per game: the big background, the tile icon, the logo.
Attach photos of Sean and Amber for every big picture (Drive: ShambConkins Art / Reference Portraits).

**Paste this first, once per chat:**

\`\`\`
You are making art for the Arcade screen of a party video game. Three kinds of picture:
BACKGROUND (<slot>-art.png, 1600 x 900): a rich, busy, full-frame illustrated scene, cinematic light, painted like a modern game poster. The two heroes are Sean and Amber: use the photos I attach for their faces, keep both faces
clearly visible, close together, in the upper middle of the picture. No words, no letters, no real logos, no frame, no empty panel for a menu.
ICON (<slot>-icon.png, 512 x 512): one big readable object as a sticker with a thick white outline, centred, filling 85% of the square, on a fully TRANSPARENT background, no words.
LOGO (<slot>-logo.png, about 1100 wide): only the words I give you, as a bold game logo with its own lettering, on a fully TRANSPARENT background, cropped tight. Our own design, never a copy of a real film or game logo.
I will name one slot at a time. Give me its three pictures one after the other.
\`\`\`

${rows.join('\n\n')}

Upload to \`art-inbox/arcade/\` on GitHub (or attach them in chat, or Drive). Claude imports them and puts every new background through the Background Picker so you can lock where the faces sit on each screen.
`);
console.log(Object.keys(SCENES).length + ' games, ' + n + ' pictures to make');
