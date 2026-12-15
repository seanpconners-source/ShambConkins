// Template pictures for LITTLE BUFF BOYS art: slots in src/data/buffSprites.js, brief docs/art-for-gpt/LITTLE-BUFF-BOYS-ART.md.
// Figures: the canvas size, the pink FEET line, the pink FACE circle (left empty: the game puts the player's face there)
// and our drawn stand-in in the same pose, faint, as the guide. Pictures: size + what goes where.
// Usage: node tools/buff-templates.mjs [outDir]   (default docs/art-for-gpt/little-buff-boys-templates)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium, browserLaunchOptions} from '../tests/lib.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(process.argv[2] || path.join(root, 'docs/art-for-gpt/little-buff-boys-templates'));
fs.mkdirSync(outDir, {recursive: true});
const mods = {'src/data/userPortraits.js': 'exports.USER_PORTRAITS={};'};
for (const f of ['src/data/buffSprites.js', 'src/engines/buff/art.js']) mods[f] = fs.readFileSync(path.join(root, f), 'utf8');
const browser = await chromium.launch(browserLaunchOptions());
const page = await browser.newPage();
await page.setContent('<canvas id=c></canvas>');
await page.evaluate(mods => { const cache = {}; window.require = id => { if (cache[id]) return cache[id]; const e = cache[id] = {}; new Function('exports', 'require', mods[id] || '')(e, window.require); return e; }; }, mods);
const save = (name, data) => fs.writeFileSync(path.join(outDir, name + (data.startsWith('data:image/jpeg') ? '.jpg' : '.png')), Buffer.from(data.split(',')[1], 'base64'));
const slots = await page.evaluate(() => Object.keys(require('src/data/buffSprites.js').SLOTS));
for (const slot of slots) save(slot + '-template', await page.evaluate(slot => {
  const BS = require('src/data/buffSprites.js'), A = require('src/engines/buff/art.js'), S = BS.SLOTS[slot], K = BS.KINDS[S.kind], c = document.getElementById('c');
  c.width = K.w; c.height = K.h; const x = c.getContext('2d'), pink = '#ff2a6a';
  x.fillStyle = '#e4e6ea'; x.fillRect(0, 0, K.w, K.h);
  x.globalAlpha = .35; const pose = slot.replace(/^(boy|goose)-p\d-|^(host|judge|boss)-/, ''), side = /-p2-/.test(slot) ? 1 : 0, cx = K.w / 2;
  if (S.kind === 'boy') A.drawBoy(x, cx, K.feet, K.feet, pose, {side});
  else if (S.kind === 'goose') A.drawGoose(x, cx, K.feet, K.feet, pose, {side});
  else if (S.kind === 'host') A.drawHost(x, cx, K.feet, K.feet, pose, {sweat: .5});
  else if (S.kind === 'judge') A.drawJudge(x, cx, K.feet, K.feet, pose, {cards: pose === 'cards' ? ['', ''] : null});
  else A.drawBoss(x, cx, K.feet, K.feet, pose, {});
  x.globalAlpha = 1; x.strokeStyle = pink; x.lineWidth = 3; x.setLineDash([12, 8]); x.beginPath(); x.moveTo(0, K.feet); x.lineTo(K.w, K.feet); x.stroke(); x.setLineDash([]);
  x.font = '700 18px sans-serif'; x.fillStyle = pink; x.textAlign = 'left'; x.fillText('FEET ON THIS LINE', 8, K.feet - 8);
  if (K.face) { const [fx, fy, d] = K.face; x.fillStyle = 'rgba(255,42,106,.18)'; x.beginPath(); x.arc(fx, fy, d / 2, 0, 7); x.fill(); x.lineWidth = 4; x.stroke();
    x.textAlign = 'center'; x.font = '700 16px sans-serif'; x.fillText('FACE GOES HERE', fx, fy - 6); x.fillText('(leave the neck open)', fx, fy + 14); }
  if (slot === 'judge-cards') for (const [wx, wy, ww, wh] of BS.CARD_WINDOWS) { x.strokeStyle = pink; x.lineWidth = 4; x.strokeRect(wx, wy, ww, wh); x.fillStyle = pink; x.font = '700 15px sans-serif'; x.textAlign = 'center'; x.fillText('BLANK CARD', wx + ww / 2, wy + wh / 2); }
  x.fillStyle = '#222'; x.font = '700 15px sans-serif'; x.textAlign = 'left'; x.fillText(`${slot}.png  ${K.w}x${K.h}  transparent background`, 8, 22);
  return c.toDataURL('image/png'); }, slot));
const pics = await page.evaluate(() => Object.keys(require('src/data/buffSprites.js').PICTURES));
for (const name of pics) save(name + '-template', await page.evaluate(name => {
  const BS = require('src/data/buffSprites.js'), A = require('src/engines/buff/art.js'), P = BS.PICTURES[name], c = document.getElementById('c'); c.width = P.w; c.height = P.h; const x = c.getContext('2d'), pink = '#ff2a6a';
  x.clearRect(0, 0, P.w, P.h);
  if (name.startsWith('stage-')) { const S = {x: 0, y: 0, w: P.w, h: P.h}, fy = P.h * P.floor; A.drawStage(x, S, 0, {floorY: fy}); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 0, P.w, P.h);
    x.strokeStyle = pink; x.lineWidth = 4; x.setLineDash([16, 10]); x.beginPath(); x.moveTo(0, fy); x.lineTo(P.w, fy); x.stroke(); x.setLineDash([]);
    x.fillStyle = pink; x.font = `700 ${P.w * .02}px sans-serif`; x.fillText('STAGE FLOOR LINE: the boys and the host stand here', 16, fy - 12);
    x.fillText('keep the middle of the stage EMPTY: the game puts the host, the boys, the judge\'s desk and the crowd in front', 16, fy + P.w * .03); }
  else if (name === 'crowd') { A.drawCrowd(x, {x: 0, y: 0, w: P.w, h: P.h}, P.h * .2, 0, {hype: .5}); }
  else if (name === 'bottle') A.drawBottle(x, P.w / 2, P.h / 2, P.h * .95, 0);
  else if (name === 'scorecard') A.drawScorecard(x, P.w / 2, P.h * .45, P.h * .9, '', '#000');
  else if (name === 'logo') A.drawLogo(x, P.w / 2, P.h / 2, P.w * .9, 0, true);
  else if (name === 'curtain') A.drawCurtain(x, {x: 0, y: 0, w: P.w, h: P.h}, 0);
  x.strokeStyle = pink; x.lineWidth = 3; x.strokeRect(1, 1, P.w - 2, P.h - 2); x.fillStyle = '#111'; x.font = `700 ${Math.max(14, P.w * .014)}px sans-serif`; x.fillText(`${name}.png  ${P.w}x${P.h}`, 10, Math.max(20, P.w * .02));
  return name.startsWith('stage-') || name === 'curtain' ? c.toDataURL('image/jpeg', .8) : c.toDataURL('image/png'); }, name));
await browser.close();
console.log(`templates: ${slots.length + pics.length} in ${path.relative(root, outDir)}`);
