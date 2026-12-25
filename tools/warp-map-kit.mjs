#!/usr/bin/env node
// Painted maps for the warp zones: node tools/warp-map-kit.mjs -> docs/art-for-gpt/WARP-MAPS.md + warp-map-templates/<id>-guide.png (where the road
// and the signs go) + <id>-ref.png (how the game draws it now). A finished picture goes to assets/art/warp/<id>.webp (2400 x 1600, the map is the
// 1800 x 1200 in the middle); the game draws the road, the spaces and the signs on top (src/warpBoards.js).
import fs from 'node:fs';
import path from 'node:path';
import {chromium, browserLaunchOptions, root} from '../tests/lib.mjs';
import {req} from '../tests/load.mjs';
const B = req('src/warpBoards.js'), S2 = req('src/warpScenes2.js'), S3 = req('src/warpScenes3.js'), ST = {rancho: S2.RANCHO_ST, machine: S2.MACHINE_ST, scifi: S3.SPACE_ST, deadend: S3.DEAD_ST}, out = path.join(root, 'docs/art-for-gpt/warp-map-templates'), css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
const LOOK = {
  rancho: 'a sunny Southern California suburb at golden hour seen from above like a theme park map: palm trees, low stucco houses, a party house with three garden chairs on its roof and a kiddie pool in the garden, a van with a lizard painted on it, a taco truck, a corner shop, a bus bench, a dull beige two-storey office at the top right',
  machine: 'the inside of a gigantic evil robot factory seen from above like a theme park map: steel floor plates, pipes, big gears, a glowing pot of molten steel, a white space-station room with one red camera eye, a tiny wild west saloon, a small pink shopping mall, a truck with a goblin grille, a glowing neon grid, and a dark tower with a red eye at the top right',
  'rainbow-road': 'a road of light in deep space with planets, stars and comets', 'candy-land': 'a land made of sweets: gingerbread trees, lollipop woods, chocolate swamp, ice cream sea and a candy castle',
  chutes: 'a sunny playground hill with ladders and slides and a very long friendly-looking snake', monopoly: 'a miniature town built on a game board: little green houses, red hotels, a station, a jail, a top hat statue',
  'mario-world': 'a bright cartoon grassland map with hills with eyes, palm trees, a pipe or two, a fort and a desert corner', clue: 'the floor plan of a rich old mansion seen from above: ballroom, library, study, kitchen, lounge, conservatory, secret passages',
  hyrule: 'a fantasy kingdom map: green fields, a dark forest, a lake, a graveyard, a mountain and a castle', 'green-hill': 'sunny tropical hills with checkered brown earth, loops, waterfalls and sunflowers',
  'bond-lair': 'a secret base inside a hollow volcano: rocket on its pad, monorail, shark pool, control room, crater open to the stars', 'south-park': 'a small snowy mountain town in simple cut-paper style: main street, school, bus stop, frozen pond, mountains',
  scifi: 'deep space as a theme park map: a small desert world with two suns and white domes, a round steel moon that is still being built, a sleek white starship, a crashed horseshoe-shaped wreck with leathery eggs, a red rocky world full of giant beetles with a little fort, a glass office block, all our own designs, no film logos or exact film ships',
  deadend: 'a small American town on Halloween night seen from above like a theme park map: a summer camp by a misty lake, a video shop, white hedges, a green-doored house on a maple street, a boiler room, a lonely farmhouse, a big old mountain hotel, a toy shop, a cabin in the woods and a crooked mansion at the end of the road under a huge moon; no people, no gore',
  castlevania: 'a gothic castle and its grounds at night as an old map: graveyard, clock tower, bridge, waterfall caves, great hall, keep under a huge moon'};
fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
const browser = await chromium.launch(browserLaunchOptions()), page = await browser.newPage({viewport: {width: 1200, height: 800}});
const shot = async (file, svg) => {await page.setContent(`<style>${css}</style><style>html,body{margin:0;background:#fff}svg{display:block;position:fixed;inset:0;width:1200px;height:800px}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -200 2400 1600">${svg}</svg>`); await page.waitForTimeout(120); await page.screenshot({path: path.join(out, file)});};
const ids = Object.keys(B.WARP_DEFS).filter(id => LOOK[id]), rows = [], have = new Set(fs.existsSync(path.join(root, 'assets/art/warp')) ? fs.readdirSync(path.join(root, 'assets/art/warp')).map(f => f.replace(/\.[a-z]+$/, '')) : []);
for (const id of ids) {
  const b = B.buildWarpBoard(id, 'kit'), pts = b.warp.points, d = 'M' + (ST[id] || pts).map(p => p.map(Math.round).join(' ')).join('L'), names = b.realms.warp.ids.map(n => b.nodes[n].label || '');
  await shot(id + '-ref.png', B.warpSceneSVG({board: b, seed: 'kit'}));
  await shot(id + '-guide.png', `<rect x="-300" y="-200" width="2400" height="1600" fill="#fff"/><rect x="0" y="0" width="1800" height="1200" fill="#f2f3f8" stroke="#8890b0" stroke-width="4" stroke-dasharray="20 14"/><path d="${d}" fill="none" stroke="#ff2a7a" stroke-opacity=".35" stroke-width="130" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ff2a7a" stroke-width="5"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i && i < pts.length - 1 ? 26 : 40}" fill="#fff" stroke="#ff2a7a" stroke-width="6"/><text x="${p[0]}" y="${p[1] + 9}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="24" fill="#334">${i ? i === pts.length - 1 ? 'END' : i : 'START'}</text><text x="${p[0]}" y="${p[1] - 50}" text-anchor="middle" font-family="Arial" font-size="24" fill="#334">${names[i].replace(/&/g, '&amp;')}</text>`).join('')}<text x="900" y="-60" text-anchor="middle" font-family="Arial" font-weight="700" font-size="40" fill="#334">${id}: keep the pink road calm and empty, the action goes beside it</text>`);
  rows.push(`- ${have.has(id) ? '✅' : '⬜'} **\`${id}.png\`** 2400 x 1600 · ${B.WARP_DEFS[id].title}: ${LOOK[id]}. The outer edge melts into plain ${B.WARP_DEFS[id].color}.`);
}
fs.writeFileSync(path.join(root, 'docs/art-for-gpt/WARP-MAPS.md'), `# Warp zone maps: art kit

Made by \`node tools/warp-map-kit.mjs\`: don't edit by hand. One big painted map per warp zone; the two new ones first. Every map works without its picture.

## Paste this first

\`\`\`
You are painting big illustrated maps for a party board game, seen from above at a slight angle like a theme park map. Rich, warm, detailed, modern; clean dark outlines are welcome. One map at a time: exactly 2400 x 1600 pixels, a full picture, no transparency. NO text, no letters, no numbers, no people, no arrows, no board game spaces.
I also give you a guide picture and a reference picture. The guide shows a pink road: that strip must stay calm and empty (plain ground, no buildings, trees or objects on it), because the game draws its own road and spaces exactly there. Put the buildings and landmarks beside the road, near the names on the guide. The reference shows how it looks today: keep where things sit, make everything far more beautiful. The outer edge of the picture fades into the plain colour I name.
\`\`\`

For every map: attach \`warp-map-templates/<name>-guide.png\` and \`<name>-ref.png\`, then paste its line.

${rows.join('\n')}

Upload to \`art-inbox/warp/\` on GitHub (or attach them in chat). Claude puts them into \`assets/art/warp/\`.
`);
await browser.close(); console.log(ids.length, 'maps,', have.size, 'in');
