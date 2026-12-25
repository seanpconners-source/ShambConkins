// Pokémon · Link Battle (id pokemon-link-battle): the two players fight each other with teams from their own rosters, Gen 1 rules, on the ShambBoy
// (pkmn/pkmnBattle.js, link mode). Everybody is level 50. Ways to play:
//  - one phone: pick teams one after the other, then secret picks each turn ("look away!"); one phone each online: both pick at the same time and each
//    phone shows its own team at the bottom. Moves: {fmt} (player 1's phone), {team:[ids]}, then per decision {n, a: action, hp:[seat 0, seat 1]}.
//  - alone (Arcade): THE TOWER, trainer after trainer, harder every floor, every third one is a leader who joins you. Best streak: sc-link-v1.
//  - board: three against three, teams filled in for you (your Pokémon team first), change them or press FIGHT.
// The team page is plain HTML (search, types, details); the battle runs in the Game Boy overlay. A link battle ends with a winner or a forfeit (RUN).
const {store}=require('src/state.js');
const {CHARACTERS,character,characterIdentity}=require('src/characters.js');
const {availableCharacters}=require('src/profile.js');
const {portraitURL,portraitFallbackURL}=require('src/assets.js');
const {escapeHTML:e,shuffle,seededRandom}=require('src/utils.js');
const {isCpu,cpuSkill}=require('src/engines/cpuKit.js');
const {soloProgress,soloFinish}=require('src/solo.js');
const {quoteOf}=require('src/data/characterQuotes.js');
const D=require('src/pkmn/pkmnData.js');
const B=require('src/pkmn/pkmnBattle.js');
const AU=require('src/pkmn/pkmnAudio.js');
const LV=50,COL={NORMAL:'#a8a090',FIRE:'#f0783a',WATER:'#4a90f0',GRASS:'#5ab84a',ELECTRIC:'#f0c020',ICE:'#6ad0e0',FIGHTING:'#c8463a',POISON:'#a850b8',GROUND:'#c8a050',FLYING:'#8a9af0',PSYCHIC:'#f05a90',BUG:'#a0b020',ROCK:'#b09a50',GHOST:'#7058a0',DRAGON:'#6a48f0'};
const FORMATS=[['QUICK DUEL',1,'One each. Over in a minute.'],['THREE ON THREE',3,'The classic link match.'],['FULL TEAMS',6,'Six against six, the whole evening.']];
const LOSE=['Ugh! I should have trained harder!','You’re the real deal!','That was NOT in the script!','Fine. FINE. Good match.','My team needs a nap and a snack.'],WIN=['Better luck next time!','Read it and weep!','That’s how it’s done!','Back to the tall grass with you!'];
const load=()=>{try{const v=JSON.parse(localStorage.getItem('sc-link-v1')||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}},save=v=>{try{localStorage.setItem('sc-link-v1',JSON.stringify(v));}catch{}};
const css=`.lk{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:calc(56px + var(--sa-t,0px)) 12px 12px;background:radial-gradient(circle at 50% 0,#3a2a6a,#150f2c 70%);color:#fff;font-family:"SC Nunito",system-ui,sans-serif;overflow:hidden;touch-action:pan-y}
.lk h2{font:400 clamp(24px,6vw,40px)/1 "SC Bangers",Impact,sans-serif;letter-spacing:.03em;color:#ffd23f;margin:0;text-shadow:0 3px 0 #0006}.lk p{margin:0;color:#d4ccf0;font-weight:700;font-size:14px}
.lk-slots{display:flex;gap:7px;flex-wrap:wrap}.lk-slot{width:58px;height:58px;border-radius:14px;border:2px dashed #ffffff55;background:#0004;padding:0;display:grid;place-items:center;overflow:hidden;color:#fff9;font-weight:900}.lk-slot.on{border:2px solid #ffd23f;background:#fff1}.lk-slot.lead{box-shadow:0 0 0 3px #ff5a8a}.lk img{width:100%;height:100%;object-fit:contain;pointer-events:none}
.lk-info{min-height:74px;border-radius:14px;background:#0006;padding:8px 12px;display:grid;gap:3px;font-size:13px;font-weight:700}.lk-info b{font-size:16px}.lk-t{display:inline-block;border-radius:6px;padding:1px 7px;font-size:11px;font-weight:900;color:#14101f;margin-right:4px}.lk-m{color:#cfc6f0}
.lk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.lk input,.lk select{min-height:44px;border-radius:12px;border:2px solid #ffffff33;background:#0006;color:#fff;font:700 16px "SC Nunito",system-ui;padding:0 12px;min-width:0}.lk input{flex:1 1 130px}
.lk .lk-b{min-height:48px;border-radius:14px;border:0;padding:0 16px;font:400 20px/1 "SC Bangers",Impact,sans-serif;letter-spacing:.03em;background:#fff2;color:#fff}.lk .lk-b.go{background:linear-gradient(#ffdf6a,#f0a81a);color:#2a1402;flex:1 1 120px}.lk .lk-b:disabled{opacity:.4}
.lk-grid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;align-content:start;padding-bottom:20px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.lk-c{position:relative;border-radius:14px;border:2px solid #ffffff22;background:linear-gradient(#ffffff14,#0004);height:112px;padding:4px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;overflow:hidden}.lk-c.on{border-color:#ffd23f;background:#ffd23f22}.lk-c span{width:66px;height:66px;flex:none}.lk-c i{font:800 11px/1.1 "SC Nunito",system-ui;text-align:center;max-height:24px;overflow:hidden}.lk-c u{position:absolute;left:0;right:0;bottom:0;height:5px;text-decoration:none}
.lk-f{display:grid;gap:12px;margin:auto;width:min(94%,520px)}.lk-f button{border-radius:18px;border:3px solid #ffd23f;background:linear-gradient(#4a2a8a,#2a1658);color:#fff;padding:14px 18px;text-align:left}.lk-f b{display:block;font:400 28px/1 "SC Bangers",Impact,sans-serif;color:#ffd23f}
@media (orientation:landscape) and (max-height:520px){.lk{padding-top:10px;padding-right:150px;display:grid;grid-template-columns:minmax(220px,38%) 1fr;grid-template-rows:auto auto auto 1fr;column-gap:12px}.lk-grid{grid-column:2;grid-row:1/6}.lk-slot{width:46px;height:46px}.lk-f{grid-column:1/3;grid-row:1/6;grid-template-columns:repeat(3,1fr)}}`;
const usable=id=>CHARACTERS.some(c=>c.id===id);
function rosterOf(s,i){const own=s.players[i].owner,ids=availableCharacters(store.profile,own).filter(usable);const me=s.players[i].character;return [...new Set([me,...ids])].filter(usable);}
// a small roster gets rental fighters to choose from (the same ones all match)
function poolOf(s,i){const own=rosterOf(s,i),have=new Set(own.map(characterIdentity)),need=18-own.length;return {own:new Set(own),list:need>0?[...own,...shuffle(CHARACTERS.filter(c=>!c.unlockBy&&!have.has(characterIdentity(c.id))).map(c=>c.id),seededRandom(s.seed+':rent:'+i)).slice(0,need)]:own};}
function fill(ids,pool,n,rnd){const out=[],seen=new Set();for(const id of [...ids,...shuffle(pool,rnd)]){const k=characterIdentity(id);if(!usable(id)||seen.has(k))continue;seen.add(k);out.push(id);if(out.length>=n)break;}for(const id of shuffle(CHARACTERS.filter(c=>!c.unlockBy).map(c=>c.id),rnd)){if(out.length>=n)break;const k=characterIdentity(id);if(!seen.has(k)){seen.add(k);out.push(id);}}return out;}
const pic=id=>`<img alt="" loading="lazy" decoding="async" src="${e(portraitURL(id,'normal')||portraitFallbackURL(id))}" data-fb="${e(id)}">`,badge=t=>`<span class="lk-t" style="background:${COL[t]||'#ccc'}">${t}</span>`;
function info(id){const sp=D.speciesFor(id),st=D.statsAt(id,LV);return `<div><b>${e(character(id).name)}</b> ${sp.types.map(badge).join('')}<span class="lk-m">${e(sp.ability)}</span></div><div class="lk-m">HP ${st.hp} · ATK ${st.atk} · DEF ${st.def} · SPC ${st.spc} · SPD ${st.spd}</div><div>${D.movesAt(id,LV).map(m=>{const q=D.move(m);return `<span class="lk-t" style="background:${COL[q.type]||'#ccc'}">${e(m)}${q.power?' '+q.power:''}</span>`;}).join('')}</div>`;}
// the team page: resolves to the ids, first one leads
function pickTeam(s,i,n,start){return new Promise(resolve=>{const {own,list:pool}=poolOf(s,i);let team=start.slice(0,n),q='',type='',shown=60,look=team[0];
 s.body.innerHTML=`<style>${css}</style><div class="lk" data-pick="${i}"><div><h2>${e(s.players[i].name.toUpperCase())}, PICK ${n===1?'YOUR FIGHTER':n+' FIGHTERS'}</h2><p>${own.size<pool.length?'Your roster plus some rentals.':'From your own roster.'} Everybody fights at level ${LV}. ${n>1?'The first one leads.':''}</p></div><div class="lk-slots"></div><div class="lk-info"></div><div class="lk-row"><input type="search" placeholder="Search ${pool.length} characters" aria-label="Search"><select aria-label="Type"><option value="">All types</option>${Object.keys(COL).map(t=>`<option>${t}</option>`).join('')}</select><button class="lk-b" data-x="rnd">RANDOM</button><button class="lk-b go" data-x="go">FIGHT!</button></div><div class="lk-grid"></div></div>`;
 const $=c=>s.body.querySelector(c),grid=$('.lk-grid'),list=()=>pool.filter(id=>{const c=character(id);return (!q||(c.name+' '+c.source).toLowerCase().includes(q))&&(!type||D.speciesFor(id).types.includes(type));});
 const slots=()=>{$('.lk-slots').innerHTML=Array.from({length:n},(_,k)=>`<button class="lk-slot ${team[k]?'on':''} ${k?'':'lead'}" data-s="${k}">${team[k]?pic(team[k]):k+1}</button>`).join('');$('.lk-info').innerHTML=look?info(look):'<p>Tap somebody to see their moves.</p>';$('[data-x=go]').disabled=team.length<n;grid.querySelectorAll('.lk-c').forEach(b=>b.classList.toggle('on',team.includes(b.dataset.c)));};
 const cards=()=>{const L=list();grid.innerHTML=L.slice(0,shown).map(id=>`<button class="lk-c" data-c="${e(id)}"><span>${pic(id)}</span><i>${e(character(id).name)}${own.has(id)?'':' (rental)'}</i><u style="background:linear-gradient(90deg,${D.speciesFor(id).types.map(t=>COL[t]||'#ccc').concat(COL[D.speciesFor(id).types[0]]).slice(0,2).map((c,k)=>`${c} ${k*50}%,${c} ${k*50+50}%`).join(',')})"></u></button>`).join('')||'<p>Nobody by that name yet.</p>';slots();};
 s.on(grid,'scroll',()=>{if(grid.scrollTop+grid.clientHeight>grid.scrollHeight-400&&shown<list().length){shown+=60;const y=grid.scrollTop;cards();grid.scrollTop=y;}});
 s.on(s.body,'error',ev=>{const im=ev.target;if(im?.dataset?.fb){im.src=portraitFallbackURL(im.dataset.fb);delete im.dataset.fb;}},true);
 s.on($('input'),'input',ev=>{q=ev.target.value.trim().toLowerCase();shown=60;cards();grid.scrollTop=0;});s.on($('select'),'change',ev=>{type=ev.target.value;shown=60;cards();grid.scrollTop=0;});
 s.on($('.lk'),'click',ev=>{const b=ev.target.closest('button');if(!b)return;AU.sfx('press');
  if(b.dataset.c){const id=b.dataset.c,k=team.findIndex(x=>characterIdentity(x)===characterIdentity(id));look=id;if(k>=0)team.splice(k,1);else if(team.length<n)team.push(id);else team[n-1]=id;slots();}
  else if(b.dataset.s){const k=+b.dataset.s;if(team[k]){if(look===team[k]&&k>0){team.unshift(...team.splice(k,1));}look=team[k];slots();}}
  else if(b.dataset.x==='rnd'){team=fill([],pool,n,Math.random);look=team[0];slots();}
  else if(b.dataset.x==='go'&&team.length>=n){done(team.slice(0,n));}});
 const done=v=>{const L=load();L.teams={...(L.teams||{}),[s.players[i].owner]:v};save(L);if(s.debug)s.debug.go=null;resolve(v);};
 s.debug={...(s.debug||{}),go:()=>{if(team.length<n)team=fill(team,pool,n,Math.random);done(team.slice(0,n));},phase:'team',team:()=>team};cards();});}
function pickFormat(s){return new Promise(resolve=>{s.body.innerHTML=`<style>${css}</style><div class="lk"><div class="lk-f"><h2 style="grid-column:1/-1">LINK BATTLE</h2>${FORMATS.map(([t,n,x])=>`<button data-n="${n}"><b>${t}</b><span>${x}</span></button>`).join('')}</div></div>`;s.on(s.body.querySelector('.lk-f'),'click',ev=>{const b=ev.target.closest('[data-n]');if(b){AU.sfx('press');resolve(+b.dataset.n);}});s.debug={...(s.debug||{}),go:()=>resolve(+(s.debug.n||1)),phase:'format'};});}
const wait=(s,text)=>{s.body.innerHTML=`<style>${css}</style><div class="lk"><div class="lk-f"><h2>${e(text)}</h2></div></div>`;if(s.debug)s.debug.go=null;};
// test bots drive the Game Boy menus: FIGHT, a random move with PP, the first one standing
const auto=menu=>menu.kind==='main'?0:menu.kind==='fight'?(()=>{const ok=menu.moves.map((m,i)=>i).filter(i=>D.ppLeft(menu.battler.mon,menu.moves[i])>0);return ok.length?ok[Math.floor(Math.random()*ok.length)]:0;})():menu.kind==='party'?Math.max(0,menu.list.findIndex((m,i)=>m.hp>0&&i!==menu.busy)):menu.kind==='yesno'?1:0;
async function match(s,{me=0,teams,names,chars,rnd,net=null,cpu=-1,skill=.7,gym=false,lines={}}){
 const mk=ids=>ids.map(id=>D.makeMon(id,LV)),up=n=>n.toUpperCase().slice(0,16),NM=names.map(up);let n=0;
 const decide=async(kind,seats,ui)=>{const out=[null,null],k=n++;
  if(net){let hp=ui.hp();if(seats.includes(me)){out[me]=kind==='move'?await ui.move(me):{k:'s',i:await ui.mon(me)};if(!out[me])return null;net.send({n:k,a:out[me],hp});}
   if(seats.includes(1-me)){let dots=0;const say=()=>ui.text([`Waiting for`,`${NM[1-me]}${'.'.repeat(1+dots++%3)}`]);say();const id=setInterval(say,500);const m=await net.next();clearInterval(id);if(!m||!m.a)return null;out[1-me]=m.a;
    // the two phones play the same battle from one seed; should they ever disagree about the health, seat 0's phone is right
    if(me===1&&m.hp&&(m.hp[0]!==hp[0]||m.hp[1]!==hp[1])){console.warn('link battle: health differed',m.hp,hp);ui.fix(m.hp);}}
   return out;}
  const people=seats.filter(q=>q!==cpu);for(const q of people){if(cpu<0&&seats.length>1)await ui.say(`${NM[q]}, it’s your pick! ${NM[1-q]}, look away!`,{hold:true});else if(cpu<0)await ui.say(`${NM[q]}, choose!`,{auto:true,pause:20});out[q]=kind==='move'?await ui.move(q):{k:'s',i:await ui.mon(q)};if(!out[q])return null;ui.clear();}
  if(cpu>=0&&seats.includes(cpu))out[cpu]=ui.brain(cpu,kind,skill);return out;};
 wait(s,'LINK CABLE CONNECTED');
 const r=await B.battle({mode:gym?'gym':'trainer',player:{name:names[me],character:chars[me],team:mk(teams[me]),bag:{}},foe:{label:NM[1-me],character:chars[1-me],team:mk(teams[1-me]),lose:lines.lose,win:lines.win},random:rnd,link:{me,names:NM,net:!!net,decide}});
 if(B.isOpen()){await B.say(r.outcome==='win'?`${NM[me]} wins the link match!`:r.outcome==='lose'?`${NM[1-me]} wins the link match!`:'A draw!',{auto:true,pause:50});}
 B.closeGB();return r;}
// ---- alone: the Tower
async function tower(s){const me=s.players[0],rnd=Math.random,L=load();let floor=0,score=0,team=fill((L.teams?.[me.owner]||[]),poolOf(s,0).list,3,rnd);const sk=cpuSkill(s);
 const locked=(()=>{try{return require('src/engines/act/campaign.js').lockedCast(s,16);}catch{return [];}})();s.gameRecruits=s.gameRecruits||[[],[]];
 team=await pickTeam(s,0,3,team);
 while(s.alive){const lead=(floor+1)%3===0,pool=CHARACTERS.filter(c=>!c.unlockBy&&characterIdentity(c.id)!==characterIdentity(me.character)),boss=lead&&locked.length?locked.shift():pool[Math.floor(rnd()*pool.length)].id,src=character(boss).source,mates=shuffle(pool.filter(c=>c.source===src&&c.id!==boss).map(c=>c.id),rnd).slice(0,2),foes=fill([...mates],pool.map(c=>c.id),2,rnd).slice(0,2).concat(boss);
  const label=(lead?'LEADER ':D.trainerClassFor(boss)+' ')+D.speciesFor(boss).name;soloProgress(s,score,floor,`floor ${floor+1}`);
  await B.gbMessages([`FLOOR ${floor+1} OF THE TOWER!`,`${label}: ${quoteOf(boss)||'Our eyes met! That means we battle!'}`],{keepOpen:true,song:'spotted'});if(!s.alive)return;
  const r=await match(s,{teams:[team,foes],names:[me.name,label],chars:[me.character,boss],rnd,cpu:1,skill:Math.min(1,.25+sk*.5+floor*.05),gym:lead,lines:{lose:LOSE[floor%LOSE.length],win:WIN[floor%WIN.length]}});if(!s.alive)return;
  if(r.outcome!=='win'){const V=load();V.best=Math.max(V.best||0,floor);save(V);return soloFinish(s,score,floor,`${floor} floor${floor===1?'':'s'} up the Tower`,floor>0);}
  floor++;score+=500+floor*100+(lead?500:0);if(lead&&!s.gameRecruits[0].includes(boss)){s.gameRecruits[0].push(boss);}
  soloProgress(s,score,floor,`${floor} floors`);const go=await between(s,floor,score,lead?character(boss).name:null,Math.max(load().best||0,floor));if(!s.alive)return;if(go==='end'){const V=load();V.best=Math.max(V.best||0,floor);save(V);return soloFinish(s,score,floor,`${floor} floors up the Tower`,true);}if(go==='team')team=await pickTeam(s,0,3,team);}}
function between(s,floor,score,joined,best){return new Promise(resolve=>{s.body.innerHTML=`<style>${css}</style><div class="lk"><div class="lk-f"><h2 style="grid-column:1/-1">FLOOR ${floor} CLEARED!</h2><p style="grid-column:1/-1">${score.toLocaleString('en-US')} points · best climb: floor ${best}${joined?`<br><b style="font-size:20px">${e(joined)} will join your roster!</b>`:''}</p><button data-g="next"><b>NEXT FLOOR</b><span>Your team is healed. The next trainer is better.</span></button><button data-g="team"><b>CHANGE TEAM</b><span>Then up you go.</span></button><button data-g="end"><b>GO HOME</b><span>Keep the points.</span></button></div></div>`;s.on(s.body.querySelector('.lk-f'),'click',ev=>{const b=ev.target.closest('[data-g]');if(b){AU.sfx('press');resolve(b.dataset.g);}});s.debug={...(s.debug||{}),go:()=>resolve('next'),phase:'between'};});}
async function linkBattle(s){s.body.classList.add('link-body');s.bleed?.(true);s.ownHud?.(true,true);s.debug={fast(on=true){B.setAutoPilot(on?auto:null);B.setTestSpeed(on?12:1);},get phase(){return 'start';}};s.cleanup(()=>{B.setAutoPilot(null);B.setTestSpeed(1);B.closeGB();});try{AU.preload?.();}catch{}
 // the online test's bot: press the page's own button, or let the Game Boy play itself
 const bot=()=>{if(!s.debug._f){s.debug._f=1;B.setAutoPilot(auto);B.setTestSpeed(8);}if(typeof s.debug.go==='function'){const g=s.debug.go;g();return s.debug.phase;}return B.isOpen()?'battle':null;};const D0=s.debug;let cur=D0;Object.defineProperty(s,'debug',{configurable:true,get:()=>cur,set:v=>{cur=v;if(v)v.bot=bot;}});cur.bot=bot;
 const cpu=isCpu(s),net=s.online||null,board=s.origin==='board'||!!s.solo?.board;
 if(s.solo&&!cpu&&!net)return tower(s);
 const names=s.players.map(p=>p.name),chars=s.players.map(p=>p.character),rs=k=>seededRandom(s.seed+':link:'+k);let n=3;
 if(!board){if(!net)n=await pickFormat(s);else if(net.me===0){n=await pickFormat(s);net.send({fmt:n});}else{wait(s,names[0].toUpperCase()+' PICKS THE FORMAT');const m=await net.next();if(!m)return;n=[1,3,6].includes(m.fmt)?m.fmt:3;}}
 if(!s.alive)return;const first=i=>{const run=store.run?.players?.find(p=>p.owner===s.players[i].owner),caught=board?(run?.pkmn?.team||[]).map(m=>m.id):load().teams?.[s.players[i].owner]||[];return fill([...(board?[chars[i]]:[]),...caught],poolOf(s,i).list,n,rs('t'+i));};
 const teams=[null,null];
 if(net){const me=net.me;teams[me]=await pickTeam(s,me,n,first(me));if(!s.alive)return;net.send({team:teams[me]});wait(s,'WAITING FOR '+names[1-me].toUpperCase());const m=await net.next();if(!m)return;teams[1-me]=fill((Array.isArray(m.team)?m.team:[]).filter(x=>typeof x==='string'&&usable(x)),[],n,rs('f'+(1-me)));}
 else for(const i of [0,1]){if(cpu&&i===1){teams[1]=fill([chars[1]],poolOf(s,1).list,n,rs('cpu'));continue;}if(!cpu&&!await s.pass(i,'Pick your team in secret, then hand the phone back.','Pick my team'))return;teams[i]=await pickTeam(s,i,n,first(i));if(!s.alive)return;}
 if(!cpu&&!net){wait(s,'READY?');if(!await s.pass(0,'Teams are in. Put the phone between you. Each turn you pick one after the other, and the other one looks away.','Connect the cable'))return;}
 const r=await match(s,{me:net?net.me:0,teams,names,chars,rnd:rs('battle'),net,cpu:cpu?1:-1,skill:cpuSkill(s),lines:{lose:LOSE[Math.floor(rs('l')()*LOSE.length)],win:WIN[Math.floor(rs('w')()*WIN.length)]}});if(!s.alive)return;
 const me=net?net.me:0,w=r.outcome==='draw'?-1:r.outcome==='win'?me:1-me;const lost=1-w,ko=w<0?0:Math.min(n-1,w===me?r.lost:r.defeated.length),sc=w<0?[n,n]:w===0?[n,ko]:[ko,n];void lost;s.finish(sc,w<0?'Both teams went down together. A draw!':`${names[w]} wins the link battle${r.left?' (the other player left)':''}.`);}
Object.assign(exports,{linkBattle,FORMATS,fill});
