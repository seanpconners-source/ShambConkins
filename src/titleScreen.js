// Game title screens (ROADMAP R82, owner Dec 14: "every game has a title screen in 1P Arcade and stays there after a game").
// A 1-player Arcade game opens on its own title screen (key art, logo, best score, how to play, top 10) and comes back to it
// after a game with the result on it, so Play again is one tap and the Arcade is only one step away.
// Built on the normal dialog (#dialog, class sct-on) so the chat button, modals and the tests' button clicks work as before:
// the big buttons are the dialog's choices ('Start game' / 'Play alone' / 'Vs CPU' / 'Play again' / 'Back to the arcade');
// level chips, sheets and the sound switch are plain buttons that don't close it.
// Pictures: keyart:<slot> (1600x900) + keyart:<slot>-logo, optional keyart:<slot>-tall (1080x1920) for tall phones.
// Templates + the list of games still missing art: docs/art-for-gpt/TITLE-SCREENS.md (node tools/title-art-todo.mjs).
const {store}=require("src/state.js");
const {openDialog}=require("src/ui.js");
const {gameLogo,gameKeyArt,gameTile,portraitURL}=require("src/assets.js");
const {cachedTop,loadTop}=require("src/scores.js");
const {soloBest,soloSettings,setSolo,SOLO_LEVELS,SOLO_LEVEL_NAMES,soloAloneOK,soloCoop}=require("src/solo.js");
const {saveProfile}=require("src/profile.js");
const {sound}=require("src/audio.js");
const {escapeHTML:e}=require("src/utils.js");
const AC=()=>require("src/arcadeConsole.js");
const {modesOf}=require("src/data/gameModes.js");
const {lengthChips}=require("src/data/gameLength.js");

// Engines that open on their own title/menu screen (Seanic, SMB, Sean of a Gun, The Price Is Right guide, the Pool Hall...):
// our title screen is never shown for them (owner, Dec 20): Play starts straight on theirs, Exit goes back to the Arcade
// and a finished run shows the plain result card (gameLauncher). Their mode is picked on the Arcade hero.
const OWN_TITLE=new Set(['golfstory','redrumwords','boxoffice','movielink','lastcall','speeditup','liveforever','thunderrally','louderthanhell','megashamb','shambofpersia','midwest','broforce','sonic3','marioBros','sotn','sundown','boxing','chase','brawler','partyPrice','arcadegolf',
 'crappycrush','bricksQuest','doom','strands','pinball','minigolf','pool','bowling','headlaunch','hole','penalty','partySimon','blocks',
 'mancala','castlevania','stickdot']);
const ownTitle=g=>!!g&&OWN_TITLE.has(g.engine);

function hash(s){let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);}
const hueOf=g=>hash(g.arcadeAs||g.family||g.id)%360;
const fmt=n=>(Math.max(0,n|0)).toLocaleString();
const tallScreen=()=>typeof innerWidth==='number'&&innerHeight>innerWidth*1.15;

// Place the picture so its faces (KEY_BOX) stay in view: right of the text on wide screens, top part on tall ones.
function placeArt(img,box,wide){const root=img.closest('.sct-art');if(!root||!img.naturalWidth)return;const W=root.clientWidth,H=root.clientHeight,iw=img.naturalWidth,ih=img.naturalHeight;
 const s=Math.max(W/iw,H/ih),b=box||[.25,.15,.75,.7],cx=(b[0]+b[2])/2*iw*s,cy=(b[1]+b[3])/2*ih*s,tx=W*(wide?.64:.5),ty=H*(wide?.46:.44);
 const x=Math.min(0,Math.max(W-iw*s,tx-cx)),y=Math.min(0,Math.max(H-ih*s,ty-cy));
 img.style.width=iw*s+'px';img.style.height=ih*s+'px';img.style.transform=`translate(${x}px,${y}px)`;img.closest('.sct')?.classList.add('sct-ready');}

function topHTML(id){const top=cachedTop(id);if(!top)return '<p class="sct-dim">Loading the scoreboard…</p>';if(!top.length)return '<p class="sct-dim">No scores yet. Be the first on the board!</p>';
 return `<ol class="sct-top">${top.slice(0,10).map((r,i)=>`<li${i<3?` class="m${i+1}"`:''}><b>${i+1}</b><img alt="" src="${e(portraitURL(r.character||'sean','normal'))}"><span>${e(r.name||'?')}</span><em>${fmt(r.score)}</em></li>`).join('')}</ol>`;}

const sparks=n=>Array.from({length:n},(_,i)=>`<i style="--x:${(i*37%100)}%;--d:${(4+i*1.7%5).toFixed(1)}s;--w:${(i*0.61%3).toFixed(2)}s;--s:${(.5+i*.37%1).toFixed(2)}"></i>`).join('');

// opts: {game, players, mode:'pre'|'post', alone (current pick or null), canPick, kind, result, modeOK(id) = can this mode be played here}
// R81: a game with modes (src/data/gameModes.js) shows a chip per mode; a tap resolves {action:'mode',id}
// result (post): {title, score, cpu:[a,b]|null, coop, label, best:{score,level}, old, newBest, won, tier, unlocks, level}
// Resolves {action:'start'|'exit'|'mode', alone, id}
async function titleScreen(opts){
 const {game:g,players=[],mode='pre',result=null}=opts;const ms=modesOf(g.id),modeOK=opts.modeOK||(()=>true);let modePick=null;const profile=store.profile;
 const canPick=!!opts.canPick,cpuKind=opts.kind==='cpu',coop=soloCoop(g);let alone=opts.alone;
 const id=g.id,best=soloBest(profile,id);const level=()=>soloSettings(profile).level;
 const tall=tallScreen(),art=gameKeyArt(g,tall),logo=gameLogo(g),tile=gameTile(g),h=hueOf(g);
 const p=players[0]||{name:'You',character:'sean'},foe=players[1];
 const r=result,win=r&&(r.won||r.newBest),moodMe=r?(win?'win':'sad'):'normal';
 const cpuOn=()=>cpuKind&&!(canPick&&alone);
 const cast=`<div class="sct-cast${foe&&cpuOn()&&!coop?' vs':''}"><figure class="me"><img alt="" src="${e(portraitURL(p.character,moodMe))}"><figcaption>${e(p.name)}</figcaption></figure>${foe&&cpuKind?`<b class="sct-vs">${coop?'+':'VS'}</b><figure class="cpu"><img alt="" src="${e(portraitURL(foe.character,r?(coop?(win?'win':'sad'):(r.cpu&&r.cpu[1]>r.cpu[0]?'win':'sad')):'think'))}"><figcaption>${e(foe.name)}</figcaption></figure>`:''}</div>`;
 const levels=cpuKind?`<div class="sct-levels" role="group" aria-label="CPU level">${SOLO_LEVELS.map(l=>`<button type="button" data-sct-level="${l}" class="${l===level()?'on':''}">${SOLO_LEVEL_NAMES[l]}</button>`).join('')}</div>`:'';
 const bestTxt=best&&(best.score||best.level)?`<div class="sct-best"><small>YOUR BEST</small><b>${fmt(best.score)}</b>${best.level?`<small>${best.level} cleared</small>`:''}</div>`:'';
 const res=r?`<section class="sct-result${r.newBest?' nb':''}" aria-live="polite">${r.newBest&&r.score>0?`<div class="sct-burst" aria-hidden="true"></div><div class="sc-new-best" role="status"><span>🏆</span><b>NEW HIGH SCORE!</b><small>${r.old?.score?`beat ${fmt(r.old.score)}`:'your first score'}</small></div>`:''}
  <h3 class="sct-verdict">${e(r.title)}</h3>
  <div class="sct-score">${r.cpu?`<b data-count="${r.cpu[0]|0}">0</b><span>–</span><b data-count="${r.cpu[1]|0}">0</b>`:`<b data-count="${r.score|0}">0</b><small>${r.coop?'TEAM ':''}POINTS${r.level?` · ${r.level} CLEARED`:''}</small>`}</div>
  ${r.label?`<p class="sct-label">${e(r.label)}</p>`:''}${r.tier?`<p class="tier-cleared">${e(r.tier)}</p>`:''}
  <p class="sct-bestline">Best ${fmt(r.best?.score)}${r.best?.level?` · ${r.best.level} cleared`:''}${r.newBest&&r.old?.score?` (was ${fmt(r.old.score)})`:''}</p>
  ${r.unlocks?`<p class="sct-unlocks">New unlocks: ${e(r.unlocks)}</p>`:''}${r.practice?'<p class="practice-note">Practice · new characters join only in board play</p>':''}</section>`:'';
 const html=`<div class="sct" style="--h:${h}" data-sct-mode="${mode}">
  <div class="sct-bg" aria-hidden="true">${art?`<div class="sct-fill" style="background-image:url('${e(art.url)}')"></div><div class="sct-art${art.tall?' is-tall':''}"><img alt="" src="${e(art.url)}" decoding="async"></div>`:`<div class="sct-plain">${tile?`<img alt="" src="${e(tile)}">`:''}</div>`}<div class="sct-rays"></div><div class="sct-shade"></div><div class="sct-sparks">${sparks(14)}</div></div>
  <header class="sct-head"><button type="button" class="sct-x" data-sct-exit aria-label="Back to the arcade">‹ <span>ARCADE</span></button>${bestTxt}<button type="button" class="sct-snd${profile.settings.sound?' on':''}" data-sct-sound aria-label="Sound">${profile.settings.sound?'🔊':'🔇'}</button></header>
  <div class="sct-main">
   <div class="sct-logo">${logo?`<img alt="${e(g.title)}" src="${e(logo)}"><i class="sct-shine" style="-webkit-mask-image:url('${e(logo)}');mask-image:url('${e(logo)}')"></i>`:`<h1 class="sct-word">${e(g.title)}</h1>`}</div><p class="sct-src">${e(g.source||'')}</p>
   ${res}
   ${r?'':cast}
   ${ms?`<div class="sct-modes" role="group" aria-label="${e(ms.word)}"><small>${e(ms.word.toUpperCase())}</small><div>${ms.modes.map(m=>`<button type="button" data-sct-mode-id="${e(m.id)}" class="${m.id===g.id?'on':''}"${m.id!==g.id&&!modeOK(m.id)?' disabled':''}>${e(m.label)}</button>`).join('')}</div></div>`:''}${lengthChips(g.id,'sct-modes')}
   <div class="sct-opts">${canPick?`<p class="sct-pick">${cpuKind?coop?'Play on your own, or with a CPU teammate':'Play on your own for a personal best, or take on the CPU':''}</p>`:''}${levels}</div>
   <nav class="sct-links"><button type="button" data-sct-sheet="rules">How to play</button><button type="button" data-sct-sheet="top">Top 10</button></nav>
  </div>
  <div class="sct-sheet" hidden><div class="sct-sheet-card"><button type="button" class="sct-sheet-x" data-sct-close aria-label="Close">✕</button><div class="sct-sheet-body"></div></div></div>
 </div>`;
 const vsLabel=()=>`Vs CPU (${SOLO_LEVEL_NAMES[level()]})`;
 const choices=r?[{label:'Play again',value:'again',primary:true},...(canPick?[{label:alone?vsLabel():'Play alone',value:alone?'vscpu':'alone'}]:[]),{label:'Back to the arcade',value:'exit'}]
  :canPick?[{label:'Play alone',value:'alone',primary:alone!==false},{label:vsLabel(),value:'vscpu',primary:alone===false},{label:'Back to the arcade',value:'exit'}]
  :[{label:'Start game',value:'start',primary:true},{label:'Back to the arcade',value:'exit'}];
 const dlg=document.getElementById('dialog');
 const done=openDialog({title:g.title,html,choices,screen:'title'});
 const root=dlg.querySelector('.sct');dlg.style.setProperty('--h',h);
 // wire the screen
 const sheet=root.querySelector('.sct-sheet'),body=root.querySelector('.sct-sheet-body');
 const showSheet=k=>{sound('tap');body.innerHTML=k==='rules'?`<h3>How to play</h3><p class="sct-dur">${e((g.duration||'').toUpperCase())}</p><p>${e(g.rules||'')}</p>`:`<h3>Top 10 · ${e(g.title)}</h3>${topHTML(id)}`;sheet.hidden=false;requestAnimationFrame(()=>sheet.classList.add('in'));
  if(k==='top')loadTop(id).then(()=>{if(!sheet.hidden&&body.querySelector('.sct-top,.sct-dim'))body.innerHTML=`<h3>Top 10 · ${e(g.title)}</h3>${topHTML(id)}`;}).catch(()=>{if(!cachedTop(id))body.querySelector('.sct-dim')&&(body.querySelector('.sct-dim').textContent='The scoreboard is offline right now.');});};
 const hideSheet=()=>{sheet.classList.remove('in');setTimeout(()=>{sheet.hidden=true;},180);};
 const onClick=ev=>{const t=ev.target;
  const lv=t.closest('[data-sct-level]');if(lv){setSolo(profile,{level:lv.dataset.sctLevel});saveProfile(profile);sound('tap');root.querySelectorAll('[data-sct-level]').forEach(b=>b.classList.toggle('on',b===lv));dlg.querySelectorAll('.dialog-actions button .choice-copy').forEach(c=>{if(/^Vs CPU/.test(c.textContent))c.textContent=vsLabel();});return;}
  if(t.closest('[data-sct-sheet]')){showSheet(t.closest('[data-sct-sheet]').dataset.sctSheet);return;}
  if(t.closest('[data-sct-close]')||t===sheet){hideSheet();return;}
  if(t.closest('[data-sct-sound]')){profile.settings.sound=!profile.settings.sound;saveProfile(profile);const b=t.closest('[data-sct-sound]');b.classList.toggle('on',profile.settings.sound);b.textContent=profile.settings.sound?'🔊':'🔇';sound('tap');return;}
  const mb=t.closest('[data-sct-mode-id]');if(mb){if(mb.disabled||mb.dataset.sctModeId===g.id)return;sound('tap');modePick=mb.dataset.sctModeId;const i=choices.findIndex(c=>c.value==='exit');dlg.querySelector(`[data-dialog-choice="${i}"]`)?.click();return;}
  if(t.closest('[data-sct-exit]')){const i=choices.findIndex(c=>c.value==='exit');dlg.querySelector(`[data-dialog-choice="${i}"]`)?.click();}};
 root.addEventListener('click',onClick);
 const onKey=ev=>{if(!dlg.classList.contains('sct-on'))return;if(ev.key==='Escape'&&!sheet.hidden){ev.preventDefault();hideSheet();}};
 dlg.addEventListener('keydown',onKey,true);
 // picture placement + count-up
 const img=root.querySelector('.sct-art img');const box=art&&AC().KEY_BOX?.[art.slot];
 const acts=dlg.querySelector('.dialog-actions');
 const lg=root.querySelector('.sct-logo');
 const place=()=>{if(acts)root.style.setProperty('--actH',(acts.offsetHeight+28)+'px');if(lg){const T=['sct-t1','sct-t2','sct-tight'];root.classList.remove(...T);for(const c of T){if(lg.clientHeight>=60)break;root.classList.add(c);}}if(img)placeArt(img,art.tall?null:box,!tall&&innerWidth>innerHeight*1.15);};
 place();lg?.querySelector('img')?.addEventListener('load',place,{once:true});if(img){if(!(img.complete&&img.naturalWidth))img.addEventListener('load',place,{once:true});}else root.classList.add('sct-ready');
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(place):null;ro?.observe(root);
 if(r){const nums=[...root.querySelectorAll('[data-count]')],t0=performance.now(),D=Math.min(1600,500+Math.log10(1+Math.max(...nums.map(n=>+n.dataset.count)))*220);
  const tick=now=>{const k=Math.min(1,(now-t0-350)/D),q=k<0?0:1-Math.pow(1-k,3);nums.forEach(n=>{n.textContent=fmt(Math.round(+n.dataset.count*q));});if(k<1&&root.isConnected)requestAnimationFrame(tick);};requestAnimationFrame(tick);
  sound(win?'win':'lose');}
 else sound('start');
 if(cachedTop(id)==null)loadTop(id).catch(()=>{});
 const v=await done;
 ro?.disconnect();dlg.removeEventListener('keydown',onKey,true);dlg.classList.remove('sct-on');dlg.style.removeProperty('--h');
 if(modePick)return {action:'mode',id:modePick,alone};
 if(v==='alone'||v==='vscpu'){alone=v==='alone';try{localStorage.setItem('sc-alone-'+g.id,alone?'alone':'cpu');}catch{}return {action:'start',alone};}
 if(v==='start'||v==='again')return {action:'start',alone};
 return {action:'exit',alone};
}

Object.assign(exports,{titleScreen,ownTitle,OWN_TITLE});
