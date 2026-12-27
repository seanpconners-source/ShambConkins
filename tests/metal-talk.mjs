// Louder Than Hell out loud, in a browser: a comic page is told line by line (caption, then each bubble as it is said), nobody talks over
// anybody, sound really comes out, the music steps back and comes back, pausing holds the line, the first flight hands over to the level's
// song, the radio speaks in play, and TEXT ONLY keeps everybody quiet. SHAMB_URL=… node tests/metal-talk.mjs [WxH]
import {launchBrowser, appURL, screenshotPath} from './lib.mjs';
const [W, H] = (process.argv[2] || '844x390').split('x').map(Number); let bad = 0; const ok = (v, t) => {if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', t);};
const b = await launchBrowser({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']}), page = await (await b.newContext({viewport: {width: W, height: H}})).newPage(), errs = [];
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => {if (m.type() === 'error' && !/Failed to load|CORS|ERR_/.test(m.text())) errs.push(m.text());});
// a meter on everything that reaches the speaker
await page.addInitScript(() => {const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) {if (to instanceof AudioDestinationNode) {const x = this.context; if (!x.__m) {x.__m = x.createAnalyser(); x.__m.fftSize = 2048; (window.__m ||= []).push(x.__m);} c.call(this, x.__m);} return c.call(this, to, ...a);}; window.__level = () => Math.max(0, ...(window.__m || []).map(m => {const d = new Float32Array(2048); m.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / 2048);}));});
const D = f => page.evaluate(f), until = async (f, t = 15000) => {const e = Date.now() + t; for (;;) {const v = await D(f).catch(() => null); if (v) return v; if (Date.now() > e) return null; await new Promise(r => setTimeout(r, 60));}};
await page.goto(await appURL()); await page.waitForFunction(() => globalThis.ShambConkins?.requestGame, null, {timeout: 60000}); await page.mouse.click(5, H - 5);
await D(() => {const S = ShambConkins; S.store.profile.settings.music = true; S.store.profile.settings.sound = true; void S.requestGame({id: 'louder-than-hell', origin: 'arcade', solo: true, quick: true, title: false});});
await until(() => {const d = ShambConkins.store.session?.debug; if (d?.vo && d.G) return true; const q = [...document.querySelectorAll('#dialog button')].find(e => /start|play/i.test(e.textContent)); q?.click(); return false;}, 40000); await until(() => ShambConkins.store.session.debug.hits().some(h => h.id === 'songs'), 40000);
await D(() => {window.d = ShambConkins.store.session.debug; window.said = () => d.vo.log.map(e => ({who: e.who, text: e.text, t: e.t, d: e.d, late: !!e.H.over && !e.H.buf}));});
const X = f => D(`(()=>{${f}})()`);
ok(await until(() => d.vo.log.some(e => e.who === 'mc')), 'the title is shouted');
// ---- one page, told
await X("d.vo.log.length=0;d.st.auto=false;void d.comic('pre:skull');"); await until(() => d.vo.log.length > 0, 20000); let top = 0; for (let i = 0; i < 12; i++) {top = Math.max(top, await D(() => __level())); await page.waitForTimeout(90);} ok(top > .02, `sound comes out (${top.toFixed(3)})`);
await page.screenshot({path: screenshotPath(`metal-talk-${W}x${H}-1.png`)});
// a pause in the middle of a line
await until(() => d.vo.log.length > 1); await page.waitForTimeout(500); await D(() => {ShambConkins.store.session.paused = true;}); await page.waitForTimeout(500); const q0 = await D(() => ({n: d.vo.log.length, on: !!d.vo.log.at(-1).H.src})); await page.waitForTimeout(1500); const q1 = await D(() => d.vo.log.length); await D(() => {ShambConkins.store.session.paused = false;}); ok(!q0.on && q1 === q0.n, 'a pause holds the line'); ok(await until(() => d.vo.log.at(-1).H.src || d.vo.log.at(-1).H.over, 3000), 'and it goes on after it');
await until(() => ShambConkins.store.session.debug.hits().some(h => h.id === 'songs'), 60000); const L = await D(() => said()), rub = L.slice(1).filter((e, i) => e.t < L[i].t + L[i].d - .12);
ok(L.filter(e => e.who === 'n').length === 3 && L.some(e => /^1/.test(e.who)), `the page was told: ${L.map(e => e.who).join(' ')}`); ok(!rub.length, 'nobody talks over anybody ' + rub.map(e => e.text)); ok(!L.some(e => e.late), 'every voice was there in time');
// ---- the flight before the show, then the show
await X("d.vo.log.length=0;d.X.sv.v.opt.story=1;void d.fly('skull');"); await until(() => d.vo.log.length > 0, 30000); await page.waitForTimeout(400); await page.screenshot({path: screenshotPath(`metal-talk-${W}x${H}-2.png`)});
ok(await until(() => d.X.play?.w && d.X.play.w.t > .5, 40000), 'the flight ends in the show'); const F = await D(() => said().map(e => e.who)); ok(F.some(w => /^2/.test(w)) && F.some(w => /^0/.test(w)) && F.some(w => /^a/.test(w)), 'the builder, the hothead and the rider spoke: ' + F.join(' '));
ok(await until(() => d.vo.log.some(e => /^1/.test(e.who) && /Stay on me/.test(e.text)), 20000), 'the radio speaks in play'); await page.waitForTimeout(500); const lv = await D(() => ({talk: d.vo.talking, r: d.X.play.ui.radio && {d: d.X.play.ui.radio.d, cps: d.X.play.ui.radio.cps}})); ok(lv.r?.d > .5 && lv.r.cps > 4, `its words run along with it (${lv.r?.cps?.toFixed(0)} letters a second)`); await page.screenshot({path: screenshotPath(`metal-talk-${W}x${H}-3.png`)});
// ---- quiet, please
await X('d.X.sv.v.opt.talk=0;d.vo.hush();d.vo.log.length=0;'); await page.waitForTimeout(300); ok(await D(() => d.vo.speak('n', 'The green light didn\'t shoot. It opened.') === null && !d.vo.on), 'TEXT ONLY keeps them quiet');
ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | ')); await b.close(); console.log(bad ? 'METAL TALK BAD' : 'METAL TALK OK'); process.exit(bad ? 1 : 0);
