// Outfits: what there is, what is open, and putting one on (ROADMAP K8-K12). Data src/data/outfits.js, painter src/outfitPaint.js, who wears what
// src/dress.js. An outfit never changes a character's id: portraitURL() simply answers with the dressed picture, so every game shows it.
// Saved: profile.fits = {worn:{<character id>:<outfit key>}, seen:[keys]}. Boss outfits open with profile.bossTiers, the wardrobe with play.
// Real versions of one person (the Bonds, the Batmans, the Supermans, Mick Foley's faces) are separate characters shown as one group: groupOf(id).
const {store}=require('src/state.js');
const {CHARACTERS,characterIdentity}=require('src/characters.js');
const {BOSSES,BOSS_TIERS}=require('src/data/bosses.js');
const {FIT_FACTS,FIT_ROOM,BOSS_FITS,WARDROBE,HOME_IDS,NOT_GROUPS}=require('src/data/outfits.js');
const {USER_PORTRAITS,isRasterArt}=require('src/data/userPortraits.js');
const {WORN,FACTS}=require('src/dress.js');
const {barePortraitURL,portraitMoods}=require('src/assets.js');
const {factsOf}=require('src/headFacts.js');
const BOSS_OF=new Map();for(const b of BOSSES){const id=b.unlockId||(b.id==='blofeld'?'blofeld':null);if(id&&BOSS_FITS[b.id])BOSS_OF.set(id,b);}
function stats(p=store.profile){const t=Object.values(p.bossTiers||{});return {games:new Set((p.played||[]).map(x=>typeof x==='string'?x:x?.id)).size,chars:new Set([...(p.shared||[]),...Object.values(p.rosters||{}).flat()].map(characterIdentity)).size,bosses:(p.bossesBeaten||[]).length,tier:t.length?Math.max(...t):-1,extremes:t.filter(v=>v>=3).length};}
// every outfit a character can wear: {key, name, recipe, how, open, pal, tier}
function fitsOf(id,p=store.profile){const out=[],b=BOSS_OF.get(id);
 if(b)BOSS_FITS[b.id].forEach(([name,recipe],i)=>out.push({key:`${b.id}-${i+1}`,name,recipe,pal:b.pal,tier:i+1,how:`Beat ${b.name} on ${BOSS_TIERS[i+1].name}`,open:(p.bossTiers?.[b.id]??-1)>=i+1}));
 if(HOME_IDS.includes(id)){const s=stats(p);for(const [key,name,recipe,how,test] of WARDROBE)out.push({key,name,recipe,pal:id==='amber'?['#ff5aa8','#2a0a28','#ffd23a','#ffffff']:['#3a8aff','#0a1430','#ffd23a','#ffffff'],tier:0,how,open:test(s)});}
 return out;}
const fitBy=(id,key)=>fitsOf(id).find(f=>f.key===key)||null;
const wornBy=id=>store.profile?.fits?.worn?.[id]||null;
const load=src=>new Promise((res,rej)=>{const i=new Image();if(/^https:/.test(src))i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=rej;i.src=src;});
// the wardrobe's own pictures are per person: assets/outfits/wr-party-amber.webp
const own=(id,key,mood)=>{if(key.startsWith('wr-'))key+='-'+id;const u=USER_PORTRAITS[mood==='normal'?'fit:'+key:'fit:'+key+':'+mood];return isRasterArt(u)?u:null;};
const listeners=new Set(),changed=id=>{for(const f of listeners)try{f(id);}catch(err){console.error(err);}};
// one dressed picture: {url, facts}; made once per character, outfit and mood
const MADE=new Map();
async function picture(id,f,mood='normal'){const k=id+'|'+f.key+'|'+mood;if(MADE.has(k))return MADE.get(k);const go=(async()=>{const art=own(id,f.key,mood)||(mood!=='normal'?own(id,f.key,'normal'):null),src=barePortraitURL(id,mood);
  if(art)return {url:art,facts:FIT_FACTS,room:FIT_ROOM};let img,fc=factsOf(id,src);if(isRasterArt(src))img=await load(src);else{const TN=require('src/toonHeads.js');if(!TN.hasToon(id))return null;img=TN.toonHead(id,mood);fc=TN.TOON_FACTS(id);}const r=require('src/outfitPaint.js').dress(img,fc,f.recipe,f.pal);return {url:r.canvas.toDataURL('image/webp',.93),facts:r.facts,room:r.room};})().catch(()=>null);MADE.set(k,go);return go;}
// put it on (null = back to normal). The normal face first, the other moods right after.
const turn=new Map();
async function wear(id,key){const n=(turn.get(id)||0)+1;turn.set(id,n);const f=key&&(typeof key==='object'?key:fitBy(id,key));if(!f){if(WORN.delete(id))changed(id);return false;}if(WORN.get(id)?.key===f.key)return true;
 const a=await picture(id,f);if(turn.get(id)!==n)return false;if(!a){return false;}const w={key:f.key,url:{normal:a.url},room:a.room};if(a.facts)FACTS.set(a.url,a.facts);WORN.set(id,w);changed(id);
 for(const m of portraitMoods(id,true)){await new Promise(r=>setTimeout(r,0));const q=await picture(id,f,m);if(turn.get(id)!==n)return false;if(q){if(q.facts)FACTS.set(q.url,q.facts);w.url[m]=q.url;}}changed(id);return true;}
function choose(id,key){const p=store.profile;p.fits||={worn:{},seen:[]};if(key)p.fits.worn[id]=key;else delete p.fits.worn[id];return wear(id,key);}
// the characters about to be on screen (picks, a loaded run): dress whoever has an outfit chosen that is still open
function dressCast(ids){return Promise.all([...new Set(ids.filter(Boolean))].map(id=>{const k=wornBy(id),f=k&&fitBy(id,k);return f?.open?wear(id,f):null;}));}
// opened since the last look: [{id, ...fit}] and remember them
function freshFits(p=store.profile){p.fits||={worn:{},seen:[]};const seen=new Set(p.fits.seen),out=[];for(const id of [...BOSS_OF.keys(),...HOME_IDS])for(const f of fitsOf(id,p))if(f.open){const k=HOME_IDS.includes(id)&&f.tier===0?f.key:id+':'+f.key;if(!seen.has(k)){seen.add(k);out.push({id,...f});}}p.fits.seen=[...seen];return out;}
// ---- versions of one person
const GROUP=new Map();{const by=new Map();for(const c of CHARACTERS){const b=c.name.split(' · ')[0];if(NOT_GROUPS.includes(b))continue;(by.get(b)||by.set(b,[]).get(b)).push(c.id);}for(const [name,ids] of by)if(ids.length>1&&ids.some(id=>CHARACTERS.find(c=>c.id===id).name.includes(' · '))){const g={key:ids[0],name,ids};for(const id of ids)GROUP.set(id,g);}}
const groupOf=id=>GROUP.get(id)||null;
const versionName=c=>c.name.includes(' · ')?c.name.split(' · ').slice(1).join(' · '):c.source;
// one tile per person: keeps the order, shows `prefer` (the picked version) when the group holds it
function collapse(ids,prefer=null){const seen=new Set(),out=[];for(const id of ids){const g=groupOf(id);if(!g){out.push(id);continue;}if(seen.has(g.key))continue;seen.add(g.key);out.push(prefer&&g.ids.includes(prefer)&&ids.includes(prefer)?prefer:id);}return out;}
// ---- the wardrobe strip (Character Select, Collection): versions of this person, then the outfits. Pictures are painted after it is on screen.
const {escapeHTML:e}=require('src/utils.js');
function stripHTML(id,{player=0,owned=()=>true,taken=null}={}){const {portraitHTML}=require('src/assets.js'),g=groupOf(id),fits=fitsOf(id),w=wornBy(id);if(!g&&!fits.length)return '';
 const V=!g?'':g.ids.map(v=>{const c=CHARACTERS.find(x=>x.id===v),ok=owned(v),no=taken&&characterIdentity(v)===characterIdentity(taken);return `<button class="fit-b${v===id?' on':''}${ok?'':' locked'}" ${ok&&!no?`data-action="choose-character" data-player="${player}" data-id="${e(v)}"`:`data-fit-how="${e(no?'Chosen by the other player':c.unlockHint||'Meet them on the board to unlock this version.')}"`}><span>${portraitHTML(v,'portrait')}</span><i>${e(ok?versionName(c):'???')}</i></button>`;}).join('');
 const F=!fits.length?'':`<button class="fit-b${w?'':' on'}" data-action="wear" data-id="${e(id)}" data-key=""><span data-fit-pic="${e(id)}|"></span><i>Classic</i></button>`+fits.map(f=>`<button class="fit-b${w===f.key&&f.open?' on':''}${f.open?'':' locked'}" ${f.open?`data-action="wear" data-id="${e(id)}" data-key="${e(f.key)}"`:`data-fit-how="${e(f.name+': '+f.how)}"`}><span data-fit-pic="${e(id)}|${e(f.key)}"></span><i>${e(f.name)}</i></button>`).join('');
 return `<div class="fit-strip" aria-label="Versions and outfits">${V}${V&&F?'<b class="fit-gap"></b>':''}${F}</div>`;}
let filling=0;
async function fillPics(){const n=++filling;for(const el of [...document.querySelectorAll('[data-fit-pic]:empty')]){if(n!==filling)return;const [id,key]=el.dataset.fitPic.split('|');let u=null;if(!key){u=barePortraitURL(id,'normal');if(!isRasterArt(u)&&require('src/toonHeads.js').hasToon(id))u=require('src/toonHeads.js').toonHead(id).toDataURL();}else{const f=fitBy(id,key),r=f&&await picture(id,f);u=r?.url;await new Promise(q=>setTimeout(q,0));}if(u&&el.isConnected&&!el.firstChild){const im=new Image();im.alt='';im.src=u;el.append(im);}}}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-fit-how]');if(b){ev.preventDefault();require('src/ui.js').toast('🔒 '+b.dataset.fitHow);}});
// two phones: tell the other one what my character wears, and dress theirs
function initOutfitNet(mine){const net=require('src/net.js'),send=()=>{if(net.netState().peer){const f={};for(const id of mine()){f[id]=(fitBy(id,wornBy(id))?.open&&wornBy(id))||'';}net.sendNet({k:'fits',f});}};
 net.onNet(ev=>{if(ev.t==='join'||ev.t==='welcome')setTimeout(send,300);if(ev.t==='msg'&&ev.d?.k==='fits'&&ev.d.f&&typeof ev.d.f==='object')for(const [id,k] of Object.entries(ev.d.f).slice(0,4)){if(mine().includes(id))continue;const f=k&&fitBy(id,String(k));wear(id,f||null);}});return send;}
const onDress=f=>{listeners.add(f);return ()=>listeners.delete(f);};
Object.assign(exports,{stats,fitsOf,fitBy,wornBy,picture,wear,choose,dressCast,freshFits,stripHTML,fillPics,initOutfitNet,groupOf,versionName,collapse,onDress,BOSS_OF});
