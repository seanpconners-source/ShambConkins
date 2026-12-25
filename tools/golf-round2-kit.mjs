#!/usr/bin/env node
// The art kit for Shooter McGavin's Pro Tour round 2 (four new worlds, landmarks, course cards): one template per slot = what the game
// draws now, at the slot's real size, + docs/art-for-gpt/GOLF-ROUND2.md with a ready prompt per picture.
//   node tools/golf-round2-kit.mjs      -> docs/art-for-gpt/golf-round2-templates/<slot>.png (small palette PNGs)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium, browserLaunchOptions, root} from '../tests/lib.mjs';
const out = path.join(root, 'docs/art-for-gpt/golf-round2-templates'); fs.mkdirSync(out, {recursive: true});
const uri = f => `data:image/webp;base64,${fs.readFileSync(path.join(root, f)).toString('base64')}`, U = {};
for (const f of fs.readdirSync(path.join(root, 'assets/golf'))) if (/^(sky|turf|tree)-.*\.webp$/.test(f) && !/turf-(green|litter)/.test(f)) U['golf:' + f.replace('.webp', '')] = uri('assets/golf/' + f);
for (const k of ['palm', 'bush', 'rock', 'cart']) for (const e of ['webp', 'png']) if (fs.existsSync(path.join(root, `assets/minigolf/${k}.${e}`))) U['minigolf:' + k] = uri(`assets/minigolf/${k}.${e}`);
const mods = {'src/data/userPortraits.js': 'exports.USER_PORTRAITS=globalThis.__U;', 'src/utils.js': fs.readFileSync(path.join(root, 'src/utils.js'), 'utf8')};
const add = id => {if (mods[id] !== undefined) return; mods[id] = fs.readFileSync(path.join(root, id), 'utf8'); for (const m of mods[id].matchAll(/require\(['"](src\/engines\/(?:golf|metal)\/[^'"]+|src\/data\/golf(?:Sprites|Tour)\.js)['"]\)/g)) add(m[1]);};
add('src/engines/golf/menu.js');
const b = await chromium.launch(browserLaunchOptions()), p = await b.newPage(); await p.setContent('<canvas></canvas>');
await p.evaluate(({mods, U}) => {globalThis.__U = U; const c = {}; window.require = id => {if (c[id]) return c[id]; const e = c[id] = {}; new Function('exports', 'require', mods[id] || '')(e, window.require); return e;};}, {mods, U});
const list = await p.evaluate(async () => {const GS = require('src/data/golfSprites.js'), WA = require('src/engines/golf/worldArt.js'); GS.preload(); WA.preload(); const t = Date.now(); while (Date.now() - t < 15000 && !(WA.readyAll() && Object.keys(globalThis.__U).filter(k => k.startsWith('golf:')).every(k => GS.picture(k.slice(5))))) await new Promise(r => setTimeout(r, 80)); const want = k => /^(sky-(links|island|snow|moon)|turf-(snow|dust|beach)|card-|mark-)/.test(k) || GS.TREES2.some(q => k === 'tree-' + q); return Object.entries(GS.SLOTS).filter(([k]) => want(k)).map(([k, d]) => ({k, ...d}));});
for (const d of list) {
  const png = await p.evaluate(({k, w, h}) => {const A = require('src/engines/golf/art.js'), MN = require('src/engines/golf/menu.js'), GS = require('src/data/golfSprites.js'), t = k.slice(k.indexOf('-') + 1); const im = k.startsWith('card-') ? MN.courseCard(t) : k.startsWith('mark-') ? A.markCanvas(t) : k.startsWith('tree-') ? A.treeCanvas(t) : GS.picture(k); const c = document.createElement('canvas'), q = k.startsWith('turf') ? .5 : 1; c.width = w * q; c.height = h * q; const x = c.getContext('2d'); if (im) x.drawImage(im, 0, 0, w * q, h * q); return c.toDataURL('image/png');}, d);
  fs.writeFileSync(path.join(out, d.k + '.png'), Buffer.from(png.split(',')[1], 'base64'));
}
await b.close();
execFileSync('python3', ['-I', '-c', 'import sys,glob\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+"/*.png"):\n im=Image.open(f).convert("RGBA");im.quantize(128,method=Image.Quantize.FASTOCTREE).save(f,optimize=True)', out]);
const G = [['Course cards (the menu)', /^card-/, 'photoreal arcade golf game key art'], ['Skies', /^sky-/, 'photoreal panorama'], ['Landmarks beside the holes', /^mark-/, 'photoreal, seen straight from the front (or side), evenly lit from the upper left'], ['Things that grow (and rocks)', /^tree-/, 'photoreal single plant or rock'], ['Grounds', /^turf-/, 'photoreal seamless texture seen from straight above']];
const row = (d, style) => `- **${d.k}.png** · ${d.w}x${d.h}\n  > ${style}, exactly ${d.w}x${d.h}: ${d.what}. Same layout as the attached template${/^(mark|tree)-/.test(d.k) ? ', TRANSPARENT background, nothing cut off' : ''}. Matches a modern arcade golf cabinet. Our own design, no logos, no words, no people's faces.`;
const md = `# Shooter McGavin's Pro Tour, round 2 (${list.length} pictures)

Four new worlds are in the game: **Royal St. Marks** (*Goldfinger* seaside links), **The Island Open** (*Lost*), **Overlook Winter Classic**
(*The Shining*, frozen ponds and all) and **Clavius Base Open** (*2001*, golf on the Moon). Every course also has landmarks beside its holes and
a card in the new menu. Everything is already painted by the game, so pictures can come in any order, a few at a time.

The three old courses look photoreal because of your first pictures: these should match them.

## How it works
1. Attach the template \`<name>.png\` (in the zip, or \`docs/art-for-gpt/golf-round2-templates/\`) in ChatGPT and paste the prompt under its name.
2. Exact size or exactly 2x, PNG, same file name.
3. Hand back through the Drive folder or \`art-inbox/golf/\` on GitHub. Claude puts them in \`assets/golf/\`.
${G.map(([t, re, style]) => `\n## ${t}\n\n${list.filter(d => re.test(d.k)).map(d => row(d, style)).join('\n')}`).join('\n')}
`;
fs.writeFileSync(path.join(root, 'docs/art-for-gpt/GOLF-ROUND2.md'), md);
console.log(`${list.length} templates + docs/art-for-gpt/GOLF-ROUND2.md`);
