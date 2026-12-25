// The letters each font needs: every source in the game + every row of src/data/wordmarkSpecs.js. Prints JSON {font: chars}; with --check
// lists sources without a row and rows without a source.
import {m} from '../../tests/sim.mjs';import {req} from '../../tests/load.mjs';
import fs from 'node:fs';
const F='src/data/wordmarkFonts.js';if(!fs.existsSync(F))fs.writeFileSync(F,'const FONTS={};\nObject.assign(exports,{FONTS});\n');
const {normalizeSource,SOURCE_UNIVERSE}=req('src/references.js'),{MEDIA_SOURCES}=req('src/media.js'),{slug}=req('src/utils.js'),W=req('src/wordmarks.js');
export const names=new Set();const add=s=>{if(s){names.add(normalizeSource(s));names.add(s);}};
m.cat.ACTIVE_CATALOG.characters.forEach(c=>add(c.source));m.cat.ACTIVE_CATALOG.items.forEach(c=>add(c.source));req('src/locations.js').LOCATIONS.forEach(c=>add(c.source));req('src/gameRegistry.js').GAMES.forEach(c=>add(c.source));
Object.values(req('src/warpBoards.js').WARP_DEFS).forEach(w=>add(w.source));req('src/data/bosses.js').BOSSES.forEach(b=>add(b.source));SOURCE_UNIVERSE.forEach(add);MEDIA_SOURCES.forEach(r=>add(r.name));
if(process.argv.includes('--check')){const have=new Set([...names].map(slug));console.log('no row:',[...names].filter(n=>!W.SPECS.has(slug(n))).join(' | '));console.log('row without a source:',[...W.SPECS.values()].filter(s=>!have.has(slug(s.name))).map(s=>s.name).join(' | '));}
else if(process.argv[1]?.endsWith('need.mjs')){const out={};for(const n of names){const s=W.specOf(n);for(const l of W.linesOf(s))for(const ch of l.text)(out[s.f]=out[s.f]||new Set()).add(ch);}
 // spare letters so a new name still draws: the plain fonts get the whole alphabet
 for(const f of ['anton','archivo','bebas','playfair','bangers','alfa','teko','righteous'])for(const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&!?.,:’\'-')(out[f]=out[f]||new Set()).add(ch);
 console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,[...v].sort().join('')]))));}
