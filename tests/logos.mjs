// Every show, film, game and band in the game has its own built-in wordmark with a letter shape for every letter (src/wordmarks.js),
// and nothing is looked up online for a logo.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {req} from './load.mjs';
import {names} from '../tools/logos/need.mjs';
const {FONTS}=req('src/data/wordmarkFonts.js'),W=req('src/wordmarks.js'),{normalizeSource}=req('src/references.js'),{slug}=req('src/utils.js');
const noRow=[],noLetter=[],wide=[];
for(const raw of names){const n=normalizeSource(raw),s=W.specOf(n);if(s.style==='auto')noRow.push(n);
 for(const l of W.linesOf(s))for(const ch of l.text)if(!FONTS[s.f]?.g[ch])noLetter.push(n+': '+ch+' in '+s.f);
 const svg=W.wordmarkSVG(n),[,w,h]=svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);if(!(w>60&&h>40&&w/h<16)||/NaN|undefined/.test(svg))wide.push(`${n} ${w}x${h}`);}
assert.deepEqual(noRow,[],'sources without a row in src/data/wordmarkSpecs.js');
assert.deepEqual(noLetter,[],'run python3 -I tools/logos/make-fonts.py');
assert.deepEqual(wide,[],'odd sizes');
const assets=fs.readFileSync(new URL('../src/assets.js',import.meta.url),'utf8'),brand=assets.slice(assets.indexOf('function logoURL'),assets.indexOf('function portraitURL'));
assert.ok(!/https?:|data-reference-media/.test(brand),'a logo must never come from the network');
console.log(`logos ok: ${names.size} names, ${W.SPECS.size} wordmarks`);
