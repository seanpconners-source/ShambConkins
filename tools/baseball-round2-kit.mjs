#!/usr/bin/env node
// Baseball art, round 2: node tools/baseball-round2-kit.mjs -> docs/art-for-gpt/BASEBALL-ROUND2.md + baseball-round2-templates/ (3 player sheets with guides at
// twice the frame size, 5 walls, 5 backdrops, and pictures of every park as the game draws it now). Finished art: assets/baseball/<name>.png.
import fs from 'node:fs';
import path from 'node:path';
import {open, root} from '../tests/lib.mjs';
import {req} from '../tests/load.mjs';
const {SHEETS} = req('src/data/baseballSprites.js'), {PARKS} = req('src/data/ballParks.js'), out = path.join(root, 'docs/art-for-gpt/baseball-round2-templates');
const have = new Set(fs.readdirSync(path.join(root, 'assets/baseball')).map(f => f.replace(/\.[a-z]+$/, ''))), ok = n => have.has(n) ? '✅' : '⬜';
const ROWS = {
  'fielder2-p1': {dive: 'a flat-out dive to the right, both feet off the ground, glove hand stretched out in front: take-off, full stretch, sliding on the belly', jump: 'a leap straight up with the glove reaching high: crouch, full stretch, coming down', cheer: 'jumping for joy, both arms up (4 frame loop)', tag: 'leaning down to tag a runner with the glove at the ground: reach, touch'},
  'runner-p1': {run: 'a flat-out sprint to the right, NO GLOVE, bare hands (6 frame loop)', stand: 'waiting off the base, knees bent, hands on the thighs, no glove (2 frame loop)', slide: 'a feet-first slide to the right, leaning back, one leg out, one hand up: drop, slide, stop', cheer: 'jumping for joy, fists up, no glove (4 frame loop)'},
  'batter2-p1': {bunt: 'squared round to bunt: the bat held level in front of the chest, barrel to the RIGHT (2 frame loop)', flip: 'just hit a home run: finish the swing, look up, throw the bat away with one hand, point at the sky, start to jog (5 frames)', sad: 'just struck out: staring, dropping the bat, head down, walking off (4 frames)'}};
const LOOK = {
  municipal: ['a big green padded outfield wall with bright old-school baseball ads (our own joke brands: HARRY’S, WILD THING, JOBU RUM, DORN HOMES, FIGHT MILK, PIZZA PLANET, BRAWNDO, POLK HIGH), yellow line along the top', 'a big city skyline at night with lit windows, seen over the stands'],
  corn: ['leave this one out: the wall here is real corn', 'an Iowa farm at dusk: endless corn, a white farmhouse with a porch, a red barn, a silo, dark trees, hills'],
  sandlot: ['an old wooden plank fence, patched, sun-bleached, knotholes, a baseball stuck in it, a warning sign about the dog', 'a sunny 1960s neighbourhood: small houses, big trees, a treehouse, washing lines, a water tower'],
  ivy: ['a red brick wall thick with green ivy, a yellow distance number here and there, a thin yellow line along the top', 'brick apartment houses with fans on rooftop bleachers in the late afternoon, city towers far behind'],
  plant: ['a company-softball wall with cartoon ads (our own joke brands: DUFF, KRUSTY BURGER, NUKE’M, BUZZ COLA, KWIK-E-MART, DONUTS, LASER TAG, STEAMED HAMS)', 'a small cartoon town in golden light with two huge cooling towers steaming, power lines, a tyre fire far away']};
fs.mkdirSync(out, {recursive: true});
const {browser, page} = await open({viewport: {width: 900, height: 700}}), save = (n, u) => fs.writeFileSync(path.join(out, n), Buffer.from(u.split(',')[1], 'base64'));
await page.evaluate(() => window.ShambConkins.mod('src/engines/ball/men.js').preload()); await page.waitForTimeout(1500);
for (const [name, def] of Object.entries(SHEETS)) {if (!ROWS[name]) continue;
  save(name + '-template.png', await page.evaluate(({def, name}) => {const M = window.ShambConkins.mod('src/engines/ball/men.js'), rows = Object.entries(def.rows), [fw, fh] = def.frame, cols = Math.max(...rows.map(r => r[1])), z = 2, c = document.createElement('canvas'); c.width = cols * fw * z; c.height = rows.length * fh * z; const x = c.getContext('2d'); x.scale(z, z);
    rows.forEach(([row, n], r) => {for (let f = 0; f < cols; f++) {const X = f * fw, Y = r * fh; x.fillStyle = f < n ? ((f + r) % 2 ? '#eef2fb' : '#e2e9f8') : '#9aa0ac'; x.fillRect(X, Y, fw, fh); if (f >= n) continue;
      x.save(); x.beginPath(); x.rect(X, Y, fw, fh); x.clip(); x.globalAlpha = .3; const o = {side: {n: 0, col: null}, id: 'sean', px: X + def.foot[0], py: Y + def.foot[1], h: def.tall, noShadow: 1, k: (f + .5) / n, t: f / 13, face: 1};
      if (/batter/.test(name)) M.batter(x, {...o, swing: row === 'flip' ? .7 : row === 'bunt' ? .4 : 0}); else M.man(x, {...o, pose: row === 'tag' ? 'stand' : row, runner: /runner/.test(name)}); x.restore();
      const h = def.heads?.[row] || def.head; x.save(); x.translate(X + h[0], Y + h[1]); x.rotate((h[2] || 0) * Math.PI / 180); x.strokeStyle = '#1e5ae6'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(0, 0, def.headSize * .36, def.headSize * .46, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(0, def.headSize * .46); x.lineTo(0, def.headSize * .46 + 6); x.stroke(); x.restore();
      x.fillStyle = '#dc1e1e'; x.fillRect(X + 6, Y + def.foot[1] - .5, fw - 12, 1); x.fillRect(X + def.foot[0] - .5, Y + def.foot[1] - 6, 1, 6); x.strokeStyle = 'rgba(40,60,120,.5)'; x.lineWidth = .6; x.strokeRect(X + .3, Y + .3, fw - .6, fh - .6); x.fillStyle = '#1a2850'; x.font = '700 8px monospace'; x.fillText(`${row} ${f + 1}`, X + 4, Y + 10);}}); return c.toDataURL('image/png');}, {def, name}));}
for (const id of Object.keys(PARKS)) {const r = await page.evaluate(async id => {const m = window.ShambConkins.mod, {createPark} = m('src/engines/ball/park.js'), {PARKS} = m('src/data/ballParks.js'), c = document.createElement('canvas'), P = createPark(c, PARKS[id], id), L = []; for (const [w, h, cam] of [[1280, 720, {e: [0, -40, 26], t: [0, 200, 22], fov: .8}], [1280, 480, {e: [10, 150, 20], t: [-10, 420, 34], fov: .7}]]) {P.size(w, h); P.view(cam, w / h); P.draw({t: 4, cheer: .3, flash: .5}); L.push(c.toDataURL('image/jpeg', .86));} P.dispose(); return L;}, id); save(`park-${id}-ref-1.jpg`, r[0]); save(`park-${id}-ref-2.jpg`, r[1]);}
await browser.close();
const S = Object.keys(ROWS).map(n => {const d = SHEETS[n], c = Math.max(...Object.values(d.rows)), W = c * d.frame[0] * 2, H = Object.keys(d.rows).length * d.frame[1] * 2; return `### ${ok(n)} \`${n}.png\` (and \`${n.replace('p1', 'p2')}.png\`, the same in blue) · ${W} x ${H}\nAttach \`${n}-template.png\` and the matching old sheet (\`assets/baseball/${n.replace('2-', '-').replace('runner', 'fielder')}.png\`) for the style.\n${Object.entries(ROWS[n]).map(([r, t], i) => `- row ${i + 1}, ${d.rows[r]} frames: **${r}**: ${t}`).join('\n')}`;});
fs.writeFileSync(path.join(root, 'docs/art-for-gpt/BASEBALL-ROUND2.md'), `# Baseball round 2: art kit

Made by \`node tools/baseball-round2-kit.mjs\`: don't edit by hand. The baseball games now play in five 3D ballparks with your pixel players. Everything below already
has a stand-in in the game, so make them in any order.

## A. Player poses (pixel art, the same style as your first sheets)

\`\`\`
You are making pixel-art sprite sheets for a baseball video game. Copy the style of the old sheet I attach exactly: chunky 16-bit pixel art, dark outlines, red jersey with white piping, white pants with a red stripe, red socks,
black cleats, big arms. I attach a template: a grid of frames. Fill every light cell with one drawing, keep the size of the grid exactly, leave the dark cells empty. The players have NO HEAD: draw a bare neck that ends where the
blue oval begins (the game puts a photo face there, turned the way the oval is turned). Feet or body rest on the red line. Players face RIGHT. Transparent background, no text, no grid lines in the finished picture.
\`\`\`

${S.join('\n\n')}

## B. The parks

\`\`\`
You are painting background pieces for a baseball video game: rich, detailed, modern illustration with a slightly painterly look. No people close up, no players, no real brands or team logos.
\`\`\`

Attach the two \`park-<name>-ref\` pictures of that park each time (how the game looks now).

${Object.entries(LOOK).map(([id, [a, b]]) => `### ${PARKS[id].name} (${PARKS[id].from})\n- ${id === 'corn' ? '(no wall picture)' : `${ok(`park-${id}-wall`)} \`park-${id}-wall.png\` · 2048 x 128, a long strip seen straight on: ${a}.`}\n- ${ok(`park-${id}-back`)} \`park-${id}-back.png\` · 2048 x 256, a wide strip with a TRANSPARENT sky, everything standing on the bottom edge: ${b}.`).join('\n\n')}

Upload to \`art-inbox/baseball/\` on GitHub (or attach them in chat). Claude halves the sheets to the frame size (nearest pixel) and puts everything into \`assets/baseball/\`.
`);
console.log('kit made');
