// LEGENDS OF THE HIDDEN TEMPLE (owner, Dec 27: "The entire thing. Formatted exactly like the show with all games and everything... from the intro to
// the credits"; id hidden-temple, engine 'hiddentemple', TV guide only). You two are ONE team of six; everybody else is a character from the game.
//  opening (Olmec, Kirk swings in, tonight's artifact, the six teams) -> the Moat: four teams get over it -> the Steps of Knowledge: Olmec tells the
//  legend and asks about it, two teams get down -> a break -> meet the two teams -> three Temple Games for the Pendants of Life (1/2, 1/2, 1; a tie =
//  one more question) -> a break -> Olmec's tour -> the Temple Run (3 minutes, 3 guards) -> prizes, goodbye, credits.
// Rounds are pure simulations (engines/temple/moat|steps|games|temple.js), run by live() below through act/rollback.js: the same on one phone, alone
// (you play both of your team's people, or the partner's job is done for you) and online (the one whose turn it is plays, the other one sees it).
// Pictures: art 'temple' (data/kits/temple.js) over what set/people/rooms/views/shots.js draw. Words: data/templeLines.js + templeLegends.js, clips
// data/templeVoice.js (assets/music/loht-vp-*), made with stock voices by tools/temple/voices.mjs. Sounds: engines/temple/sound.js.
// Tests: globalThis.__loht={legend,auto,skill}; s.debug: S, show(o) = freeze a picture, skip(), to(name).
const {createAct,clamp,STOP}=require('src/engines/act/kit.js');
const {makeTalk}=require('src/engines/act/talk.js');
const {artSet}=require('src/engines/act/art.js');
const {createDriver,clone}=require('src/engines/act/rollback.js');
const {SLOTS}=require('src/data/kits/temple.js');
const {LEGENDS,TEAMS,orderOf}=require('src/data/templeLegends.js');
const {LINES,ANSWERS}=require('src/data/templeLines.js');
const {CLIPS}=require('src/data/templeVoice.js');
const {makeSet}=require('src/engines/temple/set.js'),{makePeople,TEAM}=require('src/engines/temple/people.js'),{makeRooms}=require('src/engines/temple/rooms.js'),{makeViews}=require('src/engines/temple/views.js'),{makeShots}=require('src/engines/temple/shots.js'),{makeWorld}=require('src/engines/temple/world.js'),{makeTV}=require('src/engines/temple/tv.js');
const {pack,open}=require('src/engines/temple/input.js');
const MOAT=require('src/engines/temple/moat.js'),STEPS=require('src/engines/temple/steps.js'),GAMES=require('src/engines/temple/games.js'),TEMPLE=require('src/engines/temple/temple.js');
const {makeSounds,SONGS}=require('src/engines/temple/sound.js');
const {createShowSound}=require('src/engines/gameshow/showSound.js');
const {guestDeck}=require('src/engines/gameshow/guests.js');
const CM=require('src/engines/gameshow/commercials.js');
const HF=require('src/headFacts.js');
const ST=require('src/engines/temple/set.js');
const {soloFinish}=require('src/solo.js');
const {store}=require('src/state.js');
const LINE=new Map(LINES.map(([k,w,t])=>[k,{w,t}])),SEEN='sc-loht-seen';
const takes=k=>{const o=[];if(LINE.has(k))o.push(k);for(let i=1;i<9;i++)if(LINE.has(`${k}-${i}`))o.push(`${k}-${i}`);for(const c of 'ab')if(LINE.has(k+c))o.push(k+c);return o;};
const secsOf=k=>(CLIPS.get(k)?.[4]||0)/100;

async function hiddenTemple(s){
 const G=createAct(s,{bg:'#07140d'}),{x,sfx,st}=G,R=G.rand,LAB=globalThis.__loht||{},art=artSet('temple',SLOTS),alone=G.alone||!!G.cpu,real=G.net;
 // ---------- online: one reader for everything that arrives. {g} = decisions (talk.js), {d:[round,m]} = a round's own messages
 let gone=false;const talkQ=[],talkW=[],rounds=new Map(),wake=(q,w,m)=>{const r=w.shift();r?r(m):q.push(m);};
 const roundOf=n=>{if(!rounds.has(n))rounds.set(n,{q:[],w:[]});return rounds.get(n);};
 if(real){G.net={me:real.me,remote:real.remote,send:m=>real.send(m),next:()=>talkQ.length?Promise.resolve(talkQ.shift()):gone?Promise.resolve(null):new Promise(r=>talkW.push(r))};
  void(async()=>{for(;;){const m=await real.next();if(!m||!s.alive){gone=true;for(const r of talkW.splice(0))r(null);for(const o of rounds.values())for(const r of o.w.splice(0))r(null);return;}if(m.d){const o=roundOf(m.d[0]);wake(o.q,o.w,m.d[1]);}else wake(talkQ,talkW,m);}})();}
 // ---------- the show's state
 const S={shot:'title',t0:G.T,teams:[],us:0,them:1,four:[],usF:0,shotT:G.T,cc:null,names:[...G.names],legend:LEGENDS[0],jaw:0,talk:null,msgs:[],pend:[0,0],page:null,q:{text:'',opts:['','',''],shown:0,at:[]},pts:[0,0],split:false,fing:[{},{}],game:['climb','','⭐',''],T:null};
 const SET=makeSet(G,art),P=makePeople(G,art),RM=makeRooms(G,art,SET,P),WD=makeWorld(G,{SET,P,RM,S,art}),TV=makeTV(G,{SET,RM,S,art}),VW=makeViews(G,{SET,P,RM,art,S,TV}),SHOT=makeShots(G,{SET,P,RM,VW,S,art,WD,TV});
 const SH=createShowSound('loht'),SD=makeSounds(G,SH);s.cleanup(()=>SH.stop());
 const T=makeTalk(G,{draw:(q,W,H)=>paint(q,W,H)});
 let live0=null;// the round being played: {st,draw}
 function scene(q,W,H){const f={moat:()=>VW.moat(q,W,H,S.moat),steps:()=>VW.steps(q,W,H,S.stepSt),game:()=>VW.game(q,W,H,S.gameSt),ad:()=>S.adDraw?.(q,W,H),black:()=>{q.fillStyle='#000';q.fillRect(0,0,W,H);}}[S.shot]||(()=>SHOT[S.shot](q,W,H));f();
  if(S.shot==='game'&&S.label)TV.lower(W,H,S.label,'',{Y:H*.8});
  if(S.shot!=='ad'&&S.shot!=='black')TV.film(W,H,{bug:!/run|game|moat|steps|tour/.test(S.shot)});
  if(S.cc&&S.shot!=='ad'){if(G.T>S.cc.until)S.cc=null;else TV.cc(W,H,SHOT.ccAt(W,H));}
  if(S.wipe!=null)wipe(q,W,H);}
 function paint(q,W,H){// the mouth goes with the voice
  const on=S.talk==='o'&&SH.talking,a=G.T;S.jaw+=((on?clamp(.16+.62*Math.abs(Math.sin(a*8.3)*Math.sin(a*3.1+1))+.3*Math.max(0,Math.sin(a*13)),0,1):0)-S.jaw)*Math.min(1,(G.real||.016)*22);if(S.talk&&!SH.talking&&a-S.talkT>.25)S.talk=null;
  if(S.force){const F=S.force,old={};for(const k in F)old[k]=S[k];Object.assign(S,F);const fo=S.force;S.force=null;try{scene(q,W,H);}finally{Object.assign(S,old);S.force=fo;}}else scene(q,W,H);}
 // between two parts of the show two slabs of stone slide shut over the old picture and open on the new one; inside a part it's a plain cut
 const WIPE=1.05;function wipe(q,W,H){const e=(G.T-S.wipe)/WIPE;if(e>=1||e<0){S.wipe=null;S.old=null;return;}const k=e<.4?1-Math.pow(1-e/.4,3):e<.55?1:Math.pow(1-(e-.55)/.45,2);if(e<.42&&S.old)q.drawImage(S.old,0,0,W,H);const c=SET.keep(`bg:slab:${Math.round(W)}x${Math.round(H)}`,()=>{const z=document.createElement('canvas');z.width=Math.round(W/2+30);z.height=Math.round(H);const g=z.getContext('2d'),w=z.width;ST.wall(g,0,0,w,H,{c:'gray',bh:H/9,seed:77,moss:.35});g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,w,H);for(let i=0;i<5;i++)ST.glyph(g,w*.42,H*(i+.5)/5,Math.min(w*.5,H/7),i+1,'rgba(20,10,4,.55)');g.fillStyle='#8a6426';g.fillRect(w-16,0,16,H);g.fillStyle='#e2b650';g.fillRect(w-13,0,4,H);return z;});const w=W/2+30;q.drawImage(c,-w+(w-28)*k,0,w,H);q.save();q.translate(W,0);q.scale(-1,1);q.drawImage(c,-w+(w-28)*k,0,w,H);q.restore();if(e>.39&&e<.6){const g=q.createLinearGradient(W/2-30,0,W/2+30,0);g.addColorStop(0,'rgba(255,200,90,0)');g.addColorStop(.5,'rgba(255,220,130,.8)');g.addColorStop(1,'rgba(255,200,90,0)');q.fillStyle=g;q.fillRect(W/2-30,0,60,H);}}
 const CLEAR={side:0,who:0,speak:null,cheer:null,lineup:null,hot:null,pan:null,plate:true,holdUp:false,gave:null,showPend:false,showTitle:false,label:null,mood:null,pose:null,quake:false,kirkIn:null,crowdSad:false,page:null,demo:false};
 function doors(){if(st.fast||G.calm)return;try{const c=x.canvas,z=document.createElement('canvas');z.width=Math.max(2,c.width>>1);z.height=Math.max(2,c.height>>1);z.getContext('2d').drawImage(c,0,0,z.width,z.height);S.old=z;}catch{S.old=null;}S.wipe=G.T;SD.play('doors');}
 const cut=(shot,o={})=>{if(o.doors)doors();Object.assign(S,CLEAR,{shot,shotT:G.T},o);};
 // ---------- voices: the clips are cut out of their packs and handed to the sound desk
 let U={};try{U=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
 // the show's own songs (owner, Dec 28; docs/SOUND-SOURCES-TEMPLE.md) through G.book: SONGS.x.folder = the slot. Without its file a tune plays the
 // recording it had before. a = where the song starts, g = brings them all to the level of the other songs (realMusic.js VOL). The five game songs are a
 // minute long, like the games: one starts with GO and is over with the horn; dealt out, so none comes twice in a show
 const REAL={theme:['theme',.44,.94],moat:['moat',.34,.66],steps:['steps',.34,.73],'game-1':['game-1',.32,.85],'game-2':['game-2',.34,1.15],'game-3':['game-3',.32,.97],'game-4':['game-4',.34,.83],'game-5':['game-5',.33,.68],
  tour:['run',0,.57],run:['run',0,.57],win:['win',.28,.84],credits:['credits',.32,.74]},realOf=f=>{const q=REAL[f],url=q&&U['music:loht-'+q[0]];return url?[{id:'loht-'+q[0],name:'loht-'+q[0],url,a:q[1],b:0,g:q[2]}]:[];};
 G.book={pick:()=>'',songs:realOf,next:f=>realOf(f)[0]||null,file:async q=>q};
 const gameSongs=[1,2,3,4,5].filter(n=>realOf('game-'+n).length).sort(()=>Math.random()-.5);let gameNo=0;const gameSong=()=>{const n=gameSongs[gameNo++%gameSongs.length];G.music({...SONGS.game,id:'lohtGame-'+gameNo,tune:'lohtGame',folder:'game-'+n},1);};
 const packs=new Map(),have=new Set();
 async function voices(keys){const need=[...new Set(keys)].filter(k=>CLIPS.has(k)&&!have.has(k));await Promise.all(need.map(async k=>{have.add(k);const [p,at,n]=CLIPS.get(k),u=U['music:loht-vp-'+p];if(!u)return;if(!packs.has(p))packs.set(p,require('src/gameAudio.js').soundBytes(u).catch(()=>{packs.delete(p);return null;}));const b=await packs.get(p);if(b&&s.alive)SH.add(k,b.slice(at,at+n));else have.delete(k);}));}
 const speak=(k,who,text)=>{S.talk=who;S.talkT=G.T;return SH.clip(k,text,Math.max(1100,text.length*56));};
 const pickTake=k=>{const L=takes(k);return L.length?L[Math.floor(Math.random()*L.length)]:k;};
 const NAME={o:'Olmec',k:'Kirk'},lenOf=(k,tx)=>secsOf(k)||Math.max(1.1,tx.length*.056);
 // a line that stays until it has been said; a tap goes on. cuts = [[how far into the line 0..1, what the director does]]
 async function hold(voice,{secs=0,min=.25,skip=true,cuts=[],len=1}={}){let done=!voice,n=0;const all=()=>{while(n<cuts.length)cuts[n++][1]();};voice?.then(()=>{done=true;});await T.step({skippable:true,frame(){while(n<cuts.length&&this.t>=cuts[n][0]*len)cuts[n++][1]();if(st.fast&&this.t>.03||done&&this.t>secs)this.end();},tap(){if(this.t>min&&skip){SH.skip();this.end();}},key(k){if(k===' '||k==='enter'){this.tap();return 1;}},auto(){SH.skip();this.end();}});all();}
 const title=(k,who,tx)=>{S.cc={who,name:NAME[who]||who,text:tx,t:G.T,len:lenOf(k,tx),until:G.T+60};return speak(k,who,tx);};
 async function say(key,{pose=null,secs=0,text=null,cuts=[]}={}){const k=pickTake(key),l=LINE.get(k);if(!l)return;if(pose)S.pose=pose;const tx=text||l.t;await hold(title(k,l.w,tx),{secs,cuts,len:lenOf(k,tx)});S.cc=null;}
 // the same for the legend's own lines (they aren't in LINES)
 async function tell(k,who,tx,o={}){await hold(title(k,who,tx),{...o,len:lenOf(k,tx)});S.cc=null;}
 // a shout over the action: nobody waits for it. pri 2 cuts what's being said, 1 only when it's quiet
 function call(key,pri=1){const k=pickTake(key),l=LINE.get(k);if(!l||st.fast)return;if(SH.talking&&pri<2)return;const n=lenOf(k,l.t);S.cc={who:l.w,name:NAME[l.w],text:l.t,t:G.T,len:n,until:G.T+Math.max(1.5,n+.3)};void speak(k,l.w,l.t);}
 const nap=(secs,o={})=>hold(null,{secs,...o});
 // ---------- a round. o = {sim,opts,shot,key (where the state goes in S),field,ev(e,st),act(id) -> ctl|null,solo,duo,wait}
 let roundN=0;
 async function live(o){const n=++roundN,me=real?real.me:0,sd=Math.floor(R()*1e9),split=!!o.duo&&G.np>1&&!alone&&!real;S.split=split;
  const mk=()=>({n:0,x:.5,y:.5,L:false,R:false,ptr:new Map()}),F=S.fing=[mk(),mk()];let state=null,D=null,over=0;
  const seat=p=>split?(p.sx<G.W/2?0:1):0,field=k=>o.field(G.W,G.H,real?me:k,state),upd=f=>{f.L=f.R=false;for(const v of f.ptr.values())v<0?f.L=true:f.R=true;};
  const put=(p,down)=>{const k=seat(p),f=F[k],r=field(k);f.x=clamp((p.x-r.X)/r.w,0,1);f.y=clamp((p.y-r.Y)/r.h,0,1);const half=split?(p.x-(k?G.W/2:0))/(G.W/2):p.x/G.W;if(split){if(!/hoist|catapult/.test(state.kind))f.x=half;}f.ptr.set(p.id,half<.5?-1:1);if(down)f.n=f.n+1&3;upd(f);};
  const tapAt=(c,k=0)=>{const f=F[k];f.x=c.x??.5;f.y=c.y??.5;f.n=f.n+1&3;};
  const KEYS={arrowleft:-1,a:-1,arrowright:1,d:1,' ':0,enter:0,arrowup:'u',w:'u',arrowdown:'d',s:'d'};
  const mem=[{s:17+n},{s:41+n}],botK=LAB.skill??.75;
  const read=i=>{if(st.auto)return o.sim.bot(state,i,botK,mem[i]);const f=F[split?i:0];let {L,R:r,x:fx,y:fy}=f;const kl=G.keys.has('arrowleft')||G.keys.has('a'),kr=G.keys.has('arrowright')||G.keys.has('d');if(kl)L=true;if(kr)r=true;if(G.keys.has(' '))L=true;if(state.kind==='hoist'||state.kind==='catapult'){const q=(G.real||.016)*.9;if(kl)f.x=clamp(f.x-q,0,1);if(kr)f.x=clamp(f.x+q,0,1);if(G.keys.has('arrowup')||G.keys.has('w')){f.y=clamp(f.y-q,0,1);L=true;}if(G.keys.has('arrowdown')||G.keys.has('s')){f.y=clamp(f.y+q,0,1);L=true;}fx=f.x;fy=f.y;}return {x:0,y:0,b:pack({L,R:r,n:f.n,x:fx,y:fy})};};
  const onEvent=e=>{if(!D||D.quiet)return;o.ev?.(e,D.state);};
  const chan=real?roundOf(n):null,box=real?{alive:true,get online(){return {me,remote:1-me,send:m=>real.send({d:[n,m]}),next:()=>chan.q.length?Promise.resolve(chan.q.shift()):gone?Promise.resolve(null):new Promise(r=>chan.w.push(r))};}}:s;
  s.debug.round={n,key:o.key,get st(){return state;},field:()=>field(real?me:0),over:()=>!!over,bot:(m,sk=.85,i=0)=>open(o.sim.bot(state,i,sk,m))};// tests
  D=createDriver(box,{sim:o.sim,seed:sd,opts:o.opts,read:(i,q)=>{state=q;return read(i);},onEvent});state=D.state;S[o.key]=state;
  if(!S.force&&(S.shot!==o.shot||S.demo))cut(o.shot);
  if(real){let ok=false;D.onMessage=m=>{if(m.rdy)ok=true;};box.online.send({rdy:1});await T.step({frame(){if(ok||D.gone||gone){box.online.send({rdy:1});this.end();}},over(q,W,H){if(this.t>.5)G.text(`WAITING FOR ${G.NAMES[1-me]}`,W/2,H*.5,clamp(W*.07,20,36),{edge:'#000',max:W*.9});}});}
  if(o.before)await o.before(state);
  if(!st.fast&&!o.noCount)await G.count((q,W,H)=>paint(q,W,H),3);
  o.go?.();D.quiet=st.fast;
  if(!st.auto)for(const p of G.ptr.values())if(p.path)put(p,false);// a finger that went down during the 3-2-1 counts too
  await G.play({hz:60,pad:false,down(p){if(st.auto||over)return;put(p,true);},move(p){if(!st.auto&&!over)put(p,false);},up(p){const f=F[seat(p)];f.ptr.delete(p.id);upd(f);},
   act(id){if(st.auto)return;const c=o.act?.(id,state);if(c)tapAt(c);},
   key(k){const v=KEYS[k];if(v===undefined)return;if(o.keyAct){const c=o.keyAct(k,state);if(c)tapAt(c);return 1;}if(v===0)tapAt({x:.5,y:.5});else if(v===-1||v===1)tapAt({x:v<0?.2:.8,y:F[0].y});return 1;},
   frame(d){if(real&&(D.gone||gone)&&!D.solo){// the other phone left: this one plays both from here on
     const old=D,q=clone(D.state);q.ev=[];D=createDriver(s0,{sim:{init:()=>q,step:o.sim.step},seed:0,read:(i,z)=>{state=z;return read(i);},onEvent});D.solo=true;D.quiet=old.quiet;old.stop?.();}
    if(over){over+=G.real||.016;if(over>(o.over??1.1))this.end();return;}
    const steps=st.fast?40:1;for(let i=0;i<steps&&!D.over&&s.alive;i++){D.advance(st.fast?1/60:d);if(D.state.over&&!real)D.over=true;}state=D.state;S[o.key]=state;o.each?.(state,d);if(D.over)over=.001;},
   draw(q,W,H){paint(q,W,H);}});
  D.stop();S.split=false;return D.state;}
 const wait1=m=>new Promise(r=>setTimeout(r,m));
 const s0={get alive(){return s.alive;},online:null};
 s.debug.S=S;s.debug.show=o=>{S.force=o;if(o&&!S.still){S.still=true;G.scene={t:0,pad:false,draw(q,W,H){paint(q,W,H);}};}};s.debug.skip=()=>{SH.skip();G.end();};s.debug.GT=()=>G.T;s.debug.live=live;s.debug.mods={MOAT,STEPS,GAMES,TEMPLE,LEGENDS,TEAMS,orderOf};s.debug.draw={SET,P,RM,WD,TV,SLOTS,art};s.debug.voices=voices;
 if(LAB.auto)st.auto=st.fast=true;
 // ---------- who is on: your shirt, your partner, five other teams, tonight's legend
 const deck=guestDeck(s.seed,G.chars.filter(Boolean),'temple'),cast=[];for(let i=0;i<40;i++){const g=deck();if(g&&!['kirk-fogg','olmec'].includes(g.id)&&!cast.some(c=>c.id===g.id))cast.push(g);}
 const pals=[];if(alone){const other=G.chars[0]==='amber'?'sean':'amber';pals.push(other,...cast.splice(0,3).map(c=>c.id));}
 const legendFor=()=>{if(LAB.legend)return LEGENDS.find(l=>l.id===LAB.legend)||LEGENDS[0];if(real)return LEGENDS[Math.floor(R()*LEGENDS.length)];let seen=[];try{seen=JSON.parse(localStorage.getItem(SEEN)||'[]');}catch{}let L=LEGENDS.filter(l=>!seen.includes(l.id));if(!L.length){seen=seen.slice(-1);L=LEGENDS.filter(l=>!seen.includes(l.id));}const l=L[Math.floor(Math.random()*L.length)];try{localStorage.setItem(SEEN,JSON.stringify([...seen,l.id].slice(-LEGENDS.length)));}catch{}return l;};
 const skill=alone?G.skill():.55,first=k=>String(k).split(/\s+[·\/]\s+/)[0].trim();
 const giveTo=(who,n)=>{if(who==null||alone){S.pts[0]+=n;S.pts[1]+=n;}else S.pts[who]+=n;};
 const L_=()=>S.legend.id;

 await G.run(async()=>{
  G.music(SONGS.jungle,.7);S.legend=legendFor();const lg=S.legend,adA=CM.pickBreak({airs:'loht',rand:Math.random}),adB=CM.pickBreak({airs:'loht',rand:Math.random});
  const lgKeys=[...CLIPS.keys()].filter(k=>new RegExp(`^[TLQAG]-${lg.id}(-|$)`).test(k)),common=LINES.map(l=>l[0]);
  for(const m of ['silly','sad'])G.face('kirk-fogg',-999,-999,24,{mood:m});void art.ready(['logo','olmec','olmec-jaw','pendant','post','relic-'+lg.relic,'host','guard',...Object.keys(SLOTS).filter(k=>/^temple-|^set-/.test(k)||k.startsWith('legend-'+lg.id+'-'))],4000);
  // ---- your team
  const seedT=Math.floor(R()*1e9);S.T=TEMPLE.makeTemple(seedT,{pend:[1,0]});S.T.key=seedT;const relicRoom=S.T.rooms[S.T.relicAt].id;
  let shirt=[2,0,1,3,5,4][Math.floor(Math.random()*6)],pal=0;cut('black');
  const files=s.getReady?.([...new Set([...lgKeys,...common].map(k=>CLIPS.get(k)?.[0]).filter(v=>v!=null))].map(p=>'music:loht-vp-'+p).concat(CM.breakKeys(adA)),{decode:false});
  const pick=await T.decide(0,()=>T.step({enter:'go',auto(){this.end([shirt,pal]);},act(id){if(id==='go'){sfx.play('gong');this.end([shirt,pal]);return;}sfx.play('select');if(id==='pal')pal=(pal+1)%pals.length;else shirt=+id.slice(1);},
   draw(q,W,H){SET.bg(q,'title',W,H);G.dim(.35);const wide=W>H*1.1,z=clamp(Math.min(W*.085,H*.085),24,48),top=G.top;G.text('PICK YOUR TEAM',wide?W*.75:W/2,top+z*.75,z,{col:'#ffd766',edge:'#2a1202',max:wide?W*.46:W*.94});const cols=wide?3:2,gx=wide?W*.5:10,gw=(wide?W*.5-14:W-20)/cols,y0=top+z*1.6,gh=wide?(H-y0-70)/2:clamp(H*.105,60,92);
    TEAMS.forEach((t,i)=>{const X=gx+(i%cols)*gw,Y=y0+Math.floor(i/cols)*(gh+0),on=i===shirt;G.box(X+4,Y+4,gw-8,gh-8,{r:14,fill:on?t.col:'rgba(10,20,12,.82)',line:on?'#fff':t.col,lw:on?5:3});const r=Math.min(gh*.34,gw*.18);P.beast(q,t.id,wide?X+gw/2:X+r+14,wide?Y+gh*.36:Y+gh/2,r);const [a,b]=t.name.toUpperCase().split(' '),fs=clamp(Math.min(gw*.12,gh*.25),12,22);if(wide)G.text(a+' '+b,X+gw/2,Y+gh*.8,fs,{max:gw-20});else{G.text(a,X+r*2+24,Y+gh*.36,fs,{al:'left',max:gw-r*2-36});G.text(b,X+r*2+24,Y+gh*.68,fs*1.05,{al:'left',max:gw-r*2-36,col:on?'#fff':t.lt});}G.hit('t'+i,X+4,Y+4,gw-8,gh-8);});
    const ids=[G.chars[0],alone?pals[pal]:G.chars[1]],y1=wide?H*.96:H-106,k=wide?Math.min(H*.0056,W*.0028):Math.min((H-106-(y0+3*gh)-(alone?48:26))/124,W/210),cx=wide?W*.25:W/2;ids.forEach((id,m)=>P.person(q,cx+(m?1:-1)*36*k,y1,k,{team:TEAMS[shirt].id,id,pose:m?'hips':'wave',ph:G.T*.5+m,dir:m?-1:1,mood:'win'}));
    if(alone)G.btn({id:'pal',X:wide?cx+36*k-62:W-136,Y:wide?Math.max(8,y1-138*k-14):Math.max(y0+3*gh+6,y1-124*k-46),w:124,h:34,label:'🎲 PARTNER',tone:'dark'});G.btn({id:'go',X:wide?W*.75-120:W/2-120,Y:H-(wide?62:92),w:240,h:52,label:'LET\'S GO!',tone:'gold'});}}),{text:`${G.names[0]} is picking the team`,fallback:()=>[shirt,pal]});
  [shirt,pal]=pick||[shirt,pal];if(alone){S.names=[G.names[0],first(G.nameOf(pals[pal]))];if(S.names[1].length>14)S.names[1]=S.names[1].split(' ')[0];}
  const others=TEAMS.map((_,i)=>i).filter(i=>i!==shirt);S.teams=TEAMS.map((t,i)=>({team:t.id,ids:i===shirt?[G.chars[0],alone?pals[pal]:G.chars[1]]:(()=>{const j=others.indexOf(i)*2;return [cast[j]?.id||'dwight',cast[j+1]?.id||'elvis-presley'];})()}));S.us=shirt;
  for(const t of S.teams)for(const id of t.ids){HF.skinReady(id);G.face(id,-999,-999,24);}
  await Promise.race([files,new Promise(r=>setTimeout(r,20000))]);if(!s.alive)return;void voices(['open-1','open-2','open-3a','open-3b','open-4a','open-4b','tonight','T-'+lg.id,'open-5a','open-5b','teams',...common.filter(k=>/^moat|^ready|^gong|^splash|^mine/.test(k))]);
  S.fans=cast.slice(10,34).map(c=>c.id);for(const id of S.fans)G.face(id,-999,-999,24);
  const only=LAB.only||null,want=n=>!only||only.includes(n);
  // ================= the opening
  if(want('open')){if(!st.fast)await Promise.race([(async()=>{while(!SET.ready()&&s.alive)await wait1(60);})(),wait1(2500)]);cut('title',{t0:G.T});G.music(SONGS.theme);SD.play('thunder');await nap(6);
   cut('olmec');await say('open-1',{cuts:[[.36,()=>{cut('crowd');SD.crowd('cheer',.6);}],[.7,()=>cut('swing')]]});cut('swing',{kirkIn:G.T,pose:'cheer'});SD.play('whoosh');SD.crowd('cheer',.6);await nap(2.4);
   cut('host');G.musicLevel(.4);await say('open-2',{cuts:[[.14,()=>cut('crowd')],[.38,()=>cut('host')]]});
   await say('open-3',{cuts:[[.3,()=>cut('look',{look:['room',S.T.relicAt]})],[.62,()=>cut('guard')]]});cut('two');await say('open-4');
   cut('olmec',{quake:true});SD.play('quake');await say('tonight');cut('relic',{showTitle:true});SD.play('reveal');await tell('T-'+lg.id,'o',lg.title,{secs:3.2});
   cut('two');await say('open-5',{cuts:[[.45,()=>cut('look',{look:['gate']})]]});
   cut('teams',{hot:0});SD.crowd('applause',.4);{const tx=LINE.get('teams').t,len=lenOf('teams',tx),v2=title('teams','k',tx);let done=false,h=0;v2.then(()=>{done=true;});await T.step({skippable:true,frame(){const u=(this.t-1.05)/((len-1.05)/6);S.hot=Math.max(0,Math.min(5,Math.floor(u)));if(S.hot!==h){h=S.hot;SD.crowd('applause',.22);}if(done&&this.t>1||st.fast)this.end();},tap(){if(this.t>.3){SH.skip();this.end();}},auto(){SH.skip();this.end();}});S.cc=null;}}
  // ================= the moat
  let rank=[0,1,2,3];if(want('moat'))for(let take=0;;take++){const mo={kind:lg.moat,us:S.us,skill:clamp(.2+skill*.28-take*.12,.04,.6)};
   if(!take){cut('host',{doors:true});await say('moat-hi');cut('olmec');await say('moat-'+lg.moat,{cuts:[[.16,()=>{S.moat=MOAT.init(1,mo);cut('moat',{demo:true});}]]});}
   const q=await live({sim:MOAT,shot:'moat',key:'moat',opts:mo,field:VW.moatField,noCount:true,over:1.4,
    before:async()=>{G.music(SONGS.moat);await say('ready');},go(){SD.play('go');},ev:e=>{VW.moatEv(e);SD.moat(e,S.us);const mine=e[1]===S.us;if(e[0]==='splash'&&mine){G.shake(6);G.vib(30);call('splash',1);}if(e[0]==='across'&&mine)G.vib(20);if(e[0]==='gong'){if(mine){call('mine-gong',2);G.flash('#fff2b0',.2);SD.crowd('cheer',.6);}else call('gong-'+Math.min(4,e[2]),e[2]>=3?2:1);}}});
   rank=q.rank.slice(0,4);const inn=rank.includes(S.us);if(inn){giveTo(null,[60,50,40,30][rank.indexOf(S.us)]);break;}
   G.musicLevel(.4);if(!await lost('THE MOAT GOT YOU!','moat-out'))return bye(false,'out at the moat');await say2('take-'+(1+take%2));}
  S.four=S.teams.map((_,i)=>i).filter(i=>rank.includes(i));S.usF=S.four.indexOf(S.us);if(S.usF<0){S.four[3]=S.us;S.usF=3;}
  if(want('moat')){cut('trio',{cheer:1});SD.crowd('cheer',.5);await say('moat-in',{cuts:[[.55,()=>cut('crowd')]]});cut('host');await say('bye-moat',{pose:'wave'});}
  // ================= the Steps of Knowledge
  void voices([...lgKeys,...common.filter(k=>/^step|^stomp|^nobody|^next|^two|^bottom|^where|^break|^back|^meet|^pend/.test(k))]);
  const order=[0,1,2,3,4,5,6,7,8];for(let i=8;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  const spare=order.pop(),Q=i=>{const q=lg.q[i],o=orderOf(lg.id,i);return {i,text:q[0],opts:o.map(k=>q[1+k]),right:o.indexOf(0),a:secsOf(`Q-${lg.id}-${i}`)||2.4,all:(secsOf(`Q-${lg.id}-${i}`)||2.4)+(secsOf(`A-${lg.id}-${i}`)||4)+.25};};
  // the questions out loud, and what's on the board meanwhile
  const quiz=(list,extra={})=>{let askT=0,part='';return {sim:STEPS,shot:'steps',key:'stepSt',field:VW.stepsField,noCount:true,over:.4,act(id,q){if(id==='stomp')return {x:.5,y:0};if(/^a\d/.test(id)){sfx.play('select');return {x:+id[1]/2,y:1};}return null;},keyAct(k,q){if(q.ph==='choose')return k==='a'||k==='arrowleft'?{x:0}:k==='d'||k==='arrowright'?{x:1}:{x:.5};return k===' '||k==='enter'?{x:.5}:null;},
    each(q){if(q.ph==='read'){const c=list[q.q];if(part==='q'&&q.pt>=c.a+.12){part='a';void speak(`A-${lg.id}-${c.i}`,'o',c.opts.join(', '));}if(part==='a'){const n=Math.min(3,1+Math.floor((q.pt-c.a)/((c.all-c.a)/3)));if(n>S.q.shown){S.q.shown=n;S.q.at[n-1]=G.T;}}}else if(/again|choose|they/.test(q.ph)&&S.q.shown<3)S.q.shown=3;},
    ev(e,q){const [n,k]=e;if(n==='ask'){const c=list[k];part='q';S.q={text:c.text,opts:c.opts,shown:0,at:[]};askT=G.T;void askT;void speak(`Q-${lg.id}-${c.i}`,'o',c.text);G.musicLevel(.35);}
     else if(n==='stomp'){SH.skip();part='';S.q.shown=3;SD.play('stomp');G.shake(5);G.vib(k===q.us?40:12);}
     else if(n==='right'){SD.play('right');call('stomp-ok',2);if(k===q.us){giveTo(q.by,25);SD.crowd('applause',.4);G.fx.text(G.W/2,G.H*.5,'+25',{col:'#7dff5a',size:44});}}
     else if(n==='wrong'){SD.play('wrong');call('stomp-no',2);if(k===q.us)G.shake(8);}else if(n==='late'){SD.play('late');call('stomp-time',2);}else if(n==='nobody')call('nobody',2);
     else if(n==='bottom'){SD.play('bottom');SD.crowd('cheer',.55);if(extra.tb)return;call('bottom-'+Math.min(2,e[2]),2);}}};};
  let adv=[S.us,S.four.find(i=>i!==S.us)];
  if(want('steps')){S.stepSt=null;cut('steps',{doors:true,page:1});G.music(SONGS.think,.8);await nap(1.3);cut('host');await say('steps-hi');cut('relic',{showTitle:true});await tell('T-'+lg.id,'o',lg.title,{secs:2});
   // Olmec tells it over brown old pictures; in between, the teams on their steps, and him
   for(const [i,p] of lg.pages.entries()){const go=()=>cut('legend',{pageI:i});if(i===0)cut('olmec');else if(i===2)cut('steps',{page:1});else go();await tell(`L-${lg.id}-${i}`,'o',p,{secs:.3,cuts:i===0||i===2?[[.24,go]]:[]});if(!s.alive)return;}
   {const k='where-'+relicRoom,t=LINE.get(k)?.t;if(t){cut('look',{look:['room',S.T.relicAt]});await tell(k,'o',t,{secs:2.2});}}cut('host');await say('steps-rule',{cuts:[[.36,()=>cut('steps',{page:1})]]});
   for(let take=0;;take++){const list=order.map(Q);if(take)list.reverse();const q=await live({...quiz(list),opts:{qs:list.map(c=>({right:c.right,a:c.a,all:c.all})),us:S.usF,skill:clamp(.22+skill*.42-take*.15,.1,.8)}});
    if(q.out.includes(S.usF)){adv=q.out.map(k=>S.four[k]);break;}if(!await lost('THE OTHERS KNEW IT BETTER!','steps-out'))return bye(false,'out on the Steps of Knowledge');await say2('take-'+(1+take%2));}
   S.them=adv.find(i=>i!==S.us);cut('trio',{cheer:1});SD.crowd('cheer',.6);await say('steps-in');}
  else S.them=adv.find(i=>i!==S.us);
  await art.ready(['body-'+S.teams[S.us].team,'body-'+S.teams[S.them].team],2500);
  // ================= a break, then the two teams
  void voices(common.filter(k=>/^g\d|^win|^tie|^time|^games|^tb/.test(k)));
  if(want('break')){cut('host');await say('break-1');cut('bumper');G.music(SONGS.theme,.9);await nap(2.6);await ad(adA);cut('bumper');G.music(SONGS.theme,.8);SD.crowd('applause',.5);await nap(2.2);cut('host');G.musicLevel(.4);await say('back-1');}
  if(want('meet')){cut('trio',{doors:!want('break')});G.music(SONGS.lounge,.5);await say('meet-1');for(const sd of [1,0]){for(const m of sd?[0]:[0,1]){const T0=S.teams[sd?S.them:S.us],id=T0.ids[m];cut(m?'solo':'trio',{side:sd,who:m});await say('meet-ask');let t=null;try{t=require('src/data/characterQuotes.js').quoteOf(id);}catch{}t=t&&t.length<130?t:ANSWERS[Math.floor(Math.random()*ANSWERS.length)];const n=sd||T0.ids[m]!==id?G.nameOf(id):S.names[m],len=clamp(1+t.length*.055,1.8,5.5);cut('solo',{side:sd,who:m,speak:true,speakMood:'silly'});S.cc={who:'c',name:first(n),text:t,t:G.T,len,until:G.T+len+1};SD.mumble(id,t);await nap(len);S.cc=null;S.speak=null;cut('host');await say('meet-re');}}
   cut('pend');await say('pend-rule',{cuts:[[.72,()=>cut('host')]]});}
  // ================= three Temple Games
  if(want('games')){S.pend=[0,0];
   for(let g=LAB.game||0;g<3;g++){const gm=lg.games[g],val=g===2?1:.5,duo=!!GAMES.KIND[gm[0]].duo,go=take=>({kind:gm[0],who:duo?2:g%2,skill:clamp(.26+skill*.36-take*.1,.1,.8),solo:duo&&alone,cat:lg.id==='cats'});S.game=gm;S.gameSt=GAMES.init(1,go(0));S.pop=[0,0];S.rv=null;cut('host',{doors:true});G.music(SONGS.jungle,.5);await say('g'+(g+1));cut('olmec');await tell(`G-${lg.id}-${g}`,'o',gm[3],{secs:.4,cuts:[[.3,()=>cut('game',{label:gm[1],demo:true})]]});
    for(let take=0;;take++){const who=duo?2:g%2;S.pop=[0,0];S.rv=null;const q=await live({sim:GAMES,shot:'game',key:'gameSt',duo,field:VW.gameField,over:.5,opts:go(take),before:async()=>{if(!gameSongs.length)G.music(SONGS.game,1);SD.play('clock');if(!alone&&!duo)await flag(`${S.names[who].toUpperCase()}, YOU'RE UP!`,real&&real.me!==who?'your partner plays this one':'');else if(!alone&&duo&&G.np>1)await flag('BOTH OF YOU!',`${S.names[0]}: left side · ${S.names[1]}: right side`);},go(){SD.play('go');if(gameSongs.length)gameSong();},
      ev:(e,q2)=>{VW.gameEv(e,G.W,G.H,q2);SD.game(e,q2);if(e[0]==='ten')call('time10',2);if(e[0]==='point'&&!e[1])G.vib(14);if(e[0]==='ouch'&&!e[1]){G.shake(8);G.vib(40);}if(e[0]==='fall'&&!e[1])G.shake(8);if(e[0]==='end'){SD.play('horn');if(gameSongs.length)G.music(null);}}});if(gameSongs.length)G.music(SONGS.jungle,.5);
     const w=q.win;if(w!==1){S.pend[0]+=val;giveTo(duo?null:who,duo?60:40);}if(w!==0)S.pend[1]+=val;cut('trio',{side:w===1?1:0,cheer:1,showPend:true,gave:[val,G.T+.4]});SD.crowd('cheer',.5);SD.play('pendant');await say(w<0?'tie':w===0?'win-us':'win-them',{secs:1.6});
     // out after the last game: one more go at it, if you like
     if(g===2&&S.pend[0]<S.pend[1]){const p0=[...S.pend];cut('trio',{mood:'sad',cheer:-1,showPend:true});await say('games-out');if(!await lost('THEY HAVE MORE PENDANTS!',null))return bye(false,'out at the Temple Games');await say2('take-'+(1+take%2));S.pend=[p0[0],p0[1]-val];continue;}break;}}
   if(S.pend[0]===S.pend[1]){cut('host',{showPend:true});await say('tb-1');cut('olmec');await say('tb-2');const qs=[Q(spare),...order.map(Q)];S.keep=[S.four,S.usF];S.four=[S.us,S.them];S.usF=0;S.stepSt=null;const q=await live({...quiz(qs,{tb:true}),opts:{qs:qs.map(c=>({right:c.right,a:c.a,all:c.all})),us:0,teams:2,need:1,adv:1,skill:clamp(.2+skill*.35,.1,.7)}});const won=q.out.includes(0);
    if(!won){if(!await lost('THEY WERE FASTER!','games-out'))return bye(false,'lost the tiebreaker');await say2('take-1');}[S.four,S.usF]=S.keep;}
   cut('trio',{cheer:1});SD.crowd('cheer',.7);SD.play('win');await say('games-win',{cuts:[[.6,()=>cut('crowd')]]});}
  // ================= the Temple Run
  void voices(common.filter(k=>/^run|^tour|^who|^gate|^go-|^door|^locked|^wrong|^mk|^guard|^second|^half|^relic|^t\d|^lose|^prize|^olmec|^bye|^win-1/.test(k)));
  if(want('break')){cut('host');await say('break-2');cut('bumper');G.music(SONGS.theme,.9);await nap(2.4);await s.getReady?.(CM.breakKeys(adB),{decode:false});await ad(adB);cut('bumper');G.music(SONGS.temple,.8);await nap(2);}
  const pend=want('games')?clamp(S.pend[0],1,2):LAB.pend??1.5;
  if(want('tour')){cut('two');G.music(SONGS.temple,.4);await say('run-hi');cut('host');await say('run-guards',{cuts:[[.12,()=>cut('guard')],[.38,()=>cut('host')]]});if(pend===1.5){cut('pend');await say('run-half');}
   S.T=TEMPLE.makeTemple(seedT,{pend:[1,pend-1]});S.T.key=seedT;cut('olmec');S.tourT=G.T;await say('tour-0',{cuts:[[.4,()=>cut('tour',{tourRoom:-1,tourT:G.T})]]});const way=S.T.way,seen=new Set(['ledges','cave']);const [I0,I1]=TEMPLE.INS,rooms=[way[0]===I1?I1:I0,way[0]===I1?I0:I1,...way.slice(1).filter(i=>{const id=S.T.rooms[i].id;if(seen.has(id))return false;seen.add(id);return true;}).slice(0,3)];if(!rooms.includes(S.T.relicAt)){rooms.length=Math.min(rooms.length,4);rooms.push(S.T.relicAt);}let from=-1;for(const i of rooms){cut('tour',{tourFrom:from,tourRoom:i});from=i;SD.play('whoosh2');await say('tour-'+S.T.rooms[i].id,{secs:1.4});if(!s.alive)return;}cut('relic');await say('tour-end',{cuts:[[.34,()=>cut('look',{look:['all'],lookL:true})],[.72,()=>cut('olmec')]]});}
  let res=null;if(want('run')){cut('trio');G.music(SONGS.temple,.5);let firstIn=0;if(!st.auto){void title('who','k',LINE.get('who').t);firstIn=await T.decide(0,()=>T.choose('WHO GOES IN FIRST?',[{id:0,label:S.names[0].toUpperCase(),tone:'gold'},{id:1,label:S.names[1].toUpperCase(),tone:'blue'}],{auto:0}),{text:`${G.names[0]} is deciding`,fallback:()=>0});S.cc=null;}
   const flip=!!firstIn,base={...TEMPLE.sim,init:(_,o)=>{const q=TEMPLE.sim.init(seedT,o);q.key=seedT;return q;}},teamT=S.teams[S.us],ids0=[...teamT.ids],nm0=[...S.names];if(flip){teamT.ids=[ids0[1],ids0[0]];S.names=[nm0[1],nm0[0]];}
   // the bars go down, the runner stands at the foot of the stairs
   S.runSt=TEMPLE.sim.init(seedT,{pend:[1,pend-1],solo:false});S.runSt.key=seedT;S.T=S.runSt;S.gate=0;S.gateBusy=true;S.overT=null;cut('run');SD.play('gate');{const l=LINE.get('gate').t,v=title('gate','k',l),t0=G.T;let done=false;v.then(()=>{done=true;});await T.step({skippable:true,frame(){S.gate=clamp((G.T-t0-.5)/2.2,0,1);if(done||st.fast)this.end();},tap(){if(this.t>.4){SH.skip();this.end();}},auto(){this.end();}});S.cc=null;S.gate=1;S.gateBusy=false;}
   // seat 0 of the sim = whoever goes first
   const sim=flip?{...base,step:(t,i)=>TEMPLE.sim.step(t,[i[1],i[0]]),bot:(t,i,k,m)=>TEMPLE.sim.bot(t,1-i,k,m)}:base;let near=false;S.msgs=[];const said=new Set();
   res=await live({sim,shot:'run',key:'runSt',field:SHOT.runField,noCount:true,over:4.2,opts:{pend:[1,pend-1],solo:false},act:(id,t)=>/^in/.test(id)&&t.state==='gate'?{x:+id[2],y:.5}:null,before:async()=>{G.music(SONGS.run,1);SD.play('clock');},
    each(t){S.T=t;if(t.over&&S.overT==null){S.overT=G.T;if(!t.won){SD.crowd('aww',.6);G.music(null);}}const c=Math.ceil(t.left/60);for(const [n,k] of [[120,'t2'],[60,'t1'],[30,'t30'],[10,'t10']])if(c<=n&&c>n-3&&!said.has(k)){said.add(k);call(k,2);}if(c<=10&&c!==S.lastC){S.lastC=c;SD.play('tick');}S.msgs=S.msgs.filter(m=>G.T-m.t<1.2);},
    ev(e,t){const [n,a,b]=e;SD.run(e,t);if(n==='msg'){S.msgs.push({text:a,t:G.T});if(/BACKWARDS/.test(a))call('mk-back',2);else if(/FIRST/.test(a)&&/BASE|MIDDLE/.test(a))call('mk-order');}
     else if(n==='enter'){giveTo(alone?null:flip?1-t.who:t.who,t.hasRelic?0:10);if(t.hasRelic)return;if(a===t.relicAt&&!near){near=true;call('relic-near',2);}else if(!t.rooms[a].solved&&!t.rooms[a].guard?.on)call('go-'+b,2);}
     else if(n==='solved'){G.flash('#ffe9a0',.12);G.vib(25);if(!t.rooms[t.g.room]?.guard)call('door');}else if(n==='locked')call('locked');else if(n==='wrong')call('wrong');
     else if(n==='guard'){G.shake(16);G.flash('#ff3a1a',.25);G.vib(160);call('guard',2);}else if(n==='give'){call('guard-free',2);}else if(n==='taken'){call(t.who===1&&!t.over?'second':'guard-out',2);if(!t.over)S.msgs=[];}
     else if(n==='relic'){G.shake(10);G.flash('#fff2a0',.5);call('relic',2);SD.crowd('cheer',.8);if(!realOf('run').length)G.music(SONGS.escape,1);/* the real song goes on to the end of the run */giveTo(alone?null:flip?1-t.who:t.who,100);}else if(n==='half')call('half-got',2);else if(n==='out'){S.overT=G.T;SD.crowd('cheer',1);G.music(SONGS.win,.9);call('win-1',2);}}});
   teamT.ids=ids0;S.names=nm0;if(res.won)giveTo(null,150+Math.ceil(res.left/60));
   if(res.won){cut('trio',{cheer:1,holdUp:true});SD.play('win');SD.crowd('cheer',1);await nap(2.6);cut('crowd');await nap(1.6);cut('olmec');await say('olmec-win');}
   else{G.music(SONGS.sad,.7);cut('trio',{mood:'sad',cheer:-1});await say(res.left<=0?'lose-time':'lose-guard',{cuts:[[.55,()=>cut('crowd',{crowdSad:true})]]});cut('olmec');await say('olmec-lose');}}
  return bye(!!res?.won,res?(res.won?`${lg.short} is out with ${Math.ceil(res.left/60)} seconds left`:res.gotRelic?`had ${lg.short.toLowerCase()} in their hands`:'lost in the temple'):'',res||{entered:[1]});
 });
 // ---------- "AMBER, YOU'RE UP!"
 async function flag(a,b){SD.play('gongsoft');await T.step({frame(){if(this.t>(st.fast?.03:2))this.end();},tap(){if(this.t>.3)this.end();},over(q,W,H){const k=clamp(this.t*5,0,1);G.dim(.45*k);G.text(a,W/2,H*.44,clamp(W*.11,30,66)*(1.4-.4*k),{edge:'#1a0a02',col:'#ffe07a',max:W*.94,alpha:k});if(b)G.small(b,W/2,H*.44+clamp(W*.09,26,52),clamp(W*.04,13,19),{edge:'#000',max:W*.94});}});}
 async function say2(k){cut('host');await say(k);}
 // out: go home, or "take two"
 async function lost(head,line){cut('trio',{mood:'sad',cheer:-1});SD.crowd('aww',.6);if(line)await say(line);const v=await T.decide(0,()=>T.choose(head,[{id:'again',label:'🎬 TAKE TWO!',sub:'the director says do it again',tone:'gold'},{id:'home',label:'GO HOME',sub:'with a present',tone:'dark'}],{auto:'again'}),{text:`${G.names[0]} is deciding`,fallback:()=>'again'});return v!=='home';}
 async function ad(b){SH.stopAll?.();G.music(null);SH.musicOff?.(.3);const nap2=ms=>new Promise(res=>{let t0=performance.now();const iv=setInterval(()=>{if(!s.alive||skipAd){clearInterval(iv);res();}else if(s.paused)t0+=50;else if(performance.now()-t0>ms){clearInterval(iv);res();}},50);});let skipAd=st.fast,done=false;S.wipe=null;S.shot='ad';S.adDraw=(q,W,H)=>{q.fillStyle='#000';q.fillRect(0,0,W,H);};if(!st.fast)void CM.playBreak(b,{setDraw:f=>{S.adDraw=f;},wait:nap2,alive:()=>s.alive&&!skipAd}).catch(()=>{}).then(()=>{done=true;});else done=true;
  await T.step({frame(){if(done||skipAd)this.end();},tap(){if(this.t>1.2)skipAd=true;},auto(){skipAd=true;},over(q,W,H){if(this.t>1.2)G.small('tap to skip',W-12,H-14,12,{al:'right',col:'rgba(255,255,255,.6)',edge:'#000'});}});skipAd=true;S.adDraw=null;S.shot='black';}
 // ---------- prizes, goodbye, credits
 async function bye(won,label,run=null){const lg=S.legend;await voices(LINES.map(l=>l[0]).filter(k=>/^prize|^bye|^olmec/.test(k)));let SP=null;try{SP=require('src/data/showPrizes.js');}catch{}const pickOf=(L,ok=()=>true)=>{const l=(L||[]).filter(p=>SP.hasPhoto(p[0])&&ok(p));return l[Math.floor(R()*l.length)]||null;};
  const list=[];if(SP){const kid=p=>/toy|tech|outdoor/.test(p[4]||'');if(!run)list.push(['prize-c',pickOf(SP.PRIZES)]);else{list.push(['prize-1',pickOf(SP.BID_PRIZES,kid)||pickOf(SP.PRIZES)]);if(run.gotRelic)list.push(['prize-2',pickOf(SP.MID_PRIZES)]);if(run.won)list.push(['prize-3',pickOf(SP.TRIPS)]);}}
  G.music(won?SONGS.win:SONGS.lounge,.5);const loot=[];
  for(const [k,p] of list)if(p){const name=p[1];await s.getReady?.(['prize:'+SP.photoKey(p[0])],{decode:false});let i2=null;for(let t=0;t<(st.fast?1:40)&&s.alive;t++){i2=SP.prizePhoto(p[0]);if(i2?.naturalWidth||i2?.width)break;await wait1(70);}if(!loot.length){cut('olmec',{doors:true});await nap(.8);}cut('prize',{prizeIt:{name,emoji:p[3]},prizeImg:i2||null,prizeT:G.T});SD.play('reveal');SD.crowd('cheer',.45);await say(k);await nap(1.9);loot.push(name);}
  cut('trio',{cheer:1,holdUp:won});SD.crowd('applause',.5);await say(won?'bye-win':'bye-lose',{cuts:[[.2,()=>cut('host')],[.76,()=>cut('trio',{cheer:1,holdUp:won,pose:'wave'})]]});
  cut('credits',{credT:G.T});G.music(SONGS.credits,1);SD.crowd('applause',.4);await T.step({frame(){if(S.credEnd&&this.t>3||st.fast||this.t>60)this.end();},tap(){if(this.t>.8)this.end();},auto(){this.end();}});G.music(null);
  const sc=S.pts.map(v=>Math.round(v)),text=`${S.names.join(' & ')}, the ${TEAM[S.teams[S.us].team].name}: ${won?'out of the temple!':label}${loot.length?' · won '+loot.join(', '):''}`;
  // two of you are ONE team: the result is the team's (won = out of the temple with the artifact), each one's points stand beside it
  if(!alone){s.cooperative=true;s.teamResult={kind:'survival',title:won?'OUT OF THE TEMPLE!':'The temple keeps it',text,won:!!won,tied:false,humanTotal:sc[0]+sc[1],cpuTotal:0,cpuScores:[0,0],duration:0};}
  if(alone){if(s.solo)soloFinish(s,sc[0],won?1:0,text,won);else s.finish([sc[0]],text);}else G.finish(sc,text);}}
Object.assign(exports,{hiddenTemple});
