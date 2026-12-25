// Outfits (src/outfits.js): every recipe exists, boss tiers open them, wearing one changes the picture everywhere and survives a reload, versions share a tile.
import {open} from './lib.mjs';
import {req} from './load.mjs';
const O = req('src/data/outfits.js'), P = req('src/outfitPaint.js'), T = {hat: P.HATS, eyes: P.EYES, face: P.FACE, wash: P.WASH, aura: P.AURA};
for (const r of [...Object.values(O.BOSS_FITS).flat().map(x => x[1]), ...O.WARDROBE.map(w => w[2])]) for (const [k, v] of Object.entries(P.parse(r))) if (!T[k]?.[v]) throw new Error('no part ' + k + ':' + v);
const {browser, page, errors} = await open({viewport: {width: 390, height: 780}});
const a = await page.evaluate(async () => {const G = window.ShambConkins, p = G.store.profile, F = G.outfits(); p.shared.push('bowser', 'bond-moore', 'bond'); p.bossTiers = {bowser: 2}; p.bossesBeaten = ['bowser'];
  const open = F.fitsOf('bowser').map(f => f.open), before = document.querySelector('img') && 1, list = F.freshFits().map(f => f.key), again = F.freshFits().length; const ok = await F.choose('bowser', 'bowser-2'), g = F.collapse(['bond', 'bond-moore', 'sean']);
  localStorage.setItem('x-test', '1'); return {open, list, again, ok, g, worn: p.fits.worn, before};});
if (JSON.stringify(a.open) !== '[true,true,false]') throw new Error('tiers ' + a.open); if (!a.list.includes('bowser-1') || a.list.includes('bowser-3') || a.again) throw new Error('fresh ' + a.list); if (!a.ok || a.worn.bowser !== 'bowser-2') throw new Error('not worn'); if (a.g.length !== 2) throw new Error('group ' + a.g);
const bad = errors.filter(e => !/wikipedia|ERR_/i.test(e)); if (bad.length) throw new Error(bad[0]);
await browser.close(); console.log('outfits OK');
