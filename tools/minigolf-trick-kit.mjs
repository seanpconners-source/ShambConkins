#!/usr/bin/env node
// The art kit for Sitabout Mini Golf's three trick courses (Isla Nublar Links, Hill Valley Speedway, Crystal Lake After Dark):
// one template per slot = the game's own painted stand-in (engines/minigolf/trickArt.js) at the slot's real size with the ground point
// marked, + docs/art-for-gpt/SITABOUT-TRICK-COURSES.md with a ready prompt per picture.
//   node tools/minigolf-trick-kit.mjs            -> docs/art-for-gpt/minigolf-trick-templates/<slot>.png (small palette PNGs)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium, browserLaunchOptions, root} from '../tests/lib.mjs';
const out = path.join(root, 'docs/art-for-gpt/minigolf-trick-templates'); fs.mkdirSync(out, {recursive: true});
const mods = {'src/data/userPortraits.js': 'exports.USER_PORTRAITS={};'};
const add = id => {if (mods[id] !== undefined) return; const f = path.join(root, id); if (!fs.existsSync(f)) {mods[id] = ''; return;} const t = mods[id] = fs.readFileSync(f, 'utf8'); for (const m of t.matchAll(/require\(['"](src\/engines\/(?:minigolf|metal)\/[^'"]+|src\/data\/minigolfSprites\.js)['"]\)/g)) add(m[1]);};
add('src/data/minigolfSprites.js'); add('src/engines/minigolf/trickArt.js');
const b = await chromium.launch(browserLaunchOptions()), p = await b.newPage(); await p.setContent('<canvas></canvas>');
await p.evaluate(mods => {const c = {}; window.require = id => {if (c[id]) return c[id]; const e = c[id] = {}; new Function('exports', 'require', mods[id] || '')(e, window.require); return e;};}, mods);
const list = await p.evaluate(() => {const S = require('src/data/minigolfSprites.js'), A = require('src/engines/minigolf/trickArt.js'); return Object.entries(S.PICTURES).filter(([k]) => A.hasStandIn(k)).map(([k, d]) => ({k, ...d}));});
for (const d of list) {
  const png = await p.evaluate(({k, d}) => {const A = require('src/engines/minigolf/trickArt.js'), img = A.standIn(k), [W, H] = d.size, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    if (img.width === W && img.height === H) x.drawImage(img, 0, 0); else if (d.kind === 'strip') x.drawImage(img, 0, 0, W, H); else x.drawImage(img, 0, 0, W, H);
    x.strokeStyle = '#ff00ff'; x.lineWidth = 2; if (d.foot) {const n = d.frame ? W / d.frame[0] : 1; for (let i = 0; i < n; i++) {const X = d.foot[0] + i * (d.frame ? d.frame[0] : 0), Y = d.foot[1]; x.beginPath(); x.moveTo(X - 16, Y); x.lineTo(X + 16, Y); x.moveTo(X, Y - 16); x.lineTo(X, Y + 10); x.stroke();}}
    if (d.frame) x.strokeRect(d.frame[0], 0, 1, H); return c.toDataURL('image/png');}, {k: d.k, d});
  fs.writeFileSync(path.join(out, d.k + '.png'), Buffer.from(png.split(',')[1], 'base64'));
}
await b.close();
execFileSync('python3', ['-I', '-c', 'import sys,glob\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+"/*.png"):\n im=Image.open(f).convert("RGBA");im.quantize(200,method=Image.Quantize.FASTOCTREE).save(f,optimize=True)', out]);
const KIND = {tile: 'SEAMLESS tile seen straight from above (left-right and top-bottom)', strip: 'SEAMLESS strip, repeats left to right', prop: 'standing thing, front view, transparent background', flat: 'lying flat, seen from straight above, transparent background', sheet: 'animation frames side by side, transparent background', pic: 'screen picture, no words'};
const group = [['Ground, rails and course pictures', d => /^(isla|hill|night)-/.test(d.k) || d.k === 'water-blood'], ['Things on the greens and the trick pieces', d => /^(trex|runner|axe|pendulum|cannon|coffin|hoop|bumper)/.test(d.k)], ['Scenery', () => true]], used = new Set();
const row = d => {used.add(d.k); const size = d.size.join('x'), what = d.note; return `- **${d.k}.png** · ${size} · ${d.frame ? `${d.size[0] / d.frame[0]} frames of ${d.frame.join('x')} · ` : ''}${KIND[d.kind]}\n  > ${KIND[d.kind][0].toUpperCase() + KIND[d.kind].slice(1)}, exactly ${size}: ${what}. Keep the layout and size of the attached template${d.foot ? ' (the pink cross is where it touches the ground, or the pivot; do not draw the cross)' : ''}. Bright, polished, slightly cartoony realism like a premium mobile mini golf game, soft light from the top left, our own design, no logos.`;};
const md = `# Sitabout Mini Golf: the three trick courses (${list.length} pictures)

Three new courses with loops, glass tubes, cannons, jump rings, a snapping T. rex, a swinging axe and more:

- **Isla Nublar Links** (*Jurassic Park*): jungle, bamboo rails, torch-lit gates, electric fences, a tour car in a tree.
- **Hill Valley Speedway** (*Back to the Future*): an orange toy race track round the clock tower, loops, a lightning-powered boost.
- **Crystal Lake After Dark** (*Friday the 13th*, with rooms from other horror films): glow-in-the-dark felt, a hedge maze, a blood elevator, a boiler room.

Every picture already has a painted stand-in in the game, so they can come in any order, a few at a time.

## How it works
1. Open the template \`<name>.png\` from the zip (or \`docs/art-for-gpt/minigolf-trick-templates/\`), attach it in ChatGPT, paste the prompt under its name.
2. Exact template size or exactly 2x, PNG. Same file name.
3. Transparent background except tiles, strips and the course pictures. **No words, no film logos, no actors.**
4. Hand them back through the usual Drive folder (or \`art-inbox/minigolf/\` on GitHub). Claude puts them in \`assets/minigolf/\`.
${group.map(([t, f]) => `\n## ${t}\n\n${list.filter(d => !used.has(d.k) && f(d)).map(row).join('\n')}`).join('\n')}
`;
fs.writeFileSync(path.join(root, 'docs/art-for-gpt/SITABOUT-TRICK-COURSES.md'), md);
console.log(`${list.length} templates + docs/art-for-gpt/SITABOUT-TRICK-COURSES.md`);
