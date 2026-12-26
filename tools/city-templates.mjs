// Template pictures for the CITY GAME texture kit (slots in src/data/cityTextures.js, brief docs/art-for-gpt/CITY-TEXTURES.md).
// For every slot, at the exact delivery size (1024 wide, height from the real proportions):
//   <slot>-template.png   the game's painted texture faint + pink guides (bays/floors, repeat edges, sign band, sidewalk,
//                         metre ticks). GPT paints a real texture in its place and removes every pink mark.
//   <slot>-reference.jpg  the game's painted texture at full strength, stretched to the size (what it replaces).
// Usage: node tools/city-templates.mjs [outDir] [--standin <dir>]
//   --standin <dir>  also write <slot>.png = the template itself (labels and all) into <dir>: drop them in assets/city,
//                    build, and every guide shows on the buildings the way up and round it really goes (then remove).
import fs from 'node:fs';
import path from 'node:path';
import {chromium, browserLaunchOptions, root} from '../tests/lib.mjs';
const args = process.argv.slice(2), si = args.indexOf('--standin'), standin = si >= 0 ? path.resolve(args.splice(si, 2)[1]) : null;
const oi = args.indexOf('--only'), only = oi >= 0 ? new RegExp(args.splice(oi, 2)[1]) : null;// --only <regex>: just those slots (PROMPTS.md is always whole)
const outDir = path.resolve(args[0] || path.join(root, 'docs/art-for-gpt/city-templates'));
fs.mkdirSync(outDir, {recursive: true}); if (standin) fs.mkdirSync(standin, {recursive: true});
const mods = {'src/data/userPortraits.js': 'exports.USER_PORTRAITS={};'};
for (const f of ['src/utils.js', 'src/engines/mw/indy.js', 'src/engines/mw/city.js', 'src/engines/mw/interiors.js', 'src/engines/mw/indyWorld.js', 'src/engines/mw/chiWorld.js', 'src/engines/mw/terrain.js', 'src/data/cityTerrain.js', 'src/engines/mw/world.js', 'src/engines/mw/shopInterior.js', 'src/engines/mw/houseInterior.js', 'src/engines/mw/roomKit.js', 'src/data/cityTextures.js'])
 mods[f] = fs.readFileSync(path.join(root, f), 'utf8');
// pull in everything those require too (world.js grew: terrain, Chicago, the East End...)
for (let more = true; more;) {more = false; for (const t of Object.values(mods)) for (const m of t.matchAll(/require\("(src\/[^"]+)"\)/g)) if (!(m[1] in mods) && fs.existsSync(path.join(root, m[1]))) {mods[m[1]] = fs.readFileSync(path.join(root, m[1]), 'utf8'); more = true;}}
const browser = await chromium.launch(browserLaunchOptions());
const page = await browser.newPage();
await page.setContent('<canvas id=c></canvas>');
await page.evaluate(mods => {const cache = {}; window.require = id => {if (cache[id]) return cache[id]; const e = cache[id] = {}; new Function('exports', 'require', mods[id] || '')(e, window.require); return e;};}, mods);
const save = (dir, name, data) => fs.writeFileSync(path.join(dir, name + (data.startsWith('data:image/jpeg') ? '.jpg' : '.png')), Buffer.from(data.split(',')[1], 'base64'));
const slots = await page.evaluate(() => require('src/data/cityTextures.js').SLOT_IDS);
for (const slot of slots.filter(k => !only || only.test(k))) for (const mode of ['template', 'reference']) {
 const url = await page.evaluate(({slot, mode}) => {
  const d = require('src/data/cityTextures.js').SLOTS[slot], WB = require('src/engines/mw/world.js'), SI = require('src/engines/mw/shopInterior.js');
  const HP = require('src/engines/mw/houseInterior.js').PAINTERS;
  const room = {'room-floor': SI.woodTex, 'room-wall': SI.plasterTex, 'room-ceil': SI.ceilTex, 'room-street': SI.streetTex,
   'home-floor': HP.oakTex, 'home-wall': HP.wallTex, 'home-accent': HP.accentTex, 'home-ceil': HP.ceilTex, 'home-carpet': HP.carpetTex, 'home-cabinet': HP.cabTex(true),
   'home-upper': HP.cabTex(false), 'home-granite': HP.graniteTex, 'home-backsplash': HP.backsplashTex, 'home-door': HP.doorTex, 'home-fireplace': HP.fireplaceTex, 'home-view': HP.viewTex}[slot];
  const RP = require('src/engines/mw/roomKit.js').PAINTERS;
  const swatch = col => {const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 256, 256); return c;};
  const painted = d.tool ? swatch(d.col) : room ? room() : RP[slot] ? RP[slot]() : WB.TEX[slot] ? WB.TEX[slot]() : swatch(Array.isArray(d.col) ? 'rgb(' + d.col.join(',') + ')' : d.col || '#5a5a5a');
  const [w, h] = d.px, c = document.getElementById('c'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.globalAlpha = mode === 'template' ? .32 : 1; x.drawImage(painted, 0, 0, w, h); x.globalAlpha = 1;
  if (mode === 'reference') return c.toDataURL('image/jpeg', .9);
  const pink = '#ff2a6a', mx = w / d.m[0], my = h / d.m[1];       // px per metre
  const line = (x0, y0, x1, y1, dash = []) => {x.setLineDash(dash); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.setLineDash([]);};
  const label = (t, lx, ly, align = 'left', size = 20) => {x.font = `700 ${size}px sans-serif`; x.textAlign = align; x.textBaseline = 'middle';
   const tw = x.measureText(t).width, bx = align === 'center' ? lx - tw / 2 : align === 'right' ? lx - tw : lx;
   x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(bx - 5, ly - size * .7, tw + 10, size * 1.4); x.fillStyle = pink; x.fillText(t, lx, ly);};
  x.strokeStyle = pink; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3); x.lineWidth = 2;
  // metre ticks along the bottom and the left edge
  for (let m = 1; m < d.m[0]; m++) line(m * mx, h, m * mx, h - (m % 5 ? 10 : 22));
  for (let m = 1; m < d.m[1]; m++) line(0, h - m * my, m % 5 ? 10 : 22, h - m * my);
  const view = d.view || slot === 'room-street' || slot === 'home-view', once = d.once || (d.kind === 'front' && slot.startsWith('home-')), k = d.kind, wrapX = k === 'tile' || k === 'ground' || k === 'strip' || (k === 'room' && !view) || d.tileX, wrapY = (k === 'tile' && !d.single) || k === 'ground' || (k === 'room' && !view);
  if (k === 'tile' && d.single) {label('ROOF LINE (top edge)', w / 2, 22, 'center'); label('BOTTOM EDGE = the ground', w / 2, h - 24, 'center');
   label(`one storey, ${d.m[0]} m wide x ${d.m[1]} m tall; repeats left-right`, w / 2, h / 2, 'center', 18);}
  else if (k === 'tile' && !d.plain) {line(w / 2, 0, w / 2, h, [10, 8]); line(0, h / 2, w, h / 2, [10, 8]);
   label('BAY 1', w / 4, h * .06, 'center'); label('BAY 2', w * .75, h * .06, 'center');
   label('FLOOR 2', 30, h * .25); label('FLOOR 1', 30, h * .75); label('floor line', w - 12, h - 18, 'right', 16);}
  if (once) label(`fills the picture: ${d.m[0]} m wide x ${d.m[1]} m tall, used once`, w / 2, h / 2, 'center', 18);
  else if (k === 'front') {label('ROOF LINE (top edge)', w / 2, 22, 'center');
   label(d.what.includes('storefront') || d.what.includes('No cornice') ? 'BOTTOM EDGE = top of the shop front' : 'BOTTOM EDGE = the ground', w / 2, h - 24, 'center');
   label(`one whole front, ${d.m[0]} m wide x ${d.m[1]} m tall, used once`, w / 2, h / 2, 'center', 18);}
  if (k === 'band') {const sb = h * .13; x.fillStyle = 'rgba(255,42,106,.12)'; x.fillRect(0, 0, w, sb); line(0, sb, w, sb, [10, 8]);
   label('SIGN BAND: keep plain, no words', w / 2, sb / 2, 'center', 18); label('BOTTOM EDGE = the sidewalk', w / 2, h - 22, 'center');
   if (d.tileX) line(w / 2, sb, w / 2, h, [10, 8]);}
  if (k === 'ground' || (k === 'room' && wrapY) || d.plain) {for (let m = 1; m < d.m[0]; m++) line(m * mx, 0, m * mx, h, [4, 10]); for (let m = 1; m < d.m[1]; m++) line(0, m * my, w, m * my, [4, 10]);
   label(d.tool ? 'CLOTH CLOSE-UP, 50 cm across' : k === 'ground' ? 'SEEN FROM STRAIGHT ABOVE   grid = 1 m' : 'FLAT, STRAIGHT ON   grid = 1 m', w / 2, h / 2, 'center', 18);}
  if (view) {label(slot === 'home-view' ? 'VIEW OUT THE BACK SLIDERS (eye height in the middle)' : view && slot !== 'room-street' ? 'VIEW OUT THE WINDOWS (eye height in the middle)' : 'VIEW OUT THE SHOP WINDOW (eye height in the middle)', w / 2, h / 2, 'center', 18); line(0, h / 2, w, h / 2, [10, 8]);}
  if (k === 'strip') {label('TOP EDGE = ' + (slot === 'home-backsplash' ? 'under the wall cabinets' : slot === 'home-cabinet' ? 'under the countertop' : 'the ceiling side'), w / 2, 22, 'center');
   label('BOTTOM EDGE = ' + (slot === 'home-backsplash' ? 'the countertop' : slot === 'home-cabinet' ? 'the floor' : 'the bottom of the cabinets'), w / 2, h - 22, 'center'); line(w / 2, 0, w / 2, h, [10, 8]);
   if (slot !== 'home-backsplash') {label('CABINET 1', w / 4, h / 2, 'center', 18); label('CABINET 2', w * .75, h / 2, 'center', 18);}}
  if (wrapX) {label('◀ joins the right edge', 12, h * .4, 'left', 16); label('joins the left edge ▶', w - 12, h * .4, 'right', 16);}
  if (wrapY) {label('▲ joins the bottom edge', w * .5, 46, 'center', 16); label('▼ joins the top edge', w * .5, h - 46, 'center', 16);}
  label(`${slot}  ${w} x ${h}`, w - 10, 26, 'right', 16);
  return c.toDataURL('image/png');}, {slot, mode});
 save(outDir, slot + '-' + mode, url); if (standin && mode === 'template') save(standin, slot, url);}
// PROMPTS.md: one paste-ready prompt per slot, straight from the slot list
{const all = await page.evaluate(() => Object.entries(require('src/data/cityTextures.js').SLOTS).map(([k, d]) => [k, d]));
 const RULE = {tile: 'Repeating wall: exactly 2 windows/bays across and 2 floors tall; seamless left-right AND top-bottom; bottom edge = a floor line.',
  front: 'One whole building front, used once: bottom edge = top of the shop front below it (or the ground), top edge = the roof line.',
  band: 'Ground-floor shop front 4.6 m tall: bottom edge = the sidewalk, top 13% = a plain sign band with no words.',
  ground: 'Seen from straight above, north up, seamless left-right AND top-bottom.', room: 'Flat and straight on, seamless left-right AND top-bottom.', strip: 'Flat and straight on, seamless left-right only (it repeats along the counter).'};
 let md = '# City textures: one prompt per picture\n\nMade by `node tools/city-templates.mjs` from `src/data/cityTextures.js`. Rules for all of them: '
  + '`CITY-TEXTURES.md`. Attach the slot\'s `-template.png` (and `-reference.jpg`) with each prompt.\n';
 let batch = 0;
 for (const [k, d] of all) {
  if (d.batch !== batch) {batch = d.batch; md += `\n## Batch ${batch}\n`;}
  const rule = d.view || k === 'room-street' || k === 'home-view' ? 'One picture (not repeating), seen at eye height through the window.' : d.plain ? 'Plain wall surface: seamless left-right AND top-bottom.' : d.single ? 'One-storey wall: seamless left-right only; bottom edge = the ground, top edge = the roof line.' : d.once || (d.kind === 'front' && k.startsWith('home-')) ? 'One picture, used once, filling the frame edge to edge.' : d.tileX ? RULE.band + ' Also seamless left-right (it repeats along the street).' : RULE[d.kind];
  md += `\n### \`${k}\`  ${d.name}\n**${d.px[0]} x ${d.px[1]} px** = ${d.m[0]} m wide x ${d.m[1]} m tall. ${rule}\n\n`
   + `> Make a photo-real game texture for a modern open-world game, ${d.px[0]} x ${d.px[1]} px, of: ${d.what} `
   + 'Flat and square-on, no perspective, soft even daylight with no cast shadows, soft painted depth in recesses (window reveals, under ledges). '
   + (d.text ? `Nothing in front of the surface, no sky; the only words are "${d.text}", no other logo. ` : 'Nothing in front of the surface, no sky, no text, no logos. ') + 'Follow the layout of the attached template (where windows, doors and floor lines are) and remove all pink guides.\n';}
 fs.writeFileSync(path.join(outDir, 'PROMPTS.md'), md);}
await browser.close();
console.log(`${slots.length * 2} pictures in ${path.relative(root, outDir)}${standin ? ', stand-ins in ' + standin : ''}`);
