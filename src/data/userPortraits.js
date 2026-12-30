// Filled in by tools/build.mjs from assets/portraits/*. Empty in source form.
// The one-file game holds data: URIs; the installed app (build --pwa) holds file names like "a/<hash>.webp" instead.
const {ART}=require("src/data/art.js");
const USER_PORTRAITS=/*@@USER_PORTRAITS@@*/{};
for(const [key,url] of Object.entries(USER_PORTRAITS))ART[key]=url;
// A small sound that sits in a pack with others (tools/build.mjs PACKS): "a/<hash>.bin#<first byte>-<length>". Never fetch such a
// value yourself: assetBytes / clipBytes below cut the clip out, and the game's own Audio (src/gameAudio.js) does it by itself.
const PACKED=/^(a\/[0-9a-f]{16}\.bin)#(\d+)-(\d+)$/;
const packOf=url=>{const m=typeof url==='string'&&PACKED.exec(url);return m?{file:m[1],at:+m[2],len:+m[3]}:null;};
// the packs opened last (a show asks for several clips of one pack in a row)
const OPEN=new Map(),KEEP=12;
function openPack(file){let p=OPEN.get(file);if(p)OPEN.delete(file);
 else{p=fetch(file).then(r=>{if(!r.ok)throw new Error(`${file}: ${r.status}`);return r.blob();});p.catch(()=>{if(OPEN.get(file)===p)OPEN.delete(file);});}
 OPEN.set(file,p);for(const k of OPEN.keys()){if(OPEN.size<=KEEP)break;OPEN.delete(k);}return p;}
// a sound file's bytes (ArrayBuffer), packed or not; a phone on the move gets three tries
async function clipBytes(url){for(let k=0;;k++)try{return await cut(url);}catch(e){if(k>1||/^(blob|data):/.test(url))throw e;await new Promise(r=>setTimeout(r,250*(k+1)*(k+1)));}}
async function cut(url){const q=packOf(url);if(!q){const r=await fetch(url);if(!r.ok)throw new Error(`${url.slice(0,60)}: ${r.status}`);return r.arrayBuffer();}
 const b=await openPack(q.file);if(b.size<q.at+q.len){OPEN.delete(q.file);throw new Error(`${q.file}: cut off`);}return b.slice(q.at,q.at+q.len).arrayBuffer();}
const APP_FILE=/^a\/[0-9a-f]{16}\.[a-z0-9]+$/;
// The owner's own raster art (a photo or drawing, not a generated SVG stand-in or an online photo).
const isRasterArt=url=>typeof url==='string'&&(/^data:image\/(webp|png|jpe?g|gif)/i.test(url)||APP_FILE.test(url)&&/\.(webp|png|jpe?g|gif)$/i.test(url));
// The bytes behind a USER_PORTRAITS value, either form.
async function assetBytes(url){
 if(url.startsWith('data:')){const s=atob(url.slice(url.indexOf(',')+1)),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
 return new Uint8Array(await clipBytes(url));
}
Object.assign(exports,{USER_PORTRAITS,APP_FILE,isRasterArt,assetBytes,clipBytes,packOf});
