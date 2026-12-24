#!/usr/bin/env node
// Guides + a brief for the drop-in pictures of the newer games, made from the games' own slot tables and their own drawn versions:
//   node tools/art-templates.mjs [keep|manor|paddys|space ...]   (none = all)
// keep = Traitors' Keep, manor = Murder at Shamb Manor, paddys = Last Call at Paddy's (art slots: src/engines/act/art.js, files in
// assets/art/<key>/<slot>.webp), space = Drop Zone Six, the horde's level 2 (src/data/hordeSprites.js, assets/horde/<slot>.webp).
// Writes docs/art-for-gpt/<NAME>.md + docs/art-for-gpt/<dir>/<slot>-guide.jpg|png: how the game draws it now, with the marks that matter in pink.
import fs from 'node:fs';
import path from 'node:path';
import {chromium, browserLaunchOptions, root} from '../tests/lib.mjs';
const SETS = {
 keep: {doc: 'TRAITORS-KEEP-ART', dir: 'keep-templates', title: 'Traitors’ Keep', mod: 'src/engines/keep/art.js', look: 'A Scottish castle game of murder and suspicion: painterly, moody, candle light and storm light, rich tartan reds, moss greens and old gold. Our own castle, our own host: not the television show’s castle, logo or presenter.'},
 manor: {doc: 'SHAMB-MANOR-ART', dir: 'manor-templates', title: 'Murder at Shamb Manor', mod: 'src/engines/manor/art.js', look: 'A 1920s murder mystery board game: the house from straight above at night, warm lamps, dark wood, green and brass. Our own manor: not the published board game’s board, cards or logo.'},
 paddys: {doc: 'PUB-ART', dir: 'pub-templates', title: 'Last Call at Paddy’s', mod: 'src/engines/paddys/art.js', look: 'A grimy, warm, funny Philadelphia dive bar story. The same painted look as the pool game’s bar pictures (assets/pool): dark varnished wood, amber light, green neon. No people in any place picture: the game stands them in front.'},
 space: {doc: 'DROP-ZONE-SIX-ART', dir: 'drop-zone-six-templates', title: 'Drop Zone Six (horde level 2)', mod: 'src/engines/horde/spaceArt.js', look: 'Top-down-ish survivors game in space: chunky, readable, painted little monsters with a dark outline, lit from the upper left, like the first horde level’s art (assets/horde). All our own creatures.'}
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SETS);
const mods = {}, big = new Set();
const add = f => {if (mods[f] != null || big.has(f)) return; const p = path.join(root, f); if (!fs.existsSync(p)) {mods[f] = ''; return;} if (fs.statSync(p).size > 9e5 || /userPortraits|faceArt|data\/art\.js/.test(f)) {big.add(f); return;}
 const t = mods[f] = fs.readFileSync(p, 'utf8').replace(/@@asset:[^@]+@@/g, 'data:,'); for (const m of t.matchAll(/require\(["']([^"']+)["']\)/g)) add(m[1]);};
for (const k of want) add(SETS[k].mod); for (const f of ['src/data/hordeSprites.js', 'src/engines/horde/spaceData.js', 'src/engines/horde/spaceProps.js']) if (want.includes('space')) add(f);
const browser = await chromium.launch(browserLaunchOptions()), page = await browser.newPage();
page.on('pageerror', e => console.log('page', e.message));
await page.setContent('<canvas></canvas>');
await page.evaluate(mods => {const cache = {}, stub = {ART: {}, FACE_ART: {}, USER_PORTRAITS: {}, isRasterArt: () => false, assetBytes: () => null}; window.require = id => {if (cache[id]) return cache[id]; if (mods[id] == null) return stub; const e = cache[id] = {}; new Function('exports', 'require', mods[id])(e, window.require); return e;};}, mods);
for (const key of want) {
 const S = SETS[key], out = path.join(root, 'docs/art-for-gpt', S.dir); fs.mkdirSync(out, {recursive: true});
 const slots = await page.evaluate(key => {
  if (key !== 'space') return Object.entries(require(key === 'keep' ? 'src/engines/keep/art.js' : key === 'manor' ? 'src/engines/manor/art.js' : 'src/engines/paddys/art.js').SLOTS).map(([k, d]) => ({k, w: d.w, h: d.h, what: d.what}));
  const H = require('src/data/hordeSprites.js'), L = [];
  for (const [k, d] of Object.entries(H.SHEETS)) if (d.space) {const cols = Math.max(...Object.values(d.rows)), rows = Object.keys(d.rows); L.push({k, w: cols * d.frame[0], h: rows.length * d.frame[1], sheet: d, what: `${rows.map(r => `${r} ×${d.rows[r]}`).join(', ')}, frames ${d.frame.join('×')}`});}
  for (const [k, d] of Object.entries(H.PICTURES)) if (d.space) L.push({k, w: d.size[0], h: d.size[1], pic: d, what: d.kind === 'ground' ? 'seamless ground tile' : d.kind === 'icon' ? 'icon, one thing in the middle, transparent' : d.kind === 'building' ? 'the dropship on its landing legs, transparent' : 'a prop standing on the pink cross, transparent'});
  return L;
 }, key);
 let n = 0; for (const slot of slots) {
  const url = await page.evaluate(({key, s}) => {
   const c = document.createElement('canvas'), x = c.getContext('2d'), P = '#ff2a7a', mark = (t, X, Y, al = 'left', f = 18) => {x.font = `700 ${f}px Arial`; x.textAlign = al; x.textBaseline = 'middle'; x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.85)'; x.strokeText(t, X, Y); x.fillStyle = P; x.fillText(t, X, Y);}, line = (a, b, d, e) => {x.strokeStyle = P; x.lineWidth = 3; x.setLineDash([14, 9]); x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); x.setLineDash([]);};
   if (key === 'space') {
    c.width = s.w; c.height = s.h; const D = require('src/engines/horde/spaceData.js'), A = require('src/engines/horde/spaceArt.js'), R = require('src/engines/horde/spaceProps.js'), HS = {sheet: () => null, picture: () => null, release() {}, ENEMY_ART_K: 1.5};
    x.fillStyle = '#f4f4f8'; x.fillRect(0, 0, s.w, s.h);
    if (s.sheet) {const [fw, fh] = s.sheet.frame, rows = Object.keys(s.sheet.rows), foot = s.sheet.foot;
     if (s.k.startsWith('enemy-')) {const b = A.bakeEnemies(D, HS, [s.k.slice(6)])[s.k.slice(6)]; rows.forEach((r, i) => {for (let f = 0; f < s.sheet.rows[r]; f++) {const o = fw * 52 / 48; x.save(); x.beginPath(); x.rect(f * fw, i * fh, fw, fh); x.clip(); x.drawImage(b.img, ((i * b.n * 2) + f % b.n) * b.cell, 0, b.cell, b.cell, f * fw - (o - fw) / 2, i * fh - (o - fh) / 2, o, o); x.restore();}});}
     else {const o = R.LOOKS[s.k.slice(7)]; rows.forEach((r, i) => {for (let f = 0; f < s.sheet.rows[r]; f++) {x.save(); x.translate(f * fw, i * fh); x.scale(fw / 112, fh / 128); R.marine(x, o, r, f); x.restore();}});}
     x.lineWidth = 1; x.strokeStyle = P; rows.forEach((r, i) => {for (let f = 0; f < s.sheet.rows[r]; f++) {x.strokeRect(f * fw + .5, i * fh + .5, fw - 1, fh - 1); const X = f * fw + foot[0], Y = i * fh + foot[1]; x.beginPath(); x.moveTo(X - 5, Y); x.lineTo(X + 5, Y); x.moveTo(X, Y - 5); x.lineTo(X, Y + 5); x.stroke();} x.font = '700 9px Arial'; x.fillStyle = P; x.textAlign = 'left'; x.fillText(r, 3, i * fh + 9);});
     return c.toDataURL('image/png');}
    const m = s.k.match(/^s(\d)-(\w+)-(\d)$/), g = s.k.match(/^ground-s(\d)$/);
    if (m) {const p = R.bakeProps(+m[1] - 1, null)[m[2]]?.[+m[3] - 1]; if (p) x.drawImage(p.img, 0, 0, s.w, s.h);}
    else if (g) {const t = R.groundTile(+g[1] - 1); const im = t.img || t; x.drawImage(im, 0, 0, s.w, s.h);}
    else if (s.k === 'ship') x.drawImage(R.bakeShip('SECTOR 1', null).img, 0, 0, s.w, s.h);
    else {x.save(); x.scale(s.w / 64, s.h / 64); x.translate(32, 32); try {(R.ICONS[s.k.slice(5)] || (() => {}))(x);} catch {} x.restore();}
    if (s.pic.foot) {const [X, Y] = s.pic.foot; x.strokeStyle = P; x.lineWidth = 2; x.beginPath(); x.moveTo(X - 9, Y); x.lineTo(X + 9, Y); x.moveTo(X, Y - 9); x.lineTo(X, Y + 9); x.stroke();}
    return c.toDataURL('image/png');
   }
   // ---- backdrops: our drawn scene at half size; props on white
   const base = s.k.replace(/-(tall|fold)$/, ''), scene = /^(bg-|place-|title)/.test(base), k = scene ? .5 : Math.min(1, 900 / Math.max(s.w, s.h)), W = Math.round(s.w * k), H = Math.round(s.h * k); c.width = W; c.height = H;
   if (key === 'keep') {const A = require('src/engines/keep/art.js');
    if (scene) {const r = base.slice(3); x.drawImage(A.room(r, W, H), 0, 0); A.live(x, r, W, H, 1.3); const f = H * (A.FL[r] || .6); line(0, f, W, f); mark('floor starts here: people stand below this line', W / 2, f - 14, 'center', W * .022 + 6);}
    else {x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); if (s.k === 'host') A.host(x, W / 2, H * .97, H * .9, 1); if (s.k === 'chest') A.chest(x, W / 2, H * .9, W * .9, 1, 1); if (s.k === 'shield') A.shield(x, W / 2, H / 2, W * .8, 1); if (s.k === 'cloak') {x.strokeStyle = P; x.lineWidth = 3; x.beginPath(); x.arc(256 * k, 250 * k, 105 * k, 0, 7); x.stroke(); mark('empty: the player’s face goes here', W / 2, 250 * k, 'center', 15);} if (s.k === 'frame') {x.strokeStyle = P; x.lineWidth = 3; x.strokeRect(40 * k, 40 * k, 220 * k, 280 * k); mark('see-through', W / 2, H / 2, 'center', 18);}}}
   else if (key === 'manor') {const A = require('src/engines/manor/art.js'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); const G = {face() {}, text() {}, small() {}};
    if (s.k === 'board') x.drawImage(A.board(Math.round(W / 26), G), 0, 0, W, H); else if (s.k === 'envelope') A.envelope(x, W / 2, H / 2, W * .8, 0); else if (s.k === 'back') try {A.card(x, G, null, null, W / 2, H / 2, W * .9, {back: true});} catch {}}
   else {const A = require('src/engines/paddys/art.js'); if (scene) {const n = base === 'title' ? 'street' : base.slice(6), F = A.floorOf(W, H); A.PLACES[n](x, W, H, F, null); if (base !== 'title') {line(0, F, W, F); mark('floor line: people stand in front, from here down', W / 2, F - 14, 'center', W * .02 + 6);} else mark('keep this part calm: the logo goes here', W / 2, H * .14, 'center', W * .024 + 6);} else {x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); mark(s.what.slice(0, 60), W / 2, H / 2, 'center', 20);}}
   return c.toDataURL(scene || s.k === 'board' ? 'image/jpeg' : 'image/png', .82);
  }, {key, s: slot}).catch(e => {console.log(key, slot.k, String(e.message).slice(0, 160)); return null;});
  if (url) {fs.writeFileSync(path.join(out, slot.k + '-guide' + (url.startsWith('data:image/jpeg') ? '.jpg' : '.png')), Buffer.from(url.split(',')[1], 'base64')); n++;}
 }
 const where = key === 'space' ? 'assets/horde/<slot>.webp' : `assets/art/${key}/<slot>.webp`;
 fs.writeFileSync(path.join(root, 'docs/art-for-gpt', S.doc + '.md'), `# ${S.title}: pictures to paint

${S.look}

**How it works:** every picture below has a guide in \`${S.dir}/<slot>-guide\`: that is how the game draws it today. Paint a real picture with the
same layout and take out every pink mark. A picture that isn't there yet simply keeps today's drawing, so they can come in any order.

- Deliver PNG at the size in the table (twice the size is fine, same shape). File name = slot name.
- "Transparent" = a real see-through background, no white box, no glow cut off at the edge.
- No words in any picture unless the table asks for them. No real brand logos, no pictures copied from a show, film or other game.
- Rooms come in three shapes (\`-tall\` = phone held upright, no ending = wide, \`-fold\` = nearly square): the same room, composed again for each shape, never stretched.
${key === 'space' ? '- Sheets: keep the grid. One frame per box, feet on the pink cross in every frame, the same size in every frame. Creatures face RIGHT.\n- `marine-*` bodies have NO head and NO arms: the game adds the player’s face, the arms and the gun.\n' : ''}- Hand them back like always: \`art-inbox/${key === 'space' ? 'horde' : key}/\` on GitHub, or Drive with an UPLOADS note.

**Prompt to paste (one picture per message, with its guide attached):**
> Paint this as a finished game picture. Style: ${S.look} Keep the layout, camera and proportions of the attached guide exactly, remove every pink line and label, add real texture, light and depth. Size <width>×<height>. Subject: <the "what" text from the table>.

| slot | size | what |
|---|---|---|
${slots.map(s => `| \`${s.k}\` | ${s.w}×${s.h} | ${s.what} |`).join('\n')}

For Claude: check the size, save lossless WebP to \`${where}\`, PNG original to \`assets/originals/${key === 'space' ? 'horde' : 'art/' + key}/\`, build, look at it in the game. Guides and this list come from \`node tools/art-templates.mjs ${key}\`.
`);
 console.log(key, n + '/' + slots.length, 'guides,', (fs.readdirSync(out).reduce((a, f) => a + fs.statSync(path.join(out, f)).size, 0) / 1e6).toFixed(1) + ' MB');
}
await browser.close();
