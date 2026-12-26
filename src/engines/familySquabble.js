// FAMILY SQUABBLE (id family-squabble, engine 'squabble'; owner, Dec 24: a family survey show with the shots, pacing and families of the
// late 70s / early 80s daytime shows). Our own show in that style: Lucky Valentine hosts and blows everybody a kiss, two families of five
// (the player + their real family from src/data/family.js), a storybook house whose shutters open on the answers. Our own surveys
// (src/data/squabbleQuestions.js), words (squabbleLines.js), look (squabbleSprites.js, drawn by squabble/draw.js) and tune.
// The running order: the open, each family in a gold picture frame, Lucky comes out and tells a joke, meets both families, then rounds:
// FACE-OFF (first to the button answers; the better answer picks PLAY or PASS), the family goes down the line until the house is clear or
// three strikes, then the other family gets one STEAL. Rounds count single, single, double, triple; first to 300 plays the QUICK FIVE (two
// of them, five questions each, 200 people = $10,000). You type the answers for your whole family (rules.js forgives typos).
// One player = your family against a guest family. Two players on one phone = a family each. The board game plays two quick rounds.
const {createPacer,onShowTap}=require('src/engines/gameshow/pacer.js');
const {faceKeys}=require('src/gameFiles.js');
const CM=require('src/engines/gameshow/commercials.js');
const {escapeHTML:e}=require('src/utils.js');
const {holdMusic,releaseMusic,vibrate}=require('src/audio.js');
const {isCpu,cpuSkill}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const {createShowSound}=require('src/engines/gameshow/showSound.js');
const HOUSE=require('src/engines/gameshow/bodies.js');
const {guestDeck,facePool,shortName}=require('src/engines/gameshow/guests.js');
const {familyOf,famName}=require('src/data/family.js');
const {quoteOf}=require('src/data/characterQuotes.js');
const {SQ_LINES,SHOUT,FAMILY_YELL,JOKES}=require('src/data/squabbleLines.js');
const {QUESTIONS}=require('src/data/squabbleQuestions.js'),{SAME}=require('src/data/squabbleWords.js'),{CLIPS}=require('src/data/squabbleVoice.js');
const {USER_PORTRAITS:USERP,assetBytes}=require('src/data/userPortraits.js');
const RU=require('src/engines/squabble/rules.js');
for(const q of QUESTIONS)for(const a of q.a)RU.learn(a.say);
const D=require('src/engines/squabble/draw.js');
const SQ=require('src/data/squabbleSprites.js');
const {clamp,txt}=D,money=n=>'$'+Math.round(n).toLocaleString('en-US');
// questions this phone has played lately: they stay out of the deck until most of the others have had a turn
const SEEN='sc-fam-seen',SEEN_MAX=1800,seenIds=()=>{try{const l=JSON.parse(localStorage.getItem(SEEN)||'[]');return Array.isArray(l)?l:[];}catch{return [];}};
const markSeen=q=>{try{localStorage.setItem(SEEN,JSON.stringify([...seenIds().filter(id=>id!==q.id),q.id].slice(-SEEN_MAX)));}catch{}};
const TYPE_SECS=32,FACE_SECS=24;
// our own tune, a plucky front-porch theme: only heard where the real recording (assets/music/fam-<cue>.mp3) isn't in
const CUES={theme:{bpm:168,loop:true,notes:[[0,.5],[4,.5],[7,.5],[9,.5],[7,1],[4,.5],[7,.5],[12,1],[9,.5],[7,.5],[4,1],[2,.5],[4,.5],[5,.5],[9,.5],[12,.5],[14,.5],[12,1],[9,1],[7,.5],[9,.5],[7,.5],[4,.5],[2,1],[-5,1],[0,.5],[4,.5],[7,.5],[9,.5],[12,1],[16,.5],[14,.5],[12,.5],[9,.5],[7,1],[5,.5],[4,.5],[2,1],[-1,.5],[2,.5],[0,2]]},
 meet:{bpm:104,loop:true,soft:true,notes:[[0,1],[4,.5],[7,.5],[9,1],[7,1],[5,1],[9,.5],[12,.5],[7,2],[4,1],[7,.5],[4,.5],[2,1],[5,1],[4,1],[2,1],[0,2]]},
 huddle:{bpm:120,loop:true,soft:true,low:true,notes:[[0,.5],[0,.5],[3,.5],[0,.5],[5,.5],[0,.5],[6,.5],[5,.5]]},
 five:{bpm:150,loop:true,soft:true,notes:[[0,.5],[7,.5],[1,.5],[7,.5],[3,.5],[7,.5],[1,.5],[7,.5]]},
 sting:{bpm:168,notes:[[7,.5],[9,.5],[12,.5],[16,1.5]]},win:{bpm:168,notes:[[7,.5],[12,.5],[16,.5],[19,.5],[21,.5],[19,.5],[24,1],[19,.5],[21,.5],[24,3]]}};
const CSS=`.sq-ui{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:7px;padding:0 max(8px,var(--sa-r)) calc(36px + env(safe-area-inset-bottom)) max(8px,var(--sa-l));pointer-events:none;font-family:"SC Nunito",system-ui,sans-serif}
 .sq-cap{max-width:min(94vw,760px);padding:6px 13px;border-radius:12px;background:#2a1004e8;border:1.5px solid #f4c65a88;color:#fff6e0;font:700 clamp(14px,3.8vmin,22px)/1.28 "SC Nunito",sans-serif;text-align:center}
 .sq-cap:empty{display:none}.sq-cap b{color:#ffd76a}
 .sq-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:9px}.sq-bar:empty{display:none}
 .sq-ui button.sq-btn,.sq-ask button.sq-btn{pointer-events:auto;margin:0;min-height:46px;padding:8px 18px;border-radius:14px;border:2px solid #f4c65a;background:#7a2c08;color:#fff6e0;font:900 clamp(15px,4vmin,19px)/1.1 "SC Nunito",sans-serif;box-shadow:0 3px 0 #0009}
 .sq-ui button.sq-btn.gold,.sq-ask button.sq-btn.gold{background:linear-gradient(#ffe08a,#e08a1c);color:#3a1604}
 .sq-ask{position:absolute;left:50%;transform:translateX(-50%);z-index:5;width:min(96vw,560px);box-sizing:border-box;padding:9px 10px 10px;border-radius:16px;background:linear-gradient(#f7e6bf,#ecd098);border:3px solid #b84a16;box-shadow:0 0 0 3px #f4c65a,0 8px 22px #000b;font-family:"SC Nunito",system-ui,sans-serif}
 .sq-ask.side{left:max(6px,var(--sa-l));transform:none;width:calc(55% - 12px - var(--sa-l,0px))}.sq-ask[hidden]{display:none}.sq-ask .who{color:#8a3a10;font:900 12.5px/1.2 "SC Nunito",sans-serif;text-align:center;letter-spacing:.03em}
 .sq-ask .qt{color:#3a1604;font:900 clamp(15px,4.2vmin,20px)/1.22 "SC Nunito",sans-serif;text-align:center;padding:2px 4px 7px}
 .sq-ask form{display:flex;gap:7px;margin:0}.sq-ask input{flex:1;min-width:0;height:46px;box-sizing:border-box;border-radius:12px;border:2px solid #8a3a10;background:#fffaf0;color:#2a1004;padding:0 12px;font:800 18px/1 "SC Nunito",sans-serif}
 .sq-ask .tm{height:7px;border-radius:4px;background:#3a160433;overflow:hidden;margin-top:8px}.sq-ask .tm i{display:block;height:100%;background:#d85a1c;transform-origin:left}
 .sq-ask .no{color:#b0141e;font:900 13px/1.2 "SC Nunito",sans-serif;text-align:center;min-height:0}`;

async function familySquabble(s){
 const [,g]=s.canvas(720,780,{fill:true}),fb=fullBleed(s,{bg:'#1c0a02'});
 const cpu=isCpu(s),quick=s.origin==='board'||!!globalThis.__sqQuick;s.hotseat=true;
 const R=Math.random,rnd=s.random,snd=createShowSound('fam',SQ_LINES,R,CUES),pick=l=>l[Math.floor(R()*l.length)];
 const FAST=()=>(globalThis.__sqFast||1),AUTO=()=>!!globalThis.__sqAuto;
 // the real show's recordings (owner, Dec 26; tools/gameshow/feud-sounds.py, docs/SOUND-SOURCES-FEUD.md). A moment without its file
 // plays the synth cue it had before (alt), or nothing
 const has=k=>snd.hasClip(k),cue=(n,alt,o)=>{const k=has(n)?n:alt;if(k)snd.cue(k,o);};
 const css=document.createElement('style');css.textContent=CSS;document.head.append(css);s.body.style.position='relative';
 const ui=document.createElement('div');ui.className='sq-ui';const cap=document.createElement('div');cap.className='sq-cap';const bar=document.createElement('div');bar.className='sq-bar';ui.append(bar,cap);
 const box=document.createElement('div');box.className='sq-ask';box.hidden=true;box.style.top=((fb.top||44)+4)+'px';s.body.append(ui,box);
 holdMusic(6*3600);s.cleanup(()=>{css.remove();ui.remove();box.remove();snd.stop();releaseMusic();});
 // ---- the two families
 const caps=s.players.slice(0,2).map((p,i)=>({who:{p:i},id:p.character,name:p.name.replace(/\s*\(CPU\)$/,''),human:!(cpu&&i===1)})),deck=guestDeck(s.seed,caps.map(c=>c.id),'squabble');
 if(caps.length<2){// the guest family: somebody with a family of their own (at least two relatives we know)
  let d=null;for(let k=0;k<40&&!d;k++){const q=deck();if(!q)break;if(familyOf(q.id,4,{rand:rnd,avoid:[caps[0].id]}).filter(f=>f.rel!=='friend').length>=2)d=q;}d=d||deck()||{id:caps[0].id==='amber'?'sean':'amber',name:'The Neighbors'};caps.push({who:{id:d.id},id:d.id,name:d.name,human:false});}
 const taken=new Set(caps.map(c=>c.id)),pool=new Set(facePool()),bodies={};
 const T=caps.map((c,i)=>{const short=i<s.players.length?c.name:shortName(c.name),me={who:c.who,id:c.id,name:c.name,short,rel:'',say:c.name,body:D.bodyOf(c.id,bodies)};
  const kin=familyOf(c.id,4,{rand:rnd,avoid:[...taken],prefer:pool,fill:()=>{for(let k=0;k<60;k++){const d=deck();if(d&&!taken.has(d.id))return d.id;}return null;}}).filter(f=>f.id&&!taken.has(f.id)&&(f.rel!=='friend'||pool.has(f.id)));
  while(kin.length<4){const d=deck();if(!d)break;if(!taken.has(d.id)&&!kin.some(f=>f.id===d.id||famName(f.id,f.rel).name===famName(d.id).name))kin.push({id:d.id,rel:'friend'});}
  kin.forEach(f=>taken.add(f.id));const rest=kin.map(f=>{const n=famName(f.id,f.rel);return {who:{id:f.id},id:f.id,name:n.name,short:shortName(n.name),say:n.say,rel:f.rel,body:D.bodyOf(f.id,bodies)};});
  const w=c.name.replace(/\s*\(.*?\)/g,'').split(/\s+/),sur=i<s.players.length||w.length<2?short:w[w.length-1];// a guest family goes by its last name
  return {i,sur,human:c.human,skill:cpu&&i===1?cpuSkill(s):.42+rnd()*.2,name:short,fam:`THE ${sur.toUpperCase()} FAMILY`,m:[me,...rest].map(p=>({...p,pose:'stand',mood:'normal'})),score:0,cash:0,joked:new Set()};});
 const crowdIds=(()=>{const l=facePool().filter(id=>!taken.has(id));for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return HOUSE.makeCrowd(l.slice(0,32),s.seed);})();
 // real surveys (squabbleQuestions.js), opened up with all the words that count. The Quick Five gets short questions with plenty of answers
 const boards=[],fives=[];{const old=new Set(seenIds()),l=QUESTIONS.filter(q=>!old.has(q.id));for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]];}
  const wrong=q=>{const w=rnd()<.25&&RU.match(q,'Naked grandma')<0?['Naked grandma']:[];for(let k=0;k<40&&w.length<8;k++){const t=k%3?JOKES[Math.floor(rnd()*JOKES.length)]:QUESTIONS[Math.floor(rnd()*QUESTIONS.length)].a[0].say;if(!w.includes(t)&&RU.match(q,t)<0)w.push(t);}return w;},open=q=>{const o=RU.survey(q,SAME);o.w=wrong(o);return o;};
  for(const q of l){if(fives.length<5&&q.a.length>=6&&q.q.length<=78&&/^(Name|Tell me|What)/.test(q.q))fives.push(open(q));else if(boards.length<8)boards.push(open(q));else if(fives.length>=5)break;}}
 // on the phone before the show opens: those questions in his voice, the faces, the names, the commercial
 const asked=[...boards.slice(0,quick?2:5),...(quick?[]:fives)],BREAK=quick?null:CM.pickBreak({airs:'fam',rand:R});
 if(!await s.getReady([...asked.map(q=>CLIPS.get(q.id)).filter(Boolean).map(c=>'music:fam-qp-'+c[0]),...faceKeys(T.flatMap(t=>t.m.map(p=>p.id))),...T.flatMap(t=>t.m.map(p=>'music:ann-'+require('src/data/tpirVoice.js').nameKey(p.say||p.name))),...CM.breakKeys(BREAK)],{decode:false}))return;
 // Lucky reading them: 16 clips to a file, cut out here (a question without one is only the caption)
 const voices=Promise.all(asked.map(async q=>{const c=CLIPS.get(q.id),u=c&&USERP['music:fam-qp-'+c[0]];if(!u)return;try{const b=await assetBytes(u);snd.add('q-'+q.id,b.slice(c[1],c[1]+c[2]));}catch{}}));
 // ---- what the shots draw
 const st={shot:'title',t0:0,f:0,k:0,q:null,open:new Set(),flip:new Map(),bank:0,mult:1,strikes:0,x:null,hp:'talk',hx:0,shout:null,banner:null,lt:null,lit:-1,buzz:-1,pair:[0,0],kiss:null,still:0,rows:[],total:0,talk:false,tags:false,walkT:0,mood:'win'};
 let time=0,calm=0,adDraw=null,held=false,buzzWait=null,asking=null,askNow=null,typeNow=null;
 const cut=(shot,o={})=>{if(held&&!o.force)return;Object.assign(st,{lt:null,shout:null,kiss:null,tags:false,...o,shot,t0:time});};
 const pace=createPacer(s,{snd,fast:()=>FAST()}),nap=pace.nap;
 const readMs=(t,min=1700)=>Math.max(min,900+String(t).length*55);
 const caption=h=>{cap.innerHTML=h||'';};
 const hear=async p=>{if(FAST()>2.5)snd.skip();else await pace.hear(p);};
 async function say(key,o={}){if(!s.alive)return;const p=snd.say(key,o),ann=p.who==='ann';caption(`<b>${ann?'Announcer':'Lucky'}:</b> ${e(p.text)}`);st.talk=!ann;await hear(p);st.talk=false;if(!s.alive)return;if(FAST()>=2.5)await nap(1300);else if(!quick)await nap(260);}
 const shout=(text,x=.5)=>{st.shout={text,x};};
 const banner=(text,col='#ffd76a',secs=2.2)=>{st.banner={text,col,t:time,until:time+secs/Math.min(4,FAST())};};
 const poses=(f,pose,mood='normal')=>T[f].m.forEach(p=>{p.pose=pose;p.mood=mood;});
 const gone=()=>!s.alive,setScores=()=>s.setScores?.(s.players.map((_,i)=>T[i].score+T[i].cash));
 // ---- touch: the buzzer, else a tap hurries things along
 const buzzAt=(x)=>{if(!buzzWait)return;const both=T[0].human&&T[1].human,f=both?(x<s.W/2?0:1):T[0].human?0:1;buzzWait(f);};
 onShowTap(s,ev=>{const r=g.canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*s.W/r.width;if(buzzWait)return buzzAt(x);if(!asking&&!askNow&&time>calm)pace.tap();});
 const onKey=ev=>{if(s.paused||!buzzWait||ev.repeat)return;const k=ev.key.toLowerCase();if(k===' '||k==='enter')buzzAt(0);else if(k==='a')buzzAt(0);else if(k==='l')buzzAt(s.W);};window.addEventListener('keydown',onKey);s.cleanup(()=>window.removeEventListener('keydown',onKey));
 function buttons(list){bar.innerHTML='';return new Promise(res=>{asking=v=>{asking=null;bar.innerHTML='';calm=time+.6;res(v);};for(const [label,val,cls] of list){const b=document.createElement('button');b.className='sq-btn '+(cls||'');b.textContent=label;b.onclick=()=>{vibrate(10);asking?.(val);};bar.append(b);}});}
 // the answer box sits at the TOP (a phone's keyboard covers the bottom half). Resolves with the text, '' = pass / out of time
 // o.check(text) -> a message = not that one, try again
 function type(who,q,secs,o={}){box.innerHTML=`<div class="who"></div><div class="qt"></div><div class="no"></div><form autocomplete="off"><input type="text" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer" placeholder="Type your answer"><button class="sq-btn gold" type="submit">SAY IT</button><button class="sq-btn" type="button" data-pass>PASS</button></form><div class="tm"><i></i></div>`;
  box.querySelector('.who').textContent=who;box.querySelector('.qt').textContent=q;box.hidden=false;const inp=box.querySelector('input'),tm=box.querySelector('i'),no=box.querySelector('.no');try{inp.focus({preventScroll:true});}catch{}
  return new Promise(res=>{let left=o.left??secs,last=performance.now(),done=false,tock=Math.ceil(left);const fin=v=>{if(done)return;done=true;askNow=typeNow=null;box.hidden=true;inp.blur();calm=time+.6;res({text:v,left});};
   const send=()=>{const v=inp.value.trim();if(!v)return;const m=o.check?.(v);if(m){no.textContent=m;snd.sfx.dup();inp.value='';return;}vibrate(10);fin(v);};
   box.querySelector('form').onsubmit=ev=>{ev.preventDefault();send();};box.querySelector('[data-pass]').onclick=()=>fin('');askNow=fin;typeNow=v=>{inp.value=v;send();};
   const f=()=>{if(done)return;if(!s.alive)return fin('');const now=performance.now();if(!s.paused)left-=(now-last)/1000*FAST();last=now;tm.style.transform=`scaleX(${Math.max(0,left/secs)})`;if(left<=5&&Math.ceil(left)<tock){tock=Math.ceil(left);snd.sfx.tick();}if(left<=0){if(o.left===undefined)snd.sfx.nobody();return fin(o.keep?inp.value.trim():'');}requestAnimationFrame(f);};f();});}
 // ================= DRAWING =================
 function free(){const W=s.W,H=s.H,cr=g.canvas.getBoundingClientRect(),sy=H/(cr.height||H),els=[bar,cap].filter(el=>el.offsetParent&&(el.textContent||el.childElementCount)).map(el=>(el.getBoundingClientRect().top-cr.top)*sy);
  let top=(fb.top||44)+4;if(!box.hidden){const b=(box.getBoundingClientRect().bottom-cr.top)*sy+8;if(b<H*.62)top=b;}const bot=Math.min(H-32,...els.map(v=>v-6));return {W,H,top,bot:Math.max(top+H*.22,bot),wide:W>(bot-top)*1.25};}
 function bubble(text,x,y,maxW,fs,tail){g.save();g.font=`900 ${fs}px "SC Nunito",sans-serif`;const lines=[];let ln='';for(const w of text.split(' ')){if(ln&&g.measureText(ln+' '+w).width>maxW-fs*1.4){lines.push(ln);ln=w;}else ln=ln?ln+' '+w:w;}lines.push(ln);
  const w=Math.min(maxW,Math.max(...lines.map(l=>g.measureText(l).width))+fs*1.4),h=lines.length*fs*1.15+fs*.8;x=clamp(x,w/2+6,s.W-w/2-6);if(tail){g.fillStyle='#fffaf0';g.beginPath();g.moveTo(clamp(tail[0],x-w*.3,x+w*.3)-fs*.5,y+h-3);g.lineTo(clamp(tail[0],x-w*.3,x+w*.3)+fs*.5,y+h-3);g.lineTo(tail[0],Math.max(y+h+4,Math.min(tail[1],y+h+fs*1.1)));g.fill();}
  g.fillStyle='#fffaf0';g.strokeStyle='#7a2c08';g.lineWidth=3;g.beginPath();g.roundRect(x-w/2,y,w,h,fs*.7);g.fill();g.stroke();lines.forEach((l,i)=>txt(g,l,x,y+fs*.98+i*fs*1.15,fs,'#3a1604'));g.restore();return h;}
 // five in a row behind their desk, feet hidden; (x0,x1) the space, base = the bottom edge of the desk, hh = people's height
 function lineup(f,x0,x1,base,hh,o={}){const t=T[f],w=x1-x0,dh=o.desk??hh*.47,gap=Math.min(w/5.15,hh*.36),cx=(x0+x1)/2,own=SQ.has('desk-left'),fy=base-(own&&!o.noDesk?dh*.22:-hh*.02),xs=t.m.map((_,k)=>cx+(k-2)*gap);
  t.m.forEach((m,k)=>{const lit=st.lit===k&&st.f===f;if(lit&&st.tags){const y=fy-hh*.62,q=g.createRadialGradient(xs[k],y,4,xs[k],y,hh*.4);q.addColorStop(0,'rgba(255,240,180,.6)');q.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=q;g.fillRect(xs[k]-hh*.4,y-hh*.4,hh*.8,hh*.8);}D.person(g,s,m,xs[k],fy-(lit?hh*.02:0),hh*(k%2?.97:1),{t:time,dir:f?-1:1});});
  const dw=Math.min(w*1.02,gap*5.3);if(!o.noDesk)D.desk(g,cx-dw/2,base-dh,dw,dh+2,f,t.fam,t.score,time,o.lit);return {xs,fy,hh,dh,top:fy-hh};}
 function tag(name,sub,x,y,w){const h=clamp(w*.3,30,54);g.save();g.fillStyle='rgba(42,16,4,.94)';g.strokeStyle='#f4c65a';g.lineWidth=2;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,8);g.fill();g.stroke();txt(g,name,x,y-(sub?h*.17:0),h*.42,'#fff6e0',{max:w*.92});if(sub)txt(g,sub,x,y+h*.24,h*.3,'#ffd76a',{max:w*.92});g.restore();}
 function strikes(cx,y,z){for(let i=0;i<st.strikes;i++)D.strike(g,cx+(i-(st.strikes-1)/2)*z*1.06,y,z,1);}
 const boardAt=(x,y,w,h)=>D.houseBoard(g,x,y,w,h,time,st);
 // the board and the people share an upright screen: the board on top, the shot under it. Returns the y where the shot starts
 function split(F){if(F.wide)return F.top;if(!st.q){const h=(F.bot-F.top)*.27;D.logo(g,s.W/2,F.top+h*.52,Math.min(s.W*.56,h*1.25),time);return F.top+h;}const h=(F.bot-F.top)*.44,w=Math.min(s.W*.94,h*1.5);boardAt((s.W-w)/2,F.top,w,h);return F.top+h+4;}
 function crowd(W,H){const WM=require('src/engines/wm/stage.js'),pw=.84,px=(1-pw)*clamp((time-st.t0)/7,0,1),bd=WM.backdrop(g,W,H,time,'set-audience',{focus:[px,.04,px+pw,.96],maxZoom:1.2});
  if(bd){HOUSE.house(g,crowdIds,WM.SEATS['set-audience'][bd.shape],bd,st.mood,time);g.fillStyle='rgba(150,70,10,.16)';g.fillRect(0,0,W,H);}else{D.backdrop(g,W,H,time,'set-wide');}}
 function shot(){const H=s.H,sideOK=s.W>H*1.25&&!!st.q,both=sideOK&&!box.hidden;box.classList.toggle('side',sideOK);const F=free(),W=both?s.W*.55:s.W,lt=time-st.t0,room=F.bot-F.top,fs=clamp(Math.min(W*.05,room*.07),14,34);if(both){F.wide=true;g.save();g.beginPath();g.rect(W,0,s.W-W,H);g.clip();g.translate(W,0);D.backdrop(g,s.W-W,H,time,'set-board');g.restore();const bw=(s.W-W)*.94,t0=(fb.top||44)+4,bh=Math.min(H-t0-14,bw);boardAt(W+(s.W-W-bw)/2,t0+(H-t0-14-bh)/2,bw,bh);g.fillStyle='#f4c65a';g.fillRect(W-2,0,4,H);g.save();g.beginPath();g.rect(0,0,W-2,H);g.clip();}
  switch(st.shot){
  case 'title':D.backdrop(g,W,H,time,'title-bg');D.logo(g,W/2,F.top+room*.5,Math.min(W*.84,room*1.15,760)*(1+.015*Math.min(lt,5)),time);break;
  // THE FAMILY PORTRAIT: they hold still like a painting, then come alive
  case 'portrait':{D.backdrop(g,W,H,time,'set-family');const own=SQ.has('frame'),w=Math.min(W*(own?.77:.84),room*(own?1.12:1.3)),h=Math.min(own?(room-fs*2)/1.4:room*.72,w*.96),x=(W-w)/2,y=own?F.top+h*.2+(room-fs*2-h*1.4)*.4:F.top+(room-h)*.34,hh=Math.min(h*1.6,w*1.06);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const q=g.createRadialGradient(x+w/2,y+h*.4,0,x+w/2,y+h*.4,w*.7);q.addColorStop(0,'#c98a4a');q.addColorStop(1,'#4a200a');g.fillStyle=q;g.fillRect(x,y,w,h);
   const ord=[3,4,1,2,0],pos=[.5,.27,.73,.12,.88];for(const k of ord){const m=T[st.f].m[k];if(!m)continue;const back=k>2;D.person(g,s,m,x+w*pos[k],y+h+hh*(k===0?.47:back?.28:.36),hh*(k===0?1:.96),{t:st.still?0:time,pose:st.still?'stand':m.pose,mood:st.still?'normal':m.mood,dir:pos[k]<.5?1:-1});}
   if(st.still){g.fillStyle='rgba(120,70,20,.28)';g.fillRect(x,y,w,h);}g.restore();D.frame(g,x,y,w,h);txt(g,T[st.f].fam,W/2,own?y+h*1.2+fs*.95:y+h+Math.min(w,h)*.085+fs*1.1,fs*1.35,'#ffd76a',{font:D.FAT,w:700,stroke:'#3a1604',max:W*.92});break;}
  case 'wide':{const bd=D.backdrop(g,W,H,time,'set-wide'),y0=split(F),base=F.bot;if(F.wide){const bw=W*.3,bh=Math.min(room*.62,bw*.9);if(st.q)boardAt((W-bw)/2,F.top,bw,bh);const hh=Math.min(room*.62,W*.2);lineup(0,W*.0,W*.36,base,hh,{lit:true});lineup(1,W*.64,W,base,hh,{lit:true});D.host(g,W*(st.hx?.5-.3*(1-D.ease(clamp(lt/2.4,0,1))):.5),base+hh*.02,hh*1.12,st.hx&&lt<2.4?(Math.floor(time*4)%2?'walk1':'walk2'):st.hp,time,st.talk);}
   else{const avail=base-y0,hh=Math.min(avail*.44,W*.46);lineup(0,W*.02,W*.98,bd.stage?clamp(bd.stage,y0+hh,Math.max(y0+hh,base-hh*1.02)):y0+avail*.46,hh,{lit:true});lineup(1,W*.02,W*.98,base,hh,{lit:true});D.host(g,W*(st.hx?.86+.2*(1-D.ease(clamp(lt/2.4,0,1))):.86),base+hh*.03,hh*1.16,st.hx&&lt<2.4?(Math.floor(time*4)%2?'walk1':'walk2'):st.hp,time,st.talk,-1);}break;}
  case 'host':{D.backdrop(g,W,H,time,'set-host',{zoom:1.04+.01*Math.min(lt,6)});const h=Math.min(room*1.5,W*1.75);D.host(g,W/2,F.top+h*1.04,h,st.hp,time,st.talk);if(st.kiss!=null)D.hearts(g,W/2+h*.06,F.top+h*.2,W*1.02,F.top+room*.12,time-st.kiss,clamp(W*.05,16,34));break;}
  // one family, Lucky beside them on wide screens
  case 'family':{D.backdrop(g,W,H,time,'set-family');const y0=split(F),avail=F.bot-y0,withHost=st.withHost,side=st.f?1:-1,hw=withHost?W*(F.wide?.2:.23):0,hh=Math.min(avail*(F.wide?.86:.8),(W-hw)*(F.wide?.34:.56)),x0=st.f===0?hw:0,L=lineup(st.f,x0,x0+W-hw,F.bot,hh,{lit:st.f===st.turn});
   if(withHost){const hx=st.f===0?hw*.52:W-hw*.52;D.host(g,hx,F.bot+hh*.06,hh*1.16,st.hp,time,st.talk,st.f===0?1:-1);if(st.kiss!=null)D.hearts(g,hx,F.bot-hh*.92,W/2-side*W*.1,L.top-hh*.02,time-st.kiss,clamp(hh*.07,12,28));}
   if(st.tags&&st.lit>=0){const m=T[st.f].m[st.lit];tag(m.short,m.rel?`${T[st.f].name.toUpperCase()}'S ${m.rel.toUpperCase()}`:'CAPTAIN',clamp(L.xs[st.lit],x0+Math.min(W*.42,240)/2+4,x0+W-hw-Math.min(W*.42,240)/2-4),Math.max(y0+20,L.top-hh*.07),Math.min(W*.42,240));}
   if(st.shout){const k=st.lit>=0?st.lit:0;bubble(st.shout.text,L.xs[k],Math.max(F.wide?F.top:y0,L.top-fs*2.6),W*.7,fs,[L.xs[k],L.top+hh*.02]);}break;}
  // heads together for the steal
  case 'huddle':{D.backdrop(g,W,H,time,'set-family');const y0=split(F),avail=F.bot-y0,hh=Math.min(avail*1.12,W*(F.wide?.5:.92)),cx=W/2,pos=[[0,.06],[-.19,0],[.19,0],[-.35,.07],[.35,.07]];for(const k of [1,2,3,4,0]){const m=T[st.f].m[k];if(m)D.person(g,s,m,cx+pos[k][0]*hh+Math.sin(time*2+k)*hh*.006,F.bot+hh*(.26+pos[k][1])+Math.abs(Math.sin(time*2.4+k*1.7))*hh*.012,hh,{t:time,dir:pos[k][0]<0?1:-1,pose:k===0&&st.shout?'point':['think','nervous','think','clap','nervous'][k]});}
   if(st.shout)bubble(st.shout.text,cx,Math.max(y0+2,F.bot+hh*.32-hh*1.04-fs*2.4),W*.82,fs*1.1,[cx,F.bot+hh*.32-hh*.98]);break;}
  // one of them and Lucky at the desk
  case 'member':{D.backdrop(g,W,H,time,'set-family');const y0=split(F),avail=F.bot-y0,h=Math.min(avail*(F.wide?1.5:1.34),W*(F.wide?.62:1.2)),m=T[st.f].m[st.k],mx=W*(st.f===0?.36:.64),hx=W*(st.f===0?.74:.26),top=F.bot-Math.min(avail*.92,h*.62);
   g.save();g.beginPath();g.rect(0,0,W,F.bot);g.clip();D.host(g,hx,top+h*1.03,h*1.03,st.hp,time,st.talk,st.f===0?-1:1);D.person(g,s,m,mx,top+h*1.02,h,{t:time,dir:st.f===0?1:-1});g.restore();const dh=SQ.has('desk-left')?Math.max(avail*.2,Math.min(avail*.38,W*.17)):avail*.2;D.desk(g,-W*.06,F.bot-dh,W*1.12,dh+3,st.f,T[st.f].fam,T[st.f].score,time,true);
   if(st.shout)bubble(st.shout.text,W/2,Math.max(y0+2,top-fs*1.2),W*.86,fs*1.15,[mx,top+h*.03]);if(st.strikes)strikes(st.f===0?W*.86:W*.14,F.bot-dh-room*.05,clamp(room*.075,24,54));break;}
  // the face-off
  case 'faceoff':{D.backdrop(g,W,H,time,'set-faceoff');const y0=split(F),avail=F.bot-y0,h=Math.min(avail*.9,W*(F.wide?.36:.62)),fy=F.bot-2,th=h*.5,dx=Math.min(W*.31,h*.52);D.host(g,W/2,fy-h*.05,h*1.04,st.hp,time,st.talk);
   for(const f of [0,1]){const m=T[f].m[st.pair[f]];D.person(g,s,m,W/2+(f?1:-1)*dx,fy,h,{t:time,dir:f?-1:1,pose:st.buzz===f?'buzz':m.pose});if(st.names){const tw=Math.min(W*.38,230),off=Math.max(dx*1.12,tw/2+h*.27);tag(m.short,T[f].fam,clamp(W/2+(f?1:-1)*off,tw/2+4,W-tw/2-4),fy-22,tw);}}
   D.table(g,W/2,fy+h*.01,th,time,st.buzz);
   if(buzzWait){const both=T[0].human&&T[1].human,p=.6+.4*Math.sin(time*7),z=clamp(W*.055,20,38);if(both){for(const f of [0,1]){g.save();g.globalAlpha=.1+.1*p;g.fillStyle=D.SIDE[f].col;g.fillRect(f?W/2:0,y0,W/2,H-y0);g.restore();txt(g,'TAP!',W*(f?.86:.14),y0+z,z,`rgba(255,240,180,${p})`,{font:D.FAT,w:700,stroke:'#3a1604'});}}else txt(g,'TAP TO BUZZ IN!',W/2,y0+z*.8,z,`rgba(255,240,180,${p})`,{font:D.FAT,w:700,stroke:'#3a1604',max:W*.9});}
   if(st.shout)bubble(st.shout.text,W/2+(st.buzz===1?1:-1)*dx*.7,Math.max(y0+2,fy-h*1.08-fs*2),W*.6,fs,[W/2+(st.buzz===1?1:-1)*dx,fy-h*.98]);break;}
  case 'board':{D.backdrop(g,W,H,time,'set-board');const w=Math.min(W*.95,room*1.5),h=Math.min(room*.98,w*1.08);boardAt((W-w)/2,F.top+(room-h)/2,w,h);break;}
  case 'quick':{D.backdrop(g,W,H,time,'set-host');const wide=F.wide,bw=wide?W*.62:W*.96,bh=Math.min(room*(wide?.96:.62),bw*.86),bx=wide?W*.36:W*.02;D.quickBoard(g,bx,F.top+(wide?(room-bh)/2:2),bw,bh,time,st.rows,st.total,RU.FIVE_GOAL);
   const h=wide?room*1.1:(room-bh)*1.5,y=wide?F.top+room*.06:F.top+bh+(room-bh)*.06,m=T[st.f].m[st.k];D.host(g,wide?W*.09:W*.3,y+h*1.03,h*1.03,st.hp,time,st.talk);D.person(g,s,m,wide?W*.25:W*.66,y+h*1.02,h,{t:time,dir:-1});break;}
  case 'crowd':crowd(W,H);break;
  case 'win':{D.backdrop(g,W,H,time,'set-wide');const hh=Math.min(room*.86,W*(F.wide?.36:.64)),gap=Math.min(W/6.2,hh*.34);T[st.f].m.forEach((m,k)=>{const x=W/2+([0,-1,1,-2,2][k]-.55)*gap,jump=st.mood==='win'?Math.abs(Math.sin(time*6+k*1.4))*hh*.05:0;if(k)D.person(g,s,m,x,F.bot-jump-hh*.03,hh*.96,{t:time,pose:st.mood==='win'?(k%2?'cheer':'clap'):'clap',dir:k%2?1:-1});});D.person(g,s,T[st.f].m[0],W/2-gap*.55,F.bot,hh,{t:time,pose:st.mood==='win'?'cheer':'clap'});D.host(g,W/2+gap*2.45,F.bot,hh*1.06,st.hp,time,st.talk,-1);
   if(st.kiss!=null)D.hearts(g,W/2+gap*2.3,F.bot-hh*.9,W*.1,F.top+room*.1,time-st.kiss,clamp(hh*.07,14,30));if(st.mood==='win')for(let i=0;i<70;i++){const x=(i*97.3+Math.sin(time+i)*20)%W,yy=((i*71)%H+time*(60+i%5*22))%H;g.save();g.translate(x,yy);g.rotate(time*3+i);g.fillStyle=['#ffd76a','#e8782a','#2b8a83','#fff'][i%4];g.fillRect(-4,-2,8,4);g.restore();}break;}}
  if(both)g.restore();
  if(st.x){const k=time-st.x.t,hold=st.x.secs;if(k<hold){g.save();g.globalAlpha=k>hold-.25?(hold-k)/.25:1;g.fillStyle='rgba(60,0,0,.4)';g.fillRect(0,0,W,H);const z=Math.min(W*.86/st.x.n,room*.62,340);for(let i=0;i<st.x.n;i++)D.strike(g,W/2+(i-(st.x.n-1)/2)*z*1.04,F.top+room/2,z*.95,k);g.restore();}else st.x=null;}
  if(st.lt){const w=Math.min(W*.76,460),h=clamp(room*.12,40,62),y=F.bot-h-8;g.save();g.fillStyle='rgba(90,34,8,.95)';g.fillRect(10,y,w,h);g.fillStyle='#f4c65a';g.fillRect(10,y,6,h);txt(g,st.lt[0],27,y+h*.36,h*.42,'#fff6e0',{align:'left',max:w*.88});txt(g,st.lt[1],27,y+h*.76,h*.26,'#ffd76a',{align:'left',w:800,max:w*.88});g.restore();}
  if(st.banner){const b=st.banner,a=clamp((time-b.t)*5,0,1)*clamp((b.until-time)*4,0,1);if(a>0){const z=clamp(Math.min(W*.075,room*.12),20,54),y=F.bot-z*1.1;g.save();g.globalAlpha=a;g.fillStyle='rgba(42,14,2,.88)';g.fillRect(0,y-z*.8,W,z*1.6);txt(g,b.text,W/2,y,z,b.col,{max:W*.94,font:D.FAT,w:700});g.restore();}}}
 s.frame((dt,t)=>{if(!s.alive)return;time=t;g.save();try{if(st.shot==='ad'&&adDraw)adDraw(g,s.W,s.H,t);else{g.fillStyle='#1c0a02';g.fillRect(0,0,s.W,s.H);shot();}}catch(err){console.error(err);}g.restore();});
 // ================= THE SHOW =================
 async function readQ(q){caption(`<b>Lucky:</b> ${e(q.q)}`);st.talk=true;const p=snd.clip('q-'+q.id,q.q,readMs(q.q,2200));return p;}
 const kiss=()=>{st.hp='kiss';st.kiss=time;};
 function addX(n=1,quiet=false){st.strikes=Math.min(3,st.strikes+n);st.x={n:st.strikes,t:time,secs:1.7/Math.min(3,FAST())};if(!has('sfx-buzz'))snd.sfx.thud();if(!quiet)snd.sfx.buzz();vibrate([60,40,60]);}
 // the answer goes to the house: Lucky calls it, the shutters open (or the door slams). Returns true when it's up there
 const call=async()=>{if(has('real-survey')&&R()<.55){caption('<b>SURVEY SAID!</b>');await hear(snd.clip('real-survey','Survey said!'));}else await say(pick(['open-1','open-2','open-3','open-4']));};
 // everything hangs on this one: a drum roll first (a tap cuts it short)
 const roll=async()=>{if(quick||!has('drumroll'))return;snd.cue('drumroll',{vol:.8,fade:.1});await nap(4250);snd.musicOff(.08);};
 async function reveal(i,{x=true,add=true,fast=false,big=false}={}){cut('board',{hp:'point'});
  // "Our survey said..." uh-uh: that recording has its own buzzer, the X lands on it
  if(i<0&&x&&!fast&&has('real-oursurvey')&&R()<.3){caption('<b>OUR SURVEY SAID...</b>');const p=snd.clip('real-oursurvey','Our survey said...');await nap(1180);if(gone())return false;addX(1,true);caption('');snd.crowd('aww',.45);await hear(p);await nap(1200);return false;}
  if(!fast)await call();if(gone())return false;if(big)await roll();await nap(fast||big?250:650);if(gone())return false;
  if(i>=0&&!st.open.has(i)){st.open.add(i);st.flip.set(i,time);if(!has('sfx-ding')){snd.sfx.whoosh();await nap(280);}if(i===0)snd.sfx.top();else snd.sfx.ding();if(add)st.bank+=st.q.a[i].pts;snd.crowd(i===0||big?'cheer':'applause',i===0?.5:.4);caption(`<b>${e(st.q.a[i].say.toUpperCase())}</b>: ${st.q.a[i].pts} people`);await nap(fast?900:1700);return true;}
  if(x){addX();snd.crowd('aww',.45);caption('');await nap(1900);}else{snd.sfx.buzz();snd.crowd('aww',.4);caption('Not up there!');await nap(1300);}return false;}
 // somebody answers: a human types it, a computer family thinks. {i, text}
 async function answer(f,k,secs,who,extra){const t=T[f],m=t.m[k];m.pose='think';m.mood='think';let r;
  if(t.human&&!AUTO()){caption('');const a=await type(who||`${m.short.toUpperCase()} · ${t.fam}`,st.q.q,secs,{keep:true});r=a.text?{i:RU.match(st.q,a.text),text:a.text}:{i:-1,text:''};}
  else{await nap(700+R()*1300);r=RU.cpuAnswer(st.q,st.open,t.skill,R,t.joked);if(extra)r=extra(r);}
  m.pose='point';m.mood=r.i>=0?'happy':'silly';const line=r.text?(r.text.length>22?r.text.toUpperCase()+'!':pick(SHOUT).replace('{a}',r.text.toUpperCase())):'Uh... I got nothing.';shout(line);caption(`<b>${e(m.short)}:</b> ${e(line)}`);if(/naked grand?ma/i.test(r.text||''))void snd.clip('real-grandma',line);await nap(readMs(line,1500));return r;}
 // ---- the face-off: resolves which family got the board
 async function faceOff(r){for(let tries=0;tries<3;tries++){if(gone())return -1;const k=(r+tries)%5;st.pair=[Math.min(k,T[0].m.length-1),Math.min(k,T[1].m.length-1)];poses(0,'stand');poses(1,'stand');st.buzz=-1;
   cut('faceoff',{hp:'talk',names:true});if(!tries&&has('faceoff'))cue(r%2?'faceoff-2':'faceoff','faceoff',{vol:.7});snd.crowd('applause',.35);if(tries)await say('nobody');else await say(['faceoff-1','faceoff-2','faceoff-3','faceoff-4'][Math.min(3,st.mult>2?3:st.mult>1?2:r)]);if(gone())return -1;if(!tries&&has('faceoff')){await nap(quick?500:2400);snd.musicOff(.7);if(gone())return -1;}
   for(const f of [0,1])T[f].m[st.pair[f]].pose='nervous';cut('faceoff',{hp:'card',names:false});
   // the question, the buzzer live from the first word
   const q=st.q;let who=-1;const reading=readQ(q),rt=readMs(q.q,2200);who=await new Promise(res=>{let done=false;const fin=f=>{if(done||!s.alive&&f>=0)return;done=true;buzzWait=null;res(f);};buzzWait=f=>{if(T[f].human&&!AUTO())fin(f);};
    const cpus=[0,1].filter(f=>!T[f].human||AUTO()).map(f=>[f,rt*(.75+R()*.5)+900+R()*2300*(1.35-T[f].skill)]);let el=0,last=performance.now();const f=()=>{if(done)return;if(!s.alive)return fin(-1);const now=performance.now();if(!s.paused)el+=(now-last)*FAST();last=now;for(const [c,at] of cpus)if(el>at)return fin(c);if(el>rt+16000)return fin(-1);setTimeout(f,40);};f();});
   st.talk=false;snd.skip();void reading;if(gone())return -1;if(who<0){continue;}
   st.buzz=who;snd.sfx.buzzer();vibrate(30);T[who].m[st.pair[who]].pose='buzz';caption(`<b>${e(T[who].m[st.pair[who]].short)}</b> buzzed in!`);await nap(900);if(gone())return -1;st.hp='talk';await say('first');if(gone())return -1;
   const a=await answer(who,st.pair[who],FACE_SECS);if(gone())return -1;const ok=await reveal(a.i,{x:false});if(gone())return -1;if(ok&&a.i===0){cut('host',{hp:'cheer'});await say('top');return who;}
   const o=1-who;st.buzz=-1;cut('faceoff',{hp:'talk'});st.buzz=o;await say(ok?'beat':'other');if(gone())return -1;const b=await answer(o,st.pair[o],FACE_SECS);if(gone())return -1;const ok2=await reveal(b.i,{x:false});if(gone())return -1;
   if(ok||ok2){const win=!ok2?who:!ok?o:b.i<a.i?o:who;return win;}}
  return R()<.5?0:1;}
 async function round(r){st.q=boards[r];markSeen(st.q);st.open=new Set();st.flip=new Map();st.bank=0;st.strikes=0;st.turn=-1;st.mult=quick?r+1:RU.roundMult(r);snd.musicOff(.4);if(!has('faceoff'))snd.cue('sting',{vol:.6});if(st.mult>1)banner(st.mult===2?'DOUBLE POINTS':'TRIPLE POINTS');
  let f=await faceOff(r);if(gone()||f<0)return;
  // play or pass
  const lead=T[f];cut('faceoff',{hp:'talk'});st.buzz=f;st.shout=null;await say('choice');if(gone())return;let play=1;if(lead.human&&!AUTO()){caption(`<b>${e(lead.fam)}</b>, it's your board.`);play=await buttons([['PLAY IT',1,'gold'],['PASS',0]]);}else{await nap(900);play=R()<.88?1:0;}if(gone())return;
  await say(play?'play':'pass');if(gone())return;if(!play)f=1-f;st.turn=f;st.buzz=-1;const t=T[f],n=st.q.a.length;let k=st.pair[f];poses(f,'clap','win');cut('family',{f,withHost:true,hp:'talk'});snd.crowd('applause',.4);await nap(1900);poses(f,'stand');
  while(st.strikes<3&&st.open.size<n&&!gone()){k=(k+1)%t.m.length;cut('member',{f,k,hp:'talk'});t.m[k].pose='stand';t.m[k].mood='normal';if(R()<.75)await say('ask-'+(1+Math.floor(R()*5)));if(gone())return;
   const a=await answer(f,k,TYPE_SECS,null);if(gone())return;const dup=a.i>=0&&st.open.has(a.i);
   if(R()<.45&&!dup){poses(f,'clap','win');cut('family',{f,lit:(k+1)%t.m.length,withHost:false});shout(pick(FAMILY_YELL));snd.crowd('applause',.25);await nap(1500);poses(f,'stand');if(gone())return;}
   if(dup){cut('member',{f,k,hp:'laugh'});if(has('sfx-dup'))snd.sfx.dup();caption(`<b>Lucky:</b> That one's already up there!`);await nap(1900);}
   const ok=await reveal(dup?-1:a.i);if(gone())return;t.m[k].pose=ok?'cheer':'sad';t.m[k].mood=ok?'win':'sad';if(st.strikes>=3||st.open.size>=n)break;
   if(!ok){cut('host',{hp:'shock'});if(st.strikes===2){await say('two');if(gone())return;cut('huddle',{f:1-f});snd.bed('huddle',.3);await nap(2200);snd.musicOff(.5);}else await say(pick(['bad-1','bad-2','bad-3']));}
   else if(R()<.55){cut('host',{hp:a.i===0?'cheer':'laugh'});await say(a.i===0?'top':pick(['good-1','good-2','good-3']));}if(gone())return;t.m[k].pose='stand';}
  if(gone())return;let win=f;
  if(st.open.size>=n){poses(f,'cheer','win');cut('family',{f,withHost:true,hp:'cheer'});snd.crowd('cheer',.6);await say('clear');}
  else{// three strikes: the steal
   const o=1-f;cut('host',{hp:'sorry'});await say('three');if(gone())return;snd.bed('huddle',.34);poses(o,'think','think');cut('huddle',{f:o});await say('steal');if(gone())return;const a=await answer(o,0,TYPE_SECS,`${T[o].fam} · ONE ANSWER TO STEAL`);if(gone())return;cut('huddle',{f:o});shout(a.text?a.text.toUpperCase()+'!':'...');await nap(1100);snd.musicOff(.3);
   const ok=await reveal(st.open.has(a.i)?-1:a.i,{x:false,add:false,big:true});if(gone())return;win=ok?o:f;poses(win,'cheer','win');poses(1-win,'sad','sad');cut('family',{f:win,withHost:true,hp:ok?'shock':'cheer'});snd.crowd('cheer',.6);await say(ok?'stole':'kept');}
  if(gone())return;const pts=st.bank*st.mult;T[win].score+=pts;setScores();if(has('roundwin'))snd.cue('roundwin',{vol:.75});else{snd.sfx.chime();snd.cue('sting',{vol:.6});}banner(`${T[win].sur.toUpperCase()} FAMILY +${pts}`,'#9dff8a',has('roundwin')?3.6:2.6);await nap(has('roundwin')&&!quick?3900:2700);if(gone())return;
  // what was still behind the shutters, from the bottom up
  const left=[...Array(n).keys()].filter(i=>!st.open.has(i)).reverse();if(left.length){cut('board',{hp:'point'});if(!quick)await say('rest');for(const i of left){if(gone())return;st.open.add(i);st.flip.set(i,time);snd.sfx.ding();caption(`<b>${e(st.q.a[i].say.toUpperCase())}</b>: ${st.q.a[i].pts}`);await nap(quick?700:1250);}await nap(700);}
  poses(0,'stand');poses(1,'stand');if(gone())return;st.q=null;st.strikes=0;st.turn=-1;cut('wide',{hp:'talk'});caption(`<b>${e(T[0].fam)}</b> ${T[0].score} · <b>${e(T[1].fam)}</b> ${T[1].score}`);await nap(quick?1500:3000);}
 // ---- a commercial, like every show on the channel
 async function commercial(){cut('host',{hp:'talk'});await say('break');if(gone())return;snd.musicOff(.3);caption('');cut('title');cue('bumper','theme',{vol:.7});snd.crowd('applause',.4);await nap(has('bumper')?4600:2600);if(gone())return;const o={setDraw:f=>{cut('ad');adDraw=f;},wait:nap,alive:()=>s.alive};snd.musicOff(.3);
  await CM.playBreak(BREAK||CM.pickBreak({airs:'fam',rand:R}),o);adDraw=null;if(gone())return;caption('');cut('title');cue('back','theme',{vol:.75});snd.crowd('applause',.4);await nap(has('back')?3700:2600);if(gone())return;snd.musicOff(.5);cut('host',{hp:'talk'});await say('back');}
 // ---- THE QUICK FIVE
 async function quickFive(f){fives.forEach(markSeen);const t=T[f];st.f=f;st.banner=null;st.rows=fives.map(()=>({}));st.total=0;st.q=null;poses(f,'stand');cut('host',{hp:'cheer'});cue('faceoff-2','sting',{vol:.7});await say('five-1');if(gone())return false;
  for(const turn of [0,1]){const k=turn?0:Math.min(1,t.m.length-1),m=t.m[k];st.k=k;cut('quick',{f,k,hp:'talk',lt:null});caption(`<b>${e(m.short)}</b>${turn?'':' goes first'}`);await nap(1500);if(turn)await say('five-2');if(gone())return false;await say('five-go');if(gone())return false;
   st.hp='card';m.pose='think';m.mood='think';snd.bed(has('huddle')?'huddle':'five',.45);const said=fives.map(()=>null),todo=[0,1,2,3,4];let left=RU.FIVE_SECS[turn];
   while(todo.length&&left>0&&!gone()){const n=todo.shift(),q=fives[n],first=turn?st.rows[n]:null;
    if(t.human&&!AUTO()){const a=await type(`${m.short.toUpperCase()} · ${5-todo.length-0>5?5:said.filter(x=>x!==null).length+1} OF 5`,q.q,RU.FIVE_SECS[turn],{left,keep:true,check:v=>{if(!first||!first.a)return '';const i=RU.match(q,v),j=RU.match(q,first.a);return (i>=0&&i===j)||RU.words(v).join('')===RU.words(first.a).join('')?'Already said! Try another one.':'';}});left=a.left;if(a.text)said[n]=a.text;else if(left>1&&todo.length)todo.push(n);else said[n]='';}
    else{await nap(900);const open=new Set(first&&first.a?[RU.match(q,first.a)]:[]);said[n]=RU.cpuAnswer(q,open,t.skill+.2,R).text;left-=5;}}
   snd.musicOff(.2);if(left<=0||!has('sfx-timeup'))snd.sfx.timeup();m.pose='nervous';st.hp='point';caption('');cut('quick',{f,k,hp:'point'});await say('five-said');if(gone())return false;
   for(let n=0;n<5;n++){const q=fives[n],text=said[n]||'',i=text?RU.match(q,text):-1,p=i>=0?q.a[i].pts:0,row=st.rows[n];caption(`${e(q.q)}`);row[turn?'b':'a']=text;if(text)snd.sfx.said();else snd.sfx.click();await nap(1500);if(gone())return false;if(turn&&n===4&&st.total+q.a[0].pts>=RU.FIVE_GOAL){await roll();if(gone())return false;}row[turn?'pb':'pa']=p;st.total+=p;if(p){if(i===0)snd.sfx.top();else snd.sfx.points();snd.crowd(p>=25?'cheer':'applause',.35);m.pose='clap';}else{snd.sfx.zero();snd.crowd('aww',.35);m.pose='sad';}m.mood=p?'win':'sad';await nap(p>=25?1500:1200);if(gone())return false;if(st.total>=RU.FIVE_GOAL)break;}
   if(st.total>=RU.FIVE_GOAL)break;await nap(900);if(!turn&&has('between')){if(gone())return false;poses(f,'clap','win');snd.cue('between',{vol:.65});snd.crowd('applause',.4);caption(`<b>${st.total}</b> so far. ${RU.FIVE_GOAL-st.total} to go!`);await nap(3000);poses(f,'stand');}}
  const ok=st.total>=RU.FIVE_GOAL;t.cash=ok?RU.FIVE_PRIZE:st.total*RU.FIVE_POINT;setScores();st.mood=ok?'win':'good';poses(f,'cheer','win');cue(ok?'fastwin':'between','win',{vol:.75});snd.crowd('cheer',.65);cut('win',{f,hp:ok?'cheer':'sorry'});banner(ok?'TEN THOUSAND DOLLARS!':`${money(t.cash)}!`,'#9dff8a',4);await say(ok?'five-win':'five-lose');if(gone())return false;await nap(ok&&has('fastwin')?4200:2600);return ok;}
 s.debug={pace,engine:'squabble',st,T,D,get waiting(){return buzzWait?'buzz':askNow?'type':asking?'ask':'';},buzz:f=>buzzWait?.(f),type:v=>typeNow?.(v),pass:()=>askNow?.(''),choose:v=>asking?.(v),skip(){pace.tap();},cut:(n,o={})=>cut(n,{...o,force:true}),hold(v=true){held=v;},fives,boards};
 const W0=require('src/data/wmSprites.js');void W0.ready(['set-audience','set-audience-tall','set-audience-fold'],3000);void HOUSE.readyCrowd(crowdIds);const faces=HOUSE.warmFaces([...taken,...crowdIds.map(c=>c.id)],5000);
 await Promise.all([SQ.ready(SQ.SLOT_NAMES.filter(n=>!n.startsWith('body-')),6000),D.readyBodies(6000),Promise.race([voices,new Promise(r=>setTimeout(r,8000))])]);await faces;if(gone())return;
 // ---- the open
 cut('title');snd.cue('theme',{vol:.7,loop:true});snd.crowd('applause',.45);await nap(has('real-feud')?2600:1200);
 if(has('real-feud')){caption("<b>Announcer:</b> It's time to play Family Feud!");await hear(snd.clip('real-feud',"It's time to play Family Feud!"));await nap(quick?300:1500);caption('');}else await say('ann-open');if(gone())return;
 if(!quick){for(const f of [0,1]){cut('portrait',{f,still:1});await say(f?'ann-versus':'ann-meet');if(gone())return;caption(`<b>Announcer:</b> The ${e(T[f].sur)} family!`);await nap(900);poses(f,'wave','win');T[f].m[0].pose='cheer';st.still=0;snd.crowd('cheer',.45);await hear(snd.name(T[f].m[0].say));await nap(2600);poses(f,'stand');if(gone())return;}
  cut('wide',{hx:0,hp:'talk'});snd.crowd('applause',.5);cut('wide',{hx:1,hp:'cheer'});await say('ann-host');if(gone())return;await nap(1600);st.hx=0;snd.musicOff(1.2);cut('host',{hp:'talk'});snd.crowd('cheer',.5);await say('hello');if(gone())return;st.hp='laugh';await say('joke-'+(1+Math.floor(R()*4)));if(gone())return;cut('crowd',{mood:'win'});caption('');snd.crowd('cheer',.4);await nap(3600);if(gone())return;
  // Lucky meets both families: everybody by name, then a kiss
  if(!has('theme'))snd.bed('meet',.3);for(const f of [0,1]){const t=T[f];poses(f,'clap','win');cut('family',{f,withHost:true,hp:'talk'});await say('meet-'+(f+1));if(gone())return;poses(f,'stand');
   for(let k=0;k<t.m.length;k++){const m=t.m[k];poses(f,'stand');m.pose='wave';m.mood='win';if(k)Object.assign(st,{lit:k});else cut('family',{f,withHost:true,hp:'talk',tags:true,lit:0});const line=k?`${pick(['This is','That\'s','And'])} my ${m.rel||'friend'}${m.name.toLowerCase()===m.rel?'':', '+m.name.split(/\s+[·\/]\s+/)[0]}!`:`I'm ${m.short}!`;caption(`<b>${e(t.name)}:</b> ${e(line)}`);await hear(snd.name(m.say));await nap(k?1300:1500);if(gone())return;}
   st.lit=-1;poses(f,'cheer','win');snd.crowd('applause',.4);const q=quoteOf(t.m[0].id,R);if(q&&q.length<110){cut('family',{f,withHost:true,hp:'laugh',lit:0});t.m[0].pose='point';shout(q);caption(`<b>${e(t.name)}:</b> ${e(q)}`);await nap(readMs(q,2600));if(gone())return;st.shout=null;t.m[0].pose='stand';await say('react-'+(1+Math.floor(R()*3)));if(gone())return;}
   cut('family',{f,withHost:true,hp:'kiss',lit:-1});kiss();poses(f,'cheer','silly');snd.crowd('cheer',.45);await say('kiss-'+(f+1));await nap(1200);poses(f,'stand');if(gone())return;}
  snd.musicOff(.6);cut('host',{hp:'talk'});await say('rules');if(gone())return;}
 // ---- the rounds
 const max=quick?2:5;for(let r=0;r<max;r++){await round(r);if(gone())return;if(!quick&&T.some(t=>t.score>=RU.GOAL))break;if(!quick&&r===1){await commercial();if(gone())return;}}
 let win=T[0].score===T[1].score?(R()<.5?0:1):T[0].score>T[1].score?0:1;poses(win,'cheer','win');poses(1-win,'clap');st.f=win;st.mood='win';cut('family',{f:win,withHost:true,hp:'cheer'});cue('gamewin','win',{vol:.75});snd.crowd('cheer',.6);banner(`${T[win].fam} WINS!`,'#9dff8a',3);await say('win');if(gone())return;
 if(!quick){cut('family',{f:1-win,withHost:true,hp:'sorry'});snd.crowd('applause',.45);await say('lose');if(gone())return;await nap(700);
  if(T[win].human)await quickFive(win);if(gone())return;
  st.mood='win';cut('win',{f:win,hp:'kiss'});kiss();cue('theme2','theme',{vol:.7});snd.crowd('applause',.5);await say('bye');if(gone())return;cut('crowd',{mood:'win'});caption('');await say('ann-bye');await nap(has('theme2')?7000:2200);if(gone())return;}
 const scores=s.players.map((_,i)=>T[i].score+T[i].cash);if(s.solo?.alone)s.solo.won=win===0;
 s.finish(scores,`${T.map(t=>`${t.sur} family ${t.score}`).join(' · ')}.${T[win].cash?` The Quick Five paid ${money(T[win].cash)}.`:''}`);}
Object.assign(exports,{familySquabble});
