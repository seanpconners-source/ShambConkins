// Who is wearing which outfit right now (src/outfits.js fills this). No imports, so every picture helper can ask: portraitURL (assets.js) shows the
// dressed picture, headFacts.js knows where the face is in it, and head caches add dressTag(id) to their key.
const WORN=new Map(),FACTS=new Map();   // id -> {key, url:{normal, win, ...}} · url -> facts row
const MOODS={idle:'normal',happy:'win',walking:'walk',thinking:'think',lose:'sad',losing:'sad',mad:'angry',ko:'sad'};
const dressURL=(id,mood='normal')=>{const w=WORN.get(id);return w?w.url[MOODS[mood]||mood]||w.url.normal||null:null;};
const dressTag=id=>{const w=WORN.get(id);return w?.url.normal?'@'+w.key:'';};
const dressFacts=url=>FACTS.get(url)||null;
// a hat needs room, so a dressed picture is taller than the plain one: k = how much bigger to draw it so the face keeps its size, ox/oy = where the
// middle of the plain picture sits in it (0,0 = the middle)
const PLAIN={k:1,ox:0,oy:0},dressRoom=id=>WORN.get(id)?.room||PLAIN;
Object.assign(exports,{dressRoom,WORN,FACTS,dressURL,dressTag,dressFacts});
