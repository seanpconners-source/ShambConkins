// Radio station logo kit for GPT (Dec 24): node tools/city/radio-templates.mjs [outDir]
// Writes, per station: radio-<id>-reference.png (the game's own drawn logo, 1024 square), radio-<id>-template.png (the
// safe circle and the canvas, pink guides) and PROMPTS.md (one paste-ready prompt per station). The finished pictures go
// back as assets/city/radio-<id>.webp (1024 x 1024, transparent outside the badge): the game uses them at once.
import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const OUT=process.argv[2]||'docs/art-for-gpt/radio-logos';fs.mkdirSync(OUT,{recursive:true});
const src=fs.readFileSync('src/engines/mw/radioLogos.js','utf8');
const b=await chromium.launch();const page=await b.newPage();
await page.setContent('<html><body></body></html>');
const shots=await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,()=>({}));const out={};
 for(const s of exports.SLOTS){const c=exports.logo(s.id,1024);out[s.slot]=c.toDataURL('image/png');
  const t=document.createElement('canvas');t.width=t.height=1024;const g=t.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,1024,1024);
  g.strokeStyle='#ff3fa4';g.lineWidth=6;g.setLineDash([18,12]);g.beginPath();g.arc(512,492,400,0,Math.PI*2);g.stroke();g.setLineDash([]);g.lineWidth=3;g.strokeRect(32,32,960,960);
  g.fillStyle='#ff3fa4';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('KEEP THE BADGE INSIDE THE DASHED CIRCLE · TRANSPARENT OUTSIDE IT',512,1000-12);
  g.font='bold 60px sans-serif';g.fillText(s.slot.toUpperCase(),512,90);out[s.slot+'-t']=t.toDataURL('image/png');}
 return out;},src);
for(const [k,v] of Object.entries(shots)){const name=k.endsWith('-t')?k.slice(0,-2)+'-template.png':k+'-reference.png';fs.writeFileSync(path.join(OUT,name),Buffer.from(v.split(',')[1],'base64'));}
await b.close();
// prompts
const m={};{const exports={};new Function('exports','require',src)(exports,()=>({}));for(const s of exports.SLOTS)m[s.slot]=s;}
let md=`# Radio station logos (city game)\n\nOne picture per station. 1024 x 1024 PNG, the badge inside the dashed circle of the template, **transparent everywhere\noutside the badge**. Look: a polished modern radio station logo, like a real broadcast brand (flat shapes, bold type, clean\ngradients, a subtle gloss), readable at 64 px. Our own design: **no real station's logo or trademark**. Use the\nreference picture for the layout and colours, make it look professionally designed. File name = the slot (e.g.\n\`radio-rock.png\`).\n\n`;
for(const s of Object.values(m))md+=`## ${s.slot}\n\n- Call letters: **${s.call}**, frequency **${s.freq}**, tag line "${s.tag}"\n- Badge shape: ${s.shape}; colours ${s.bg.join(' to ')} with ${s.ink} lettering and a ${s.edge} outline\n- Prompt: "A polished modern radio station logo badge, ${s.shape}-shaped, for a station called ${s.call} ${s.freq}, tag line '${s.tag}'. Bold ${s.font.includes('italic')?'italic ':''}display lettering in ${s.ink} on a ${s.bg[1]} to ${s.bg[0]} gradient, a crisp ${s.edge} outline, small sound-wave marks, subtle gloss highlight. Centered, transparent background, 1024x1024, vector-clean, no other text."\n\n`;
fs.writeFileSync(path.join(OUT,'PROMPTS.md'),md);
console.log('wrote',Object.keys(shots).length,'pictures +',path.join(OUT,'PROMPTS.md'));
