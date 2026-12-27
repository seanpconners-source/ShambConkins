// Every spoken line of Louder Than Hell with the voice(s) that must be able to say it: [{voice, key, text (as on screen), spoken (with directions)}].
// Used by voices.mjs (makes the clips) and tests/metal-voices.mjs (nothing may be missing).
import {req} from '../../tests/load.mjs';
export function voiceLines() {
  const {SPOKEN, CAST, voicesOf, keyOf} = req('src/data/metalVoice.js'), ST = req('src/data/metalStory.js'), {STAGES} = req('src/data/metalStages.js'), out = new Map();
  const add = (who, t) => {for (const v of voicesOf(who)) {if (!CAST[v]) throw new Error('no voice for ' + who); const key = keyOf(t); if (!out.has(v + key)) out.set(v + key, {voice: v, key, text: t, spoken: SPOKEN[t] || `[${CAST[v].say || 'natural'}] ${t}`});}};
  for (const n in ST.TALK) ST.TALK[n].forEach((L, i) => L.forEach(t => add(i, t)));
  for (const k in ST.BOSS) for (const t of ST.BOSS[k]) add('b:' + k, t);
  for (const k in ST.HAIL) add('mc', ST.HAIL[k]);
  const page = L => {for (const p of L) {if (p.cap) add('n', p.cap); for (const [w, t] of p.say || []) add(w, t);}}, fly = L => {for (const q of L || []) if (q.say) add(q.say[0], q.say[1]);};
  page(ST.PROLOGUE);
  for (const c of [{lost: 0, co: false, route: []}, {lost: 1, co: true, route: []}]) {for (const T of [ST.PRE, ST.POST]) for (const k in T) {const r = T[k](c); page(r.page); fly(r.fly);} for (const e in ST.ENDINGS) page(ST.ENDINGS[e].page(c));}
  for (const k in ST.LATER) add('n', ST.LATER[k]);
  for (const L of STAGES) for (const s of Object.values(L.segs)) for (const [, n, a, b] of s.ev || []) {if (n === 'say') add(a, b); if (n === 'chat') for (const [w, t] of a) add(w, t);}
  return [...out.values()];
}
if (process.argv[1]?.endsWith('voice-lines.mjs')) {const L = voiceLines(), n = {}, c = {}; for (const q of L) {n[q.voice] = (n[q.voice] || 0) + 1; c[q.voice] = (c[q.voice] || 0) + q.text.length;} console.log(L.length, 'clips,', L.reduce((a, q) => a + q.text.length, 0), 'letters'); console.log(n, c);}
