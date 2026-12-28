// The packs of small sounds (tools/build.mjs PACKS): every clip cut out of its pack is the source file byte for byte, a new clip only
// changes the pack it lands in, the app has room to grow, and nobody fetches a packed value raw. Node: tests/sound-packs.mjs [app folder]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root = path.resolve(import.meta.dirname, '..'), app = path.resolve(process.argv[2] || process.env.SHAMB_APP || path.join(root, 'dist/pwa'));
const fail = m => {console.error('FAIL ' + m); process.exitCode = 1;};
const html = fs.readFileSync(path.join(app, 'index.html'), 'utf8');
const jsonAt = mark => {const i = html.indexOf(mark) + mark.length; if (i < mark.length) throw new Error('not found: ' + mark); let d = 0, q = false; for (let j = i; ; j++) {const c = html[j];
  if (q) {if (c === '\\') j++; else if (c === '"') q = false;} else if (c === '"') q = true; else if (c === '{' || c === '[') d++; else if ((c === '}' || c === ']') && !--d) return JSON.parse(html.slice(i, j + 1));}};
const up = jsonAt('const USER_PORTRAITS='), files = new Map(jsonAt('const APP_FILES='));
let n = 0; const packs = new Map();
for (const [k, u] of Object.entries(up)) {const m = /^a\/([0-9a-f]{16}\.bin)#(\d+)-(\d+)$/.exec(u); if (!m) continue; n++;
  let p = packs.get(m[1]); if (!p) {packs.set(m[1], p = {b: fs.readFileSync(path.join(app, 'a', m[1])), used: 0}); if (files.get(m[1]) !== p.b.length) fail(`${m[1]}: size on the list ${files.get(m[1])}, really ${p.b.length}`);}
  p.used += +m[3]; const src = fs.readFileSync(path.join(root, 'assets/music', k.slice(6) + '.mp3'));
  if (!src.equals(p.b.subarray(+m[2], +m[2] + +m[3]))) fail(k + ' is not its source file');}
for (const [f, p] of packs) {if (p.used !== p.b.length) fail(`${f}: ${p.b.length - p.used} bytes nobody uses`); if (p.b.length > 1.2e6) fail(`${f} is ${(p.b.length / 1e6).toFixed(1)} MB: too much to fetch for one line`);}
if (n < 9000) fail(`only ${n} sounds packed`);
const total = fs.readdirSync(path.join(app, 'a')).length;
if (total > 18000) fail(`${total} files: the website takes 20,000, and a release holds the last one's files too`);
// the readers: a packed value cuts right, a plain one is fetched as it is, a cut-off pack is an error and is asked for again
{const src = fs.readFileSync(path.join(root, 'src/data/userPortraits.js'), 'utf8'), ex = {}; let asked = 0, short = false;
  vm.runInNewContext(src, {exports: ex, require: () => ({ART: {}}), Object, Map, Error, Uint8Array, atob, fetch: async u => {asked++; if (u.includes('#')) fail('asked the site for ' + u); return new Response(new Uint8Array(short ? 5 : 100).map((_, i) => i));}});
  const u = 'a/0123456789abcdef.bin#10-4', a = new Uint8Array(await ex.clipBytes(u)), b = await ex.assetBytes('a/0123456789abcdef.bin#90-10');
  if (String([...a]) !== '10,11,12,13' || b.length !== 10 || b[9] !== 99 || asked !== 1) fail('clipBytes cuts wrong or fetches a pack twice');
  short = true; if (await ex.clipBytes('a/1123456789abcdef.bin#10-4').then(() => 1, () => 0)) fail('a cut-off pack passed');
  short = false; if ((await ex.clipBytes('a/1123456789abcdef.bin#10-4')).byteLength !== 4) fail('a cut-off pack is not asked for again');
  if ((await ex.clipBytes('a/2123456789abcdef.mp3')).byteLength !== 100) fail('a plain file');}
console.log(`${process.exitCode ? 'sound packs: PROBLEMS' : 'sound packs ok'}: ${n} sounds in ${packs.size} packs (biggest ${(Math.max(...[...packs.values()].map(p => p.b.length)) / 1e6).toFixed(2)} MB), ${total} files in the app, room for ${20000 - total - packs.size}`);
