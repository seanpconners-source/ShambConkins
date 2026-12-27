// The SONGS page of an act game with a song book (src/songFiles.js): every slot with its songs. Tap a song = hear it, and it's the one this
// phone plays there from now on; "+ This phone" tries a file from the phone (stays there); with dev mode on, a link to the slot's GitHub folder.
const {Audio}=require("src/gameAudio.js");
const {store}=require("src/state.js");
const CSS=`.sg-page{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;background:linear-gradient(#0a0508f2,#050308fa);color:#f6ece0;font-family:"SC Nunito",system-ui,sans-serif;text-align:left}
.sg-page *{box-sizing:border-box}
.sg-head{padding:max(8px,var(--sa-t,0px)) calc(136px + var(--sa-r,0px)) 8px calc(14px + var(--sa-l,0px));align-content:center;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:center;border-bottom:2px solid #ff5a1a88;min-height:calc(max(4px,var(--sa-t,0px)) + 48px)}/* Pause and Exit fit inside it, below a camera strip too */
.sg-head h2{margin:0;font:400 28px/1 "SC Bangers",Impact,sans-serif;color:#ffb02a;letter-spacing:1px}
.sg-head small{font-size:12px;color:#d8c4b0}
.sg-list{flex:1;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:10px calc(12px + var(--sa-r,0px)) 10px calc(12px + var(--sa-l,0px));display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));align-content:start}
.sg-slot{background:#1a1014;border:1px solid #4a2a22;border-radius:12px;padding:9px 10px;display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:6px;align-content:start}/* minmax(0: a long song name may not push the card's buttons out of it */
.sg-slot.boss{border-color:#7a2418}
.sg-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.sg-top div{flex:1 1 110px;min-width:0}.sg-top nav{display:flex;gap:8px;flex:0 1 auto;margin:0}@media(max-width:400px){.sg-top nav{flex:1 1 100%}.sg-top nav>*{flex:1;text-align:center}}.sg-top b{display:block;font-size:16px;line-height:1.15}.sg-top i{font-style:normal;font-size:12px;color:#ffb89a}
.sg-page button,.sg-git{min-height:0;border:0;border-radius:10px;font:800 14px/1.2 "SC Nunito",system-ui,sans-serif;color:#f6ece0;background:#33201f;padding:9px 11px;cursor:pointer;text-decoration:none;white-space:nowrap;touch-action:manipulation;margin:0;box-shadow:none;text-transform:none;letter-spacing:0}

.sg-page button:focus-visible,.sg-git:focus-visible{outline:2px solid #fff}
.sg-line{display:flex;gap:6px;min-width:0}.sg-page [data-rm]{flex:0 0 48px;min-height:44px;padding:0;font-size:18px;background:#5a1e18;color:#ffd9cc}
.sg-page .sg-song{flex:1;min-width:0;display:flex;align-items:center;gap:9px;text-align:left;background:#241619;border:1.5px solid #3d2624;white-space:normal}
.sg-song span{flex:0 0 18px;text-align:center;color:#ffb02a}.sg-song b{flex:1;min-width:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow-wrap:anywhere;font-weight:700}.sg-song small{display:block;font-size:11.5px;font-weight:700;line-height:1.25;color:#c9b3a2}.sg-song u{flex:1;min-width:0;display:block;text-decoration:none}
.sg-page .sg-song.on{border-color:#ffb02a;background:#3a2414}.sg-song.on b{color:#ffd98a}
.sg-note{font-size:12.5px;color:#d8c4b0;line-height:1.35}
.sg-foot{padding:8px 12px calc(10px + env(safe-area-inset-bottom));display:flex;gap:56px;justify-content:center;border-top:1px solid #4a2a22}/* the full-screen button sits in the middle of the lower edge */
.sg-foot button{flex:0 1 190px}.sg-foot button:only-child{margin:0 0 30px}
.sg-page .sg-done{background:linear-gradient(#ffd45a,#f09a16);color:#2a1205;font-size:18px;padding:11px 10px}`;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FROM={phone:'this phone',github:'GitHub',app:'in the game'};
function songPage(G,def,draw){const s=G.s,B=G.book,root=document.createElement('div');root.className='sg-page';let close=()=>root.remove();G.music(null);
 return G.play({pad:false,draw,start(){const scene=this;let hear=null,busyId='',n=0,note='',noteAt='';const dev=!!store.profile?.settings.devMode;
  const hush=()=>{n++;busyId='';const h=hear;hear=null;if(h){try{h.au.pause();h.au.removeAttribute('src');}catch{}}};
  const ago=()=>{const m=Math.round((Date.now()-B.at)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago';};
  const status=()=>!B.live?'Songs built into this copy of the game':B.asking?'Looking for new songs…':B.error?'Couldn\'t look for new songs: '+B.error:B.at?'Checked for new songs '+ago():'';
  const slot=q=>{const L=B.songs(q.f),v=B.pick(q.f),turns=!v&&L.length>1,own=L.length&&v!=='tune',alt=q.boss&&q.f!==def.anyBoss&&!L.length&&v!=='tune'&&B.songs(def.anyBoss).length&&B.pick(def.anyBoss)!=='tune';
   const line=(id,name,from,on,rm)=>{const st=hear?.id===q.f+id?'❚❚':busyId===q.f+id?'…':'▶';return `<div class="sg-line"><button type="button" class="sg-song${on?' on':''}" data-slot="${q.f}" data-id="${esc(id)}" aria-pressed="${!!on}"><span>${id==='tune'?'♪':st}</span><u><b>${esc(name)}</b>${from?`<small>${from}</small>`:''}</u></button>${rm?`<button type="button" data-rm="${esc(id)}" aria-label="Remove ${esc(name)}">✕</button>`:''}</div>`;};
   return `<section class="sg-slot${q.boss?' boss':''}"><div class="sg-top"><div><b>${esc(q.name)}</b><i>${esc(q.tag)}</i></div><nav>${dev?`<a class="sg-git" href="${esc(B.uploadLink(q.f))}" target="_blank" rel="noopener">+ GitHub</a>`:''}<button type="button" data-add="${q.f}">+ This phone</button></nav></div>${noteAt===q.f?`<div class="sg-note">${esc(note)}</div>`:''}${L.map(e=>line(e.id,e.name,FROM[e.from],turns||v===e.id||own&&L.length===1,e.from==='phone')).join('')}${line('tune',q.f===def.win?'No music':'Built-in tune',alt?`plays “${esc(def.slots.find(e=>e.f===def.anyBoss).name)}”`:'',!own&&!alt,false)}${turns?'<div class="sg-note">These take turns. Tap one to hear only that one here.</div>':v&&v!=='tune'&&L.length>1?`<div class="sg-line"><button type="button" data-turns="${q.f}">Let all ${L.length} take turns</button></div>`:''}${dev&&q.film?`<div class="sg-note">Film: ${esc(q.film)}. Look for: ${esc(q.like)}.</div>`:''}</section>`;};
  const list=document.createElement('div');list.className='sg-list';root.innerHTML=`<style>${CSS}</style><div class="sg-head"><h2>SONGS</h2><small role="status"></small></div>`;root.append(list);
  // one file picker for all slots, outside the list: the list may be drawn anew while the picker is open, and the song must still arrive
  const file=document.createElement('input');Object.assign(file,{type:'file',accept:'audio/*,.mp3,.m4a,.ogg,.wav,.flac',multiple:true,hidden:true});root.append(file);
  const foot=document.createElement('div');foot.className='sg-foot';foot.innerHTML=`${B.live?'<button type="button" data-look>Look again</button>':''}<button type="button" class="sg-done" data-done>DONE</button>`;root.append(foot);
  const paint=()=>{if(!root.isConnected)return;const y=list.scrollTop,f=document.activeElement?.dataset?.id,fs=document.activeElement?.dataset?.slot;root.querySelector('.sg-head small').textContent=status();list.innerHTML=def.slots.map(slot).join('');list.scrollTop=y;if(f)[...list.querySelectorAll('[data-id]')].find(e=>e.dataset.id===f&&e.dataset.slot===fs)?.focus({preventScroll:true});};
  const play=async(f,id)=>{const key=f+id,same=hear?.id===key||busyId===key;hush();if(same||id==='tune'){paint();return;}const q=B.songs(f).find(e=>e.id===id);if(!q)return;const me=n;busyId=key;noteAt='';paint();
   try{const r=await B.file(q);if(me!==n||!s.alive||!root.isConnected)return;const au=new Audio(r.url,{stream:true});au.volume=r.g;au.currentTime=r.a||0;busyId='';hear={id:key,au};au.addEventListener('ended',()=>{if(hear?.au===au){hear=null;paint();}});au.addEventListener('error',()=>{if(hear?.au!==au)return;hear=null;note='This phone can\'t play that file.';noteAt=f;paint();});await au.play();if(!store.profile?.settings.music){note='Music is off in Settings, so the game itself stays quiet.';noteAt=f;}}
   catch(e){if(me===n){busyId='';note='Couldn\'t get that song: '+(e?.message||'no connection')+'.';noteAt=f;}}paint();};
  s.on(root,'click',ev=>{const b=ev.target.closest('button');if(!b)return;G.sfx.play('tick',{v:.4});if('done'in b.dataset){scene.end();return;}if('look'in b.dataset){void B.refresh(true);paint();return;}if(b.dataset.add){file.dataset.f=b.dataset.add;file.value='';file.click();return;}if(b.dataset.turns){hush();B.setPick(b.dataset.turns,'');return;}
   if(b.dataset.rm){hush();void B.remove(b.dataset.rm);return;}if(b.dataset.id){const f=b.dataset.slot,id=b.dataset.id,L=B.songs(f),was=hear?.id===f+id;if(!was&&(id==='tune'?L.length:L.length>1||B.pick(f)))B.setPick(f,id);void play(f,id);}});
  s.on(root,'change',async ev=>{if(ev.target!==file)return;const f=file.dataset.f,files=[...(file.files||[])];if(!f||!files.length)return;hush();noteAt=f;note='Listening to it once…';paint();let id='',odd='';for(const file of files)try{id=await B.add(f,file);}catch(e){odd=`${file.name}: ${e?.message||'that did not work'}.`;}
   note=odd;noteAt=odd?f:'';paint();if(id){await play(f,id);if(odd){note=odd;noteAt=f;paint();}}});
  const off=B.on(paint);close=()=>{off();hush();root.remove();};s.cleanup(()=>close());G.c.parentElement.append(root);paint();void B.open().then(()=>{if(B.live){void B.refresh();paint();}});}}).finally(()=>close());}
Object.assign(exports,{songPage});
