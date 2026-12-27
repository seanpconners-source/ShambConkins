// WHO WANTS TO BE A MILLIONAIRE (id trivia-hardcore), the Regis era, cut like the broadcast (owner, Dec 20: "cut exactly like the
// show... see the contestants, their families... compete to get up... all of it"): the crane shot and the theme, ten contestants
// on the Fastest Finger riser (our players + characters), Fastest Finger (put four in order, fastest right answer gets the hot
// seat; a guest who wins plays off camera), the walk-on, "who's here with you" and the family cut, a little chat (the
// character's own quote), the rules, "let's play", then the questions with the director cutting between the two-shot, the
// contestant's close-up, Regis and the family; "final answer", the lock, the stare, the reveal; 50:50, Ask the Audience (the
// audience shot, the vote chart), Phone a Friend (the phone screen, their face, the 30-second clock); commercial breaks
// (src/engines/gameshow/commercials.js); the check, goodbye, the sign-off. Regis = his real clips + the free fish.audio lines
// (src/engines/wm/sound.js); the shots draw GPT's pictures when they're in (src/engines/wm/stage.js). Each player gets the hot
// seat once (after 4 Fastest Fingers the ones still waiting are called up). Highest bank wins. Vs CPU: the CPU competes and
// plays its own ladder. Online: both phones play their own ladder at once ({p} progress, {fin} the bank).
const {createPacer,onShowTap}=require('src/engines/gameshow/pacer.js');
const {store}=require('src/state.js');
const {shuffle,escapeHTML:e}=require('src/utils.js');
const {portraitHTML}=require('src/assets.js');
const {holdMusic,releaseMusic}=require('src/audio.js');
const {triviaPool}=require('src/engines/trivia.js');
const {WM_QUESTIONS,WM_FASTEST,orderOf}=require('src/data/millionaireQuestions.js');
const {isCpu,cpuSkill,cpuTriviaPick,cpuThinkTime}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const CM=require('src/engines/gameshow/commercials.js');
const {nameKey}=require('src/data/tpirVoice.js');
const {faceKeys}=require('src/gameFiles.js');
const {createWmSound,WM_BED}=require('src/engines/wm/sound.js');
const ST=require('src/engines/wm/stage.js');
const {lookOf}=require('src/data/castLooks.js');
// GPT's two contestant bodies: a = the man's blue shirt, b = the woman's burgundy blouse (creatures: either)
const bodyFor=(id,i)=>({f:'b',m:'a'})[lookOf(id).build]||(i%2?'b':'a');
const {guestDeck,facePool}=require('src/engines/gameshow/guests.js');
const {quoteOf}=require('src/data/characterQuotes.js');

const LADDER=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
const SAFE=new Set([4,9]);
// the title theme (24 s, its big finish at 20): how long the logo stays up before the host walks out, and after his good night (owner, Dec 24:
// "hold on the intro logo longer so the title theme can play longer... the end theme too"). A tap moves on.
const LOGO_HOLD=11500,END_HOLD=11000;
const money=n=>'$'+n.toLocaleString('en-US');
const levelOf=r=>r<5?'easy':r<10?'medium':r<14?'hard':'impossible';
// Your chance of getting help right, by question level (audience, friend).
const HELP={easy:.92,medium:.78,hard:.6,impossible:.42};

const CSS=`.wm-ui{position:absolute;inset:0;z-index:4;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"top top" "say tree" "q q";gap:6px 10px;padding:var(--wm-top,44px) max(10px,var(--sa-r)) calc(36px + env(safe-area-inset-bottom)) max(10px,var(--sa-l));color:#fff;font-family:"SC Nunito",system-ui,sans-serif;touch-action:manipulation}
 @media (min-aspect-ratio:1/1){.wm-ui{grid-template-areas:"top tree" "say tree" "q tree"}}
 .wm-top{grid-area:top;display:flex;align-items:center;gap:8px;min-width:0}
 .wm-lifes{display:flex;gap:6px}
 .wm-ui button.wm-life{width:clamp(46px,13vmin,62px);height:clamp(32px,8.6vmin,42px);min-height:0;margin:0;padding:0;border:2px solid #9fb6ff;border-radius:50%;background:radial-gradient(#1d3aa8,#050d45);color:#fff;font:800 clamp(10px,2.6vmin,13px)/1 "SC Nunito",sans-serif;box-shadow:0 0 10px #4d8dff66}
 .wm-ui button.wm-life:disabled{opacity:.28;border-color:#556;box-shadow:none}
 .wm-ui button.wm-walk{margin:0 0 0 auto;min-height:32px;padding:4px 12px;border:1.5px solid #ffd76a;border-radius:999px;background:#0008;color:#ffd76a;font:800 12px/1.1 "SC Nunito",sans-serif;box-shadow:none}
 .wm-ui button.wm-walk:disabled{opacity:.3}

 .wm-say{grid-area:say;min-width:0;min-height:0;overflow:hidden;align-self:start;display:flex;flex-direction:column;gap:8px}
 .wm-host{padding:7px 11px;border-radius:12px;background:#02062ecc;border:1px solid #4d6fe066;font:700 clamp(12px,3vmin,15px)/1.3 "SC Nunito",sans-serif}
 .wm-host:empty{display:none}
 .wm-host .portrait{width:42px;height:42px;float:left;margin:0 8px 2px 0}
 .wm-aud{display:flex;gap:6px;align-items:flex-end;height:clamp(64px,18vmin,110px);padding:6px 8px 0;border-radius:12px;background:#02062ecc;border:1px solid #4d6fe066}
 .wm-aud div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font:800 11px/1.2 "SC Nunito",sans-serif}
 .wm-aud i{display:block;width:70%;background:linear-gradient(#ffd76a,#ff9a1f);border-radius:3px 3px 0 0;transition:height .9s cubic-bezier(.2,.8,.2,1)}
 .wm-tree{grid-area:tree;width:clamp(128px,36vmin,178px);display:grid;grid-auto-rows:minmax(0,1fr);margin:0;padding:4px;list-style:none;border-radius:10px;background:#02062ed9;border:1px solid #4d6fe066;font:800 clamp(10.5px,2.6vmin,13.5px)/1 "SC Nunito",sans-serif;color:#ff9a1f;min-height:0}
 .wm-tree li{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:0 7px;border-radius:999px;min-height:0;white-space:nowrap}
 .wm-tree li.safe{color:#fff}.wm-tree li.done{opacity:.55}
 .wm-tree li.now{background:linear-gradient(#ffb43a,#e8780f);color:#10062a}
 .wm-q{grid-area:q;display:flex;flex-direction:column;gap:6px;min-width:0}
 .wm-qt,.wm-ui button.wm-a{--cut:clamp(10px,3vmin,18px);clip-path:polygon(var(--cut) 0,calc(100% - var(--cut)) 0,100% 50%,calc(100% - var(--cut)) 100%,var(--cut) 100%,0 50%)}
 .wm-qt{display:flex;align-items:center;justify-content:center;text-align:center;min-height:clamp(58px,15vmin,92px);padding:8px calc(var(--cut) + 8px);background:linear-gradient(#0f2a9e,#040a48 55%,#0a1c7c);box-shadow:inset 0 0 0 2px #9fb6ff;font:800 clamp(13.5px,3.5vmin,18px)/1.22 "SC Nunito",sans-serif}
 .wm-ans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
 @media (max-aspect-ratio:3/4){.wm-ans{grid-template-columns:minmax(0,1fr)}}
 .wm-ui button.wm-a{display:flex;align-items:center;gap:7px;min-height:clamp(38px,10vmin,52px);margin:0;padding:3px calc(var(--cut) + 6px);border:0;border-radius:0;text-align:left;color:#fff;background:linear-gradient(#0f2a9e,#040a48 55%,#0a1c7c);box-shadow:inset 0 0 0 2px #9fb6ff;font:700 clamp(12.5px,3.2vmin,16px)/1.15 "SC Nunito",sans-serif;transition:background .15s}
 .wm-ui button.wm-a b{color:#ff9a1f;flex:none}
 .wm-ui button.wm-a:disabled{cursor:default;color:#fff}
 .wm-ui button.wm-a.gone{visibility:hidden}
 .wm-ui button.wm-a.sel{background:linear-gradient(#ffb43a,#e8780f);color:#10062a}.wm-ui button.wm-a.sel b{color:#fff}
 .wm-ui button.wm-a.ok{background:linear-gradient(#55e06a,#128a2c);color:#fff;animation:wm-flash .3s 4 alternate}.wm-ui button.wm-a.ok b{color:#fff}
 @keyframes wm-flash{to{filter:brightness(1.7)}}
 .wm-final{display:flex;gap:8px;justify-content:center;min-height:42px}
 .wm-ui button.wm-go{margin:0;min-height:42px;padding:6px 18px;border:0;border-radius:999px;background:#ffd76a;color:#10062a;font:400 clamp(17px,4.4vmin,22px)/1 "SC Bangers",Impact,sans-serif;letter-spacing:.05em;box-shadow:0 4px 14px #ffb43a66}
 .wm-ui button.wm-go:disabled{visibility:hidden}
 .wm-end{position:absolute;inset:0;z-index:6;display:grid;place-items:center;text-align:center;background:#02041fd9;padding:20px;animation:wm-in .35s}
 .wm-end h2{margin:0;font:400 clamp(40px,13vmin,84px)/1 "SC Bangers",Impact,sans-serif;color:#ffd76a;text-shadow:0 0 28px #ff9a1f}
 .wm-end p{margin:8px 0 0;font:800 clamp(14px,3.6vmin,20px)/1.3 "SC Nunito",sans-serif;color:#fff}
 @keyframes wm-in{from{opacity:0;transform:scale(1.06)}}`;
const CSS2=`.wm-ui.hide{display:none}
 .wm-ui button.wm-a{transition:background .15s,opacity .25s}.wm-ui button.wm-a.yet{opacity:0;transition:none}.wm-ui.reading button{pointer-events:none}.wm-ui.reading button.wm-a:not(.yet){opacity:1}
 .wm-cap{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:5;max-width:min(92vw,720px);padding:7px 14px;border-radius:10px;background:#02062ee0;border:1px solid #4d6fe066;color:#fff;font:700 clamp(13px,3.2vmin,17px)/1.3 "SC Nunito",sans-serif;text-align:center;pointer-events:none}
 .wm-cap:empty{display:none}.wm-cap b{color:#ffd76a}
 .wm-ff{position:absolute;inset:auto 0 0 0;z-index:6;display:flex;flex-direction:column;gap:6px;padding:10px max(10px,var(--sa-r)) calc(14px + env(safe-area-inset-bottom)) max(10px,var(--sa-l));background:linear-gradient(transparent,#02041ff2 18%);color:#fff;font-family:"SC Nunito",sans-serif}
 .wm-ff .wm-qt{min-height:0}
 .wm-ff-slots{display:flex;gap:6px;justify-content:center;font:800 clamp(14px,3.6vmin,19px)/1 "SC Nunito",sans-serif}
 .wm-ff-slots span{min-width:2.2em;padding:6px 8px;border-radius:8px;background:#0b1660;border:1.5px solid #9fb6ff;text-align:center;color:#ffd76a}
 .wm-ff-row{display:flex;gap:8px;justify-content:center}
 .wm-ff-t{align-self:center;min-width:5.6em;text-align:center;font:800 14px/1 "SC Nunito",sans-serif;color:#9fb6ff}.wm-ff-t.on{color:#ffd76a}
 .wm-ff button.wm-clr{margin:0;min-height:34px;padding:4px 14px;border:1.5px solid #9fb6ff;border-radius:999px;background:#0008;color:#fff;font:800 13px/1 "SC Nunito",sans-serif;box-shadow:none}
 .wm-ui.tree-only .wm-top,.wm-ui.tree-only .wm-say,.wm-ui.tree-only .wm-q{visibility:hidden}
 .wm-chip{display:none;padding:4px 9px;border-radius:999px;background:#0008;border:1px solid #ffb43a99;color:#ffd76a;font:800 12px/1 "SC Nunito",sans-serif;white-space:nowrap}
 @media (max-aspect-ratio:1/1){.wm-ui.asking .wm-tree{display:none}.wm-ui.asking .wm-chip{display:inline-block}.wm-ui.tree-only .wm-tree{width:min(58vw,250px)}}
 @media (max-height:480px){.wm-ui .wm-qt{min-height:40px;padding-top:3px;padding-bottom:3px}.wm-ui button.wm-a{min-height:31px}.wm-final{min-height:32px}.wm-ui button.wm-go{min-height:32px;padding:3px 14px}.wm-q{gap:4px}.wm-ans{gap:4px}}`;
// GPT's question/answer lozenges (wm:q-frame, a-frame, a-frame-sel, a-frame-right): drawn as border images so the pointed
// ends and lead lines keep their shape whatever the width (slices measured on the pictures: the ends are 186/300 and 133/150
// of the height); without them the drawn lozenges above stay
function frameCSS(){const WS=require('src/data/wmSprites.js'),u=n=>{const x=WS.urlOf?.(n);return x?`url("${String(x).replace(/"/g,'%22')}")`:null;};
 const q=u('q-frame'),a=u('a-frame'),sel=u('a-frame-sel'),ok=u('a-frame-right');let c='';
 if(q)c+=`.wm-ui .wm-qt{clip-path:none;background:none;box-shadow:none;border-style:solid;border-width:0 clamp(36px,9.3vmin,57px);border-image:${q} 0 186 fill/0 clamp(36px,9.3vmin,57px) stretch;padding:8px 4px;text-shadow:0 1px 3px #000c}`;
 if(a){c+=`.wm-ui button.wm-a{clip-path:none;background:none;box-shadow:none;border-style:solid;border-width:0 clamp(30px,8vmin,42px);border-image:${a} 0 133 fill/0 clamp(30px,8vmin,42px) stretch;padding:3px 2px;text-shadow:0 1px 3px #000c}`;
  if(sel)c+=`.wm-ui button.wm-a.sel{background:none;border-image-source:${sel};color:#10062a;text-shadow:none}`;
  if(ok)c+=`.wm-ui button.wm-a.ok{background:none;border-image-source:${ok};color:#fff}`;}
 // the money tree: GPT's panel with its oval band cut off (money-tree-rows = bottom rim flipped up as the top, rows below):
 // its 15 painted rows are 75/72/.../52 px of 1121, so the grid tracks follow them exactly; ::before/::after = the rims
 const mt=u('money-tree-rows');if(mt)c+=`.wm-ui .wm-tree{background:${mt} 0 0/100% 100% no-repeat;border:0;border-radius:0;padding:0 8.4%;gap:0;grid-template-rows:minmax(0,30fr) minmax(0,75fr) minmax(0,72fr) minmax(0,73fr) minmax(0,72fr) minmax(0,73fr) minmax(0,72fr) minmax(0,73fr) minmax(0,72fr) minmax(0,71fr) minmax(0,72fr) minmax(0,72fr) minmax(0,72fr) minmax(0,72fr) minmax(0,72fr) minmax(0,52fr) minmax(0,26fr);grid-auto-rows:0}.wm-ui .wm-tree::before,.wm-ui .wm-tree::after{content:''}.wm-ui .wm-tree li{border-radius:3px;margin:2% 0;padding:0 6px}.wm-ui .wm-tree li:last-child{margin:0}.wm-ui .wm-tree li.now{box-shadow:0 0 8px #ffb43a}`;
 return c;}

async function millionaire(s){
 const [,g]=s.canvas(680,780,{fill:true}),fb=fullBleed(s,{bg:'#02041f'});
 const net=s.online||null,me=net?net.me:0,cpu=isCpu(s),scores=s.players.map(()=>0);if(cpu)s.hotseat=true;
 const board=s.origin==='board',alone=s.players.length<2;
 const R=Math.random,snd=createWmSound(R);// sound picks never touch s.random (both phones deal the same questions online)
 const css=document.createElement('style');css.textContent=CSS+CSS2+frameCSS();document.head.append(css);
 s.body.style.position='relative';const ui=document.createElement('div');ui.className='wm-ui hide';ui.style.setProperty('--wm-top',(fb.top||40)+6+'px');s.body.append(ui);
 const cap=document.createElement('div');cap.className='wm-cap';s.body.append(cap);
 holdMusic(6*3600);s.cleanup(()=>{css.remove();ui.remove();cap.remove();snd.stop();releaseMusic();});
 const seen=new Set(net?[]:store.profile.recentTrivia||[]);
 const deal=()=>LADDER.map((_,r)=>{const own=shuffle(WM_QUESTIONS[r].map(q=>({...q,difficulty:levelOf(r)})),s.random),q=own.find(x=>!seen.has(x.id))||shuffle(triviaPool('mixed',levelOf(r)),s.random).find(x=>!seen.has(x.id))||own[0];seen.add(q.id);return q;});
 const sets=s.players.map(()=>deal());
 const st={player:net?me:0,rung:0,q:null,order:[],shown:4,sel:null,phase:'show',life:{fifty:true,aud:true,tel:true},gone:new Set(),hot:null};
 let theirBank=null,theirRung=0,wake=null,breaks=0;
 // ---- the cast: the players, nine Fastest Finger guests, each player's family/friend in the audience, the audience
 const P=s.players.map((p,i)=>({i,id:p.character,name:p.name,owner:p.owner,shirt:i?4:0,body:bodyFor(p.character,i)}));
 const deck=guestDeck(s.seed,P.map(p=>p.id),'wm-guests'),guests=[];for(let k=0;k<12;k++){const d=deck();if(d)guests.push({id:d.id,name:d.name,short:d.short,shirt:k+2,body:bodyFor(d.id,k)});}
 // the family (src/data/family.js): the closest one in the middle; one more is the friend on the phone (not a dog, if there's anybody else)
 const FACES=new Set(facePool());
 for(const p of P){const l=require('src/data/family.js').familyOf(p.id,4,{rand:R,prefer:FACES,fill:()=>deck()?.id});while(l.length<3)l.push({id:guests[l.length]?.id||P[0].id,rel:'friend'});const o=[l[1],l[0],l[2]];p.family=o.map(x=>x.id);p.rel=o.map(x=>x.rel);p.famNames=o.map(x=>require('src/data/family.js').famName(x.id,x.rel).name);
  p.friend=([l[3],...l].find(x=>x&&!/dog/.test(x.rel))||l[0]).id;}
 const audience=(()=>{const d=guestDeck(s.seed,[...P.map(p=>p.id),...guests.map(x=>x.id)],'wm-audience'),out=[];for(let k=0;k<26;k++){const x=d();if(x)out.push(x.id);}return out.length>=8?out:guests.map(x=>x.id);})();
 const nameOfId=id=>{const g0=guests.find(x=>x.id===id);if(g0)return g0.name;try{return require('src/engines/gameshow/guests.js').nameOf(id)||'a friend';}catch{return 'a friend';}};
 const ff10=()=>[...P.slice(0,2).map(p=>({...p,player:true})),...guests.slice(0,10-Math.min(2,P.length))];
 // ---- the director: what the camera shows (drawn every frame), captions, Regis's mouth
 const sh={name:'crane',t0:0,logo:0,lt:null,walk:0,who:null,mood:'normal',hi:0,phone:null,chart:null,check:null,ffWin:-1,ffTimes:null,famMood:'normal',regMood:'neutral'};
 let time=0,talking=false,adDraw=null;
 const FF_PAN=1.0,STATES=['Ohio','Texas','New Jersey','Florida','Oregon','Michigan','Georgia','Arizona','Maine','Nevada'],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let held=false;const cut=(name,o={})=>{if(held&&!o.force)return;if(name!=='ff')easeCam.id=null;Object.assign(sh,{lt:null,...o,name,t0:time});};
 const hot=()=>st.hot?P[st.hot.i]:P[st.player];
 // the free part of the screen (what the question panel, the money tree, the Fastest Finger pad and the caption leave):
 // every shot frames its people inside it, so nobody sits under the graphics on any screen (owner, Dec 20)
 let freeR=null,freeT=-1;
 function freeRect(W,H){if(freeR&&time-freeT<.2&&freeR.W===W&&freeR.H===H)return freeR;freeT=time;
  const cr=g.canvas.getBoundingClientRect(),sx=W/(cr.width||W),sy=H/(cr.height||H),Y=y=>(y-cr.top)*sy,X=x=>(x-cr.left)*sx;
  const r={x0:0,y0:Math.max(8,(fb.top||40)*.6),x1:W,y1:H,W,H};const vis=el=>el&&el.offsetParent!==null&&getComputedStyle(el).visibility!=='hidden';
  const ffb=document.querySelector('.wm-ff');if(ffb)r.y1=Math.min(r.y1,Y(ffb.getBoundingClientRect().top)-4);
  if(!ui.classList.contains('hide')){const top=ui.querySelector('.wm-top'),q=ui.querySelector('.wm-q'),tr=ui.querySelector('.wm-tree');
   if(vis(top))r.y0=Math.max(r.y0,Y(top.getBoundingClientRect().bottom)+4);if(vis(q))r.y1=Math.min(r.y1,Y(q.getBoundingClientRect().top)-4);
   if(vis(tr)){const b=tr.getBoundingClientRect();if(X(b.left)>W*.45)r.x1=Math.min(r.x1,X(b.left)-6);}}
  if(cap.textContent&&cap.offsetParent&&r.y1>H*.8)r.y1=Math.min(r.y1,Y(cap.getBoundingClientRect().top)-4);
  if(r.y1-r.y0<H*.22)r.y0=Math.max(0,r.y1-H*.22);freeR=r;return r;}
 const ffPan={c:0,v:0,d:1};const easeCam={};let lastDt=1/60;
 s.frame((dt,t)=>{if(!s.alive)return;time=t;lastDt=dt||1/60;const W=s.W,H=s.H,k=time-sh.t0;g.save();try{drawShot(W,H,k);}catch(e){console.error(e);}g.restore();});
 const cam=(base,focus,W,H,extra={})=>ST.backdrop(g,W,H,time,base,{focus,rect:freeRect(W,H),ease:easeCam,id:sh.t0,dt:lastDt,...extra});
 function drawShot(W,H,k){const t=time,c=hot(),hi=st.rung>=10&&st.phase!=='show'?1:sh.hi,R0=freeRect(W,H),lt=()=>{if(sh.lt)ST.lowerThird(g,W,H,sh.lt[0],sh.lt[1],k*3,R0.y1);};
  if(sh.name==='ad'){if(adDraw)adDraw(g,W,H);else{g.fillStyle='#000';g.fillRect(0,0,W,H);}return;}
  switch(sh.name){
  case 'crane':{const bd=ST.backdrop(g,W,H,t,'set-wide',{floorY:.66,zoom:.9-Math.min(.25,k*.02),zoomPic:1.14-Math.min(.14,k*.0115)});if(!bd){const fy=H*.66;ST.chair(g,W*.45,fy,H*.14,1);ST.chair(g,W*.55,fy,H*.14,-1);}
   if(sh.logo){const a=Math.min(1,k/1.2),r=Math.min(W,H)*.28*(.85+.15*a+Math.min(.16,k*.011));g.globalAlpha=a;ST.logo(g,W/2,H*.36,r,t);g.globalAlpha=1;}lt();if(sh.fade){g.fillStyle=`rgba(0,0,0,${clamp((t-sh.fade)/1.3,0,1)})`;g.fillRect(0,0,W,H);}break;}
  case 'host':{const p=Math.min(1,k/ST.WALK_SECS),bd=cam('set-walk',(sh2,iw,ih)=>ST.hostFocus('set-walk',sh2,p,iw,ih),W,H);ST.hostShot(g,bd,'set-walk',p,{t,done:clamp((k-ST.WALK_SECS)/.22,0,1),talk:talking,mood:sh.regMood==='bye'?'bye':'welcome'});lt();break;}
  case 'ff':{const ten=ff10(),n=ten.length,cm=(sh.ffCam||'all')==='all'&&H>W*1.1&&!sh.ffBoard?'pan':sh.ffCam||'all',half=H>W*1.1?1.05:W<H*1.6?1.8:2.1;let i0=0,i1=n-1,who=-1,near=0;
   // one slow move along the ten (owner, Dec 22: "smoothly pan across them"): the name under the camera changes as it passes
   if(cm==='intro'){const p=Math.min(n-.5,k/FF_PAN-.5),c0=clamp(p,half,n-1-half);who=clamp(Math.round(p),0,n-1);near=Math.min(1,(.5-Math.abs(p-who))*7);if(k>FF_PAN*n)near=0;i0=c0-half;i1=c0+half;ffPan.c=c0;ffPan.v=0;}
   else if(cm==='pan'){/* a slow drift along the row and back, going on from wherever the camera was: a cut never sends it back to the start */const lo=half,hi=n-1-half;if(ffPan.c>hi-.9)ffPan.d=-1;else if(ffPan.c<lo+.9)ffPan.d=1;ffPan.v+=(ffPan.d*.75-ffPan.v)*Math.min(1,lastDt*1.4);ffPan.c=clamp(ffPan.c+ffPan.v*lastDt,lo,hi);i0=ffPan.c-half;i1=ffPan.c+half;}
   else if(typeof cm==='object'){i0=cm.i0;i1=cm.i1;}
   const bd=cam('set-ff',(sh2,iw,ih)=>ST.ffFocusShape(sh2,iw,ih,i0,i1),W,H,{maxZoom:3.2,id:'ff'});
   const typing=!!document.querySelector('.wm-ff');
   ST.ffRow(g,bd,ten.map(x=>x.id),{t,house:audience,glow:sh.ffWin,mood:i=>sh.ffWin===i?'win':sh.ffTimes?(sh.ffTimes[i]?.ok?'normal':'sad'):who>=0?(i===who?'win':'normal'):'think',
    pose:i=>sh.ffWin===i?'win':sh.ffTimes?(sh.ffTimes[i]?.ok?'clap':'sad'):typing?(((i+Math.floor(t*2))%3)?'type':'think'):'look',
    label:i=>{const tm=sh.ffTimes?.[i];return tm?{text:tm.ok?tm.time.toFixed(2):'✗',col:tm.ok?'#7dff8a':'#ff6a5a'}:{text:(ten[i].short||ten[i].name).toUpperCase(),col:ten[i].player||i===who?'#ffd76a':'#cbd5ff'};}});
   if(who>=0&&near>0)ST.lowerThird(g,W,H,ten[who].name,ten[who].player?'contestant':'from '+STATES[(who*7+s.seed.length)%10],near,R0.y1);
   if(sh.ffBoard)ffBoard(W,H,ten,sh.ffTimes,sh.ffWin,R0,k);lt();break;}
  case 'walk':{const p=Math.min(1,k/2.6),bd=cam('set-walk',(sh2)=>ST.walkFocus('set-walk',sh2),W,H);ST.walkShot(g,bd,'set-walk',c,p,{t,talk:talking,regMood:p<1?'welcome':'shake'});lt();break;}
  case 'two':{const base=hi?'set-hotseat-hi':'set-hotseat',bd=cam(base,(sh2,iw,ih)=>ST.twoShotFocus(base,sh2,iw,ih),W,H);
   if(!ST.twoShot(g,bd,base,c,{mood:sh.mood,arms:sh.arms||'neutral',regMood:sh.regMood,talk:talking,t})){const fy=H*.9,h=Math.min(H*.6,W*.34);ST.chair(g,W*.28,fy,h*.95,1);ST.chair(g,W*.72,fy,h*.95,-1);ST.regis(g,W*.28,fy,h,{dir:1,talk:talking,t,mood:sh.regMood});ST.person(g,c.id,W*.72,fy,h,{mood:sh.mood,shirt:c.shirt,body:c.body,dir:-1});}
   lt();break;}
  case 'regis':{ST.backdrop(g,W,H,t,'cu-host-bg',{hi,floorY:.95,zoom:1.6,cx:.7});ST.closeUp(g,W,H,R0,{who:'regis',regMood:sh.regMood,talk:talking,t,side:.46,size:1+Math.min(.06,k*.012)});lt();break;}
  case 'con':{ST.backdrop(g,W,H,t,'cu-con-bg',{hi,floorY:.95,zoom:1.6,cx:.3});ST.closeUp(g,W,H,R0,{who:'con',id:c.id,body:c.body,mood:sh.mood,dir:-1,t,side:.54,size:1+Math.min(.06,k*.012)});lt();break;}
  case 'family':{const bdf=cam('set-family',sh2=>ST.seatFocus('set-family',sh2),W,H,{floorY:.95,zoom:1.4,maxZoom:1.6});const fam=c.family||[],tall=H>W*1.1,ph=tall?Math.min(H*.42,W*.42):Math.min(H*.62,W*.26);
   if(bdf&&ST.seated(g,'family','set-family',bdf,fam,{t,mood:i=>i===1?sh.famMood:sh.famMood==='sad'?'sad':'normal',pose:i=>sh.famMood==='win'?(i===1?'win':'clap'):sh.famMood==='sad'?(i===1?'sad':'nervous'):sh.famMood==='think'?'think':(i===1||k>2.2&&(i*2+Math.floor(k/1.6))%3===0?'wave':'normal')})){familyTags(W,H,bdf,c,R0,k);break;}
   ST.crowd(g,fam,W*.05,W*.95,tall?H*.62:H*.98,ph,{t,mood:i=>i===1?sh.famMood:sh.famMood==='sad'?'sad':'normal',arms:i=>sh.famMood==='win'?'cheer':'down'});lt();break;}
  case 'audience':{const bda=ST.backdrop(g,W,H,t,'set-audience',{floorY:1.1,zoom:1.3});if(bda&&ST.seated(g,'aud','set-audience',bda,audience,{t,fill:.85,mood:i=>sh.audMood||'think',pose:i=>sh.audMood==='win'?(i%3?'clap':'cheer'):sh.audMood==='sad'?'gasp':sh.vote?'vote':(i%5===2?'nervous':'think')}))break;const tall=H>W*1.1,rows=tall?4:3,per=Math.ceil(audience.length/rows);
   for(let r=0;r<rows;r++){const ids=audience.slice(r*per,r*per+per),ph=(tall?H*.17:H*.3)*(1+r*.18),y=(tall?H*.32:H*.44)+r*(tall?H*.17:H*.22);ST.crowd(g,ids,W*.02-r*W*.02,W*.98+r*W*.02,y,ph,{t,mood:i=>sh.audMood||'think'});}break;}
  case 'phone':{if(ST.backdrop(g,W,H,t,'cu-host-bg',{hi:1})){g.fillStyle='rgba(2,3,20,.55)';g.fillRect(0,0,W,H);}const ph=sh.phone;ST.phoneScreen(g,W,H,ph.id,ph.name,ph.left(),t);break;}
  case 'chart':{if(ST.backdrop(g,W,H,t,'cu-con-bg',{})){g.fillStyle='rgba(2,3,20,.5)';g.fillRect(0,0,W,H);}ST.audChart(g,W,H,sh.chart.pcts,Math.min(1,k/1.4));break;}
  case 'check':{const bd=cam('set-walk',(sh2)=>ST.walkFocus('set-walk',sh2),W,H);if(ST.walkShot(g,bd,'set-walk',c,1,{t,talk:talking,regMood:'check',conArms:'check',mood:sh.mood})){const L=ST.LAY['set-walk'][bd.shape],hp=L.h*bd.ph,[hx,fy]=bd.map(L.host,L.floor);ST.check(g,hx-hp*.24,fy-hp*.6,Math.min(W*.6,hp*.5),c.name,sh.check||0);}
   else{const fy=H*.92,h=Math.min(H*.7,W*.32);ST.regis(g,W*.22,fy,h,{seated:false,dir:1,talk:talking,t,mood:'check'});ST.person(g,c.id,W*.78,fy,h,{seated:false,mood:sh.mood,arms:'check',shirt:c.shirt,body:c.body,dir:-1});ST.check(g,W/2,fy-h*.62,Math.min(W*.62,h*1.25),c.name,sh.check||0);}lt();break;}
  case 'logo':{g.fillStyle='#02041f';g.fillRect(0,0,W,H);ST.logo(g,W/2,H/2,Math.min(W,H)*.32,time);break;}}}
 // name plates under the family: who each one is to the contestant
 function familyTags(W,H,bd,c,R0,k){const L=ST.SEATS['set-family'][bd.shape],f=(c.short||c.name).split(' ')[0],poss=(f+(/s$/i.test(f)?'’':'’s')).toUpperCase();
  g.save();g.globalAlpha=clamp(k*3-.4,0,1);(c.family||[]).forEach((id,i)=>{const [x]=bd.map(L.x[i],0),[,cy]=bd.map(0,L.rows[0][1]),[xn]=bd.map(L.x[1]-L.x[0],0),[x00]=bd.map(0,0),w=Math.min((xn-x00)*.94,(W-20)/3,300),h=clamp(w*.27,30,58),y=Math.min(cy-h*.2,R0.y1-h-6),cx=clamp(x,w/2+4,W-w/2-4);
   g.fillStyle='rgba(3,8,52,.92)';g.beginPath();g.roundRect(cx-w/2,y,w,h,7);g.fill();g.strokeStyle=i===1?'#ffd76a':'#7f9bff';g.lineWidth=1.6;g.stroke();
   ST.txt(g,c.famNames?.[i]||nameOfId(id),cx,y+h*.32,h*.4,'#fff',{max:w*.92});ST.txt(g,`${poss} ${(c.rel?.[i]||'family').toUpperCase()}`,cx,y+h*.73,h*.34,'#ffd76a',{max:w*.92});});g.restore();}
 // the Fastest Finger results graphic (the show listed the ten names with their times, the fastest lit)
 function ffBoard(W,H,ten,times,win,R0,k){const rows=ten.length,cols=R0.x1-R0.x0>R0.y1-R0.y0?2:1,per=Math.ceil(rows/cols),w=Math.min((R0.x1-R0.x0)*.94,cols*300),rh=Math.min(30,(R0.y1-R0.y0)*.8/per),h=rh*per+12,x=R0.x0+((R0.x1-R0.x0)-w)/2,y=R0.y0+6;
  g.save();g.globalAlpha=Math.min(1,k*3);g.fillStyle='rgba(3,8,52,.9)';g.beginPath();g.roundRect(x,y,w,h,8);g.fill();g.strokeStyle='#7f9bff';g.lineWidth=1.5;g.stroke();
  const order=ten.map((x,i)=>i).sort((a,b)=>(times?.[a]?.ok?times[a].time:99)-(times?.[b]?.ok?times[b].time:99));
  order.forEach((i,n)=>{const cx=x+6+(n/per|0)*(w-12)/cols,cy=y+6+(n%per)*rh,cw=(w-12)/cols-6,tm=times?.[i];
   if(i===win){g.fillStyle='rgba(255,180,58,.9)';g.fillRect(cx,cy+1,cw,rh-2);}
   ST.txt(g,ten[i].name,cx+6,cy+rh/2,rh*.52,i===win?'#10062a':'#fff',{align:'left',max:cw*.7});
   ST.txt(g,tm?(tm.ok?tm.time.toFixed(2):'—'):'',cx+cw-6,cy+rh/2,rh*.52,i===win?'#10062a':tm?.ok?'#ffd76a':'#8892c0',{align:'right'});});g.restore();}
 // ---- pacing: waits that a tap hurries (bots/tests too), Regis's lines with captions
 const pace=createPacer(s,{snd}),nap=pace.nap;let askAt=0;
 // a tap anywhere but on a button moves the show along, also when the money tree or the question is over the picture
 onShowTap(s,()=>{if(st.phase!=='ask')pace.tap();});
 const caption=html=>{cap.innerHTML=html||'';};
 async function say(key,o={}){const p=snd.say(key,o);caption(`<b>Regis:</b> ${e(fill(p.text,o))}`);talking=true;await pace.hear(p);talking=false;return s.alive;}
 const fill=(t,o)=>o.name?t.replace(/^/,o.name+', '):t;
 async function sayName(n,key,o={}){const a=snd.name(n);caption(`<b>Regis:</b> ${e(n)}…`);talking=true;await pace.hear(a,2600);return say(key,{...o,name:n});}
 const busy=()=>!s.alive;

 // ---- the question screen (DOM over the shot)
 function draw(host=''){const q=st.q,free=st.phase==='ask'&&!autoTurn();ui.classList.toggle('hide',!q);ui.classList.toggle('tree-only',st.phase==='show');ui.classList.toggle('asking',st.phase!=='show');ui.classList.toggle('reading',st.phase==='read');caption('');
  ui.innerHTML=`<div class="wm-top"><div class="wm-lifes"><button class="wm-life" data-life="fifty" ${st.life.fifty&&free?'':'disabled'} aria-label="Fifty fifty">50:50</button><button class="wm-life" data-life="aud" ${st.life.aud&&free?'':'disabled'} aria-label="Ask the audience">👥</button><button class="wm-life" data-life="tel" ${st.life.tel&&free?'':'disabled'} aria-label="Phone a friend">☎</button></div><span class="wm-chip">Q${st.rung+1} · ${money(LADDER[st.rung])}</span><button class="wm-walk" data-walk ${free&&st.rung>0?'':'disabled'}>Walk away ${st.rung?money(LADDER[st.rung-1]):''}</button></div>
   <div class="wm-say"><div class="wm-host">${host}</div><div class="wm-extra"></div>${net?`<div class="wm-host wm-them">${themLine()}</div>`:''}</div>
   <ol class="wm-tree" aria-label="Money ladder">${LADDER.map((v,i)=>({v,i})).reverse().map(({v,i})=>`<li class="${i===st.rung?'now':i<st.rung?'done':''}${SAFE.has(i)?' safe':''}"><span>${i+1}</span><span>${money(v)}</span></li>`).join('')}</ol>
   <div class="wm-q"><div class="wm-qt">${q?e(q.q):''}</div><div class="wm-ans">${st.order.map((idx,i)=>`<button class="wm-a${st.gone.has(idx)?' gone':''}${st.sel===idx?' sel':''}${i>=st.shown?' yet':''}" data-a="${idx}" ${free?'':'disabled'}><b>${'ABCD'[i]}:</b><span>${e(q.answers[idx])}</span></button>`).join('')}</div>
   <div class="wm-final"><button class="wm-go" data-final ${free&&st.sel!==null?'':'disabled'}>FINAL ANSWER</button></div></div>`;
  for(const b of ui.querySelectorAll('[data-a]'))s.on(b,'click',()=>{if(st.phase!=='ask'||performance.now()-askAt<250)return;st.sel=+b.dataset.a;draw(`${e(st.q.answers[st.sel])}… is that your final answer?`);cut('regis',{regMood:'final'});void snd.say('final-'+(1+Math.floor(R()*3)));});
  for(const b of ui.querySelectorAll('[data-life]'))s.on(b,'click',()=>useLife(b.dataset.life));
  const go=ui.querySelector('[data-final]');if(go)s.on(go,'click',()=>{if(st.phase==='ask'&&st.sel!==null)wake?.({answer:st.sel});});
  const walk=ui.querySelector('[data-walk]');if(walk)s.on(walk,'click',()=>{if(st.phase==='ask'&&st.rung>0)wake?.({walk:true});});}
 const autoTurn=()=>cpu&&st.player===1;
 const themLine=()=>`${e(s.players[1-me].name)}: ${theirBank!==null?`finished on ${money(theirBank)}`:theirRung?`on ${money(LADDER[theirRung-1])}`:'starting'}`;
 const extra=html=>{const box=ui.querySelector('.wm-extra');if(box)box.innerHTML=html;};
 const position=idx=>'ABCD'[st.order.indexOf(idx)];
 const hideQ=()=>ui.classList.add('hide'),showQ=()=>{ui.classList.remove('hide');caption('');};
 // the camera while they think, like the show's director: mostly the contestant's close-up, the two-shot, now and then
 // Regis watching, the family when the money is big; each shot held 4-9 s, never the same one twice. Regis talks it
 // out with them if they sit there a while.
 let dirT=0,hold=6,lastT0=-1,askT=0,thought=false;
 const director=setInterval(()=>{if(!s.alive||st.phase!=='ask'||['phone','chart','audience'].includes(sh.name))return;
  if(sh.t0!==lastT0){lastT0=sh.t0;dirT=0;hold=sh.name==='regis'?3:sh.name==='family'?5.5:5+R()*3;return;}
  if(!autoTurn()&&!thought&&st.sel===null&&st.rung>=3&&time-askT>10&&!talking){thought=true;cut('two',{mood:'think',regMood:'chin',arms:'think'});void say(R()<.5?'think':'think-2');return;}
  dirT+=.5;if(dirT<hold)return;
  const fr=freeR,roomy=fr&&(fr.y1-fr.y0)>fr.H*.42,opts=[['con',5],['two',roomy?3:1.5],['regis',1.2],['family',st.rung>=5&&roomy?1:0]].filter(([n,w])=>w>0&&n!==sh.name);
  let x=R()*opts.reduce((a,o)=>a+o[1],0),n=opts[0][0];for(const [m,w] of opts){if((x-=w)<=0){n=m;break;}}
  cut(n,{mood:'think',regMood:n==='regis'?(R()<.5?'neutral':'stare'):'neutral',famMood:'think',arms:'think'});},500);
 s.cleanup(()=>clearInterval(director));

 // ---- lifelines
 async function useLife(kind){if(st.phase!=='ask'||!st.life[kind])return;st.life[kind]=false;st.phase='life';draw('');const q=st.q,lvl=q.difficulty;
  if(kind==='fifty'){await say('fifty',{moment:'fifty'});snd.cue('fifty');const wrong=shuffle(st.order.filter(i=>i!==q.correct),s.random).slice(0,2);wrong.forEach(i=>st.gone.add(i));if(st.gone.has(st.sel))st.sel=null;st.phase='ask';draw('Two wrong answers are gone.');return;}
  const live=st.order.filter(i=>!st.gone.has(i));
  if(kind==='aud'){hideQ();cut('audience',{audMood:'think'});await say('aud-1');snd.bed(null);snd.cue('audience',{vol:.7});await nap(2600);
   const knows=HELP[lvl]*(.75+R()*.25),share=Object.fromEntries(live.map(i=>[i,i===q.correct?knows*100:R()*(100-knows*100)])),sum=live.reduce((n,i)=>n+share[i],0);
   const pcts=st.order.map(i=>live.includes(i)?Math.round(share[i]/sum*100):0);cut('chart',{chart:{pcts}});await say('aud-2',{moment:'aud-2'});await nap(1800);
   await say(Math.max(...pcts)>=55?'aud-react':'aud-split');snd.bed(st.rung);st.phase='ask';showQ();cut('two',{mood:'think'});draw('The studio audience has voted.');
   extra(`<div class="wm-aud">${st.order.map((i,n)=>`<div>${pcts[n]}%<i style="height:${pcts[n]*.7}%"></i>${position(i)}</div>`).join('')}</div>`);return;}
  // phone a friend: their face on the phone screen, the 30-second clock
  const c=hot(),friend=c.friend||c.family[0],fname=nameOfId(friend),right=R()<HELP[lvl],wrong=live.filter(i=>i!==q.correct),pick=right||!wrong.length?q.correct:wrong[Math.floor(R()*wrong.length)],sure=right?55+Math.floor(R()*44):30+Math.floor(R()*40);
  hideQ();cut('two',{mood:'normal'});await say('phone-who');caption(`<b>${e(c.name)}:</b> I'd like to call ${e(fname)}.`);await nap(1600);
  let t0=0;const left=()=>t0?30-(time-t0):30;cut('phone',{phone:{id:friend,name:fname,left}});await say('phone-hi');await say('phone-need');
  snd.bed(null);snd.cue('phone',{vol:.6});t0=time;caption(`<b>${e(fname)}:</b> Okay, okay, read it to me…`);await nap(4200);
  caption(`<b>${e(fname)}:</b> I'm ${sure}% sure it's ${position(pick)}: ${e(q.answers[pick])}.`);await nap(3600);await say('phone-bye');
  snd.bed(st.rung);st.phase='ask';showQ();cut('two',{mood:'think'});draw(`${portraitHTML(friend,'portrait')}<b>${e(fname)}:</b> “I’m ${sure}% sure it’s ${position(pick)}: ${e(q.answers[pick])}.”`);st.phoned=pick;}

 // ---- one question: resolves {answer} or {walk}
 async function ask(r){st.rung=r;st.q=sets[st.player][r];// the show's own questions keep the order Regis reads them in
  st.order=/^w/.test(st.q.id)&&WM_QUESTIONS[r].some(q=>q.id===st.q.id)?orderOf(st.q):shuffle([0,1,2,3].filter(i=>st.q.answers[i]!==undefined),s.random);st.shown=4;snd.load(st.q.id);if(sets[st.player][r+1])snd.load(sets[st.player][r+1].id);st.sel=null;st.gone=new Set();st.phoned=null;
  if(!net&&!s.practice){store.profile.recentTrivia=[...(store.profile.recentTrivia||[]).filter(id=>id!==st.q.id),st.q.id].slice(-3000);if(store.run)store.run.triviaSeen=[...(store.run.triviaSeen||[]).filter(id=>id!==st.q.id),st.q.id].slice(-3000);}
  // the money tree comes up while Regis says what it's for (the show's graphic), then the question and its bed
  st.phase='show';draw('');cut('two',{hi:r>=10?1:0,mood:'normal',regMood:r>=10?'stare':'neutral'});if(r===0||r===5||r===10||r>=12)snd.cue('new-question',{vol:.6});else if(snd.musicName.startsWith('bed')&&snd.musicName!==WM_BED(r))snd.bedOff(.6);
  await say('q-'+(r+1),{moment:'q-'+(r+1),real:.5});if(busy())return {walk:true};
  snd.bed(r);await readOut(r);if(busy())return {walk:true};st.phase='ask';askT=time;askAt=performance.now();thought=false;draw('');cut('con',{mood:'think'});
  if(autoTurn())return cpuAnswer(r);
  return new Promise(res=>{wake=res;});}
 // Regis reads the question and the four answers (owner, Dec 24: "just like on the real show"): each answer comes up as he says it. A tap
 // anywhere = all of it at once. Without his voice (sound off, still downloading) everything is simply there
 async function readOut(r){const v=await snd.read(st.q.id);if(!v||busy())return;st.phase='read';st.shown=0;talking=true;cut('regis',{regMood:r>=9?'stare':'neutral'});draw('');
  let over=false;void pace.hear(v.done).then(()=>{over=true;});
  while(!over&&s.alive){const n=v.cues.filter(c=>v.t>=c-.12).length;if(n>st.shown){st.shown=n;ui.querySelectorAll('.wm-a').forEach((b,i)=>b.classList.toggle('yet',i>=n));if(n===1)cut('con',{mood:'think'});else if(n===3)cut('two',{mood:'think',arms:'think',regMood:'neutral'});}await new Promise(f=>setTimeout(f,30));}
  talking=false;st.shown=4;}
 async function cpuAnswer(r){draw(`${e(s.players[1].name)} is thinking…`);if(!await s.wait(cpuThinkTime(s,st.q)*1000))return {walk:true};
  if(r>=8&&R()<.1*(r-7)*(1.2-cpuSkill(s)))return {walk:true};
  const q=st.q,live=st.order.filter(i=>!st.gone.has(i)).map(index=>({index}));
  if(r>=5&&st.life.fifty&&R()<.4){st.life.fifty=false;shuffle(st.order.filter(i=>i!==q.correct),s.random).slice(0,2).forEach(i=>st.gone.add(i));draw('Computer, take away two wrong answers.');if(!await s.wait(1100))return {walk:true};return {answer:pickLive()};}
  const pos=cpuTriviaPick(s,q,live);st.sel=live[pos]?.index??live[0].index;draw(`${e(q.answers[st.sel])}… is that your final answer?`);cut('regis',{regMood:'final'});if(!await s.wait(1200))return {walk:true};return {answer:st.sel};
  function pickLive(){const opts=st.order.filter(i=>!st.gone.has(i)).map(index=>({index})),p=cpuTriviaPick(s,q,opts);return opts[p]?.index??opts[0].index;}}

 // ---- a commercial break (the show went to break around the $1,000 and $32,000 marks)
 async function commercial(){if(net||board||breaks>=2)return;breaks++;hideQ();cut('crane',{logo:1});await say('break');snd.bedOff(.4);await snd.cue('commercial',{wait:true,max:4});if(busy())return;
  const pick=BREAKS.shift()||CM.pickBreak({airs:'wm',rand:R});const setDraw=fn=>{cut('ad');adDraw=fn;};
  snd.musicOff(.2);await CM.playBreak(pick,{setDraw,wait:nap,alive:()=>s.alive});
  adDraw=null;if(busy())return;cut('crane',{logo:1});snd.cue('theme',{vol:.5});snd.crowd(.35);await nap(1800);await say('back');}

 // ---- one player's ladder in the hot seat: returns their bank
 async function playLadder(i){st.player=i;st.hot={i};st.life={fifty:true,aud:true,tel:true};st.rung=0;const c=P[i];
  for(let r=0;r<LADDER.length;r++){
   const res=await ask(r);if(!s.alive)return 0;wake=null;
   if(res.walk){st.phase='end';hideQ();snd.crowd(.45);cut('two',{mood:'normal'});await say('walk-ok');return r?LADDER[r-1]:0;}
   st.sel=res.answer;st.phase='lock';draw('Final answer.');snd.bedOff(.3);snd.cue('final',{vol:.7});cut('con',{mood:'think'});
   if(!autoTurn())await say('lock');const pace=autoTurn()?.6:1;if(!await nap((1200+Math.min(2600,r*200))*pace))return 0;
   cut('regis',{regMood:'stare'});if(!await nap(r>=9?1400:700))return 0;
   const right=res.answer===st.q.correct,btn=a=>ui.querySelector(`[data-a="${a}"]`);btn(st.q.correct)?.classList.add('ok');
   if(!right){snd.cue('wrong');snd.crowd(.42,'aww');cut('con',{mood:'sad'});await nap(1500);cut('family',{famMood:'sad'});const safe=r>9?32000:r>4?1000:0;
    await say(st.phoned===res.answer?'wrong-1':'wrong-'+(1+Math.floor(R()*2)),{moment:st.phoned===res.answer?'wrong-phone':'wrong'});hideQ();cut('two',{mood:'sad',regMood:'sad'});
    await say(r>=9?'wrong-big':'wrong-1');await say(safe===32000?'drop-2':safe===1000?'drop-1':'drop-0');return safe;}
   snd.cue('correct',{vol:.7});if(r>0||R()<.6)snd.crowd(Math.min(.6,.24+r*.028),r>=8?'cheer':'applause');scores[i]=LADDER[r];s.setScores(scores);if(net)net.send({p:r+1});
   cut(R()<.5?'family':'con',{famMood:'win',mood:'win',arms:'cheer'});await nap(sh.name==='family'?3000:1100);
   await say(r<4&&R()<.4?'right-'+(1+Math.floor(R()*3)):'won-'+(r+1),{moment:r<4?'right':r===14?'won-15':r===10?'won-11':'right',real:.5});
   if(!SAFE.has(r)&&r>=1&&r<=8&&!autoTurn()&&R()<.35){hideQ();cut('two',{mood:'win',regMood:'laugh'});await say(['tease-2','tease-3','react-2','react-6','react-1'][Math.floor(R()*5)],{moment:R()<.5?'wonderful':'tease',real:.4});}
   if(SAFE.has(r)){hideQ();cut('two',{mood:'win',regMood:'smile'});snd.crowd(.4);await say(r===4?'safe-1':'safe-2',{moment:r===4?'safe-1':'safe-2'});}
   if(r===4||r===9)await commercial();if(!s.alive)return 0;}
  snd.bedOff(.2);snd.cue('correct');snd.crowd(.75,'cheer');hideQ();cut('two',{mood:'win',arms:'cheer',regMood:'shout'});await say('won-15',{moment:'won-15'});return LADDER[14];}

 // ---- FASTEST FINGER: put four in order, fastest right answer gets the hot seat
 const FF_LOOK=2.5,FF=WM_FASTEST;let ffNo=0;
 function ffAsk(i,q,items){return new Promise(res=>{const box=document.createElement('div');box.className='wm-ff';const picked=[];const t0=performance.now()+FF_LOOK*1000,took=()=>Math.max(.4,(performance.now()-t0)/1000);
  const tick=()=>{const el=box.querySelector('.wm-ff-t');if(!el)return;const v=(performance.now()-t0)/1000;el.textContent=v<0?'Get ready…':v.toFixed(1)+' s';el.classList.toggle('on',v>=0);},iv=setInterval(()=>box.isConnected?tick():clearInterval(iv),100);
  const render=()=>{box.innerHTML=`<div class="wm-qt">${e(q.q)}</div><div class="wm-ans">${items.map((it,n)=>`<button class="wm-a${picked.includes(n)?' sel':''}" data-ff="${n}" ${picked.includes(n)?'disabled':''}><b>${'ABCD'[n]}:</b><span>${e(it)}</span></button>`).join('')}</div>
   <div class="wm-ff-row"><div class="wm-ff-slots">${[0,1,2,3].map(k=>`<span>${picked[k]!=null?'ABCD'[picked[k]]:'·'}</span>`).join('')}</div><button class="wm-clr" data-ffclr>Clear</button><span class="wm-ff-t"></span></div>`;tick();
   for(const b of box.querySelectorAll('[data-ff]'))b.onclick=()=>{picked.push(+b.dataset.ff);if(picked.length===4){box.remove();res({order:picked.map(n=>items[n]),time:took()});}else render();};
   box.querySelector('[data-ffclr]').onclick=()=>{picked.length=0;render();};};
  render();s.body.append(box);ffAsk.box=box;ffAsk.answer=(ok=true)=>{const right=q.order.slice();if(!ok)right.reverse();box.remove();res({order:right,time:took()});};
  s.cleanup(()=>{clearInterval(iv);box.remove();});});}
 async function readFF(q){const v=await snd.read(q.id);if(!v)return;caption(`<b>Regis:</b> ${e(q.q)}`);talking=true;await pace.hear(v.done);talking=false;}
 // returns the index in ff10() of the winner (-1 = nobody)
 async function fastestFinger(round,done=new Set()){const ten=ff10(),q=ffQ[ffNo++%ffQ.length],items=shuffle(q.order.slice(),s.random);snd.load(q.id);
  cut('ff',{ffTimes:null,ffWin:-1,ffCam:'all'});await say(round?'ff-again':'ff-intro');if(busy())return -1;
  const times=ten.map(()=>null);snd.cue('fastest',{vol:.6});caption(`<b>Fastest Finger:</b> ${e(q.q)}`);await readFF(q);if(busy())return -1;await say('ff-go');cut('ff',{ffTimes:null,ffWin:-1,ffCam:'pan'});
  // the guests: some get it, 5.5-13 s, slower every round (owner, Dec 22: a bit easier; the player's own clock
  // starts FF_LOOK seconds after the answers come up)
  ten.forEach((x,n)=>{if(x.player)return;const ok=R()<.5-round*.08;times[n]={ok,time:(ok?5.6:4.5)+R()*8+round*2.4};});
  for(const p of P.slice(0,2)){const n=ten.findIndex(x=>x.player&&x.i===p.i);if(n<0||done.has(p.i))continue;
   if(cpu&&p.i===1){const sk=cpuSkill(s);times[n]={ok:R()<.42+sk*.38,time:6+R()*8*(1.35-sk)};continue;}
   if(!alone&&!cpu&&!await s.pass(p.i,'Fastest Finger! Put the four answers in order: tap them first to last, as fast as you can.','Ready'))return -1;
   const a=await ffAsk(p.i,q,items);if(!s.alive)return -1;times[n]={ok:a.order.every((v,k)=>v===q.order[k]),time:a.time};}
  caption('');await say('ff-time');caption(`<b>The order:</b> ${q.order.map((v,k)=>'ABCD'[items.indexOf(v)]+': '+e(v)).join(' · ')}`);await nap(2600);
  cut('ff',{ffTimes:times,ffWin:-1,ffCam:'all',ffBoard:true});await say('ff-reveal');let win=-1;times.forEach((x,n)=>{if(x?.ok&&(win<0||x.time<times[win].time))win=n;});
  if(win<0){snd.crowd(.35,'aww');await say('ff-nobody');return -1;}
  sh.ffWin=win;snd.cue('walk-on',{vol:.7});const w=ten[win];snd.crowd(.5);cut('ff',{ffTimes:times,ffWin:win,ffCam:{i0:win-1,i1:win+1},lt:[w.name,`${times[win].time.toFixed(2)} seconds`]});await sayName(w.name,'ff-come');return win;}

 // ---- the walk-on, the family, a little chat, "let's play"
 async function walkOn(i){const c=P[i];st.hot={i};cut('walk',{lt:[c.name,'tonight\'s contestant']});await nap(1600);await say('walk-'+(1+Math.floor(R()*2)));if(busy())return;
  cut('two',{mood:'normal',regMood:'smile'});await say('who-here');const fam=i=>{const r=c.rel?.[i]||'friend',n=c.famNames?.[i]||nameOfId(c.family[i]);return n.toLowerCase()===r?`my ${r}`:`my ${r}, ${n}`;};caption(`<b>${e(c.name)}:</b> I’m here with ${e(fam(1))}!`);await nap(2400);
  cut('family',{famMood:'normal'});snd.crowd(.35);await say('family-wave');if(busy())return;caption(`<b>${e(c.name)}:</b> That’s ${e(fam(1))}; ${e(fam(0))}; and ${e(fam(2))}!`);await nap(3800);if(busy())return;
  const ask=['ask-work','ask-from','ask-story','ask-money','ask-hobby','ask-secret','ask-watch','ask-best'][Math.floor(R()*8)];cut('two',{mood:'normal'});await say(ask);
  const line=quoteOf(c.id,R)||['I just want to make my family proud.','Honestly? I have no idea what I\'m doing here.','I\'ve been practicing on my couch for years.','A boat. A really big boat.'][Math.floor(R()*4)];
  cut('con',{mood:'silly'});caption(`<b>${e(c.name)}:</b> “${e(line)}”`);await nap(Math.min(5000,1800+line.length*45));
  cut('two',{mood:'win',regMood:'laugh'});await say('react-'+(1+Math.floor(R()*6)));if(busy())return;
  if(!st.ruled){st.ruled=true;await say('rules');}cut('crane',{logo:0});snd.cue('lets-play',{vol:.8});await say('lets-play',{moment:'lets-play'});}
 // a guest who wins Fastest Finger plays off camera (the show's "later in the show" cut)
 async function guestPlays(w){const amt=[0,1000,1000,1000,4000,8000,16000,32000,32000,64000,125000][Math.floor(R()*11)];st.hot={guest:w};
  cut('check',{mood:amt>=32000?'win':'normal',check:amt});caption(`<b>Later in the show:</b> ${e(w.name)} played and walked away with ${money(amt)}.`);snd.cue(amt?'correct':'wrong',{vol:.5});snd.crowd(.4,amt?'applause':'aww');await nap(4200);await say('next');}
 const hotGuest=w=>({...w,family:[w.id,w.id,w.id]});
 // the check, the goodbye
 async function goodbye(i,bank){snd.crowd(.45);cut('check',{mood:bank>=32000?'win':bank?'normal':'sad',check:bank});await say(bank>=64000?'check-big':'check');await say('bye-1');}

 s.debug={engine:'millionaire',st,scores,sets,LADDER,get shot(){return sh.name;},get ff(){return {times:sh.ffTimes,win:sh.ffWin,ten:ff10().map(x=>x.name)};},hurry(){pace.tap();},pace,
  answerFF(ok=true){if(!document.querySelector('.wm-ff'))return false;ffAsk.answer?.(ok);return true;},
  bot(){if(document.querySelector('.wm-ff')){ffAsk.answer?.();return 'ff';}if(st.phase!=='ask'||autoTurn()){pace.tap();return 'skip';}if(st.sel===null){const open=[...ui.querySelectorAll('[data-a]:not(.gone):not(:disabled)')];open[Math.floor(R()*open.length)]?.click();return 'pick';}ui.querySelector('[data-final]:not(:disabled)')?.click();return 'final';},
  hold(name,o={}){held=!!name;if(name)cut(name,{...o,force:true});return sh;},
  answerRight(){st.sel=st.q.correct;wake?.({answer:st.q.correct});}};

 // ---- everything this show is going to use, before it opens: the dealt questions in Regis's voice, the names, the faces, the breaks
 const ffQ=[0,1,2,3].map(k=>FF[(s.seed.length*7+k*13+Math.floor((net?R():s.random())*FF.length))%FF.length]);
 const BREAKS=net||board?[]:[0,1].map(()=>CM.pickBreak({airs:'wm',rand:R}));
 {const cast=[...P,...guests],fam=P.flatMap(p=>[...p.family,p.friend]);
  if(!await s.getReady([...sets.flat(),...ffQ].map(q=>snd.keyOf(q.id)).concat(cast.map(x=>'music:wm-v-'+nameKey(x.name)),faceKeys([...cast.map(x=>x.id),...fam,...audience]),BREAKS.flatMap(CM.breakKeys))))return;}

 // ---- flow
 if(net){
  const read=(async()=>{for(;;){const m=await net.next();if(m===null){if(theirBank===null)theirBank=0;return;}if(m.p)theirRung=m.p;if(typeof m.fin==='number')theirBank=m.fin;const t=ui.querySelector('.wm-them');if(t)t.textContent=themLine();if(theirBank!==null)return;}})();
  cut('crane',{logo:1});snd.cue('theme',{vol:.6});await nap(6000);const bank=await playLadder(me);if(!s.alive)return;scores[me]=bank;net.send({fin:bank});st.phase='wait';st.q=null;st.order=[];draw('');caption(`You banked ${money(bank)}. Waiting for ${e(s.players[1-me].name)}…`);
  await read;if(!s.alive)return;scores[1-me]=theirBank||0;s.setScores(scores);
  s.finish(scores,`${s.players[0].name} ${money(scores[0])} · ${s.players[1].name} ${money(scores[1])}.`);return;}
 // the open: crane shot, the theme, the logo, Regis
 if(!await s.pass(0,`Who Wants to Be a Millionaire! Win Fastest Finger (put four answers in order, fastest wins) to get in the hot seat, then fifteen questions to $1,000,000. Tap an answer, then FINAL ANSWER. Safe havens at $1,000 and $32,000. 50:50, Ask the Audience and Phone a Friend, once each. Tap the screen to hurry the show along.`,'Let’s play'))return;
 cut('crane',{logo:1});snd.cue('theme',{vol:.7});snd.crowd(.3);await nap(LOGO_HOLD);if(busy())return;
 // "...and here's your host, Regis Philbin!": he walks out onto the stage, the crowd cheers, he welcomes everybody
 caption('<b>Announcer:</b> And now, here’s your host… Regis Philbin!');snd.crowd(.55);cut('host',{regMood:'welcome'});await nap(ST.WALK_SECS*1000+250);if(busy())return;caption('');
 await say('open-1',{extra:300});if(busy())return;
 if(!board){
  // the ten on the Fastest Finger riser, one by one
  cut('ff',{ffTimes:null,ffCam:'intro'});await Promise.all([say('open-2'),nap(FF_PAN*10500)]);if(busy())return;
  cut('ff',{ffTimes:null,ffCam:'all'});await say('open-3');}
 const todo=P.map(p=>p.i).slice(0,alone?1:2);const done=new Set();let round=0;
 while(done.size<todo.length&&s.alive){let win=-1;
  if(board||round>=4)win=ff10().findIndex(x=>x.player&&!done.has(x.i));else win=await fastestFinger(round,done);if(!s.alive)return;round++;
  const ten=ff10(),w=win>=0?ten[win]:null;
  if(!w)continue;
  if(!w.player){st.hot=null;const fake=hotGuest(w);P.push({...fake,i:P.length,shirt:w.shirt,body:w.body});st.hot={i:P.length-1};await guestPlays(w);P.pop();st.hot=null;continue;}
  if(done.has(w.i)){continue;}
  await walkOn(w.i);if(!s.alive)return;
  const bank=await playLadder(w.i);if(!s.alive)return;done.add(w.i);scores[w.i]=bank;s.setScores(scores);hideQ();st.q=null;
  await goodbye(w.i,bank);if(!s.alive)return;
  if(done.size<todo.length){await commercial();if(!s.alive)return;cut('ff',{ffTimes:null});await say('next');}}
 cut('crane',{logo:1});snd.cue('theme',{vol:.7});snd.crowd(.5);await say('signoff');if(!s.alive)return;caption('');await nap(END_HOLD);if(!s.alive)return;snd.musicOff(1.4);snd.crowdOff(1.4);sh.fade=time;await nap(1400);if(!s.alive)return;
 if(alone){s.finish([scores[0]],`${s.players[0].name} banked ${money(scores[0])}.`);return;}
 s.finish(scores,`${s.players[0].name} ${money(scores[0])} · ${s.players[1].name} ${money(scores[1])}.`);
}
Object.assign(exports,{millionaire});
