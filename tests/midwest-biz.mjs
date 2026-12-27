// City game businesses (Dec 27, owner: "Now do the real businesses with unique signs and interiors"): every real business
// has its own sign design (src/data/cityBiz.js) and a room that exists; a place's dressed room (mw/bizSigns.js skinRoom)
// keeps exactly the base room's blocking furniture (the solids are built once from the base rooms) and hangs its sign on
// a wall inside the room; menus have unique keys. Node only.
import {req} from './load.mjs';import fs from 'fs';
const PL=req('src/engines/mw/places.js'),IN=req('src/engines/mw/interiors.js'),BZ=req('src/engines/mw/bizSigns.js'),DB=req('src/data/cityBiz.js');
let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const KINDS=new Set(['food','bar','bank','pawn','guns','spray','casino','club','cabaret','gym','clothes','grocery','dispensary','hotel','hospital','police','bus']);
const STYLES=new Set(['box','channel','neon','panel','marquee','script']),FONTS=new Set(['sans','cond','serif','script','slab','round','stencil','deco','black','mono']);
const DECOS=new Set(['star','sun','leaf','donut','cone','pint','flame','bolt','cross','badge','crown','fork','bulb','plane','bus','dumbbell','hanger','dollar','chip','note','steer','pretzel','cart','slice','dog','key','ring']);
const hex=c=>c==null||/^#[0-9a-f]{6}$/i.test(c);
const shopNames=new Set(Object.values(PL.SHOP_LISTS).flat().map(s=>s[0]));
for(const p of PL.POIS){if(KINDS.has(p.kind)&&!DB.BIZ[p.id])fail('no sign design for '+p.id);if(p.room&&!IN.ROOMS[p.room])fail(p.id+' room missing: '+p.room);if(p.menu&&!PL.MENUS[p.menu]&&!['checkin','bus'].includes(p.menu))fail(p.id+' menu missing: '+p.menu);}
for(const [k,d] of Object.entries(DB.BIZ)){if(k.startsWith('shop:')){if(!shopNames.has(k.slice(5)))fail('design for a shop name that is not on any street: '+k);}else if(!PL.POIS.some(p=>p.id===k))fail('design for an unknown place: '+k);
 if(d.like&&!DB.BIZ[d.like])fail(k+' like '+d.like+' missing');const s=BZ.specOf(k);
 if(!STYLES.has(s.s))fail(k+' style '+s.s);if(!FONTS.has(s.f||'sans'))fail(k+' font '+s.f);if(s.deco&&!DECOS.has(s.deco))fail(k+' deco '+s.deco);
 for(const c of ['bg','fg','ac','awn'])if(!hex(s[c]))fail(k+' colour '+c+' '+s[c]);for(const c of ['stripe'])if(s.in&&!hex(s.in[c]))fail(k+' inside colour '+s.in[c]);}
for(const n of shopNames){const s=BZ.specOf('shop:'+n);if(!STYLES.has(s.s)||!s.name)fail('shop sign '+n);}
// dressed rooms: same solids, the sign inside the room
const sol=r=>JSON.stringify(r.items.filter(it=>it[5]).map(it=>it.slice(0,5)));let rooms=0;
for(const p of PL.POIS){if(!DB.BIZ[p.id]||!IN.ROOMS[p.room])continue;const base=IN.ROOMS[p.room],r=BZ.skinRoom(base,p.id,PL.MENUS[p.menu]||[]);rooms++;
 if(sol(r)!==sol(base))fail(p.id+' dressed room moved its furniture');if(base.x0!==r.x0||base.W!==r.W||base.D!==r.D)fail(p.id+' room size changed');
 const sg=r.items.find(it=>it[0]==='bizSign');if(BZ.SIGN_AT[base.id]){if(!sg)fail(p.id+' no sign inside');else{const [,x0,z0,x1,z1,,o]=sg;if(x0<-.01||z0<-.01||x1>r.W+.01||z1>r.D+.01||o.y+o.h/2>r.H||o.y-o.h/2<1.2)fail(p.id+' sign outside the wall '+JSON.stringify(sg));}}}
// MENUS: no key written twice (the second one silently replaced the first: Shapiro's sold the grocery's deli)
const src=fs.readFileSync('src/engines/mw/places.js','utf8'),blk=src.slice(src.indexOf('const MENUS={'),src.indexOf('const POI_STYLE'));const seen={};
for(const m of blk.matchAll(/[\s{,]([a-zA-Z0-9_-]+|'[^']+'):\[\[/g)){const k=m[1].replace(/'/g,'');if(seen[k])fail('menu key twice: '+k);seen[k]=1;}
console.log(`${Object.keys(DB.BIZ).length} designs, ${shopNames.size} shop signs, ${rooms} dressed rooms`);console.log(bad?'midwest-biz FAILED':'midwest-biz OK');process.exit(bad?1:0);
