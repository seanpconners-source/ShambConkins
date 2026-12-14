#!/usr/bin/env node
// Title screen art to-do (ROADMAP R82): every 1-player Arcade game's title screen uses keyart:<slot> (1600x900, the same
// picture as its Arcade background) + keyart:<slot>-logo, and on tall phones keyart:<slot>-tall (1080x1920) when present.
// Lists which games still show the drawn stand-in or a text logo. Writes docs/art-for-gpt/TITLE-SCREENS-TODO.md.
//   node tools/title-art-todo.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {req} from '../tests/load.mjs';
const stub=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub(),apply:()=>stub(),construct:()=>stub()});
globalThis.document??=stub();globalThis.window??=globalThis;for(const k of ['addEventListener','removeEventListener','requestAnimationFrame','cancelAnimationFrame','matchMedia','getComputedStyle'])globalThis[k]??=stub();globalThis.localStorage??={getItem:()=>null,setItem(){},removeItem(){}};
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const have=new Set(fs.readdirSync(path.join(root,'assets/keyart')).map(f=>f.replace(/\.(webp|png|jpe?g)$/i,'')));
const {GAMES}=req('src/gameRegistry.js');
const {isCut}=req('src/data/cutGames.js');
const {familyOf}=req('src/arcadeConsole.js');
const {soloHidden}=req('src/solo.js');
const {ownTitle}=req('src/titleScreen.js');
const seen=new Set(),rows=[];
for(const g of GAMES){
 if(g.arcadeAs||isCut(g.id)||g.pokemon)continue;
 if(soloHidden(g)||g.engine==='task')continue;
 const fam=familyOf(g),slots=[g.id,fam,g.family].filter(Boolean),key=fam||g.id;if(seen.has(key))continue;seen.add(key);
 const bg=slots.find(s=>have.has(s)),logo=slots.find(s=>have.has(s+'-logo')),tall=slots.find(s=>have.has(s+'-tall'));
 rows.push({id:g.id,title:g.title,source:g.source||'',slot:fam||g.id,bg,logo,tall,own:ownTitle(g)});}
const miss=rows.filter(r=>!r.bg||!r.logo),noTall=rows.filter(r=>r.bg&&!r.tall);
const L=['# Title screens: art still wanted','',
 `Made by \`node tools/title-art-todo.mjs\`. ${rows.length} Arcade games; ${rows.length-miss.length} have both a background and a logo, ${rows.filter(r=>r.tall).length} have a tall picture.`,
 'How the pictures are used and the rules: TITLE-SCREENS.md. File names: `<slot>.png` (background 1600x900), `<slot>-logo.png` (transparent), `<slot>-tall.png` (1080x1920, optional).','',
 '## 1. Missing a background or a logo (most important)','','| slot (file name) | game | from | needs |','|---|---|---|---|',
 ...miss.map(r=>`| \`${r.slot}\` | ${r.title} | ${r.source} | ${[!r.bg&&'background',!r.logo&&'logo'].filter(Boolean).join(' + ')} |`),'',
 '## 2. Has a background, no tall picture yet (nice to have, phones held upright)','','| slot (file name) | game | from |','|---|---|---|',
 ...noTall.map(r=>`| \`${r.slot}-tall\` | ${r.title} | ${r.source} |`),''];
fs.writeFileSync(path.join(root,'docs/art-for-gpt/TITLE-SCREENS-TODO.md'),L.join('\n'));
console.log(`${rows.length} games, ${miss.length} missing bg/logo, ${noTall.length} without a tall picture`);
