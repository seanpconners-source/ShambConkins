// The owner's own songs (src/songFiles.js, act/songTune.js, act/songPage.js) in Louder Than Hell, with a pretend GitHub: a song put in a level's
// folder plays there without a build, a swapped one replaces it, a deleted one gives the composed tune back, a phone song stays on the phone,
// loudness and silence are evened out, a song loops, and with no internet the kept songs still play. SHAMB_URL=… node tests/songs.mjs [WxH]
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {launchBrowser, appURL, screenshotPath} from './lib.mjs';
const [W, H] = (process.argv[2] || '390x780').split('x').map(Number), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'songs-'));
let bad = 0; const ok = (v, t) => {if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', t);};
// test songs: a tone `f` Hz, `vol` dB, after `gap` s of silence, `len` s long, then 2 s of silence
const make = (n, f, vol, gap, len) => {const p = path.join(dir, n); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `sine=f=${f}:d=${len}:r=44100`, '-af', `volume=${vol}dB,adelay=${gap * 1000}:all=1,apad=pad_dur=2`, '-ac', '2', '-b:a', '96k', p]); return fs.readFileSync(p);};
const quiet = make('quiet.mp3', 440, -14, 3, 30), loud = make('loud.mp3', 660, 14, 0, 30), short = make('short.mp3', 550, 0, 0, 7), mine = make('My Own Song.mp3', 330, 0, 0, 20), LONG = '06. Don Felder - Heavy Metal (Take a Ride; Soundtrack Version)'; make(LONG + '.mp3', 350, 0, 0, 12);
const tabOf = f => /-boss$|every-boss/.test(f) ? 'boss' : /scene|ending|cutscene/.test(f) ? 'scene' : 'level', tab = async t => {if (await page.getAttribute(`[data-tab="${t}"]`, 'aria-selected') !== 'true') await page.click(`[data-tab="${t}"]`);};
const put = async (f, file) => {await tab(tabOf(f)); const [c] = await Promise.all([page.waitForEvent('filechooser'), page.click(`button[data-add="${f}"]`)]); await page.evaluate(() => ShambConkins.store.session.debug.book.refresh(true)); await c.setFiles(file);}; // the way a finger does it, and the list is drawn anew while the picker is open
// every button and row stays inside its own card and can really be tapped (owner, Dec 27: a long name had pushed the ✕ and + This phone out of reach)
const reach = () => D(() => {const list = document.querySelector('.sg-list'), bad = []; for (const c of document.querySelectorAll('.sg-slot')) {const L = list.getBoundingClientRect(); list.scrollTop += c.getBoundingClientRect().top - L.top - 4; const p = c.getBoundingClientRect(); for (const e of c.querySelectorAll('button,.sg-git')) {const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.left < p.left || r.right > p.right + .5) bad.push('outside: ' + e.textContent.slice(0, 30)); else if (y > L.top && y < L.bottom && !e.contains(document.elementFromPoint(x, y))) bad.push('covered: ' + e.textContent.slice(0, 30));}} return bad;});
const sha = b => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const hub = new Map([['01-skull-canyon/Desert Rider (take 2).mp3', quiet], ['01-skull-canyon-boss/a.mp3', short], ['08-victory/README.md', Buffer.from('x')]]); let online = true, asked = 0, stale = null;
const b = await launchBrowser({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']}), ctx = await b.newContext({viewport: {width: W, height: H}}), page = await ctx.newPage(), errs = [], posted = []; ctx.on('request', r => {if (r.method() !== 'GET' && /github/.test(r.url())) posted.push(r.method() + ' ' + r.url());});
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => {if (m.type() === 'error' && !/Failed to load|CORS|ERR_/.test(m.text())) errs.push(m.text());});
const cors = {'access-control-allow-origin': '*'};
await ctx.route('https://api.github.com/**', r => {if (!online) return r.abort(); const u = decodeURIComponent(r.request().url());
  if (u.includes('/git/blobs/')) {const e = [...hub.values()].find(v => u.endsWith(sha(v))); return r.fulfill({status: 200, headers: {...cors, 'access-control-allow-headers': '*'}, body: e});}
  asked++; return r.fulfill({status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({tree: [{path: '01-skull-canyon', type: 'tree'}, ...[...hub].map(([p, v]) => ({path: p, type: 'blob', sha: sha(v), size: v.length}))]})});});
await ctx.route('https://raw.githubusercontent.com/**', r => {if (!online) return r.abort(); const p = decodeURIComponent(new URL(r.request().url()).pathname).split('/louder-than-hell/')[1]; return r.fulfill({status: 200, headers: cors, body: stale || hub.get(p)});});
await page.addInitScript(() => {try {localStorage.setItem('sc-songs-live', '1');} catch {}});
const URL_ = await appURL();
// a narrow phone gets a camera strip at the top, like the owner's closed Fold
if (W < 380) await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 34}});
const D = f => page.evaluate(f), until = async (f, t = 15000) => {const e = Date.now() + t; for (;;) {const v = await D(f).catch(() => null); if (v) return v; if (Date.now() > e) return null; await new Promise(r => setTimeout(r, 100));}};
const start = async () => {await page.goto(URL_); await page.waitForFunction(() => globalThis.ShambConkins?.requestGame, null, {timeout: 60000}); await page.mouse.click(5, H - 5);
  await D(() => {const S = ShambConkins; S.store.profile.settings.music = true; S.store.profile.settings.sound = true; S.store.profile.settings.devMode = true; void S.requestGame({id: 'louder-than-hell', origin: 'arcade', solo: true, quick: true, title: false});});
  await until(() => {const d = ShambConkins.store.session?.debug; if (d?.book && d.G) return true; const q = [...document.querySelectorAll('#dialog button')].find(e => /start|play/i.test(e.textContent)); q?.click(); return false;}, 40000);
  await until(() => ShambConkins.store.session.debug.hits().some(h => h.id === 'songs'), 40000);};
const hit = async id => {await until(`ShambConkins.store.session.debug.hits().some(h=>h.id===${JSON.stringify(id)})`); const p = await D(`(()=>{const G=ShambConkins.store.session.debug.G,h=G.hits.find(h=>h.id===${JSON.stringify(id)}),r=G.c.getBoundingClientRect();return [r.left+(h.X+h.w/2)*r.width/G.W,r.top+(h.Y+h.h/2)*r.height/G.H];})()`); await page.mouse.click(...p);};
const level = () => D(() => {const d = ShambConkins.store.session.debug; void d.level('skull'); return true;}), song = () => D(() => {const t = ShambConkins.store.session.debug.G.tune; return t && {name: t.song?.name, at: t.at, from: t.song?.from};});
await start();
for (let i = 0; i < 50 && !asked; i++) await page.waitForTimeout(100);
ok(asked >= 1, 'the game looks at the GitHub folder when it opens');
ok(await until(() => ShambConkins.store.session.debug.book.songs('01-skull-canyon').length === 1), 'the song on GitHub is in its slot');
const f1 = await D(async () => {const B = ShambConkins.store.session.debug.book; return B.file(B.next('01-skull-canyon'));});
ok(f1.a > 2.7 && f1.a < 3.05 && f1.b > 32.8 && f1.b < 33.5, `silence skipped: starts at ${f1.a} s, ends at ${f1.b} s of 35`);
await page.screenshot({path: screenshotPath(`songs-menu-${W}x${H}.png`)});
await hit('songs'); await page.waitForSelector('.sg-page'); await page.waitForTimeout(500);
await page.screenshot({path: screenshotPath(`songs-page-${W}x${H}.png`)});
const count = {}; for (const t of ['boss', 'scene', 'level']) {await tab(t); count[t] = await D(() => document.querySelectorAll('.sg-slot').length); await page.screenshot({path: screenshotPath(`songs-${t}-${W}x${H}.png`)});}
ok(count.level === 13 && count.boss === 11 && count.scene === 15, 'levels, bosses and cutscenes each have their tab: ' + Object.values(count));
ok(await D(() => {const p = document.querySelector('.sg-page').getBoundingClientRect(); return [...document.querySelectorAll('.sg-page button,.sg-git')].every(e => {const r = e.getBoundingClientRect(); return r.left >= p.left && r.right <= p.right + 1;}) && document.querySelector('.sg-list').scrollWidth <= document.querySelector('.sg-list').clientWidth + 1;}), 'nothing hangs over the side');
// a phone song: added, chosen, heard, never sent
await put('02-chrome-city', path.join(dir, 'My Own Song.mp3'));
ok(await until(() => {const B = ShambConkins.store.session.debug.book, q = B.songs('02-chrome-city')[0]; return q?.from === 'phone' && B.pick('02-chrome-city') === q.id && /❚❚/.test(document.querySelector('.sg-song.on[data-slot="02-chrome-city"]')?.textContent || '');}), 'a song from the phone is in, chosen and playing');
await put('02-chrome-city', {name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello')});
ok(await until(() => /not a song/.test(document.querySelector('.sg-page').textContent)), 'something that is no song is refused with a reason');
// long names: in three cards next to each other, two in one; the wrong one is taken out again with its own ✕, a third one goes in after it
for (const f of ['00-title-screen', '01-skull-canyon', '01-skull-canyon-boss']) {await put(f, path.join(dir, LONG + '.mp3')); await until(`ShambConkins.store.session.debug.book.songs('${f}').some(q=>q.from==='phone')`);}
await put('00-title-screen', path.join(dir, 'My Own Song.mp3')); await until(() => ShambConkins.store.session.debug.book.songs('00-title-screen').length === 2);
const pills = await D(() => {const h = document.querySelector('.sg-head').getBoundingClientRect(); return [...document.querySelectorAll('.fb-shell>.game-header button')].filter(e => {const r = e.getBoundingClientRect(); return r.width > 8 && e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));}).map(e => Math.round(h.bottom - e.getBoundingClientRect().bottom));}); ok(pills.length === 2 && pills.every(v => v >= 2), 'Pause and Exit sit inside the head (px to spare: ' + pills + ')');
let out = []; for (const t of ['boss', 'scene', 'level']) {await tab(t); out.push(...await reach());} ok(!out.length, 'with long names everything stays in its card and can be tapped ' + out.slice(0, 4)); await page.locator('.sg-list').evaluate(e => {e.scrollTop = 0;}); await page.screenshot({path: screenshotPath(`songs-long-${W}x${H}.png`)});
await page.click('.sg-slot:has([data-add="00-title-screen"]) .sg-line:has-text("Don Felder") [data-rm]'); ok(await until(() => {const L = ShambConkins.store.session.debug.book.songs('00-title-screen'); return L.length === 1 && L[0].name === 'My Own Song';}), 'the wrong song goes with its ✕, the other one stays');
await page.click('.sg-slot:has([data-add="00-title-screen"]) [data-rm]'); ok(await until(() => !ShambConkins.store.session.debug.book.songs('00-title-screen').length && document.querySelector('.sg-song.on[data-slot="00-title-screen"]')?.dataset.id === 'tune'), 'without songs the built-in tune is back');
for (const f of ['01-skull-canyon-boss', '01-skull-canyon']) {await tab(tabOf(f)); await page.click(`.sg-slot:has([data-add="${f}"]) [data-rm]`); await until(`!ShambConkins.store.session.debug.book.songs('${f}').some(q=>q.from==='phone')`);}
await page.locator('.sg-list').evaluate(e => {e.scrollTop = 200;}); await page.screenshot({path: screenshotPath(`songs-phone-${W}x${H}.png`)});
await page.click('.sg-song[data-slot="01-skull-canyon"][data-id*="Desert"]'); ok(await until(() => /❚❚/.test(document.querySelector('.sg-song[data-slot="01-skull-canyon"]').textContent)), 'tapping a song plays it');
// where it starts: the slider under the song in use, kept on the phone, heard at once; + and - go by a second; Reset takes it back
const sl = '.sg-start input[data-slot="01-skull-canyon"]', book = f => D(`(()=>{const B=ShambConkins.store.session.debug.book,q=B.songs('01-skull-canyon')[0];return ${f};})()`); await page.locator(sl).scrollIntoViewIfNeeded();
const box = await page.locator(sl).boundingBox(); ok(box && box.height >= 38 && box.width > 120, `the slider is big enough for a finger (${Math.round(box?.width)} x ${Math.round(box?.height)})`);
await page.mouse.move(box.x + 14, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(box.x + box.width * .3, box.y + box.height / 2, {steps: 4}); await D(() => {void ShambConkins.store.session.debug.book.refresh(true);}); await page.waitForTimeout(500); await page.mouse.move(box.x + box.width * .5, box.y + box.height / 2, {steps: 4}); await page.mouse.up(); await page.waitForTimeout(300);
let from = (await book('B.facts(q)')).from; ok(from > 13 && from < 20, `the slider moves the start (${from} s), also while the list is drawn anew`); await page.screenshot({path: screenshotPath(`songs-start-${W}x${H}.png`)});
await page.click('.sg-start [data-step="1"][data-slot="01-skull-canyon"]'); ok((await book('B.facts(q)')).from === Math.round(from) + 1, '+ is one second later'); from = Math.round(from) + 1;
ok(/@0-\d\d/.test(await page.textContent('.sg-slot:has([data-add="01-skull-canyon"])')), 'dev mode says how to name the file for everybody'); out = await reach(); ok(!out.length, 'with sliders everything can still be tapped ' + out.slice(0, 4));
// the menu and the tour map each get a phone song now; after the restart below they must be there from the first second (owner, Dec 28: they only started after a visit to this page)
await tab('level'); await put('00-title-screen', path.join(dir, 'My Own Song.mp3')); await until(() => ShambConkins.store.session.debug.book.songs('00-title-screen').length); await put('13-the-tour', path.join(dir, 'short.mp3')); await until(() => ShambConkins.store.session.debug.book.songs('13-the-tour').length);
await page.click('[data-done]'); await page.waitForTimeout(200); ok(!await page.$('.sg-page'), 'DONE goes back to the menu');
// in the level
await level(); ok(await until(() => ShambConkins.store.session.debug.G.tune?.song?.name === 'Desert Rider (take 2)'), 'the level plays it'); await page.waitForTimeout(700);
let q = await song(); ok(q.at >= from - .05 && q.at < from + 6, `from where the slider was put (${q.at?.toFixed(1)} s of ${from})`); await D(() => {const B = ShambConkins.store.session.debug.book; B.setStart(B.songs('01-skull-canyon')[0], null);}); q = await book('B.facts(q)'); ok(q.from > 2.7 && q.from < 3.05, `without it from where the music starts (${q.from} s)`);
// a start time in the file's name counts for everybody and isn't part of the title
hub.set('20-scene-prologue/Night Piece - Somebody @0-07.mp3', loud); await D(() => ShambConkins.store.session.debug.book.refresh(true)); q = await D(async () => {const B = ShambConkins.store.session.debug.book, e = B.songs('20-scene-prologue')[0]; return {n: e.name, a: (await B.file(e)).a};}); ok(q.n === 'Night Piece - Somebody' && q.a === 7, `"@0-07" in the name starts it at 7 s (${q.n}, ${q.a})`);
ok(await D(() => {const d = ShambConkins.store.session.debug, X = d.X; X.scene('prologue'); const a = d.G.tune, n = X.scene('ice', X.menuSong); return !!a && !n;}), 'a cutscene without music of its own leaves it to the old music'); hub.set('34-every-cutscene/any.mp3', short); await D(() => ShambConkins.store.session.debug.book.refresh(true)); ok(await D(() => ShambConkins.store.session.debug.X.scene('ice', null)), 'one file for every cutscene covers the empty ones');
// the boss song is 7 s long: it has to come round
await D(() => {const G = ShambConkins.store.session.debug.G; G.music({id: 'x', folder: ['01-skull-canyon-boss', '07-every-boss']});}); await until(() => ShambConkins.store.session.debug.G.tune?.song?.name === 'a'); await page.waitForTimeout(3000); const t1 = (await song()).at; await page.waitForTimeout(4600); q = await song();
ok(t1 > 1.5 && q?.name === 'a' && q.at < 3, `a short song loops (${t1.toFixed(1)} s, then ${q?.at?.toFixed(1)} s)`);
// swapped on GitHub: the old one goes, the new one plays the next time the game opens; the fast copy is still the old file = the exact one is fetched
hub.delete('01-skull-canyon/Desert Rider (take 2).mp3'); hub.set('01-skull-canyon/New One.mp3', loud); hub.set('04-frozen-cathedral/one.mp3', short); hub.set('04-frozen-cathedral/two.mp3', mine); stale = quiet;
await start(); ok(await until(() => ShambConkins.store.session.debug.G.tune?.song?.name === 'My Own Song' && ShambConkins.store.session.debug.G.tune.at > .1, 4000), 'the chosen title song plays as soon as the game opens, without a visit to SONGS');
await D(() => {void ShambConkins.store.session.debug.map(0);}); ok(await until(() => ShambConkins.store.session.debug.G.tune?.song?.name === 'short', 8000), 'the tour map has its own song'); await until(() => ShambConkins.store.session.debug.book.songs('01-skull-canyon')[0]?.name === 'New One'); stale = null;
const f2 = await D(async () => {const B = ShambConkins.store.session.debug.book; return B.file(B.next('01-skull-canyon'));});
ok(f1.g === 1 && Math.abs(f2.l + 20 * Math.log10(f2.g) + 19) < .3, `a loud song is turned down to -19 (${f2.l} LUFS ×${f2.g}), a quiet one left alone (${f1.l})`);
await level(); ok(await until(() => ShambConkins.store.session.debug.G.tune?.song?.name === 'New One'), 'a song swapped on GitHub plays the next time the game opens');
ok(await D(() => ShambConkins.store.session.debug.book.songs('02-chrome-city')[0]?.from) === 'phone', 'the phone song is still there after a restart');
ok(await D(() => {const B = ShambConkins.store.session.debug.book, f = '04-frozen-cathedral'; return [1, 2, 3].map(() => B.next(f, true).name).join();}) === 'one,two,one', 'two songs in a folder take turns');
ok(await D(async () => {const B = ShambConkins.store.session.debug.book; B.setPick('04-frozen-cathedral', '04-frozen-cathedral/two.mp3'); return [1, 2].map(() => B.next('04-frozen-cathedral', true).name).join();}) === 'two,two', 'a chosen one always plays');
await D(() => ShambConkins.store.session.debug.book.warm());
// no internet: what's on the phone still plays
online = false; await start(); await level(); ok(await until(() => ShambConkins.store.session.debug.G.tune?.song?.name === 'New One' && ShambConkins.store.session.debug.G.tune.at > .2), 'without internet the kept song plays');
// deleted: the composed tune is back
online = true; hub.delete('01-skull-canyon/New One.mp3'); await start(); await until(() => !ShambConkins.store.session.debug.book.songs('01-skull-canyon').length); await level(); await page.waitForTimeout(1500);
q = await D(() => {const t = ShambConkins.store.session.debug.G.tune; return {song: t?.song, pos: t?.pos()};}); ok(!q.song && q.pos != null, 'an empty folder plays the built-in tune');
ok(!posted.length, 'nothing was uploaded ' + posted.slice(0, 2)); ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | '));
await b.close(); fs.rmSync(dir, {recursive: true, force: true}); console.log(bad ? 'SONGS BAD' : 'SONGS OK'); process.exit(bad ? 1 : 0);
