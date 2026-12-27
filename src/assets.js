const {entityArtSpec, cachedEntityURL, queueEntityArt}=require("src/entityMedia.js");
const {headDisplayURL,createHeadCutout}=require("src/headCutouts.js");
const {ART}=require("src/data/art.js");
const {USER_PORTRAITS,isRasterArt}=require("src/data/userPortraits.js");
const {mergedCharacterId}=require("src/data/characterMerge.js");
const {sunnyArt}=require("src/sunnyArt.js"),{FACE_OF}=require("src/data/paddysCrowd.js");// the gang under another name (Green Man, Dr. Toboggan...) wear their own faces
const {ORIGINAL_REMOTE_PORTRAITS}=require("src/data/originalPortraits.js");
const {store}=require("src/state.js");
const {travelToolDrawing}=require("src/data/travelItems.js");
const {slug, escapeHTML, hash}=require("src/utils.js");
const {character}=require("src/characters.js");
const {mediaSource, referenceArtHTML}=require("src/media.js");
const {locationSceneSVG}=require("src/locationScenes.js");
const {martianPortrait}=require("src/martianArt.js");
const {wordmarkURL}=require("src/wordmarks.js");
const {suppliedPortraitURL}=require("src/suppliedPortraits.js");
const svgURL = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const portraitFallbackCache = new Map();
function portraitFallbackURL(id) {
 if(portraitFallbackCache.has(id))return portraitFallbackCache.get(id);
 if(id==='mars-attacker')return martianPortrait();
 if(id==='emilio-estevez'){const url=emilioPortrait();portraitFallbackCache.set(id,url);return url;}
 const c=character(id),hue=hash(id)%360,initials=c.name.replace(/[^A-Za-z0-9 .·]/g,'').split(/[ ·]+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase(),icon=c.icon&&c.icon.length<=4?c.icon:'';
 // A characterful stand-in until a real photo loads: hue-coloured head silhouette, the character's emoji and initials.
 const url=svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="120 50 272 318"><defs><radialGradient id="g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="hsl(${hue} 62% 70%)"/><stop offset="1" stop-color="hsl(${hue} 48% 38%)"/></radialGradient></defs><path d="M151 175q-8-108 105-108t105 108v66q-14 99-105 111-91-12-105-111z" fill="url(#g)" stroke="hsl(${hue} 40% 24%)" stroke-width="6"/>${icon?`<text x="256" y="236" text-anchor="middle" font-size="124">${escapeHTML(icon)}</text>`:''}<text x="256" y="${icon?'328':'250'}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="${icon?'40':'86'}" fill="#fff" stroke="hsl(${hue} 40% 20%)" stroke-width="3" paint-order="stroke">${escapeHTML(initials)}</text></svg>`);
 portraitFallbackCache.set(id,url);return url;
}
// A show's logo: the owner's picture assets/logos/<name-with-dashes>.* first, else our own wordmark (src/wordmarks.js). Never looked up
// online: that brought wrong films, foreign editions (the Polish South Park game) and boxes behind the letters.
function logoURL(source = 'ShambConkins') {
 if (source === 'ShambConkins') return ART.brand;
 const name=mediaSource(source).name;
 return USER_PORTRAITS['logo:'+slug(source)]||USER_PORTRAITS['logo:'+slug(name)]||wordmarkURL(name);
}
function brandHTML(source, cls='property-logo') {return `<img class="${cls}" src="${escapeHTML(logoURL(source))}" alt="${escapeHTML(mediaSource(source).name)} logo" loading="lazy">`; }
function portraitURL(id, mood='normal') {id=mergedCharacterId(id);if(FACE_OF[id]&&!USER_PORTRAITS[`char:${id}`]&&!ART['photo:char:'+id])id=FACE_OF[id];const drawn=!ART['photo:char:'+id]&&sunnyArt(id,mood);if(drawn)return drawn;const face=suppliedPortraitURL(id,mood);if(face)return face;if(id==='mars-attacker')return martianPortrait();const supplied=ART['photo:char:'+id];if(supplied){const moodKey={idle:'normal',happy:'win',walking:'walk',thinking:'think',lose:'sad',losing:'sad',mad:'angry'}[mood]||mood;return USER_PORTRAITS[`char:${id}:${moodKey}`]||supplied;}if(id==='sean')return ['think','thinking','sad','lose'].includes(mood)?ART['char:sean:lose']||ART['char:sean:normal']:ART['char:sean:win'];const cached=store.profile?.settings.originalLogos&&cachedEntityURL('character',id);if(cached)return cached;const aliases={idle:'normal',happy:'win',walking:'walk',thinking:'think',lose:'sad',mad:'angry'};const direct=ART[`char:${id}:${mood}`];if(direct)return direct;const mapped=aliases[mood]||mood;if(id==='amber'){const amber={walk:'silly',think:'angry',lose:'sad',happy:'win'};return ART[`char:amber:${amber[mapped]||mapped}`]||ART['char:amber:normal'];}const local=ART[`char:${id}:${mapped}`]||ART[`char:${id}:normal`]||ART[`char:${id}`];if(local)return local;const remote=ORIGINAL_REMOTE_PORTRAITS[`char:${id}:normal`];if(remote)return store.profile?.settings.originalLogos?remote:portraitFallbackURL(id);return id==='emilio-estevez'?emilioPortrait():null; }
// Moods with the owner's own art: drop-in files, supplied faces, or built-in raster photos (Sean, Amber, ...); never generated
// SVG placeholders or remote photos. A mood is listed when its picture differs from the normal one (two moods may share a picture).
function ownMoodURL(id,mood){const url=suppliedPortraitURL(id,mood)||USER_PORTRAITS[`char:${id}:${mood}`]||portraitURL(id,mood);return url&&(url===suppliedPortraitURL(id,mood)||url===USER_PORTRAITS[`char:${id}:${mood}`]||isRasterArt(url))?url:null;}
function portraitMoods(id){id=mergedCharacterId(id);const base=portraitURL(id,'normal');return ['win','think','silly','angry','sad','walk'].filter(mood=>{const url=ownMoodURL(id,mood);return url&&url!==base;});}
function entityAttributes(kind,entity){const spec=entityArtSpec(kind,entity);if(spec.local)return '';return `data-entity-kind="${kind}" data-entity-id="${escapeHTML(entity.id)}" data-entity-name="${escapeHTML(entity.name)}" data-entity-source="${escapeHTML(entity.source)}" data-entity-page="${escapeHTML(spec.page)}" data-entity-actor="${escapeHTML(spec.actor)}" data-entity-article="${escapeHTML(spec.article)}"`;}
function portraitHTML(id,cls='portrait',mood='normal'){
 id=mergedCharacterId(id);
 const c=character(id),face=suppliedPortraitURL(id,mood),fallback=face||(id==='sean'?portraitURL(id,mood):null)||ART[`char:${id}:${mood}`]||ART[`char:${id}:normal`]||ART[`char:${id}`]||(id==='gordon-ramsay'?gordonPortrait():portraitFallbackURL(id)),toon=face?null:require('src/toonHeads.js').toonURL(id,{idle:'normal',happy:'win',lose:'sad',losing:'sad',mad:'angry',thinking:'think'}[mood]||mood),own=face||portraitURL(id,mood)||fallback,raw=toon&&/^data:image\/svg/.test(own)?toon:own,src=headDisplayURL(raw),remote=src.startsWith('https:');
 return `<span class="${cls} portrait-${escapeHTML(id)} mood-${escapeHTML(mood)}" data-mood="${escapeHTML(mood)}"><img src="${escapeHTML(src)}" ${entityAttributes('character',c)} ${face?'':`data-fallback="${escapeHTML(raw===toon&&toon||fallback)}"`} ${['sean','amber'].includes(id)?'onload="window.ShambConkins?.floatingHead(this)"':''} alt="${escapeHTML(c.name)} · ${escapeHTML(mood)}" loading="lazy" referrerpolicy="no-referrer" ${remote?`data-original-portrait="true" onerror="this.onerror=null;this.src=${escapeHTML(JSON.stringify(fallback))}"`:''}></span>`;
}
// Original illustrated coach head; optional actor photographs remain separately sourced.
function emilioPortrait(){return svgURL('<svg xmlns="http://www.w3.org/2000/svg" viewBox="48 10 210 288"><path d="M77 120q-6-78 77-78t77 78v78q-9 66-77 88-68-22-77-88z" fill="#e4b898"/><path d="M71 143l-7-50q3-54 39-65 53-20 93 9 35 25 40 86l-7 20-16-44-28-10-30-22-19 26-30 13-19 42z" fill="#644335"/><path d="M80 85q77-49 148 7" fill="none" stroke="#146759" stroke-width="20"/><path d="M66 77q71-81 153-13l14 29q-94-40-167-16z" fill="#20665c"/><path d="M94 104q48-20 101-3" stroke="#bd9152" stroke-width="8" fill="none"/><path d="M105 150l29-5m45 0l25 6" fill="none" stroke="#654331" stroke-width="5" stroke-linecap="round"/><ellipse cx="121" cy="160" rx="6" ry="5" fill="#476864"/><ellipse cx="191" cy="160" rx="6" ry="5" fill="#476864"/><path d="M154 163l-8 32 18 0" stroke="#ad7c62" stroke-width="4" fill="none"/><path d="M117 218q37 20 73-1" fill="none" stroke="#8e5b4c" stroke-width="6" stroke-linecap="round"/><path d="M121 215q36 10 67-1" stroke="#fff4dc" stroke-width="5" fill="none"/><path d="M93 219q7 39 62 51 55-14 64-51" stroke="#b68970" stroke-width="6" fill="none" opacity=".5"/></svg>');}
function gordonPortrait() { return svgURL('<svg xmlns="http://www.w3.org/2000/svg" viewBox="100 30 200 260"><path d="M116 135q-8-76 84-76t84 76v65q-12 70-84 78-72-8-84-78z" fill="#d5ad85"/><path d="M111 140l10-55 30-35 17 16 31-31 12 25 42-17-2 24 30 13 8 60-35-31-39-12-43 14-32 23z" fill="#c2ac76"/><path d="M132 149l43-10m47 0l45 12m-126 37l28 1m63 0l28-1m-114-25l26-1m57 0l25 1m-56-14l-11 51 21 0m-33 35q27 8 53-3m-76-105l57-6m-50-10l42-4" stroke="#8b6550" fill="none" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="166" r="5" fill="#43758c"/><circle cx="242" cy="166" r="5" fill="#43758c"/></svg>'); }
function itemArtHTML(item){const art=ART['photo:item:'+item.id]||(store.profile?.settings.originalLogos&&cachedEntityURL('item',item.id))||(item.id==='wopr-terminal'?null:ART[`item:${item.id}`])||itemFallbackURL(item);return `<img class="item-art" src="${escapeHTML(art)}" ${entityAttributes('item',item)} data-fallback="${escapeHTML(ART[`item:${item.id}`]||itemFallbackURL(item))}" alt="${escapeHTML(item.name)}" loading="lazy" referrerpolicy="no-referrer">`;}
function itemFallbackURL(item){if(item.kind==='trailGear')return svgURL(travelToolDrawing(item.tool));const label=item.id.startsWith('pass-')?'BACKSTAGE · SPIRIT +1':item.kind==='game'?'PLAY A CHALLENGE':item.itemPack===43?({'bestDie':'DICE TRICK','badDie':'DICE JINX','capDie':'DICE CAP','reverseDie':'REVERSE DICE','fixedDie':'FIXED DIE','mirrorDie':'COPY A DIE','cache':'SUPPLY CACHE','chooseSupply':'CHOOSE SUPPLIES','itemRaid':'RAID A BAG','repairPath':'REPAIR A PATH','trailPass':'CROSSING PASS','recruitBeacon':'ROSTER BOOST','investment':'SAVINGS','strongTrap':'TRAP','clearTraps':'CLEAR TRAPS','bounty':'GAME BONUS','gateDividend':'GATE BONUS','collectionBonus':'BAG BONUS','gamble':'POINT GAMBLE','movement':'MOVE BONUS','defense':'PROTECTION','reward':'GAME BONUS','economy':'POINTS'}[item.role]||'ADVENTURE ITEM'):'ADVENTURE ITEM';return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect x="20" y="8" width="140" height="164" rx="16" fill="#eee5cb" stroke="#8f7351" stroke-width="4"/><path d="M64 8V0h52v8" stroke="#8f7351" stroke-width="8"/><text x="90" y="95" font-size="62" text-anchor="middle">${escapeHTML(item.icon||'🎟')}</text><text x="90" y="129" font-family="Arial" font-size="${Math.min(15,130/(item.source.length*.6))}" font-weight="bold" text-anchor="middle" fill="#172033">${escapeHTML(item.source)}</text><text x="90" y="151" font-family="Arial" font-size="10" text-anchor="middle" fill="#67563e">${escapeHTML(label)}</text></svg>`);}
const locationFallbackCache=new Map();
function locationArt(l){return ART['photo:location:'+l.id]||ART['location:'+l.id]||(store.profile?.settings.originalLogos&&cachedEntityURL('location',l.id))||locationFallbackURL(l);}
function locationArtHTML(l,cls='dialog-art'){const fallback=ART['location:'+l.id]||locationFallbackURL(l);return `<img class="${cls}" src="${escapeHTML(locationArt(l))}" ${entityAttributes('location',l)} data-fallback="${escapeHTML(fallback)}" alt="${escapeHTML(l.name)}" loading="lazy" referrerpolicy="no-referrer">`;}
function locationBoardArt(l){return `<image href="${escapeHTML(locationArt(l))}" ${entityAttributes('location',l)} data-fallback="${escapeHTML(locationFallbackURL(l))}" x="-47" y="31" width="94" height="45" preserveAspectRatio="xMidYMid slice"/>`;}
function locationFallbackURL(l) {
 if(locationFallbackCache.has(l.id))return locationFallbackCache.get(l.id);
 const url=svgURL(locationSceneSVG(l,logoURL(l.source)));locationFallbackCache.set(l.id,url);return url;
}
// a game's own Arcade icon (assets/tiles/<id or family>) comes first; then its built-in picture; then the property strip
// the Arcade (arcadeConsole.js) tells this file each game's family key, which names most icons (no import back: it requires this file)
let tileFamily=()=>null;
const setTileFamily=fn=>{tileFamily=fn;};
const gameTile = g => [g.id,g.arcadeAs,tileFamily(g),g.family].map(k=>k&&USER_PORTRAITS['tile:'+k]).find(isRasterArt);
// a game's own Arcade logo (assets/keyart/<id or family>-logo), for its start / result cards
// A game's big picture (Arcade key art) for its title screen: the game's own, the menu it is listed under, then its family's.
// A tall phone uses keyart:<slot>-tall first when that picture exists (docs/art-for-gpt/TITLE-SCREENS.md).
const gameKeyArt=(g,tall=false)=>{for(const k of [g?.id,g?.arcadeAs,g&&tileFamily(g),g?.family]){if(!k)continue;const t=tall&&USER_PORTRAITS['keyart:'+k+'-tall'];if(isRasterArt(t))return {url:t,slot:k,tall:true};const u=USER_PORTRAITS['keyart:'+k];if(isRasterArt(u))return {url:u,slot:k,tall:false};}return null;};
const gameLogo = g => g&&[g.id,g.arcadeAs,tileFamily(g)].map(k=>k&&USER_PORTRAITS['keyart:'+k+'-logo']).find(isRasterArt)||null;
const gameArtHTML = g => gameTile(g) ? `<img class="game-art game-art-tile" src="${gameTile(g)}" alt="${escapeHTML(g.title)}">` : g.id!=='wopr-grid'&&ART[`game:${g.id}`] ? `<img class="game-art" src="${ART[`game:${g.id}`]}" alt="${escapeHTML(g.title)}">` : `<div class="game-art-strip">${referenceArtHTML(g.source,'game-reference-art',g.title)}<div class="game-emblem">${escapeHTML(g.icon||'⚔')}</div></div>`;

// Warm the chosen players' faces (owner, Nov 3: the first game's pass card showed the face late): fetch and decode every
// mood picture once, and make the Sean/Amber backdrop cut-outs up front, so a card never swaps its picture after it appears.
// The images stay held: dropped ones are forgotten by the browser and the card has to fetch the picture all over again.
const warmedFaces=new Map();
function warmFaces(ids){if(typeof Image==='undefined')return;
 for(const id0 of ids||[]){const id=mergedCharacterId(id0);for(const m of ['normal',...portraitMoods(id)]){const raw=portraitURL(id,m);if(!raw||warmedFaces.has(raw))continue;
  const im=new Image();warmedFaces.set(raw,im);im.decoding='async';im.onload=()=>{if(['sean','amber'].includes(id))createHeadCutout(im,raw);im.decode?.().catch(()=>{});};im.src=raw;}}}
Object.assign(exports,{gameLogo,gameKeyArt,gameTile,setTileFamily,warmFaces,portraitMoods,portraitFallbackURL,logoURL,brandHTML,portraitURL,portraitHTML,emilioPortrait,gordonPortrait,itemArtHTML,locationArt,locationArtHTML,locationBoardArt,gameArtHTML});