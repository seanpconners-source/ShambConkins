#!/usr/bin/env node
// Outfit art kit: node tools/outfit-kit.mjs [--fresh] -> docs/art-for-gpt/OUTFITS.md + outfit-templates/<key>-ref.jpg (how the game dresses the character now, on the
// square template). A finished picture goes to assets/outfits/<key>.webp (1024 square, transparent, face in the same place: FIT_FACTS in src/data/outfits.js).
import fs from 'node:fs';
import path from 'node:path';
import {open, root} from '../tests/lib.mjs';
import {req} from '../tests/load.mjs';
const O = req('src/data/outfits.js'), {BOSSES} = req('src/data/bosses.js'), out = path.join(root, 'docs/art-for-gpt/outfit-templates'), have = new Set(fs.existsSync(path.join(root, 'assets/outfits')) ? fs.readdirSync(path.join(root, 'assets/outfits')).map(f => f.replace(/\..*$/, '')) : []);
const W = {hat: {crown: 'a jewelled golden crown', icecrown: 'a crown of tall ice spikes', tiara: 'a sparkling tiara', tophat: 'a tall top hat with a coloured band', bowler: 'a green bowler hat with a question mark', cowboy: 'a leather cowboy hat', straw: 'a wide straw sun hat', wizard: 'a tall wizard hat with stars', witch: 'a pointed witch hat', viking: 'a horned viking helmet', party: 'a birthday party hat', cone: 'an orange traffic cone on top', halo: 'a glowing golden halo', horns: 'curved red devil horns', mohawk: 'a wild spiky mohawk', afro: 'a huge disco afro', santa: 'a Santa hat', bandana: 'a red bandana with stars', chef: 'a tall chef hat', jester: 'a three-pointed jester hat with bells', beanie: 'a knitted beanie with a pompom', cap: 'a baseball cap', racer: 'a racing helmet with a white stripe', police: 'a police cap with a badge', captain: 'a ship captain hat', beret: 'a green army beret', grad: 'a graduation cap with a gold tassel', nurse: 'a white nurse cap', knight: 'a knight helmet with a red plume, visor open', laurel: 'a golden laurel wreath', headphones: 'big studio headphones', catears: 'cat ears', bear: 'a brown bear hood with ears', chicken: 'a red chicken comb on a white cap', icecream: 'two scoops of ice cream with a cherry as a hat', shower: 'a shower cap with pink dots', ushanka: 'a fur winter hat with ear flaps', deerstalker: 'a checked detective hat', helmet: 'a round glass space helmet over the whole head'},
  eyes: {shades: 'black sunglasses', glasses: 'round red glasses', stars: 'star-shaped glasses', mask: 'a black domino mask', monocle: 'a gold monocle on a chain', goggles: 'steampunk goggles', ski: 'orange ski goggles', visor: 'a dark visor with a red scanning light', glow: 'glowing eyes', hypno: 'swirling hypnotic eyes'},
  face: {nose: 'a red clown nose', warpaint: 'war paint stripes on the cheeks', beard: 'a big braided viking beard', skull: 'skull face paint'},
  wash: {gold: 'the whole head made of polished gold', chrome: 'the whole head made of mirror chrome', ice: 'the whole head frozen, made of blue ice', stone: 'the whole head carved from grey stone', lava: 'the whole head made of cracked lava with glowing seams', toxic: 'glowing toxic green skin', shadow: 'dark violet shadow skin', neon: 'lit in pink and cyan neon', hologram: 'a see-through blue hologram with scan lines', matrix: 'made of green computer code light', porcelain: 'smooth white porcelain skin', heat: 'coloured like a thermal camera picture'},
  aura: {fire: 'flames rising behind the head', ice: 'ice crystals bursting out behind the head', lightning: 'lightning crackling round the head', galaxy: 'a small galaxy with stars behind the head', smoke: 'violet smoke round the head', steam: 'white steam round the head', code: 'green code floating round the head', stars: 'little stars round the head', hearts: 'little hearts round the head', notes: 'music notes round the head', question: 'question marks round the head', bubbles: 'soap bubbles round the head', snow: 'snowflakes round the head', petals: 'pink petals round the head', coins: 'gold coins round the head', gems: 'big gems round the head', balloons: 'balloons on strings beside the head'}};
const words = r => r.split(' ').map(p => {const [k, v] = p.split(':'); return W[k][v] || v;}).join(', ');
const {browser, page, errors} = await open({viewport: {width: 700, height: 600}});
fs.mkdirSync(out, {recursive: true});
const list = await page.evaluate(() => {const S = window.ShambConkins.outfits(), L = []; for (const id of S.BOSS_OF.keys()) if (id !== 'barbra-streisand') for (const f of S.fitsOf(id)) L.push([id, f.key]); return L;});
for (let i = 0; i < list.length; i += 13) {
  const got = await page.evaluate(async ([part, F]) => {const S = window.ShambConkins.outfits(), R = []; for (const [id, key] of part) {
    const r = await S.picture(id, S.fitBy(id, key)); if (!r || !r.room) {R.push([key, null]); continue;} const im = new Image(); im.src = r.url; await im.decode();
    const c = document.createElement('canvas'); c.width = c.height = 768; const g = c.getContext('2d'); g.fillStyle = '#e8eaf0'; g.fillRect(0, 0, 768, 768); const f = r.facts.face, k = Math.min(F.face.w * 768 / (f.w * im.width), 760 / im.height, 760 / im.width * 1.1), x = (F.face.x + F.face.w / 2) * 768 - (f.x + f.w / 2) * im.width * k, y = Math.min((F.face.y + F.face.h / 2) * 768 - (f.y + f.h / 2) * im.height * k, 768 - im.height * k * .98);
    g.drawImage(im, x, y, im.width * k, im.height * k); R.push([key, c.toDataURL('image/jpeg', .85)]);} return R;}, [list.slice(i, i + 13), O.FIT_FACTS]);
  for (const [key, u] of got) if (u) fs.writeFileSync(path.join(out, key + '-ref.jpg'), Buffer.from(u.split(',')[1], 'base64')); else console.log('no picture', key);
}
await browser.close();
const rows = BOSSES.filter(b => O.BOSS_FITS[b.id] && b.id !== 'mecha-streisand').map(b => `### ${b.name}\n` + O.BOSS_FITS[b.id].map(([n, r], i) => `- ${have.has(`${b.id}-${i + 1}`) ? '✅' : '⬜'} **\`${b.id}-${i + 1}.png\`** ${n} (beat ${b.name} on ${['Medium', 'Hard', 'Extreme'][i]}): ${b.name} with ${words(r)}.`).join('\n'));
fs.writeFileSync(path.join(root, 'docs/art-for-gpt/OUTFITS.md'), `# Boss outfits: art kit

Made by \`node tools/outfit-kit.mjs\`: don't edit by hand. Three outfits for every boss, earned on Medium, Hard and Extreme. The game already paints all of
them (that is what the reference shows); a finished picture replaces the painted one. Pick your favourites, any number, any order.

## Paste this first

\`\`\`
You are making head portraits of characters in special outfits for a party game. Each one is a FLOATING HEAD: head only, cut at the chin and jaw, no neck, no shoulders, no body. Photoreal or in the character's own style, rich
studio light, sharp and funny. Exactly 1024 x 1024, transparent background (real alpha, no checkerboard, no white halo). I attach a reference for each: keep the head at the SAME size and in the SAME place (the face is in the
middle, a little below the centre, about one third of the picture wide); the hat, flames or other extras fill the room above and beside it. Don't crop anything at the edges. No text, no frame. One picture per outfit, saved with
exactly the file name I give.
\`\`\`

For each outfit: attach \`outfit-templates/<name>-ref.jpg\`, then paste its line. Extra moods are welcome: \`<name>.win.png\`, \`.sad\`, \`.angry\`, \`.silly\`, \`.think\` with the same head.

${rows.join('\n\n')}

Upload to \`art-inbox/outfits/\` on GitHub (or attach them in chat). Claude puts them into \`assets/outfits/\` (lossless, never trimmed: the square template places the face).
`);
console.log(list.length, 'outfits', errors.slice(0, 2));
