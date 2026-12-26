// Map blip kit for GPT (Dec 26, owner: "make icons for the map (generated images) to make it much more clear and like a
// real gta game"): node tools/city/map-icon-templates.mjs [outDir]
// Writes, per blip kind (src/engines/mw/mapIcons.js KINDS): map-<kind>-reference.png (the game's own drawn blip, 256 px),
// map-<kind>-template.png (256 px canvas with the badge circle in pink), all-blips.png (every blip on a map-coloured sheet,
// as they sit together) and PROMPTS.md (one paste-ready prompt per blip). Finished pictures go back as
// assets/city/map-<kind>.webp (256 x 256, transparent outside the badge): the map and the radar use them at once.
import fs from 'fs';import {createRequire} from 'module';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const OUT=process.argv[2]||'docs/art-for-gpt/city-map-icons';fs.mkdirSync(OUT,{recursive:true});
const src=fs.readFileSync('src/engines/mw/mapIcons.js','utf8');
const b=await chromium.launch();const page=await b.newPage();await page.setContent('<html><body></body></html>');
const shots=await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,()=>({}));const M=exports,out={},kinds=Object.keys(M.KINDS);
 for(const k of kinds){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');M.drawBlip(g,128,128,k,96,null);out['map-'+k+'-reference']=c.toDataURL('image/png');
  const t=document.createElement('canvas');t.width=t.height=256;const h=t.getContext('2d');h.fillStyle='#ffffff';h.fillRect(0,0,256,256);h.strokeStyle='#ff3fa4';h.lineWidth=3;h.setLineDash([8,6]);
  h.beginPath();h.arc(128,128,100,0,Math.PI*2);h.stroke();h.setLineDash([]);h.lineWidth=1;h.beginPath();h.arc(128,128,62,0,Math.PI*2);h.stroke();
  h.fillStyle='#ff3fa4';h.font='bold 13px sans-serif';h.textAlign='center';h.fillText('badge edge (r 100)',128,20);h.fillText('symbol inside (r 62)',128,246);h.fillText(M.KINDS[k].label.toUpperCase(),128,134);out['map-'+k+'-template']=t.toDataURL('image/png');}
 const cols=8,cell=110,rows=Math.ceil(kinds.length/cols),s=document.createElement('canvas');s.width=cols*cell;s.height=rows*(cell+18);const g=s.getContext('2d');g.fillStyle='#2b3a2e';g.fillRect(0,0,s.width,s.height);
 kinds.forEach((k,i)=>{const x=(i%cols)*cell+cell/2,y=Math.floor(i/cols)*(cell+18)+cell/2;M.drawBlip(g,x,y,k,30,null);g.fillStyle='#fff';g.font='11px sans-serif';g.textAlign='center';g.fillText(M.KINDS[k].label,x,y+52);});
 out['all-blips']=s.toDataURL('image/png');return {out,kinds:kinds.map(k=>[k,M.KINDS[k].label,M.KINDS[k].col,M.KINDS[k].g])};},src);
for(const [n,d] of Object.entries(shots.out))fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(d.split(',')[1],'base64'));
await b.close();
const what={hospital:'a white medical cross',police:'a police shield with a star',bank:'a classical bank building with columns',atm:'a card going into a cash machine',spray:'a spray can',
 food:'a fork and knife',bar:'a beer mug with foam',vendor:'a street food cart',shop:'a shopping bag',grocery:'a shopping cart',dispensary:'a cannabis leaf',clothes:'a t-shirt',guns:'a handgun silhouette',
 pawn:'three gold balls (the pawnbroker sign)',club:'a mirror ball',cabaret:'a heart',casino:'a playing card with a spade',show:'two music notes',fest:'a festival tent with a flag',ride:'a roller coaster track',
 conv:'a name badge on a lanyard',gym:'a dumbbell',ski:'a snowflake',air:'an airliner seen from above',station:'a front view of a train',bus:'a front view of a city bus',marina:'an anchor',
 cruise:'a paddlewheel riverboat',safe:'a house',apt:'a house with a FOR SALE feel',hotel:'a bed',motel:'a bed with a neon look',mission:'a bold exclamation mark',event:'a bold question mark',stranger:'a bold question mark',landmark:'a diamond'};
let md=`# City game map blips (GPT kit)\n\nThe map and the radar show one round blip per kind of place, like the map in a modern open-world crime game: a round badge\nin the kind's colour, a thin dark rim, one bold white symbol in the middle. Our own drawn blips are in *-reference.png; please\nredraw each one as a polished game icon.\n\nRules for every picture:\n- 256 x 256 PNG, TRANSPARENT outside the badge. The badge fills the dashed pink circle in *-template.png (radius 100 px).\n- The symbol stays inside the inner circle (radius 62 px), white (or the ink colour given), flat, bold, readable at 20 px.\n- No words, no letters, no brand logos. Same lighting and rim on every blip so they look like one set.\n- Name the file map-<kind>.png. They go in assets/city/map-<kind>.webp.\n- all-blips.png shows them together on a map-coloured background: keep that "one family" look.\n\n`;
for(const [k,label,col,grp] of shots.kinds)md+=`## map-${k} (${label}, ${grp})\nColour ${col}. Symbol: ${what[k]||label}.\nPrompt: "A single round map blip icon for a modern open-world game map, ${col} glossy badge with a thin dark rim, a bold flat white ${what[k]||label} symbol in the centre, transparent background, 256x256, no text."\n\n`;
fs.writeFileSync(`${OUT}/PROMPTS.md`,md);console.log(`wrote ${shots.kinds.length} blips to ${OUT}`);
