// Two small voice sets with fish.audio (free model only), stock voices, our own lines:
//   booth  the baseball announcer: src/data/ballBooth.js -> assets/music/bb-v-<key>-<n>.mp3 (ANNOUNCER_REF in patVoice.js)
//   newly  the Newlywed Game host Dickie Sunshine: HOST in src/data/newlyCouples.js -> assets/music/nly-v-<key>-1.mp3 (HOST_REF there: must be set first)
//   NODE_USE_ENV_PROXY=1 node tools/gameshow/host-voice.mjs [booth|newly] [--only=<regex on key>] [--force] [--dry] [--jobs=3]
// Makes what's missing. In the cloud (environment USS Suite) the proxy puts the saved key in; elsewhere set FISH_API_KEY. Never commit a key.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {req} from '../../tests/load.mjs';
const run = promisify(execFile), arg = n => {const a = process.argv.find(x => x.startsWith('--' + n)); return a ? (a.split('=')[1] ?? true) : null;};
const which = process.argv.slice(2).find(a => !a.startsWith('--')), only = arg('only') ? new RegExp(arg('only')) : null, OUT = 'assets/music', KEY = process.env.FISH_API_KEY || 'proxy-injected';
const {ANNOUNCER_REF} = req('src/data/patVoice.js'), {boothClips} = req('src/data/ballBooth.js'), {HOST, HOST_REF} = req('src/data/newlyCouples.js');
const all = [...(which === 'newly' ? [] : boothClips().map(([k, t]) => [k, t, ANNOUNCER_REF])), ...(which === 'booth' ? [] : HOST.map(([k, t]) => [`nly-v-${k}-1`, t, HOST_REF]))];
if (all.some(j => !j[2]) && !arg('dry')) {console.error('HOST_REF in src/data/newlyCouples.js is not set yet: pick a public stock voice first'); process.exit(1);}
const jobs = all.filter(([k]) => (!only || only.test(k)) && (arg('force') || !fs.existsSync(path.join(OUT, k + '.mp3')))), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'host-'));
console.log(jobs.length, 'of', all.length, 'to make'); if (arg('dry')) process.exit(0);
const dur = async f => +(await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])).stdout, wait = ms => new Promise(r => setTimeout(r, ms));
async function make([k, text, ref]) {
  const out = path.join(OUT, k + '.mp3'), raw = path.join(tmp, k + '.mp3'), want = .7 + text.length * .062; let best = null;
  for (let n = 0; n < 5; n++) {
    const r = await fetch('https://api.fish.audio/v1/tts', {method: 'POST', headers: {Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', model: 's2.1-pro-free'}, body: JSON.stringify({text: text.replace(/[’]/g, "'").replace(/…/g, ''), reference_id: ref, format: 'mp3', mp3_bitrate: 128, normalize: true, latency: 'normal'})});
    if (r.status === 429) {await wait(4000 * (n + 1)); continue;} if (!r.ok) throw new Error(`fish.audio ${r.status}: ${(await r.text()).slice(0, 200)}`);
    fs.writeFileSync(raw, Buffer.from(await r.arrayBuffer())); const t = raw + '.t.mp3';
    await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '80k', t]);
    // a mumbled or run-on take is much shorter or longer than the words need: keep the closest of up to three
    const d = await dur(t), off = Math.abs(Math.log(d / want)); if (!best || off < best.off) {best = {off, d}; fs.copyFileSync(t, out);} if (off < .5 || n >= 2) break;}
  if (!best) throw new Error('rate limited'); if (best.off > .5) console.log('check', k, best.d.toFixed(2) + 's', text);}
let done = 0, stop = null; await Promise.all(Array.from({length: +arg('jobs') || 3}, async () => {while (jobs.length && !stop) {try {await make(jobs.shift()); done++;} catch (e) {stop = e;}}}));
if (stop) {console.error('STOPPED:', stop.message, done, 'made'); process.exit(1);} console.log('done', done);
