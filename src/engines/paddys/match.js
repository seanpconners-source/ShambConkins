// A match inside the pub story: one of the pub games played as a child session (tpir/segment.js) against somebody from the cast, with
// the story's own table, cue and house rules (s.story, read by paddysPool / paddysDarts / pubPhysics). playMatch(G,o) ->
// {won, scratched, a, b} ; o = {game, opp, skill, race, S (the save), p (which player), place}. Ties are played off.
const {runSegment}=require('src/engines/tpir/segment.js');
const {who,CUES,CAST}=require('src/data/paddysCast.js');
const now=()=>require('src/engines/paddys/art.js').now();
const {STOP}=require('src/engines/act/kit.js');
const NAMES={pool8:'8-Ball',pool9:'9-Ball',darts:'Darts',pong:'Beer Pong',flip:'Flip Cup'};
const HOWTO={pool8:'Drag to aim, pull the POWER bar and let go. Sink your group, then the 8.',pool9:'Hit the lowest ball first. Sink the 9 to win the rack.',darts:'Hold a finger on the board, let go to throw. Most points in six visits.',pong:'Flick up to throw. First to clear six cups. Sink both and throw again.',flip:'Flick up to flip the cup onto its rim. Five each.'};
// how drunk you are, as hands: 0 = stone cold, 1-2 = loose and steady, 3+ = the room moves
const hands=b=>({steady:b>=.6&&b<2.6?1:0,sway:Math.max(0,b-2.6)/2.2});
const TABLE={bar:{table:'duct-tape'},velvet:{table:'coin-op'},parlor:{table:'coin-op'},prison:{table:'coin-op'}};
async function one(G,{game,opp,skill,race=1,S,p=0,place='bar',quick=false}){const s=G.s,c=who(opp),h=hands(S.buzz),k=CUES[S.cue]?.k||0;
 const st={sign:'PADDY’S',wob:(1+h.sway*1.5)*(h.steady?.72:1),sway:h.sway,scratched:false,rows:3,flips:quick?2:5,mode:'high',cap:quick?1:6,race,season:now(),cast:(()=>{try{const n=now();return CAST.filter(q=>q.id!==opp&&q.from<=n&&(!q.until||q.until>=n)).map(q=>q.id);}catch{return [];}})(),game:game==='pool9'?'nine':'eight',hall:{},on:kind=>say(kind==='scratch'||kind==='foul'||kind==='miss'?'h':kind==='win'||kind==='runout'?'o_':'g',.7)};
 // the house table and your cue
 try{const H=require('src/data/poolHall.js'),f=H.freshHall(),t=TABLE[place]||TABLE.bar;st.hall={eq:{...f.eq,table:t.table,cue:H.CUES[Math.min(H.CUES.length-1,Math.round(k*5))].id},decor:[],set:f.set};}catch{}
 // heckles: a bubble with their face
 const shell=s.body.closest('.game-shell')||document.body;let bub=null,last=-9,tm=0;const face=mood=>{try{const cv=document.createElement('canvas');cv.width=cv.height=112;require('src/headFacts.js').drawFaceById(cv.getContext('2d'),opp,mood,56,62,78);return cv;}catch{return document.createElement('i');}};
 function say(kind,chance=.5){if(Math.random()>chance||performance.now()/1000-last<5||!s.alive)return;const L=c?.[kind];if(!L?.length)return;last=performance.now()/1000;bub?.remove();bub=document.createElement('div');bub.className='pub-heckle';bub.style.cssText='position:absolute;left:max(8px,var(--sa-l));top:calc(max(8px,var(--sa-t)) + 44px);z-index:14;display:flex;align-items:center;gap:6px;pointer-events:none;max-width:62%;transition:opacity .3s';const f=face(kind==='o_'?'sad':'win');f.style.cssText='width:46px;height:46px;flex:none';const t=document.createElement('span');t.textContent=L[Math.floor(Math.random()*L.length)];t.style.cssText='background:#fff;color:#1a1216;border-radius:14px;padding:7px 11px;font:800 13px/1.2 "SC Nunito",system-ui;box-shadow:0 3px 10px #0008';bub.append(f,t);shell.appendChild(bub);clearTimeout(tm);tm=setTimeout(()=>bub?.remove(),2600);}
 const E={pool8:kid=>require('src/engines/paddysPool.js').paddysPool(kid),pool9:kid=>require('src/engines/paddysPool.js').paddysPool(kid),darts:kid=>require('src/engines/pub/darts3d.js').darts(kid),pong:kid=>require('src/engines/pub/beerPong.js').beerpong(kid),flip:kid=>require('src/engines/pub/flipCup.js').flipcup(kid)}[game];
 const me=s.players[Math.min(p,s.players.length-1)],players=[{...me,name:G.names[p]},{...me,name:c.short,character:opp,owner:'cpu'}],keep=s.debug,nodes=[...s.body.childNodes],box=document.createDocumentFragment(),flick=s.flickSensitivity;G.scene=null;for(const n of nodes)box.append(n);
 const r=await runSegment(s,kid=>{kid.origin='story';kid.story=st;kid.hotseat=true;kid.shared=false;kid.game={...s.game,poolGame:st.game,id:'paddys-story'};kid.pass=async()=>kid.alive&&!kid.finished;kid.hint=()=>{};kid.controls=()=>{};
   Object.defineProperty(kid,'flickSensitivity',{get:()=>(flick||1)*(1+(Math.random()-.5)*(h.sway*.5+(h.steady?0:.06)))});
   kid.react=(q,m)=>{if(m==='sad')say(q===0?'h':'o_',.45);else if(m==='win'||m==='happy')say(q===0?'o_':'g',.4);};return Promise.resolve(E(kid)).then(()=>new Promise(()=>{}));/* pool and the cups run on in their frame loops: only kid.finish ends the match */},
  {players,solo:{kind:'cpu',level:'normal',who:0,skill:Math.max(.08,skill-(h.steady?.04:0))},seed:`${s.seed}:pub:${G.matchNo=(G.matchNo||0)+1}`});
 clearTimeout(tm);bub?.remove();if(!s.alive||!r)throw STOP;s.body.classList.remove('drag-arena-body','pub-arena-body');s.body.replaceChildren(...nodes);s.debug=keep;try{s.fitCanvas?.();}catch{}G.base=null;await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));try{s.fitCanvas?.();}catch{}G.base=null;
 return {a:r.scores[0],b:r.scores[1],scratched:st.scratched};}
async function playMatch(G,o){if(globalThis.__pubSkip){const w=typeof globalThis.__pubSkip==='function'?globalThis.__pubSkip(o):Math.random()<.5;return {won:w,a:w?1:0,b:w?0:1,scratched:false};}
 let r=await one(G,o),scr=r.scratched;for(let i=0;i<4&&r.a===r.b;i++){G.fx.clear?.();r=await one(G,{...o,quick:true});scr=scr||r.scratched;}
 return {won:r.a>r.b,scratched:scr,a:r.a,b:r.b};}
Object.assign(exports,{playMatch,hands,NAMES,HOWTO});
