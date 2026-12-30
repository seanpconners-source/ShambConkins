// Every spoken line of Mega Mylo: [{voice, key, text (as on screen), spoken (with directions)}]. Used by tools/metal/voices.mjs --kit=mega and tests/mega-voices.mjs.
import {req} from '../../tests/load.mjs';
export function voiceLines() {
  const V = req('src/data/megaVoice.js'), {TALK, SCENES} = req('src/data/megaStory.js'), out = new Map();
  const add = (who, mood, t) => {if (!t) return; if (!V.CAST[who]) throw new Error('no voice for ' + who); const key = V.keyOf(t); if (!out.has(who + key)) out.set(who + key, {voice: who, key, text: t, spoken: V.direct(who, mood, t)});};
  for (const L of Object.values(TALK)) for (const q of L) add(...q);
  for (const S of Object.values(SCENES)) for (const s of S) for (const q of s.lines || []) add(...q);
  for (const L of Object.values(V.SHOUT)) for (const q of L) add(...q);
  for (const q of V.CALL) add(...q);
  for (const b of Object.values(V.BOSS)) for (const k of ['start', 'mid', 'half', 'low', 'win', 'end', 'back']) for (const t of b[k] || []) add(b.v, b.v === 'bot' ? 'roaring' : '', t);
  for (const w in V.TAUNT) for (const t of V.TAUNT[w]) add(w, 'roaring', t);
  return [...out.values()];
}
if (process.argv[1]?.endsWith('voice-lines.mjs')) {const L = voiceLines(), n = {}; for (const q of L) n[q.voice] = (n[q.voice] || 0) + 1; console.log(L.length, 'clips', n);}
