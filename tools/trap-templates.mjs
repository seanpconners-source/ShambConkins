// Template pictures for ENTRAPMENT art: slots in src/data/trapSprites.js, brief docs/art-for-gpt/ENTRAPMENT-ART.md.
// Catsuit parts: the picture size, the two pink PINS (the joints the game puts the part between), the centre line and our
// drawn limb faint (the guide). Plus suit-reference.png = the whole drawn thief in every pose the game uses, and
// timer-reference.png = the drawn bomb timer. Backdrops/floor/timer/prizes: size + what goes where.
// Usage: node tools/trap-templates.mjs [outDir]   (default docs/art-for-gpt/entrapment-templates)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium, browserLaunchOptions} from '../tests/lib.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(process.argv[2] || path.join(root, 'docs/art-for-gpt/entrapment-templates'));
fs.mkdirSync(outDir, {recursive: true});
const mods = {'src/data/userPortraits.js': 'exports.USER_PORTRAITS={};'};
for (const f of ['src/data/trapSprites.js', 'src/engines/trap/art.js', 'src/engines/trap/sim.js']) mods[f] = fs.readFileSync(path.join(root, f), 'utf8');
const browser = await chromium.launch(browserLaunchOptions());
const page = await browser.newPage();
await page.setContent('<canvas id=c></canvas>');
await page.evaluate(mods => { const cache = {}; window.require = id => { if (cache[id]) return cache[id]; const e = cache[id] = {}; new Function('exports', 'require', mods[id] || '')(e, window.require); return e; }; }, mods);
const save = (name, data) => fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(data.split(',')[1], 'base64'));
let n = 0;
// ---- catsuit parts
const parts = await page.evaluate(() => Object.keys(require('src/data/trapSprites.js').PARTS));
for (const part of parts) {n++; save('suit-' + part + '-template', await page.evaluate(part => {
  const SP = require('src/data/trapSprites.js'), A = require('src/engines/trap/art.js'), T = require('src/engines/trap/sim.js');
  const [w, h, pa, pb, what] = SP.PARTS[part], c = document.getElementById('c'); c.width = w; c.height = h; const x = c.getContext('2d'), pink = '#ff2a6a';
  x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(226,230,234,.55)'; x.fillRect(0, 0, w, h); x.strokeStyle = pink; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2);
  // the drawn limb as the guide: same length between the pins, its width to scale
  const st = T.bodyAt(0, 0), I = T.IDX, len = {torso: ['neck', 'hip'], 'upper-arm': ['neck', 'e1'], forearm: ['e1', 'h1'], thigh: ['hip', 'k1'], shin: ['k1', 'f1'], ponytail: null}[part];
  const L = len ? Math.hypot(st[I[len[0]]][0] - st[I[len[1]]][0], st[I[len[0]]][1] - st[I[len[1]]][1]) : .45, k = (pb - pa) / L;
  const hw = {torso: .115, 'upper-arm': .05, forearm: .045, thigh: .085, shin: .062, ponytail: .05}[part] * k;
  x.globalAlpha = .28; x.lineCap = 'round'; x.strokeStyle = '#14141a'; x.lineWidth = hw * 2; x.beginPath(); x.moveTo(w / 2, pa); x.lineTo(w / 2, pb); x.stroke();
  if (part === 'forearm') {x.fillStyle = '#000'; x.beginPath(); x.arc(w / 2, pb, .052 * k, 0, 7); x.fill();}
  if (part === 'shin') {x.fillStyle = '#000'; x.beginPath(); x.moveTo(w / 2 - .05 * k, pb - .06 * k); x.lineTo(w / 2 + .15 * k, pb - .01 * k); x.lineTo(w / 2 + .16 * k, pb + .04 * k); x.lineTo(w / 2 - .06 * k, pb + .04 * k); x.closePath(); x.fill();}
  x.globalAlpha = 1; x.setLineDash([6, 5]); x.strokeStyle = pink; x.lineWidth = 1.5; x.beginPath(); x.moveTo(w / 2, 4); x.lineTo(w / 2, h - 4); x.stroke(); x.setLineDash([]);
  for (const [py, lab] of [[pa, 'A'], [pb, 'B']]) {x.fillStyle = pink; x.beginPath(); x.arc(w / 2, py, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 10px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lab, w / 2, py + .5);}
  x.fillStyle = '#222'; x.font = '700 13px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(`suit-${part}  ${w}x${h}`, 6, 6);
  x.font = '10px sans-serif'; x.fillText(`pin A (${w / 2},${pa})  pin B (${w / 2},${pb})`, 6, 22);
  return c.toDataURL('image/png');}, part));}
// ---- the whole drawn thief in every pose the game uses
n++; save('suit-reference', await page.evaluate(() => {
  const A = require('src/engines/trap/art.js'), T = require('src/engines/trap/sim.js'), c = document.getElementById('c'), k = 150, cw = 360, ch = 430;
  const poses = [['stand', T.bodyAt(0, 0)], ...[0, 1.6, 3.1, 4.7].map((ph, i) => ['sprint ' + (i + 1), T.bodyAt(0, 0, ph, 1)]), ['sneak', T.bodyAt(0, 1, 1, 1)], ['limbo', T.bodyAt(0, 2)], ['crawl', T.bodyAt(0, 3, 2, 1)],
    ['dive (take-off)', T.diveAt(-.8, .12)], ['dive (top)', T.diveAt(-.8, T.FLIGHT_T * .5)], ['roll', T.diveAt(-1.9, T.FLIGHT_T + T.ROLL_T * .45)], ['handspring', A.entranceJoints(.6, 1.4)]];
  const cols = 6, rows = Math.ceil(poses.length / cols); c.width = cw * cols; c.height = ch * rows; const x = c.getContext('2d'); x.fillStyle = '#20222a'; x.fillRect(0, 0, c.width, c.height);
  poses.forEach(([name, js], i) => {const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch, fy = oy + ch - 40, cx = ox + cw / 2;
    let mx = 0; for (const q of js) mx += q[0]; mx /= js.length;
    const sj = js.map(([wx, wy]) => [cx + (wx - mx) * k, fy - wy * k]);
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.strokeRect(ox + .5, oy + .5, cw - 1, ch - 1); x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(ox, fy, cw, 2);
    A.drawThief(x, sj, k, {dir: 1, noParts: true, hair: [[sj[0][0] - 12, sj[0][1]], [sj[0][0] - 22, sj[0][1] + 10], [sj[0][0] - 28, sj[0][1] + 24], [sj[0][0] - 30, sj[0][1] + 38]], face: (g, fx, fy2, ang, size) => {g.fillStyle = '#e1b48f'; g.beginPath(); g.arc(fx, fy2, size * .3, 0, 7); g.fill();}});
    x.fillStyle = '#fff'; x.font = '700 18px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(name, ox + 10, oy + 8);});
  return c.toDataURL('image/png');}));
n++; save('timer-reference', await page.evaluate(() => {const A = require('src/engines/trap/art.js'), c = document.getElementById('c'); c.width = 1100; c.height = 980; const x = c.getContext('2d'); x.fillStyle = '#16171c'; x.fillRect(0, 0, c.width, c.height);
  A.drawBomb(x, 550, 70, 1000, {secs: 47.32, state: 'armed', t: .05}); A.drawBomb(x, 300, 560, 480, {secs: 7.81, state: 'armed', t: .05}); A.drawBomb(x, 820, 560, 480, {secs: 12.4, state: 'defused', t: .05});
  x.fillStyle = '#fff'; x.font = '700 22px sans-serif'; x.fillText('The drawn stand-in (the game draws the digits; your casing replaces the rest)', 40, 30); return c.toDataURL('image/png');}));
// ---- pictures
const pics = await page.evaluate(() => Object.entries(require('src/data/trapSprites.js').PICTURES).map(([k, p]) => [k, p.w, p.h, p.what, !!p.tile]));
for (const [name, w, h, what, tile] of pics) {n++; save(name + '-template', await page.evaluate(({name, w, h, what, tile}) => {
  const SP = require('src/data/trapSprites.js'), c = document.getElementById('c'); c.width = w; c.height = h; const x = c.getContext('2d'), pink = '#ff2a6a', fs = Math.max(13, Math.min(w, h) / 16);
  x.fillStyle = name.startsWith('far') ? '#3a3f4a' : '#e2e6ea'; x.fillRect(0, 0, w, h);
  if (name.startsWith('mid')) {for (let yy = 0; yy < h; yy += 32) for (let xx = (yy / 32 % 2) * 32; xx < w; xx += 64) {x.fillStyle = '#cfd4da'; x.fillRect(xx, yy, 32, 32);}}
  x.strokeStyle = pink; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
  const lines = [`${name}  ${w} x ${h}`, ...what.match(/.{1,60}(\s|$)/g)];
  if (name === 'timer') {const [wx, wy, ww, wh] = SP.BOMB_WINDOW; x.fillStyle = '#000'; x.fillRect(wx, wy, ww, wh); x.strokeStyle = pink; x.setLineDash([10, 6]); x.strokeRect(wx, wy, ww, wh); x.setLineDash([]);
    x.fillStyle = pink; x.font = '700 20px sans-serif'; x.fillText('DISPLAY WINDOW: keep black', wx + 10, wy + wh + 26); lines.length = 1;}
  if (name.startsWith('far')) {x.strokeStyle = pink; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(0, h * .94); x.lineTo(w, h * .94); x.stroke(); x.setLineDash([]); x.fillStyle = pink; x.font = '700 18px sans-serif'; x.fillText('far floor line (about knee height of the thief)', 20, h * .94 - 10);}
  if (name.startsWith('mid')) {x.fillStyle = pink; x.font = '700 18px sans-serif'; x.fillText('TOP = the gallery ceiling  ·  BOTTOM = the floor the thief runs on', 20, h - 20);}
  if (name.startsWith('floor')) {x.fillStyle = pink; x.fillRect(0, 0, w, 4); x.font = '700 16px sans-serif'; x.fillText('top edge = where her feet touch', 20, h - 16);}
  if (tile) {x.fillStyle = pink; x.font = '700 22px sans-serif'; x.textAlign = 'left'; x.fillText('⟵ seamless', 12, h / 2); x.textAlign = 'right'; x.fillText('seamless ⟶', w - 12, h / 2); x.textAlign = 'left';}
  x.fillStyle = name.startsWith('far') ? '#fff' : '#333'; x.textBaseline = 'top'; lines.forEach((l, i) => {x.font = `${i ? 400 : 700} ${fs * (i ? .62 : 1)}px sans-serif`; x.fillText(l.trim(), 14, 12 + (i ? fs * 1.4 + (i - 1) * fs * .8 : 0));});
  return c.toDataURL('image/png');}, {name, w, h, what, tile}));}
await browser.close();
console.log('entrapment templates ->', outDir, n, 'files');
