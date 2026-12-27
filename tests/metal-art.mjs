// Louder Than Hell's pictures (src/data/kits/metal.js -> assets/art/metal): every slot is really used by the game, every slot the code asks for
// exists, the sheets have the poses the game plays, and every stage's obstacles have a picture slot. Node only.
import {readFileSync} from 'node:fs';import {req} from './load.mjs';
const {SLOTS,KIT,WORLDS,FOES,PADS,SCENES,RIDE,ofStage,COMMON}=req('src/data/kits/metal.js'),{STAGES}=req('src/data/metalStages.js'),{K}=req('src/engines/metal/sim.js'),{D}=req('src/engines/metal/bosses.js');
const code=['src/engines/louderThanHell.js','src/engines/metal/scene.js'].map(f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')).join('\n'),bad=[];
const ok=(v,t)=>{if(!v)bad.push(t);};
for(const n of Object.keys(SLOTS)){const base=n.replace(/-(tall|fold)$/,''),w=Object.keys(WORLDS).find(k=>new RegExp(`-${k}(-\\d)?$`).test(base)&&!/^foe-/.test(base)),stem=w?base.replace(new RegExp(`${w}(-\\d)?$`),''):/^foe-/.test(base)?'foe-':/^rider-/.test(base)?'rider-p':/^beam-/.test(base)?'beam-':base;ok(code.includes(`'${stem}`)||code.includes('`'+stem),`${n}: the game never draws it (looked for '${stem})`);
 const d=SLOTS[n];ok(d.what&&d.w&&d.h,`${n}: no size or text`);if(d.poses)ok(d.w===d.cell[0]*(d.cols||d.poses.length)&&d.h===d.cell[1]*Math.ceil(d.poses.length/(d.cols||d.poses.length)),`${n}: cells don't fill the picture`);if(d.fit?.win){const [x,y,ww,h]=d.fit.win;ok(x+ww<=d.w&&y+h<=d.h,`${n}: window outside`);}}
for(const m of code.matchAll(/A\.(?:mid\(x,|pic\(|bg\(x,|frame\(x,)'([a-z-]+)'/g))ok(SLOTS[m[1]]||Object.keys(SLOTS).some(n=>n.startsWith(m[1])),`the game asks for '${m[1]}', no such slot`);
for(const k of Object.keys(K))ok(FOES[k]&&SLOTS['foe-'+k],`foe ${k} has no slot`);for(const k of Object.keys(D))ok(['idle','attack1','attack2','hurt'].every(p=>SLOTS['boss-'+k].poses.includes(p)),`boss ${k}: poses`);
for(const p of [1,2])ok(RIDE.every(q=>SLOTS['rider-p'+p].poses.includes(q)),`rider ${p}: poses`);for(const id of ['fire','roll','drop'])ok(PADS.includes(id)&&PADS.includes(id+'-down'),`pad ${id}`);
const NEED={tower:'pillar',arch:'arch',wall:'wall',teeth:'teeth'};for(const L of STAGES)for(const e of L.events)if(NEED[e[1]])ok(SLOTS[`${NEED[e[1]]}-${L.k}`],`${L.name} has a ${e[1]} but no picture slot`);
for(const n of SCENES)ok(SLOTS[n]&&SLOTS[n+'-tall']&&SLOTS[n+'-fold'],`${n}: three shapes`);
const all=new Set([...COMMON,...Object.keys(WORLDS).flatMap(ofStage),...SCENES.flatMap(n=>[n,n+'-tall',n+'-fold']),...Object.keys(WORLDS).map(k=>'cover-'+k)]);for(const n of Object.keys(SLOTS))ok(all.has(n),`${n} is never loaded`);
const {filesOf,PILES}=req('src/gameFiles.js');void filesOf;for(const n of Object.keys(SLOTS)){const pile=PILES.some(r=>r.test('art:metal:'+n)),later=Object.keys(WORLDS).some(k=>k!=='skull'&&ofStage(k).includes(n));ok(pile===later,`${n}: ${pile?'waits for its stage, but isn’t asked for there':'a later stage’s picture would hold up the start'}`);}
console.log(bad.length?bad.join('\n'):`METAL ART OK: ${Object.keys(SLOTS).length} slots (${KIT.doc})`);process.exit(bad.length?1:0);
