#!/usr/bin/env node
// Bundles src/ + assets/ into the game.
// Usage: node tools/build.mjs [--pwa dir] [--single | --out file.html]
// The game ships as the installable app (owner, Nov 6: install only): a folder (default dist/pwa) with a small index.html
// (code only) + a/ (every picture and sound as its own file, copied byte for byte and named by its contents) +
// manifest.webmanifest + sw.js (offline cache that only downloads the a/ files it doesn't have yet) + icons/. Serve that
// folder over http(s) or localhost (tests do it themselves, tests/lib.mjs appURL). See docs/PWA_SPLIT_DELIVERY.md.
// --single / --out also writes the old one-file HTML (dist/ShambConkins.html unless --out names it). It is no longer
// released: browsers can't open a file much over ~500 MB, and the game is meant to grow past that.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import zlib from 'node:zlib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argOut = process.argv.indexOf('--out');
const single = argOut > 0 || process.argv.includes('--single');
const out = path.resolve(root, argOut > 0 ? process.argv[argOut + 1] : 'dist/ShambConkins.html');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const argPwa = process.argv.indexOf('--pwa');
const pwaDir = argPwa < 0 ? (single ? null : path.resolve(root, 'dist/pwa')) : path.resolve(root, process.argv[argPwa + 1] && !process.argv[argPwa + 1].startsWith('--') ? process.argv[argPwa + 1] : 'dist/pwa');
// Web app manifest: written into the PWA folder and embedded in the game (src/pwa.js builds one from it when the
// page is served without the folder). Icon files live in assets/pwa/.
const PWA_MANIFEST = {name: 'ShambConkins', short_name: 'ShambConkins', description: 'ShambConkins: a party board game for two, with minigames, unlockable characters and online play.',
  id: './', start_url: './', scope: './', display: 'fullscreen', orientation: 'any', background_color: '#000000', theme_color: '#12130f', categories: ['games', 'entertainment'],
  icons: [{src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'}, {src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
    {src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}]};
const PWA_ICONS = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-48.png'];

const MIME = {svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2'};
const dataURI = (mime, buf) => `data:${mime};base64,` + buf.toString('base64');
const inlineAssets = text => text.replace(/@@asset:(assets\/[A-Za-z0-9_./-]+)@@/g, (_, file) => {
  const ext = file.split('.').pop();
  if (!MIME[ext]) throw new Error('Unknown asset type: ' + file);
  return dataURI(MIME[ext], fs.readFileSync(path.join(root, file)));
});

const {order, tail} = JSON.parse(read('src/modules.json'));
const modules = order.map(id => `"${id}":(exports,require)=>{\n${read(id)}`).join('\n},\n');
const js = `(()=>{'use strict';const modules={${modules}${tail}`;

// Drop-in files -> USER_PORTRAITS[key]: {mime, ext (file name in the app folder), buf (the file's bytes)}.
const drops = new Map();
// The bytes are read only when needed: a file whose name, size and time match the last build keeps its known fingerprint
// (local-test-reports/build-hashes.json, never committed), so a rebuild doesn't read 3.5 GB of pictures again.
const HASHES = path.join(root, 'local-test-reports/build-hashes.json');let known = {};try {known = JSON.parse(fs.readFileSync(HASHES, 'utf8'));} catch {}
const seen = {}, fresh = process.argv.includes('--fresh');
const drop = (key, mime, ext, file) => {const st = fs.statSync(file), id = path.relative(root, file), sig = st.size + ':' + Math.round(st.mtimeMs), old = !fresh && known[id];
  const d = {mime, ext, file, size: st.size, id, sig, hash: old && old[0] === sig ? old[1] : ''}; let buf;
  Object.defineProperty(d, 'buf', {get: () => buf || (buf = fs.readFileSync(file)), enumerable: false}); drops.set(key, d);};
// Optional drop-in portraits: assets/portraits/<id>.webp -> ART['photo:char:<id>'], <id>.<mood>.webp -> ART['char:<id>:<mood>'].
const portraitDir = path.join(root, 'assets/portraits');
if (fs.existsSync(portraitDir)) for (const f of fs.readdirSync(portraitDir)) {
  const m = f.match(/^([a-z0-9-]+)(?:\.(normal|win|silly|angry|mad|sad|think|walk))?\.(webp|png|jpe?g)$/i);
  if (!m) continue;
  const ext = m[3].toLowerCase().replace('jpeg', 'jpg');
  // Accept the long-standing .mad filename without requiring an upload rename.
  // Explicit .angry art wins if both .angry and .mad exist.
  const mood=m[2]?.toLowerCase(), normalized=mood==='mad'?'angry':mood;
  const key=normalized?`char:${m[1]}:${normalized}`:`photo:char:${m[1]}`;
  if(mood==='mad'&&drops.has(key))continue;
  drop(key, MIME[ext], ext, path.join(portraitDir, f));
}
// Drop-in item/location art: assets/items/<id>.(svg|webp|png|jpg) -> photo:item:<id>; assets/locations/<id>.* -> photo:location:<id>.
// Arcade art (src/arcadeConsole.js, list: node tools/arcade-art-slots.mjs): assets/tiles/<game id or family key>.* -> tile:<id>
// (the square icon on the tile row), assets/keyart/<id>.* -> keyart:<id> (the big picture behind the selected game).
for (const [dir, prefix] of [['items', 'photo:item:'], ['locations', 'photo:location:'], ['tiles', 'tile:'], ['keyart', 'keyart:'], ['logos', 'logo:']]) {
  const d = path.join(root, 'assets', dir);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) {
    const m = f.match(/^([a-z0-9-]+)\.(svg|webp|png|jpe?g)$/i), ext = m && m[2].toLowerCase().replace('jpeg', 'jpg');
    if (m) drop(prefix + m[1], MIME[ext], ext, path.join(d, f));
  }
}
// Photo Hunt pairs: assets/photohunt/<id>.a.webp + <id>.b.webp -> photohunt:<id>:a|b (regions: src/data/photoHuntPairs.js, tools/photohunt.py).
const huntDir = path.join(root, 'assets/photohunt');
if (fs.existsSync(huntDir)) for (const f of fs.readdirSync(huntDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(a|b)\.(webp|png|jpe?g)$/i), ext = m && m[3].toLowerCase().replace('jpeg', 'jpg');
  if (m) drop(`photohunt:${m[1]}:${m[2].toLowerCase()}`, MIME[ext], ext, path.join(huntDir, f));
}
// Pinball table art: assets/pinball/<table>/<slot>.(webp|png|jpg|svg) -> pinball:<table>:<slot>
// (slots: playfield, backglass, apron, logo, character, bumper, toy; see src/engines/pinball/README.md).
const pinDir = path.join(root, 'assets/pinball');
if (fs.existsSync(pinDir)) for (const t of fs.readdirSync(pinDir)) {
  const d = path.join(pinDir, t);
  if (!/^[a-z0-9-]+$/.test(t) || !fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    const m = f.match(/^([a-z0-9-]+)\.(svg|webp|png|jpe?g)$/i), ext = m && m[2].toLowerCase().replace('jpeg', 'jpg');
    if (m) drop(`pinball:${t}:${m[1].toLowerCase()}`, MIME[ext], ext, path.join(d, f));
  }
}
// Sundown Showdown sprite sheets and scenery (the owner's own art): assets/sundown/<name>.(webp|png) -> sundown:<name>
// (names and layout: src/data/sundownSprites.js, docs/sundown-sprites/README.md).
const sundownDir = path.join(root, 'assets/sundown');
if (fs.existsSync(sundownDir)) for (const f of fs.readdirSync(sundownDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('sundown:' + m[1].toLowerCase(), MIME[ext], ext, path.join(sundownDir, f));
}
// Living Dead Horde / Evil Dead Cabin drop-in art: assets/horde/<name>.(webp|png) -> horde:<name>
// (names and layout: src/data/hordeSprites.js, docs/horde-sprites/README.md).
const hordeDir = path.join(root, 'assets/horde');
if (fs.existsSync(hordeDir)) for (const f of fs.readdirSync(hordeDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('horde:' + m[1].toLowerCase(), MIME[ext], ext, path.join(hordeDir, f));
}
// Battleship drop-in art: assets/battleship/<name>.(webp|png) -> battleship:<name>
// (names and layout: src/data/battleshipSprites.js, docs/battleship-sprites/README.md).
const battleshipDir = path.join(root, 'assets/battleship');
if (fs.existsSync(battleshipDir)) for (const f of fs.readdirSync(battleshipDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('battleship:' + m[1].toLowerCase(), MIME[ext], ext, path.join(battleshipDir, f));
}
// Banana Stand Tapper drop-in art: assets/tapper/<name>.(webp|png) -> tapper:<name>
// (names and layout: src/data/tapperSprites.js, docs/tapper-sprites/README.md).
const tapperDir = path.join(root, 'assets/tapper');
if (fs.existsSync(tapperDir)) for (const f of fs.readdirSync(tapperDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('tapper:' + m[1].toLowerCase(), MIME[ext], ext, path.join(tapperDir, f));
}
// Sean of a Gun (Broforce) drop-in art: assets/broforce/<name>.(webp|png) -> bf:<name> (names and layout:
// src/data/broforceSprites.js, docs/broforce-sprites/README.md).
const bfDir = path.join(root, 'assets/broforce');
if (fs.existsSync(bfDir)) for (const f of fs.readdirSync(bfDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('bf:' + m[1].toLowerCase(), MIME[ext], ext, path.join(bfDir, f));
}
// Paddy's Pool drop-in art: assets/pool/<name>.(webp|png) -> pool:<name> (names and layout: src/data/poolSprites.js,
// docs/pool-sprites/README.md).
const poolDir = path.join(root, 'assets/pool');
if (fs.existsSync(poolDir)) for (const f of fs.readdirSync(poolDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('pool:' + m[1].toLowerCase(), MIME[ext], ext, path.join(poolDir, f));
}
// Kingpin Bowling drop-in art: assets/bowling/<name>.(webp|png) -> bowl:<name> (names and layout: src/data/bowlSprites.js,
// docs/bowling-sprites/README.md).
const bowlDir = path.join(root, 'assets/bowling');
if (fs.existsSync(bowlDir)) for (const f of fs.readdirSync(bowlDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('bowl:' + m[1].toLowerCase(), MIME[ext], ext, path.join(bowlDir, f));
}
// BASEketball drop-in art: assets/baseketball/<name>.(webp|png) -> baseketball:<name>
// (names and layout: src/data/baseketballSprites.js, docs/baseketball-sprites/README.md).
const bkDir = path.join(root, 'assets/baseketball');
if (fs.existsSync(bkDir)) for (const f of fs.readdirSync(bkDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('baseketball:' + m[1].toLowerCase(), MIME[ext], ext, path.join(bkDir, f));
}
// Sitabout Mini Golf drop-in art: assets/minigolf/<name>.(webp|png) -> minigolf:<name>
// (names and layout: src/data/minigolfSprites.js, docs/minigolf-sprites/README.md).
const mgDir = path.join(root, 'assets/minigolf');
if (fs.existsSync(mgDir)) for (const f of fs.readdirSync(mgDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('minigolf:' + m[1].toLowerCase(), MIME[ext], ext, path.join(mgDir, f));
}
// Major League Baseball sprite sheets and pictures: assets/baseball/<name>.(webp|png) -> baseball:<name>
// (names and layout: src/data/baseballSprites.js, docs/baseball-sprites/README.md).
const baseballDir = path.join(root, 'assets/baseball');
if (fs.existsSync(baseballDir)) for (const f of fs.readdirSync(baseballDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('baseball:' + m[1].toLowerCase(), MIME[ext], ext, path.join(baseballDir, f));
}
// Symphony of the Night sprite sheets and stage art: assets/sotn/<name>.(webp|png) -> sotn:<name>
// (names and layout: src/data/sotnSprites.js, docs/sotn-sprites/README.md).
const sotnDir = path.join(root, 'assets/sotn');
if (fs.existsSync(sotnDir)) for (const f of fs.readdirSync(sotnDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('sotn:' + m[1].toLowerCase(), MIME[ext], ext, path.join(sotnDir, f));
}
// Sonic 3 style game sprite sheets and stage art: assets/sonic3/<name>.(webp|png) -> s3:<name>
// (names and layout: src/data/sonic3Sprites.js, docs/sonic3-sprites/README.md).
const s3Dir = path.join(root, 'assets/sonic3');
if (fs.existsSync(s3Dir)) for (const f of fs.readdirSync(s3Dir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('s3:' + m[1].toLowerCase(), MIME[ext], ext, path.join(s3Dir, f));
}
// Sqwordle art (owner's GPT pictures): assets/sqwordle/<name>.(webp|png) -> sqwordle:<name> (slots in src/engines/sqwordle.js ART).
const sqwDir = path.join(root, 'assets/sqwordle');
if (fs.existsSync(sqwDir)) for (const f of fs.readdirSync(sqwDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('sqwordle:' + m[1].toLowerCase(), MIME[ext], ext, path.join(sqwDir, f));
}
// Simon art (owner's GPT pictures): assets/simon/<name>.(webp|png) -> simon:<name> (slots in src/engines/simonArt.js).
const simDir = path.join(root, 'assets/simon');
if (fs.existsSync(simDir)) for (const f of fs.readdirSync(simDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('simon:' + m[1].toLowerCase(), MIME[ext], ext, path.join(simDir, f));
}
// Shooter McGavin's Pro Tour art: assets/golf/<slot>.(webp|png) -> golf:<slot> (slots in src/data/golfSprites.js).
const golfDir = path.join(root, 'assets/golf');
if (fs.existsSync(golfDir)) for (const f of fs.readdirSync(golfDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('golf:' + m[1].toLowerCase(), MIME[ext], ext, path.join(golfDir, f));
}
// The Warriors (Double Dragon style) art: assets/warriors/<slot>.(webp|png) -> ww:<slot> (slots in src/data/ddSprites.js).
const wwDir = path.join(root, 'assets/warriors');
if (fs.existsSync(wwDir)) for (const f of fs.readdirSync(wwDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('ww:' + m[1].toLowerCase(), MIME[ext], ext, path.join(wwDir, f));
}
// Fight Night (Punch-Out style boxing) art: assets/fightnight/<slot>.(webp|png) -> po:<slot> (slots in src/data/poSprites.js).
const poDir = path.join(root, 'assets/fightnight');
if (fs.existsSync(poDir)) for (const f of fs.readdirSync(poDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('po:' + m[1].toLowerCase(), MIME[ext], ext, path.join(poDir, f));
}
// Newer games' art, one folder per game: assets/art/<key>/<slot>.(webp|png) -> art:<key>:<slot> (slots in src/data/art/<key>.js).
const artRoot = path.join(root, 'assets/art');
if (fs.existsSync(artRoot)) for (const key of fs.readdirSync(artRoot)) {
  const dir = path.join(artRoot, key); if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^([a-z0-9-]+)\.(webp|png|jpg)$/i), ext = m && m[2].toLowerCase();
    if (m) drop('art:' + key + ':' + m[1].toLowerCase(), MIME[ext], ext, path.join(dir, f));
  }
}
// Penalty Shootout art: assets/penalty/<slot>.(webp|png) -> pk:<slot> (slots in src/data/pkSprites.js).
const pkDir = path.join(root, 'assets/penalty');
if (fs.existsSync(pkDir)) for (const f of fs.readdirSync(pkDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('pk:' + m[1].toLowerCase(), MIME[ext], ext, path.join(pkDir, f));
}
// Little Buff Boys art: assets/buffboys/<slot>.(webp|png) -> buff:<slot> (slots in src/data/buffSprites.js).
const buffDir = path.join(root, 'assets/buffboys');
if (fs.existsSync(buffDir)) for (const f of fs.readdirSync(buffDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('buff:' + m[1].toLowerCase(), MIME[ext], ext, path.join(buffDir, f));
}
// Who Wants to Be a Millionaire art: assets/millionaire/<slot>.(webp|png) -> wm:<slot> (slots in src/data/wmSprites.js).
const wmDir = path.join(root, 'assets/millionaire');
if (fs.existsSync(wmDir)) for (const f of fs.readdirSync(wmDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('wm:' + m[1].toLowerCase(), MIME[ext], ext, path.join(wmDir, f));
}
// Wheel of Fortune and Dan Vega's Mega Money Quiz art: assets/wof/<slot> -> wof:<slot> (src/data/wofSprites.js),
// assets/megaquiz/<slot> -> dv:<slot> (src/data/dvSprites.js).
for (const [dir, pre] of [['assets/wof', 'wof:'], ['assets/megaquiz', 'dv:'], ['assets/squabble', 'fam:']]) {
  const d = path.join(root, dir);
  if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) {
    const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
    if (m) drop(pre + m[1].toLowerCase(), MIME[ext], ext, path.join(d, f));
  }
}
// Deal or No Deal art: assets/deal/<slot>.(webp|png) -> deal:<slot> (slots in src/data/dealSprites.js).
const dealDir = path.join(root, 'assets/deal');
if (fs.existsSync(dealDir)) for (const f of fs.readdirSync(dealDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('deal:' + m[1].toLowerCase(), MIME[ext], ext, path.join(dealDir, f));
}
// Entrapment art: assets/entrapment/<slot>.(webp|png) -> trap:<slot> (slots in src/data/trapSprites.js).
const trapDir = path.join(root, 'assets/entrapment');
if (fs.existsSync(trapDir)) for (const f of fs.readdirSync(trapDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('trap:' + m[1].toLowerCase(), MIME[ext], ext, path.join(trapDir, f));
}
// City game (midwest) textures: assets/city/<slot>.(webp|png) -> city:<slot> (slots in src/data/cityTextures.js).
const cityDir = path.join(root, 'assets/city');
if (fs.existsSync(cityDir)) for (const f of fs.readdirSync(cityDir)) {
  const m = f.match(/^([a-zA-Z0-9_-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('city:' + m[1], MIME[ext], ext, path.join(cityDir, f));
}
// Judgment Day Chase art: assets/tchase/<slot>.(webp|png) -> tc:<slot> (slots in src/data/tchaseSprites.js).
const tcDir = path.join(root, 'assets/tchase');
if (fs.existsSync(tcDir)) for (const f of fs.readdirSync(tcDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('tc:' + m[1].toLowerCase(), MIME[ext], ext, path.join(tcDir, f));
}
// Flappy Disaster stage art: assets/flappy/<slot>.(webp|png) -> flappy:<slot> (slots in src/data/flappySprites.js).
const flapDir = path.join(root, 'assets/flappy');
if (fs.existsSync(flapDir)) for (const f of fs.readdirSync(flapDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('flappy:' + m[1].toLowerCase(), MIME[ext], ext, path.join(flapDir, f));
}
// Game-show art (Plinko, The Big Wheel): assets/gameshow/<slot>.(webp|png) -> show:<slot> (slots in src/data/showSprites.js).
const showDir = path.join(root, 'assets/gameshow');
if (fs.existsSync(showDir)) for (const f of fs.readdirSync(showDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('show:' + m[1].toLowerCase(), MIME[ext], ext, path.join(showDir, f));
}
// Real prize photos (Plinko's small prizes, src/data/showPrizes.js): assets/prizes/<id>.(webp|png|jpg) -> prize:<id>.
const prizeDir = path.join(root, 'assets/prizes');
if (fs.existsSync(prizeDir)) for (const f of fs.readdirSync(prizeDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png|jpg)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('prize:' + m[1].toLowerCase(), MIME[ext] || 'image/jpeg', ext, path.join(prizeDir, f));
}
// Strands & Ladders art (owner's GPT pictures): assets/strands/<slot>.(webp|png) -> strands:<slot> (slots in src/data/strandsArt.js).
const strDir = path.join(root, 'assets/strands');
if (fs.existsSync(strDir)) for (const f of fs.readdirSync(strDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('strands:' + m[1].toLowerCase(), MIME[ext], ext, path.join(strDir, f));
}
// Crappy Crush world backgrounds: assets/crappycrush/<world key>.(webp|png) -> crappy:<key> (keys in src/data/crappyCrushWorlds.js).
const ccDir = path.join(root, 'assets/crappycrush');
if (fs.existsSync(ccDir)) for (const f of fs.readdirSync(ccDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('crappy:' + m[1].toLowerCase(), MIME[ext], ext, path.join(ccDir, f));
}
// Drop-in music: assets/music/<name>.(mp3|ogg|m4a|wav|flac) -> USER_PORTRAITS['music:<name>'] (e.g. cv-symphony, cv-symphony-boss).
const AUDIO = {mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4', wav: 'audio/wav', flac: 'audio/flac'};
const musicDir = path.join(root, 'assets/music');
if (fs.existsSync(musicDir)) for (const f of fs.readdirSync(musicDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(mp3|ogg|m4a|wav|flac)$/i), ext = m && m[2].toLowerCase();
  if (m) drop('music:' + m[1].toLowerCase(), AUDIO[ext], ext, path.join(musicDir, f));
}
// Songs the owner swaps by himself: assets/music/<game>/<slot folder>/<any name>.mp3 -> song:<game>/<slot folder>/<file> (src/songFiles.js; the
// running game also looks the folder up on GitHub). A song over Cloudflare's limit stays out of the app and only comes from GitHub.
if (fs.existsSync(musicDir)) for (const g of fs.readdirSync(musicDir, {withFileTypes: true})) if (g.isDirectory())
  for (const slot of fs.readdirSync(path.join(musicDir, g.name), {withFileTypes: true})) if (slot.isDirectory())
    for (const f of fs.readdirSync(path.join(musicDir, g.name, slot.name))) {
      const ext = (/\.([a-z0-9]+)$/i.exec(f) || [])[1]?.toLowerCase(), file = path.join(musicDir, g.name, slot.name, f);
      if (!AUDIO[ext]) continue;
      if (fs.statSync(file).size > 24 * 1048576) { console.log(`NOTE: ${f} is over 24 MB: not packed into the app, the game gets it from GitHub`); continue; }
      drop(`song:${g.name}/${slot.name}/${f}`, AUDIO[ext], ext, file);
    }
// Gameplay clips for the game shows' trailers: assets/clips/<name>.webm (tools/gameshow/record-clips.mjs) -> USER_PORTRAITS['clip:<name>'].
const clipDir = path.join(root, 'assets/clips');
if (fs.existsSync(clipDir)) for (const f of fs.readdirSync(clipDir)) {
  const m = f.match(/^([a-z0-9-]+)\.webm$/i);
  if (m) drop('clip:' + m[1].toLowerCase(), 'video/webm', 'webm', path.join(clipDir, f));
}
// Words n' Shit dictionary: assets/wordsnshit/dict.bin.gz (tools/wns/build-dict.mjs) -> USER_PORTRAITS['wns:dict'] (.bin in the app folder, like Doom's pack).
const wnsDir = path.join(root, 'assets/wordsnshit');
if (fs.existsSync(path.join(wnsDir, 'dict.bin.gz'))) drop('wns:dict', 'application/gzip', 'bin', path.join(wnsDir, 'dict.bin.gz'));
// Boulder Run (Temple Run) 3D runners: assets/trun/<name>.skm.gz (tools/trun/build-chars.py) -> 'trun:<name>' (.bin in the
// app folder) and their textures assets/trun/<name>.webp -> 'trun:<name>'.
const trunDir = path.join(root, 'assets/trun');
if (fs.existsSync(trunDir)) for (const f of fs.readdirSync(trunDir)) {
  const m = f.match(/^([a-z0-9-]+)\.(?:skm|bin)\.gz$/i), t = f.match(/^([a-z0-9-]+)\.(webp|png)$/i);
  if (m) drop('trun:' + m[1].toLowerCase(), 'application/gzip', 'bin', path.join(trunDir, f));
  else if (t) drop('trun:' + t[1].toLowerCase(), MIME[t[2].toLowerCase()], t[2].toLowerCase(), path.join(trunDir, f));
}
// Doom: assets/doom/<name>.pack.gz (Freedoom, made by tools/doom-pack.mjs) -> USER_PORTRAITS['doom:pack:<name>'];
// the owner's own IWADs in assets/doom/user/*.wad (git-ignored: never commit them) -> 'doom:wad:<name>', gzipped here.
// In the app folder they are .bin files (a server could add "Content-Encoding: gzip" to a .gz and the browser would unpack it).
const doomDir = path.join(root, 'assets/doom');
if (fs.existsSync(doomDir)) for (const f of fs.readdirSync(doomDir)) {
  const m = f.match(/^([a-z0-9-]+)\.pack\.gz$/i);
  if (m) drop('doom:pack:' + m[1].toLowerCase(), 'application/gzip', 'bin', path.join(doomDir, f));
}
const doomUser = path.join(doomDir, 'user');
if (fs.existsSync(doomUser)) for (const f of fs.readdirSync(doomUser)) {
  const m = f.match(/^([a-z0-9_-]+)\.wad$/i);
  if (m) drops.set('doom:wad:' + m[1].toLowerCase(), {mime: 'application/gzip', ext: 'bin', buf: zlib.gzipSync(fs.readFileSync(path.join(doomUser, f)), {level: 9})});
}

const version = read('src/version.js').match(/VERSION='([^']+)'/)[1];
// portraits: USER_PORTRAITS as written into the page; jsText: the modules; head: extra tags before the game's own script.
function page(portraits, jsText = js, head = '') {
  const js2 = jsText.replace('/*@@USER_PORTRAITS@@*/{}', () => JSON.stringify(portraits)).replace('/*@@PWA_MANIFEST@@*/null', () => JSON.stringify(PWA_MANIFEST));
  return inlineAssets(read('src/index.template.html').replace('@@VERSION@@', () => version))
    .replace('<!--@@STYLE@@-->', () => '<style>' + inlineAssets(read('src/styles.css')+'\n'+read('src/theme.css')) + '</style>')
    .replace('<!--@@SCRIPT@@-->', () => head + '<!--@@MAIN@@--><script>' + inlineAssets(js2) + '</script>');
}
// The one-file game: the drop-in pictures and sounds (data: URIs, ~460 MB) go in their own <script> parts of up to ~32 MB
// that run before the game and fill window.__SC_UP, which src/data/userPortraits.js reads. Inside the game's one script
// they would make it longer than a browser can hold as one string (~512 MB in Chrome), and the build itself would hit
// Node's limit on one string; the file is written part by part for the same reason. Same bytes, same data: URIs as before.
if (single) {const PART = 32e6;
 const parts = [];
 {let cur = [], n = 0;
  for (const [k, d] of drops) {const entry = JSON.stringify(k) + ':' + JSON.stringify(dataURI(d.mime, d.buf));
   if (n && n + entry.length > PART) {parts.push(cur);cur = [];n = 0;}cur.push(entry);n += entry.length;}
  if (cur.length) parts.push(cur);}
 const shell = page({}, js.replace('/*@@USER_PORTRAITS@@*/{}', () => '(globalThis.__SC_UP||{})'));
 const cut = shell.indexOf('<script>', shell.indexOf('<!--@@MAIN@@-->'));
 fs.mkdirSync(path.dirname(out), {recursive: true});
 const fd = fs.openSync(out, 'w');let bytes = 0;const put = str => {bytes += fs.writeSync(fd, str);};
 put(shell.slice(0, cut));
 for (const p of parts) {put('<script>(globalThis.__SC_UP=globalThis.__SC_UP||{});Object.assign(globalThis.__SC_UP,{');p.forEach((e, i) => put((i ? ',' : '') + e));put('});</script>');}
 put(shell.slice(cut));fs.closeSync(fd);
 console.log(`${path.relative(root, out)}  ${(bytes / 1048576).toFixed(1)} MB  ${order.length} modules  ${drops.size} drop-in art files (${parts.length} parts)`);
 if (bytes > 480 * 1048576) console.log('  note: a browser may not open a file this big (limit ~512 MB); use the app folder');}
if (pwaDir) {
  // The app folder: the same game, but the pictures and sounds are files in a/ named by their contents ("a/<hash>.<ext>"),
  // so a new release reuses every file that didn't change. The built-in art of src/data/art.js + faceArt.js has to stay
  // data URIs (face photos are shown inside SVG frames, which can't load other files), so it goes into one script,
  // a/<hash>.js, that runs before the game.
  const files = new Map();   // a/ file name -> bytes
  const keep = (buf, ext) => {const name = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16) + '.' + ext; files.set(name, buf); return 'a/' + name;};
  const keepDrop = d => {if (!d.file) return keep(d.buf, d.ext);
    if (!d.hash) d.hash = crypto.createHash('sha256').update(d.buf).digest('hex').slice(0, 16);
    seen[d.id] = [d.sig, d.hash]; const name = d.hash + '.' + d.ext; if (!files.has(name)) files.set(name, {length: d.size, file: d.file}); return 'a/' + name;};
  // PACKS: the website takes 20,000 files, and the shows' voices alone were 9,500 of them, one per spoken line. So the small clips of
  // these families go into packs of about a dozen neighbours (by name), byte for byte: "a/<hash>.bin#<first byte>-<length>"
  // (src/data/userPortraits.js clipBytes cuts them out). Where a pack ends depends on the clips' own names, so a new clip changes one
  // pack and phones fetch only that one again. A family belongs here only when every engine that plays it goes through
  // src/gameAudio.js, assetBytes or clipBytes (tests/sound-packs.mjs); the first line that fits decides the family.
  const PACKS = ['tpir-v-ep-ad', 'tpir-v-nm', 'tpir-v', 'dv-q', 'dv-nm', 'dv-v', 'dv-real', 'ann-nm', 'wm-v-nm', 'wm-v', 'wm-regis', 'wof-v', 'wof-pat', 'fam-v', 'bb-v'];
  const packed = new Map(), groups = new Map();
  for (const [k, d] of drops) {const g = k.startsWith('music:') && d.ext === 'mp3' && PACKS.find(p => k.startsWith('music:' + p + '-')); if (g) groups.set(g, [...(groups.get(g) || []), k]);}
  let packs = 0;
  for (const keys of groups.values()) {let cur = [], size = 0;
    const close = () => {if (!cur.length) return; const u = keep(Buffer.concat(cur.map(c => c[1])), 'bin'); let at = 0; for (const [k, b] of cur) {packed.set(k, `${u}#${at}-${b.length}`); at += b.length;} packs++; cur = []; size = 0;};
    for (const k of keys.sort()) {const b = drops.get(k).buf; cur.push([k, b]); size += b.length;
      if (cur.length >= 24 || size >= 8e5 || cur.length >= 6 && parseInt(crypto.createHash('sha1').update(k).digest('hex').slice(0, 6), 16) % 9 === 0) close();}
    close();}
  const appPortraits = Object.fromEntries([...drops].map(([k, d]) => [k, packed.get(k) || keepDrop(d)]));
  fs.mkdirSync(path.dirname(HASHES), {recursive: true}); fs.writeFileSync(HASHES, JSON.stringify(seen));   // items/locations too (inlined, 300+ items pushed index.html past Cloudflare's 25 MiB)
  const art = [], artAt = new Map();
  const appJs = js.replace(/"@@asset:(assets\/(?!pwa\/)[A-Za-z0-9_./-]+\.(?:webp|png|jpg))@@"/g, (_, file) => {
    if (!artAt.has(file)) {artAt.set(file, art.length); art.push(dataURI(MIME[file.split('.').pop()], fs.readFileSync(path.join(root, file))));}
    return `(globalThis.__SC_ART||[])[${artAt.get(file)}]`;
  });
  // in parts of ~8 MB (the website host, Cloudflare, refuses files over 25 MiB), run in order; each adds to __SC_ART
  const artScripts = [];
  for (let i = 0; i < art.length;) {let n = 0, j = i;while (j < art.length && (j === i || n + art[j].length < 8e6)) n += art[j++].length;
    artScripts.push(keep(Buffer.from('globalThis.__SC_ART=(globalThis.__SC_ART||[]).concat(' + JSON.stringify(art.slice(i, j)) + ');\n'), 'js'));i = j;}
  // The big tables (src/data/, src/vendor/: ~9 MB of questions, words, stages) leave the page the same way (Dec 30: it had come to 23.8 of the 24 MB
  // a page may have): a/<hash>.js files that put their modules into __SC_MODS before the game's own script picks them up. One changed table = one file to fetch again.
  const modScripts = [], away = new Set();
  {const list = order.filter(id => /^src\/(data|vendor)\//.test(id) && !/@@/.test(read(id))); let cur = [], n = 0;
   const close = () => {if (!cur.length) return; modScripts.push(keep(Buffer.from('globalThis.__SC_MODS=Object.assign(globalThis.__SC_MODS||{},{' + cur.map(id => `${JSON.stringify(id)}:(exports,require)=>{'use strict';\n${read(id)}\n}`).join(',\n') + '});\n'), 'js')); cur = []; n = 0;};
   for (const id of list) {const b = Buffer.byteLength(read(id)); if (n && n + b > 3e6) close(); cur.push(id); n += b; away.add(id);}
   close();}
  const slimJs = (`(()=>{'use strict';const modules=Object.assign(globalThis.__SC_MODS||{},{` + order.filter(id => !away.has(id)).map(id => `"${id}":(exports,require)=>{\n${read(id)}`).join('\n},\n') + tail.replace('\n}};', '\n}});'))
    .replace(/"@@asset:(assets\/(?!pwa\/)[A-Za-z0-9_./-]+\.(?:webp|png|jpg))@@"/g, (_, file) => `(globalThis.__SC_ART||[])[${artAt.get(file)}]`);
  // The page carries its own list of a/ files ([name, bytes], into src/pwa.js APP_FILES) and hands it to the service worker.
  const assets = [...files].map(([name, buf]) => [name, buf.length]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const app = page(appPortraits, slimJs.replace('/*@@APP_FILES@@*/null', () => JSON.stringify(assets)), `<script>window.__SC_ARTN=${artScripts.length + modScripts.length}</script>` + [...artScripts, ...modScripts].map(f => `<script src="${f}"></script>`).join(''));
  // Service worker = the installed app's offline copy. The game page is network-first: every open asks the site with the
  // saved copy's ETag (the release tag). Unchanged: 304 and the saved copy loads at once. New release: it loads straight
  // from the network like a normal web page (what a browser tab does, which always updated at once) and is saved for
  // offline play while it streams in. No answer within a few seconds (offline, weak signal): the saved copy. This file is
  // the same for every release (only SW_VERSION changes it), so the browser never downloads the whole game a second time
  // in the background, the old flow that stalled for big builds whenever the app was closed part-way.
  // The pictures and sounds (a/) have their own cache, shared by every release: when the page starts it sends its list of
  // a/ files ('sc-files', src/pwa.js) and the worker downloads only the ones it doesn't have, in the background, keeping
  // each as soon as it is in (a stopped download carries on next time). It answers byte ranges from that cache (Safari
  // plays songs that way) and drops files that neither of the newest two versions lists.
  const SW_VERSION = 7;
  const shell = ['index.html', 'manifest.webmanifest', ...PWA_ICONS.map(f => 'icons/' + f)];
  const sw = `// ShambConkins offline copy, written by tools/build.mjs --pwa (service worker version ${SW_VERSION}).
const CACHE='shambconkins-app',FILES=${JSON.stringify(shell.slice(1))},WAIT=2500;
const isGame=u=>{const p=new URL(u).pathname,s=new URL(self.registration.scope).pathname;return p===s||p===s+'index.html';};
const save=(c,res)=>c.put('index.html',res).then(()=>true,()=>false);
// progress of a download the loading screen is waiting for (the page itself, the built-in art script): counted as it
// streams and sent to that page ({type:'sc-load', kind, got, total, done}); index.template.html's #boot shows it
function counted(body,id,kind,total){let got=0,at=0,client=null;const send=done=>{if(!id)return;(client?Promise.resolve(client):self.clients.get(id)).then(c=>{client=c||null;if(c)c.postMessage({type:'sc-load',kind,got,total,done});}).catch(()=>{});};
 return body.pipeThrough(new TransformStream({transform(ch,ctl){got+=ch.byteLength;if(Date.now()-at>150){at=Date.now();send(false);}ctl.enqueue(ch);},flush(){send(true);}}));}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).catch(()=>{}).then(()=>self.skipWaiting()));});
// keep the game saved by an older version of this file (other cache names), then drop those caches
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
 for(const k of await caches.keys())if(k!==CACHE&&k.startsWith('shambconkins-')){if(!await c.match('index.html')){const old=await (await caches.open(k)).match('index.html');if(old)await c.put('index.html',old);}await caches.delete(k);}
 await self.clients.claim();})());});
async function game(e){const c=await caches.open(CACHE),saved=await c.match('index.html'),tag=saved&&saved.headers.get('etag');
 const net=fetch(new Request(e.request.url,{cache:'no-store',credentials:'same-origin',headers:tag?{'If-None-Match':tag}:{}}));
 let res=null;try{res=await (saved?Promise.race([net,new Promise(r=>setTimeout(()=>r(null),WAIT))]):net);}catch{}
 // slow or offline: play the saved copy now; a new release still coming in is saved for next time
 // (and the page is told, so it can offer a restart: an app kept open on Android never reloads by itself)
 if(!res){if(saved){e.waitUntil(net.then(r=>r&&r.status===200?save(c,r):false).then(ok=>ok&&tell({type:'sc-saved'})).catch(()=>{}));return saved;}return net;}
 if(res.status===304&&saved)return saved;
 if(res.status===200&&res.body){const h=new Headers(res.headers),[a,b]=res.body.tee();e.waitUntil(save(c,new Response(b,{status:200,headers:h})));return new Response(counted(a,e.resultingClientId||e.clientId,'page',+h.get('content-length')||0),{status:200,headers:h});}
 return saved||res;}
// ---- pictures and sounds: a/<content hash>.<type>, cache ART for every release
const ART='sc-assets',KEEP=2,TYPES={webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',mp3:'audio/mpeg',ogg:'audio/ogg',m4a:'audio/mp4',wav:'audio/wav',flac:'audio/flac',webm:'video/webm',bin:'application/octet-stream',js:'text/javascript'};
const at=n=>new URL('a/'+n,self.registration.scope).href,LISTS=()=>at('lists.json');
const typed=(blob,name)=>new Response(blob,{headers:{'content-type':TYPES[name.split('.').pop()]||'application/octet-stream'}});
const tell=m=>self.clients.matchAll({includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage(m)));
const newer=(a,b)=>{const x=String(a).split('.').map(n=>parseInt(n,10)||0),y=String(b).split('.').map(n=>parseInt(n,10)||0);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false;};
// A byte range of a cached file (audio/video elements ask for those).
async function ranged(req,res){const m=/^bytes=(\\d*)-(\\d*)$/.exec(req.headers.get('range')||'');if(!m||!res||res.status!==200)return res;
 const blob=await res.blob(),n=blob.size;let s=m[1]===''?Math.max(0,n-+m[2]):+m[1],e=m[1]!==''&&m[2]!==''?Math.min(n-1,+m[2]):n-1;
 if(s>=n||s>e)return new Response(null,{status:416,headers:{'content-range':'bytes */'+n}});
 return new Response(blob.slice(s,e+1),{status:206,headers:{'content-type':res.headers.get('content-type')||'','content-range':'bytes '+s+'-'+e+'/'+n,'content-length':String(e-s+1),'accept-ranges':'bytes'}});}
// One download per file at a time: a game asking for a song while the background download is fetching it shares that fetch.
const inflight=new Map();
function grab(n,bytes=0){const u=at(n);let p=inflight.get(u);
 if(!p){p=(async()=>{const f=await fetch(new Request(u,{cache:'no-cache'}));if(!f.ok)throw new Error('a/'+n+' '+f.status);   // same name = same bytes: a browser copy is fine
  const blob=await f.blob();if(bytes&&blob.size!==bytes)throw new Error('a/'+n+' is '+blob.size+' bytes, expected '+bytes);
  await (await caches.open(ART)).put(u,typed(blob,n)).catch(()=>{});return blob;})().finally(()=>inflight.delete(u));inflight.set(u,p);}
 return p;}
// Exact URL only: ignoreSearch makes the browser read every entry in the cache (575 ms per picture with 2,600 files, against 0.6 ms).
async function file(e){const r=e.request,a=await caches.open(ART);let hit=await a.match(r.url);
 if(!hit){const name=new URL(r.url).pathname.split('/').pop();
  // the built-in art script holds up the start: stream it to the page with progress, and save it as it comes
  if(name.endsWith('.js')){const res=await fetch(new Request(r.url,{cache:'no-cache'}));if(!res.ok||!res.body)return res;const [x,y]=res.body.tee();e.waitUntil(new Response(y).blob().then(b=>a.put(r.url,typed(b,name))).catch(()=>{}));
   return new Response(counted(x,e.clientId,'art',+res.headers.get('content-length')||0),{headers:{'content-type':TYPES.js}});}
  let blob;try{blob=await grab(name);}catch{return new Response(null,{status:504});}hit=typed(blob,name);}
 return ranged(r,hit);}
// Download a list of [name, bytes] the cache lacks, 6 at a time, with progress for the page's download bar (kind: 'app' at
// install / update, 'songs' for the files a game asked for). One failure (offline...) stops them all.
async function download(todo,kind){if(!todo.length)return;
 const total=todo.reduce((s,[,b])=>s+b,0);let got=0,shown=0,next=0,stop=false;
 const one=async()=>{for(;;){const job=!stop&&todo[next++];if(!job)return;const [n,b]=job;try{await grab(n,b);}catch(err){stop=true;throw err;}
  got+=b;if(Date.now()-shown>300){shown=Date.now();tell({type:'sc-download',kind,got,total});}}};
 try{await Promise.all([...Array(6)].map(one));tell({type:'sc-download',kind,got:total,total,done:true});}catch{tell({type:'sc-download',kind,failed:true});}}
// The page's list (version + [name, bytes]): remember the newest KEEP versions' lists, drop files none of them has, then
// download what this version lacks. "later" = files that wait until their game asks for them (songs, Doom: src/pwa.js
// LATER); they stay on the list, so ones already saved are kept. A page older than those is left alone.
async function fill(version,files,later){const a=await caches.open(ART);let lists=[];try{const r=await a.match(LISTS());if(r)lists=await r.json();}catch{}
 lists=[{version,files:files.map(f=>f[0])},...lists.filter(l=>l.version!==version)].sort((x,y)=>newer(x.version,y.version)?-1:newer(y.version,x.version)?1:0).slice(0,KEEP);
 if(!lists.some(l=>l.version===version))return;
 await a.put(LISTS(),new Response(JSON.stringify(lists),{headers:{'content-type':'application/json'}}));
 const want=new Set(lists.flatMap(l=>l.files.map(at))),keys=await a.keys(),have=new Set();want.add(LISTS());
 for(const k of keys){if(want.has(k.url))have.add(k.url);else await a.delete(k);}
 const wait=new Set(Array.isArray(later)?later:[]);
 await download(files.filter(([n])=>!have.has(at(n))&&!wait.has(n)),'app');}
// files a game (or Settings → Download all songs) asked for: whichever of them the cache doesn't have yet
async function fetchWanted(files){const a=await caches.open(ART),todo=[];for(const f of files)if(Array.isArray(f)&&typeof f[0]==='string'&&!await a.match(at(f[0])))todo.push([f[0],+f[1]||0]);await download(todo,'songs');}
let filling=Promise.resolve();
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(u.href.startsWith(at(''))){e.respondWith(file(e));return;}
 if(r.mode==='navigate'){e.respondWith(isGame(r.url)?game(e):fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match('index.html'))));return;}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(hit=>hit||fetch(r)));});
// An update the page asked for ('sc-get', from its Update button): download the newest page in full now, saving it as the
// offline copy, with progress on the message port; the page restarts once it is in. The start of the game only waits
// WAIT for the site, so on a slow network a plain restart kept opening the old copy (owner, Nov 3: "won't update on my wifi").
async function getPage(port){const t0=Date.now(),say=m=>{try{port.postMessage({...m,ms:Date.now()-t0});}catch{}};say({got:0,total:0});
 try{const r=await fetch(new Request(self.registration.scope,{cache:'no-store',credentials:'same-origin'}));
  if(r.status!==200||!r.body)throw new Error('the site answered '+r.status);
  const h=new Headers(r.headers),total=+h.get('content-length')||0,rd=r.body.getReader(),parts=[];let got=0,at=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.byteLength;if(Date.now()-at>200){at=Date.now();say({got,total});}}
  if(total&&got<total)throw new Error('download cut off at '+got+' of '+total+' bytes');
  if(!await save(await caches.open(CACHE),new Response(new Blob(parts),{status:200,headers:h})))throw new Error('could not save it on this phone');
  say({done:true,got,total,version:h.get('x-shambconkins-version')||''});
 }catch(err){say({failed:true,error:String(err&&err.message||err)});}}
// first install: the page that registered this file loaded before it was in charge, so it asks to be kept for offline play
// (from the browser's own cache when it still has it, else downloaded once in the background)
self.addEventListener('message',e=>{const d=e.data||{};
 if(d.type==='sc-keep')e.waitUntil(caches.open(CACHE).then(async c=>{if(await c.match('index.html'))return;
  const r=await fetch(new Request(self.registration.scope,{cache:'force-cache',credentials:'same-origin'}));if(r.status===200)await save(c,r);}).catch(()=>{}));
 if(d.type==='sc-get'&&e.ports&&e.ports[0])e.waitUntil(getPage(e.ports[0]));
 if(d.type==='sc-files'&&typeof d.version==='string'&&Array.isArray(d.files))e.waitUntil(filling=filling.then(()=>fill(d.version,d.files,d.later)).catch(()=>{}));
 if(d.type==='sc-want'&&Array.isArray(d.files))e.waitUntil(fetchWanted(d.files).catch(()=>{}));});
`;
  // the release workflow puts these files on Cloudflare, which refuses any file over 25 MiB: fail here, not there
  for (const [name, buf] of [...files, ['index.html', Buffer.from(app)]]) if (buf.length > 24 * 1048576) throw new Error(`app file ${name} is ${(buf.length / 1048576).toFixed(1)} MB; Cloudflare takes files up to 25 MiB`);
  // files in a/ are named after their contents: the ones already there from the last build stay (3 GB written again every time otherwise)
  const aDir = path.join(pwaDir, 'a'), have = new Set();
  if (fs.existsSync(aDir)) for (const f of fs.readdirSync(aDir)) { const b = files.get(f); if (b && fs.statSync(path.join(aDir, f)).size === b.length) have.add(f); else fs.rmSync(path.join(aDir, f)); }
  if (fs.existsSync(pwaDir)) for (const f of fs.readdirSync(pwaDir)) if (f !== 'a') fs.rmSync(path.join(pwaDir, f), {recursive: true, force: true});
  fs.mkdirSync(path.join(pwaDir, 'icons'), {recursive: true});
  fs.mkdirSync(aDir, {recursive: true});
  for (const [name, buf] of files) if (!have.has(name)) {if (buf.file) fs.copyFileSync(buf.file, path.join(aDir, name)); else fs.writeFileSync(path.join(aDir, name), buf);}
  fs.writeFileSync(path.join(pwaDir, 'index.html'), app);
  fs.writeFileSync(path.join(pwaDir, 'manifest.webmanifest'), JSON.stringify(PWA_MANIFEST, null, 1));
  fs.writeFileSync(path.join(pwaDir, 'sw.js'), sw);
  for (const f of PWA_ICONS) fs.copyFileSync(path.join(root, 'assets/pwa', f), path.join(pwaDir, 'icons', f));
  const mb = n => (n / 1048576).toFixed(1) + ' MB';
  console.log(`${path.relative(root, pwaDir)}/  installable app folder: index.html ${mb(app.length)}, a/ ${files.size} files ${mb(assets.reduce((s, [, b]) => s + b, 0))} (${packed.size} small sounds in ${packs} packs; ${artScripts.length} scripts of built-in art, ${modScripts.length} of tables, biggest ${mb(Math.max(...[...artScripts, ...modScripts].map(f => files.get(f.slice(2)).length)))}), sw.js, manifest, icons/  service worker v${SW_VERSION}`);
}
