// EVERY GAME'S FILES BEFORE IT STARTS (owner, Dec 25: "Can we make the assets download for all games before they start so they
// run exactly as we planned"). filesReady(game) = the loading card between the start button and the game: it brings in what the
// game will use, shows how far it is, and is gone at once when everything is on the phone already (every time after the first).
//  must = the files of the game's LATER prefixes (pwa.js) in this screen's shape: its pictures, sounds, songs.
//  rest = the other screen shapes, and the big piles a game only takes a few from each time (PILES: 2,700 question clips, 840
//         names, 680 prizes, 63 commercials...). They come in behind the game, and a show asks for the ones it dealt with
//         session.getReady(keys) before it needs them (the same card, only when something is really missing).
// Nothing waits forever: after a while there's a "Start now" button, and with no connection it says so and offers to play anyway.
const {escapeHTML}=require("src/utils.js");
const {store}=require("src/state.js");
const PWA=require("src/pwa.js");
const {preloadAudio,unlockAudio}=require("src/gameAudio.js");
const UP=()=>require("src/data/userPortraits.js").USER_PORTRAITS||{};
const PILES=[/^music:(wm-qp|wm-v-nm|ann-nm|dv-nm|dv-q|fam-qp|loht-vp|mwr|jb(?!-(?:shred|twist|buff)-)|boss)-/,/^music:mm-(?!logo|title|demo|opening)/,/^music:loht-(moat|steps|game-\d|run|win|credits)$/,/^music:tpir-v-/,/^prize:/,/^show:(ad-|trip)/,/^clip:/,/^music:cm-(?!bed)/,/^crappy:/,/^song:/,/^art:newly:(prize-|divider|podium)/,/^ww:(far|wall|floor|cut)-/,/^art:metal:(?!cover|foe).*-(chrome|swamp|ice|forge|void|belt|bomber|rivals|core|cab)(-\d)?$/,/^art:metal:(page-|cloud-|ground-clouds)/];
// The Price Is Right's games share one art folder: each takes its own part of it (stage-<part>, <part>-*) and what they all use
const PART={'cliff-hangers':['cliff'],'clock-game':['clock'],'plinko-show':['plinko'],'big-wheel':['wheel','cr-spin','cr-body'],'contestants-row':['row','wheel','cr'],'range-game':['range'],'safe-crackers':['safe'],'race-game':['race'],'punch-a-bunch':['punch'],
 'hi-lo':['hilo'],'three-strikes':['strikes'],'hole-in-one':['hole'],'squeeze-play':['squeeze'],'switch-game':['switch'],bonkers:['bonkers'],'lucky-seven':['lucky'],'shell-game':['shell'],'grocery-game':['grocery'],'ten-chances':['ten'],pathfinder:['path'],
 'cover-up':['cover'],'golden-road':['golden'],'any-number':['anynum','any-board'],'dice-game':['dicegame'],'money-game':['moneygame'],'price-bid-off':['*-logo'],'game-show-guide':['tv-frame','guide'],'wheel-of-fortune':[],'mega-money-quiz':[]};
const ALL_SHARE=/^(curtain|host|model|model-2|nametag|cr-body-\d)$/,WORLDS=['jungle','factory','city','desert','space','hell','dimension','games'];
// files that belong to another part of a big shared folder: not needed to start this game
function elsewhere(id,k){if(k.startsWith('show:')&&PART[id]){const n=k.slice(5),own=PART[id];if(!own.length)return true;if(id!=='game-show-guide'&&ALL_SHARE.test(n))return false;
  return !own.some(p=>p==='*-logo'?/-logo$/.test(n):n===p||n.startsWith(p+'-')||n.startsWith('stage-'+p));}
 if(id==='game-show-guide')return !/^(show|art:newly:promo|music:nly)/.test(k);// the promos' own pictures come in behind it
 if(k.startsWith('horde:')){const o=require("src/data/hordeSprites.js").spaceOnly(k.slice(6));return o!==null&&o!==(id==='drop-zone-six');}// the two levels of the horde share a folder
 if(k.startsWith('bf:'))return /^bf:(foe|dead|boss)-/.test(k)&&k!=='bf:dead-bro'||WORLDS.some(w=>k.endsWith('-'+w)&&id!=='broforce-'+w);
 return false;}
const {forShape}=require("src/bgShape.js");
// the recorded songs of a game (src/data/gameMusic.js), behind it: they stream anyway
function songKeys(id){try{const g=require("src/gameRegistry.js").gameById(id);const own=require("src/realMusic.js").keysOfGame(id,g?.engine);
 // a boss fight picks one of the shared boss songs (bossMusic.js): this one's own, then the pool
 return g?.engine==='bossfight'?[...own,...Object.keys(UP()).filter(k=>k.startsWith('music:boss-'))]:own;}catch{return [];}}
// {must:[keys], rest:[keys]} of a game
function filesOf(id){const all=[...PWA.keysOf(id),...songKeys(id)],pile=k=>PILES.some(r=>r.test(k)),core=all.filter(k=>!pile(k)&&!elsewhere(id,k)),must=new Set(forShape(core));return {must:[...must],rest:all.filter(k=>!must.has(k)&&!/^music:mwr/.test(k))};}
const namesOf=keys=>{const up=UP();return [...new Set(keys.map(k=>up[k]).filter(u=>typeof u==='string'&&/^a\//.test(u)).map(PWA.nameOf))];};
// every picture of these characters (all moods)
function faceKeys(ids){const s=new Set(ids);return Object.keys(UP()).filter(k=>{const m=/^(?:photo:)?char:([^:]+)/.exec(k);return m&&s.has(m[1]);});}
// the photos of every prize named anywhere in what a game dealt (its players' prizes, a showcase's items): ids are looked for by name
function prizeKeys(...dealt){const up=UP(),out=new Set(),seen=new Set(),{photoKey}=require("src/data/showPrizes.js");
 const walk=(v,d)=>{if(typeof v==='string'){if(v.length<60){const k='prize:'+photoKey(v);if(up[k])out.add(k);}return;}if(!v||typeof v!=='object'||d>6||seen.has(v))return;seen.add(v);for(const x of v instanceof Set||v instanceof Map?v.values():Object.values(v))walk(x,d+1);};
 walk(dealt,0);return [...out];}
const mb=n=>n<1e7?(n/1048576).toFixed(1):Math.round(n/1048576);
const CSS=`#sc-gate{position:fixed;inset:0;z-index:2147481000;display:grid;place-items:center;padding:20px;background:radial-gradient(circle at 50% 38%,#16245c,#060a1c 72%);color:#fff;font-family:"SC Nunito",system-ui,sans-serif;text-align:center;animation:sc-gate-in .2s}
#sc-gate>div{width:min(88vw,420px);display:grid;gap:14px;justify-items:center}#sc-gate img{max-width:min(78vw,340px);max-height:34vh;object-fit:contain;filter:drop-shadow(0 8px 22px #000a)}
#sc-gate h2{margin:0;font:400 clamp(28px,8vmin,46px)/1.05 "SC Bangers",Impact,sans-serif;letter-spacing:.03em}
#sc-gate p{margin:0;font-weight:700;font-size:15px;line-height:1.35;color:#cfdcff}#sc-gate i{display:block;width:100%;height:10px;border-radius:6px;background:#1b2750;overflow:hidden}#sc-gate b{display:block;height:100%;width:0;background:linear-gradient(90deg,#4d8dff,#fff);transition:width .25s}
#sc-gate small{font-weight:700;font-size:12.5px;color:#9fb2e8}#sc-gate nav{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;min-height:44px}
#sc-gate button{margin:0;min-height:42px;padding:8px 18px;border:1.5px solid #7f9bff;border-radius:999px;background:#0b1540;color:#fff;font:800 15px/1 "SC Nunito",system-ui,sans-serif;box-shadow:none}#sc-gate button.go{background:#4d8dff;border-color:#4d8dff}
@keyframes sc-gate-in{from{opacity:0}}`;
// brings `keys` in behind the loading card; resolves 'ready' | 'early' (they tapped Start now / play without) | 'back' | 'gone'
async function gate(keys,{title='',logo='',back=false,alive=()=>true,label='Getting everything ready'}={}){
 if(!PWA.hasFiles())return 'ready';const names=namesOf(keys);if(!names.length)return 'ready';
 let el=null,ctl=null,done=false,choose=null,at={got:0,total:0};const t0=performance.now();
 const show=()=>{if(el||done)return;el=document.createElement('div');el.id='sc-gate';el.setAttribute('role','status');
  el.innerHTML=`<style>${CSS}</style><div>${logo?`<img alt="" src="${escapeHTML(logo)}">`:''}<h2>${logo?'':escapeHTML(title)}</h2><p></p><i><b></b></i><small></small><nav></nav></div>`;
  if(logo)el.querySelector('img').onerror=e=>{e.target.remove();el.querySelector('h2').textContent=title;};
  el.addEventListener('click',ev=>{const v=ev.target.closest('button')?.dataset.v;unlockAudio();if(v)choose?.(v);});document.body.append(el);document.getElementById('sc-dl')?.remove();paint();};
 const btn=(v,text,go)=>`<button type="button" data-v="${v}"${go?' class="go"':''}>${text}</button>`;
 let state='load',shownBtns='';
 function paint(){if(!el)return;const pct=at.total?Math.min(100,at.got/at.total*100):0;el.querySelector('b').style.width=pct+'%';
  el.querySelector('p').textContent=state==='stuck'?(navigator.onLine===false?'No connection, and some of this game isn’t on this device yet.':'The download stopped. Some of this game isn’t on this device yet.'):`${label}… ${at.total?`${mb(at.got)} of ${mb(at.total)} MB`:''}`;
  el.querySelector('small').textContent=state==='stuck'?'You can play without it: some sounds and pictures will be missing.':'Only the first time. After this it starts right away.';
  const b=state==='stuck'?btn('again','Try again',true)+btn('early','Play anyway')+(back?btn('back','Back'):''):(performance.now()-t0>9000?btn('early','Start now'):'')+(back&&performance.now()-t0>1500?btn('back','Back'):'');
  if(b!==shownBtns){shownBtns=b;el.querySelector('nav').innerHTML=b;}}
 const tick=setInterval(()=>{if(!alive())choose?.('gone');if(performance.now()-t0>250)show();paint();},250);
 let res='ready';
 for(;;){state='load';ctl=new AbortController();const picked=new Promise(r=>{choose=r;});
  const got=PWA.getFiles(names,{signal:ctl.signal,onProgress:p=>{at=p;}}).then(r=>r.failed.length?'stuck':'ready');
  let r=await Promise.race([got,picked]);
  if(r==='stuck'){state='stuck';show();paint();r=await new Promise(q=>{choose=q;});if(r==='again')continue;}
  ctl.abort();res=r;break;}
 done=true;clearInterval(tick);if(el){const e=el;e.style.transition='opacity .25s';e.style.opacity='0';e.style.pointerEvents='none';setTimeout(()=>e.remove(),260);}
 return res;}
// the launcher: true = start the game (its other files follow in the background), false = they went back
async function filesReady(game,{back=true,alive=()=>true}={}){if(!PWA.hasFiles())return true;
 const {must,rest}=filesOf(game.id);if(globalThis.__scNoGate){PWA.later(namesOf([...must,...rest]),'songs');return true;}/* tests/lib.mjs */
 const up=UP(),logo=['keyart:'+game.id+'-logo','keyart:'+(game.arcadeAs||game.id)+'-logo'].map(k=>up[k]).find(Boolean)||'';
 const r=await gate(must,{title:game.title,logo,back,alive});if(r==='back'||r==='gone')return false;
 PWA.later(namesOf(r==='early'?[...must,...rest]:rest),'songs');return true;}
// a game's title screen is up: start on its files already
function filesSoon(game){if(PWA.hasFiles()&&!globalThis.__scNoGate)try{PWA.later(namesOf(filesOf(game.id).must),'songs');}catch(e){console.warn('files',e);}}
// a show, once it knows what it dealt: files on the phone, clips decoded (long songs stream), so nothing comes in late
async function getReady(session,keys,{label='Getting the show ready',decode=true}={}){if(globalThis.__scNoGate)return session.alive;const up=UP();keys=[...new Set(keys)].filter(k=>up[k]);
 const was=session.paused;const r=await gate(keys,{title:session.game?.title||'',alive:()=>session.alive,label});session.paused=was;
 if(r==='early')PWA.later(namesOf(keys),'songs');
 if(decode&&r==='ready'&&store.profile?.settings?.sound){const snd=keys.filter(k=>k.startsWith('music:')).slice(0,60);await Promise.race([Promise.all(snd.map(k=>preloadAudio(up[k]))),new Promise(q=>setTimeout(q,2500))]);}
 return session.alive;}
Object.assign(exports,{filesSoon,faceKeys,prizeKeys,filesReady,getReady,filesOf,forShape,PILES});
