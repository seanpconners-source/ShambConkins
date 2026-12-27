// THE NEWLYWED GAME (ROADMAP R109, owner Dec 25: "70s set, you two against famous couples, alone with a CPU spouse"; id newlywed-spirit,
// engine partyNewlywed). Our own set, host (Dickie Sunshine) and jokes. The show: hello + meet the couples -> round 1: one of you waits in
// the soundproof room while the other writes three cards about them -> the cards go up one by one (10 points a match), between them the three
// famous couples get theirs -> round 2 the other way round -> the 25-point bonus question both of you answer in secret -> scores, prize, bye.
//  2 players = you two are the couple; whoever guessed more right wins between you, and the couple plays for the prize. One phone = it's
//  handed over for the secret part; online = everybody on their own phone (talk.js decide/each), nothing to hide.
//  1 player = pick anybody as your spouse; you can't know them, so you READ THEIR FACE: try an answer and watch the monitor, a red heart
//  flashes by when it's the right one (three tries a question, faster on Hard).
//  Board against the CPU: the CPU is your spouse and plays its own cards.
// Pictures: art 'newly' (data/kits/newly.js) over engines/newly/art.js. Couples and host lines: data/newlyCouples.js, questions:
// data/partyNewlywed.js + WINKS. Voices: nly-v-<key>-1. s.debug: G, S (the show's state), skip().
const {createAct,clamp,lerp,ease,back}=require('src/engines/act/kit.js');
const {makeTalk}=require('src/engines/act/talk.js');
const {makeSong}=require('src/engines/act/songs.js');
const {artSet}=require('src/engines/act/art.js');
const {SLOTS,LOOKS}=require('src/data/kits/newly.js');
const A=require('src/engines/newly/art.js');
const {COUPLES,HOST,PRIZES,WINKS,SPOUSES,KIDS}=require('src/data/newlyCouples.js');
const {QUESTIONS,CATEGORY_LABEL,fill}=require('src/data/partyNewlywed.js');
const {makePhoto}=require('src/engines/newly/photo.js');
const {HOST_X}=require('src/data/newlySets.js');
const {createShowSound}=require('src/engines/gameshow/showSound.js');
const HF=require('src/headFacts.js');
const {soloFinish}=require('src/solo.js');
const {store}=require('src/state.js');
const LINE=Object.fromEntries(HOST),INK='#3a1808',YEL='#ffd23f';
const REACT=['💧','❓','💢','😴','🎵','💔','👀','🥱'];
const MOODOF={'❤️':'win','💧':'sad','❓':'think','💢':'angry','😴':'normal','🎵':'silly','💔':'sad','👀':'think','🥱':'normal'};

async function newlywedGame(s){
 const songs={open:makeSong({id:'nw1',style:'disco',key:'C',bpm:120,minor:false,prog:'I vi ii V I vi IV V',seed:71}),show:makeSong({id:'nw2',style:'lounge',key:'F',bpm:112,minor:false,prog:'I vi ii V iii vi ii V',seed:22}),think:makeSong({id:'nw3',style:'lounge',key:'D',bpm:92,minor:true,prog:'i iv VII III VI iv V i',seed:9}),win:makeSong({id:'nw4',style:'disco',key:'G',bpm:126,minor:false,prog:'I IV V I vi IV V I',seed:5})};
 const G=createAct(s,{bg:'#3a1808',hint:''}),{x,sfx,st}=G,R=G.rand,art=artSet('newly',SLOTS);
 const SH=createShowSound('nly',HOST.map(([k,t])=>[k,t,1,'host']));s.cleanup(()=>SH.stop());
 const T=makeTalk(G,{draw:(q,W,H)=>scene(q,W,H)}),net=G.net,alone=G.alone,short=G.board||s.gameLen===2,N=short?2:3,hard=alone||G.cpu?G.skill():.6;
 // ---------- who is on
 const names=[...G.names],chars=G.chars.map((id,i)=>KIDS.has(id)?(s.players[i].owner==='Amber'?'amber':'sean'):id);if(alone){names[1]='';chars[1]=null;}
 const S={shot:'host',pose:'stand',bub:null,plate:null,cur:3,mood:{},pose2:{},cards:[],card:null,total:[0,0,0,0],show:[0,0,0,0],right:[0,0],T0:0,prize:0,flash:0,pop:[0,0,0,0]};
 const shuffle=(L,r)=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 let FAM=[],US=null;
 // ---------- pictures, drawn once
 const CV=new Map(),keep=(k,f)=>{if(!CV.has(k))CV.set(k,f());return CV.get(k);};
 const bgc=(name,W,H)=>keep('bg'+name+W+'x'+H,()=>{const c=document.createElement('canvas'),k=Math.min(2,Math.max(1,(x.getTransform().a||1)));c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.scale(k,k);A.BG[name](g,W,H);return c;});
 const bg=(q,name,W,H)=>{if(!art.bg(q,'set-'+name,W,H))q.drawImage(bgc(name,W,H),0,0,W,H);};
 const prop=(n,f)=>art.pic(n)||keep(n,f);
 // hands in the face's own colour, lifted out of a dark film still
 const tone=id=>{let c=HF.skinOf(id);let t=0;try{t=require('src/data/castLooks.js').lookOf(id).tone;}catch{}const m=Math.max(...c),want=[205,172,118][t]||205,up=m<want?want/Math.max(20,m):1;c=c.map(v=>v*up);return '#'+[0,1,2].map(i=>Math.round(clamp(c[i],20,250)).toString(16).padStart(2,'0')).join('');};
 // a seated person: feet on (X,Y), k = px per sheet px
 function sit(q,id,sex,look,pose,X,Y,k,{mood='normal',dir=1,tilt=0,bob=0}={}){const n=`body-${sex}${look}`,fx=X,fy=Y-(500-96)*k+bob;const c=art.cell(n,pose);G.neck(id,fx,fy+34*k,70*k,q);
  if(c)art.sprite(q,n,pose,X,Y+bob,k,dir);else{const im=keep(`${sex}${look}${pose}${tone(id)}`,()=>A.body(sex+look,pose,tone(id)));q.save();q.translate(X,Y+bob);q.scale(dir*k,k);q.drawImage(im,-192,-500);q.restore();}
  G.face(id,fx+tilt*18*k,fy+3*k,90*k,{mood,dir:dir>0?1:-1,tilt,g:q});}
 function host(q,pose,X,Y,k,dir=1){if(!art.sprite(q,'host',pose,X,Y,k,dir)){const im=keep('h'+pose,()=>A.host(pose));q.save();q.translate(X,Y);q.scale(dir*k,k);q.drawImage(im,-224,-752);q.restore();}}
 // ---------- where things go in the couple's shot: q = plate, z = card/bubble place, p = people box, low = last word
 function lay(W,H){const top=G.top;if(W>H*1.25){const cx=W*.3,rx=W*.565,rw=W-rx-14;return {side:true,cx,y0:top*.4+8,y1:H*.69,q:{X:rx,Y:top+4,w:rw,h:H*.27},z:{X:rx,Y:top+H*.29+8,w:rw,h:H*.24},low:{X:rx,Y:top+H*.55+8,w:rw,h:H*.24},fs:clamp(H*.043,13,22),k:Math.min((H*.69-top*.3)/372,W*.52/430)};}
  const fs=clamp(Math.min(W*.043,H*.026),14.5,24),qh=Math.max(76,H*.115),zh=H*.135,y0=top+qh+zh+14,y1=H*.7;return {side:false,cx:W/2,y0,y1,q:{X:10,Y:top+4,w:W-20,h:qh},z:{X:W*.05,Y:top+qh+10,w:W*.9,h:zh},low:{X:W*.05,Y:y1-Math.min((y1-y0)/345,W/420)*46,w:W*.9,h:Math.min((y1-y0)/345,W/420)*122},fs,k:Math.min((y1-y0)/345,W/420)};}
 const PH=makePhoto({G,art,S,coupleOf:i=>coupleOf(i)}),photo=(n='couple')=>PH.has(n,innerWidth,innerHeight),UI=()=>photo()?{fill:'rgba(74,6,10,.97)',line:'#ffc23a',dot:'#c81e14'}:{fill:'rgba(58,24,8,.93)',line:'#ffb050',dot:'#f0982c'};S.logoArt=()=>prop('logo',A.logo);
 const wrapFit=(t,w,h,fs,f)=>{let z=fs,L=G.wrap(t,w,z,f);while(z>9&&(L.length*z*1.2>h||L.some(l=>{x.font=`800 ${z}px ${f||G.BODY}`;return x.measureText(l).width>w;}))){z-=.5;L=G.wrap(t,w,z,f);}return [L,z];};
 // the host's question on its plate
 function plate(L,text){if(!text)return;const {X,Y,w,h}=L.q;const u=UI(),c=art.cell('host',S.hp||'read');G.box(X,Y,w,h,{r:16,fill:u.fill,line:u.line,lw:3});const hs=h*.62;x.save();x.beginPath();x.arc(X+hs*.72,Y+h/2,hs*.55,0,7);x.fillStyle=u.dot;x.fill();x.lineWidth=2.5;x.strokeStyle='#ffe0a0';x.stroke();x.clip();const hk=hs*1.12/(c?132:170);if(c)art.sprite(x,'host',S.hp||'read',X+hs*.72+(224-HOST_X[S.hp||'read'])*hk,Y+h/2+(752-108)*hk,hk);else x.drawImage(keep('h'+(S.hp||'read'),()=>A.host(S.hp||'read')),X+hs*.72-224*hk,Y+h/2-116*hk,448*hk,768*hk);x.restore();
  const tx=X+hs*1.4,tw=w-hs*1.4-14,[ls,z]=wrapFit(text,tw,h-14,L.fs*1.06);ls.forEach((l,i)=>G.small(l,tx,Y+h/2+(i-(ls.length-1)/2)*z*1.22,z,{al:'left',col:'#fff4dc'}));}
 // a round bubble with a tail to a head
 function bubble(L,b,box,hx,hy){const [ls,z]=wrapFit(b.text,box.w*.9,box.h-14,L.fs*1.12);x.font=`800 ${z}px ${G.BODY}`;const tw=Math.min(box.w,Math.max(...ls.map(l=>x.measureText(l).width))+34),h=ls.length*z*1.22+18,k=back(clamp((G.T-b.t)*5,0,1)),X=clamp(hx-tw/2,box.X,box.X+box.w-tw),Y=box.Y+(box.h-h)/2,cy=Y+h/2;x.save();x.translate(X+tw/2,cy);x.scale(k,k);x.translate(-X-tw/2,-cy);const up=hy<Y,tx=clamp(hx,X+22,X+tw-22),side=hx<X-10;x.beginPath();x.roundRect(X,Y,tw,h,16);x.fillStyle='#fffdf6';x.shadowColor='rgba(40,10,0,.45)';x.shadowBlur=12;x.fill();x.shadowBlur=0;x.beginPath();if(side){x.moveTo(X+2,cy-9);x.lineTo(X-20,cy+(hy<cy?-12:12));x.lineTo(X+2,cy+9);}else{const e=up?Y+1:Y+h-1,d=clamp((hy-e)*.5,-20,20);x.moveTo(tx-9,e);x.lineTo(tx+(hx-tx)*.4,e+d);x.lineTo(tx+9,e);}if(!b.free)x.fill();ls.forEach((l,i)=>G.small(l,X+tw/2,cy+(i-(ls.length-1)/2)*z*1.22,z,{col:INK}));x.restore();}
 function verdict(c,w,h,cx,cy,at=cx){if(c.ok==null||G.T-c.t<=.75)return;const j=back(clamp((G.T-c.t-.75)*5,0,1)),t=c.ok?`+${c.pts}`:'NO MATCH',a=h*.4;x.font=`400 ${a}px ${G.FONT}`;const tw=x.measureText(t).width/2+8;G.text(t,cx+Math.min(w*.33,innerWidth-6-at-tw),cy-h*.5,a*j,{col:c.ok?'#7dff5a':'#ff6a5a',edge:'#2a0a04',rot:.1});}
 function cardUp(L,c){if(!L.z){const w=321*L.k;verdict(c,w,w*.42,L.hold[0],L.hold[1]);return;}const z=L.z,k=back(clamp((G.T-c.t)*4,0,1)),w=Math.min(z.w,z.h*2.9),h=w*.375,cx=z.X+z.w/2,cy=z.Y+z.h/2,m=L.hold?clamp((G.T-c.t)*3,0,1):1,from=L.hold||[cx,cy+60];x.save();x.translate(lerp(from[0],cx,L.hold?ease(m):k),lerp(from[1],cy,L.hold?ease(m):k));x.rotate((c.who?1:-1)*.03*k);{const z0=L.hold?lerp(.36,1,ease(m)):lerp(.5,1,k);x.scale(z0,z0);}x.drawImage(prop('answer-card',A.card),-w/2,-h/2,w,h);const [ls,q]=wrapFit(c.text,w*.84,h*.7,h*.3,G.FONT);ls.forEach((l,i)=>G.text(l,0,(i-(ls.length-1)/2)*q*1.08+2,q,{col:'#2a1a6a'}));verdict(c,w,h,0,0,cx);x.restore();}
 const coupleOf=i=>i===3?US:FAM[i];
 function couple(q,W,H){const M=PH.couple(q,W,H);if(M){plate(M,S.plate);if(S.card)cardUp({...M,z:M.zc},S.card);if(S.bub&&(S.bub.who===0||S.bub.who===1)){const [hx,hy]=M.heads[S.bub.who];bubble(M,S.bub,S.card?M.low:M.z,hx,hy);}return;}
  const L=lay(W,H),c=coupleOf(S.cur),k=L.k,dx=104*k,fy=L.y1+165*k,beat=Math.sin(G.T*2.4)*1.6;bg(q,'couple',W,H);
  const nod=i=>S.talk===i?Math.sin(G.T*13)*2.4*k:0;
  for(const i of [0,1]){const X=L.cx+(i?1:-1)*dx,ch=prop('chair',A.chair);q.drawImage(ch,X-118*k,fy-330*k,236*k,295*k);}
  for(const i of [0,1]){const X=L.cx+(i?1:-1)*dx,p=S.pose2[i]||'sit',away=S.away===i;if(away)continue;const look=p==='kiss'||p==='argue'||p==='laugh';sit(q,c.ids[i],c.sex[i],c.look[i],p,X+(p==='kiss'?(i?-1:1)*22*k:0),fy,k,{mood:S.mood[i]||'normal',dir:look?(i?-1:1):(i?-1:1),tilt:p==='kiss'?(i?-1:1)*.14:0,bob:beat*(i?1:-1)*.6+nod(i)-(p==='cheer'?Math.abs(Math.sin(G.T*8))*14*k:0)});}
  const dw=560*k,dh=280*k,dy=L.y1-34*k;q.drawImage(prop('divider',A.divider),L.cx-dw/2,dy-dh*.12,dw,dh);G.text(c.name.toUpperCase(),L.cx,dy-dh*.12+dh*.672,dh*.17,{col:INK,max:dw*.48});
  const bw=dw*.3,bh=bw*.4,sy=L.side?dy+dh*.86:dy+dh*.72;if(sy+bh<H-2){q.drawImage(prop('board',A.board),L.cx-bw/2,sy,bw,bh);G.text(Math.round(S.show[S.cur]),L.cx,sy+bh*.53,bh*.52,{col:'#ffd23f'});}
  plate(L,S.plate);if(S.card)cardUp(L,S.card);if(S.bub&&(S.bub.who===0||S.bub.who===1)){const hx=L.cx+(S.bub.who?1:-1)*dx,hy=fy-(500-96)*k;const low=!!S.card;bubble(L,S.bub,low?L.low:L.z,hx,low?dy:hy-60*k);}}
 const openShot=(q,W,H)=>{if(!PH.open(q,W,H))hostShot(q,W,H);};
 function hostShot(q,W,H){const M=PH.host(q,W,H);if(M){if(S.bub?.who==='host')bubble({fs:clamp(Math.min(W,H)*.046,15,26)},S.bub,M.box,M.hx,M.hy);return;}
  const side=W>H*1.25,k=side?H*.98/768:Math.min(H*.6/768,W*.9/448),X=side?W*.27:W*.5,Y=side?H*1.04:H*.985;bg(q,'host',W,H);const pk=k*.86;host(q,S.pose,X-(side?0:W*.1),Y-20*k,k);q.drawImage(prop('podium',A.podium),X+(side?70*k:W*.1),Y-600*k*.86,512*pk*.72,768*pk*.72);
  if(S.logoT!=null){const lk=back(clamp((G.T-S.logoT)*2,0,1)),lw=(side?W*.44:W*.86)*lk,lx=side?W*.73:W/2,ly=side?H*.36:G.top+W*.24;q.drawImage(prop('logo',A.logo),lx-lw/2,ly-lw/4,lw,lw/2);}
  if(S.bub?.who==='host'){const L={fs:clamp(Math.min(W,H)*.046,15,26)},yb=side?(S.logoT!=null?H*.62:H*.24):(S.logoT!=null?G.top+W*.47:G.top+16);bubble(L,S.bub,side?{X:W*.48,Y:yb,w:W*.49,h:H*.3}:{X:14,Y:yb,w:W-28,h:H*.13},X-(side?0:W*.1)+40*k,side?H*.3:Y-752*k);}}
 function stage(q,W,H){const M=PH.stage(q,W,H);if(M){if(S.bub?.who==='host'){S.bub.free=M.free;bubble({fs:clamp(Math.min(W,H)*.042,14,24)},S.bub,M.zone,M.free?W/2:M.hx,M.free?-10:M.hy);}return;}
  bg(q,'stage',W,H);const P=A.seats(W,H);if(P[0].x<P[1].x&&P[0].x>W*.3){const hk=Math.min(W*(W>H*1.25?.2:.155)/300,H*.62/768),hy=P[P.length-1].y+20*hk;host(q,S.pose||'stand',W*.085,hy,hk);q.drawImage(prop('podium',A.podium),W*.085+40*hk,hy-560*hk,300*hk,480*hk);}const wide=P[0].y===P[1].y&&P[1].y===P[2].y;for(let i=0;i<4;i++){const c=coupleOf(i),p=P[i],k=p.w/520,fy=p.y+60*k;if(!c)continue;const lit=S.cur===i&&S.shot==='stage';if(lit){const g=q.createRadialGradient(p.x,p.y-190*k,10,p.x,p.y-190*k,p.w*.8);g.addColorStop(0,'rgba(255,240,180,.55)');g.addColorStop(1,'rgba(255,230,150,0)');q.fillStyle=g;q.fillRect(p.x-p.w,p.y-p.w*1.4,p.w*2,p.w*2);}
   for(const j of [0,1]){const X=p.x+(j?1:-1)*100*k;q.drawImage(prop('chair',A.chair),X-112*k,fy-318*k,224*k,280*k);if(i===3&&S.away===j)continue;const u=S.up&&S.up[i],pose=u?(u.ok?'cheer':'sulk'):S.stagePose?.[i]||'sit';sit(q,c.ids[j],c.sex[j],c.look[j],pose,X,fy,k*.94,{mood:u?(u.ok?'win':'angry'):S.stageMood?.[i]||'normal',dir:j?-1:1,bob:Math.sin(G.T*2.2+i*2+j)*1.2-(pose==='cheer'?Math.abs(Math.sin(G.T*8+i))*10*k:0)});}
   const dw=560*k,dh=280*k,dy=p.y-150*k;q.drawImage(prop('divider',A.divider),p.x-dw/2,dy,dw,dh);G.text(c.name.toUpperCase(),p.x,dy+dh*.672,dh*.17,{col:INK,max:dw*.48});
   const pk=1+.3*clamp(1-(G.T-S.pop[i])*3,0,1),bw=dw*.5*pk,bh=bw*.375;q.drawImage(prop('board',A.board),p.x-bw/2,dy+dh*.9-bh*.2,bw,bh);G.text(Math.round(S.show[i]),p.x,dy+dh*.9+bh*.32,bh*.56,{col:i===3?'#7dff9a':'#ffd23f'});
   const u=S.up&&S.up[i];if(u){const e=back(clamp((G.T-u.t)*4,0,1)),cw=dw*.9*e,chh=cw*.375,cy=p.y-520*k;q.drawImage(prop('answer-card',A.card),p.x-cw/2,cy-chh/2,cw,chh);G.text(u.ok?`+${u.pts} ❤️`:'NO MATCH',p.x,cy+1,chh*.42,{col:u.ok?'#1a8a3a':'#c8321c',max:cw*.8});}}
  if(S.bub?.who==='host'){const side=W>H*1.25;S.bub.free=P[0].x<W*.3;const L={fs:clamp(Math.min(W,H)*.042,14,24)};bubble(L,S.bub,side?{X:W*.16,Y:G.top*.2+8,w:W*.56,h:H*.2}:{X:12,Y:G.top+6,w:W-24,h:H*.12},W*.1,side?H*.24:-10);}
  if(S.title){const side=W>H*1.25;G.text(S.title,side?W*.36:W/2,side?H*.13:G.top+H*.06,Math.min(W*.1,H*.09,64),{edge:'#3a0c04',col:YEL,max:side?W*.6:W*.9});}}
 function backShot(q,W,H){bg(q,'back',W,H);}
 function prizeShot(q,W,H){if(PH.prize(q,W,H,S.prize)){const L={fs:clamp(Math.min(W,H)*.045,15,26)};if(S.bub)bubble(L,S.bub,W>H*1.25?{X:W*.12,Y:H*.76,w:W*.76,h:H*.19}:{X:14,Y:G.top+10,w:W-28,h:H*.17},W/2,-10);return;}
  bg(q,'prize',W,H);const u=Math.min(W,H*1.3),pw=u*.86,ph=pw*.5625,im=prop('prize-'+(S.prize+1),()=>A.prize(S.prize)),k=back(clamp((G.T-S.T0)*1.4,0,1)),cy=H*.8-ph*.36;const g=q.createRadialGradient(W/2,cy,10,W/2,cy,pw*.8);g.addColorStop(0,'rgba(255,250,210,.7)');g.addColorStop(1,'rgba(255,230,150,0)');q.fillStyle=g;q.fillRect(0,0,W,H);q.drawImage(im,W/2-pw/2*k,cy-ph/2*k,pw*k,ph*k);const L={fs:clamp(Math.min(W,H)*.045,15,26)};if(S.bub)bubble(L,S.bub,{X:14,Y:G.top+10,w:W-28,h:H*.17},W/2,-10);}
 // s.debug.show(o) = draw this instead of what the show is doing (tools/newly/shots.mjs)
 function scene(q,W,H){if(S.force){const F=S.force,old={...S};Object.assign(S,F,{force:null});try{paint(q,W,H);}finally{for(const k in F)S[k]=old[k];S.force=F;}}else paint(q,W,H);}
 function paint(q,W,H){for(let i=0;i<4;i++)S.show[i]+=(S.total[i]-S.show[i])*Math.min(1,(G.real||.016)*6);({open:openShot,host:hostShot,couple,stage,back:backShot,prize:prizeShot})[S.shot](q,W,H);if(S.hearts)hearts(q,W,H);if(S.wipe!=null)wipe(q,W,H);}
 function hearts(q,W,H){const e=G.T-S.hearts;if(e>2.6){S.hearts=0;return;}for(let i=0;i<26;i++){const r=(i*.618)%1,z=(8+((i*7)%11)*1.6)*Math.min(W,H)/420,y=H*(.95-e*.42-((i*.37)%1)*.5),X=W*r+Math.sin(e*3+i)*14;q.save();q.globalAlpha=clamp(2.4-e,0,1);q.fillStyle=['#ff5a8a','#ffb0c8','#ffd23f'][i%3];A.heart(q,X,y,z);q.fill();q.restore();}}
 // the wipe between shots: a big daisy turns over the picture
 function wipe(q,W,H){const e=(G.T-S.wipe)/.42;if(e>=1){S.wipe=null;return;}const R=Math.hypot(W,H)*Math.sin(e*Math.PI);q.save();q.globalAlpha=Math.min(1,(1-Math.abs(e-.5)*2)*3);A.daisy(q,W/2,H/2,R*1.25,'#fff6e0','#f07a1c',14,e*1.6);q.restore();}
 const cut=(shot,o={})=>{if(shot!==S.shot||o.cur!=null&&o.cur!==S.cur){S.wipe=G.calm?null:G.T-.2;sfx.play('swish',{v:.4});}Object.assign(S,{shot,bub:null,card:null,up:null,title:'',logoT:null,talk:null},o);};
 // ---------- beats: a line stays until it's been read (or said), a tap goes on
 const readT=t=>clamp(.9+String(t).length*.052,1.5,6);
 async function hold(secs,{voice=null,min=.25}={}){let done=!voice;voice?.then(()=>{done=true;});await T.step({skippable:true,frame(){if(st.fast&&this.t>.03||this.t>secs&&done)this.end();},tap(){if(this.t>min){SH.skip();this.end();}},key(k){if(k===' '||k==='enter'){this.tap();return 1;}},auto(){SH.skip();this.end();}});}
 async function say(key,{pose='stand',text=null}={}){const t=text||LINE[key]||key;S.pose=pose;S.hp=pose==='stand'?'read':pose;S.bub={who:'host',text:t,t:G.T};const v=text?null:SH.say(key);await hold(readT(t)*(v?.5:1),{voice:v});S.bub=null;}
 async function talk(who,text,{mood=null,pose=null,secs=0}={}){if(mood)S.mood={...S.mood,[who]:mood};if(pose)S.pose2={...S.pose2,[who]:pose};S.bub={who,text,t:G.T};S.talk=who;blab(who,text);await hold(secs||readT(text));S.talk=null;}
 // a contestant's "voice": soft mumbles in their own pitch (nobody real is imitated)
 function blab(who,text){const c=coupleOf(S.cur),p=(c.sex[who]==='f'?1.5:.85)+((c.ids[who].length%5)-2)*.05;for(let i=0;i<Math.min(8,Math.ceil(text.length/9));i++)setTimeout(()=>{if(s.alive&&!s.paused)sfx.play('type',{v:.2,p:p*(.9+Math.random()*.3)});},i*95);}
 const pick1=(...k)=>k[Math.floor(Math.random()*k.length)];
 async function reveal(i,who,text,ok,pts){S.card={who,text,ok,pts,t:G.T};S.pose2={...S.pose2,[who]:'cardup'};sfx.play('flip');SH.crowd('aww',.12);await hold(.8,{min:9});if(ok){SH.sfx.ding();SH.crowd('cheer',.5);S.hearts=G.T;S.total[i]+=pts;S.pop[i]=G.T;S.mood={0:'win',1:'win'};S.pose2={0:'kiss',1:'kiss'};G.vib(20);}else{SH.sfx.buzz();SH.crowd('aww',.55);G.shake(5);S.mood={[who]:'sad',[1-who]:'angry'};S.pose2={[who]:'shock',[1-who]:'argue'};}await hold(1.5,{min:.5});}
 // ---------- a famous couple's turn: the question, what they say, the card, the last word
 async function sketch(i,q,pts){const c=FAM[i],me=q[0]==='a'?0:1;cut('couple',{cur:i,mood:{},pose2:{},plate:`${G.nameOf(c.ids[me]).split(' ')[0]}! ${q[1]}`,hp:'read'});await hold(readT(q[1])*.8);await talk(me,q[2],{mood:pick1('happy','think','silly'),pose:pick1('sit','laugh')});await reveal(i,1-me,q[3],!!q[4],pts);const w=q[5][0]==='a'?0:1;await talk(w,q[5][1],q[4]?{mood:'win',pose:'laugh'}:{mood:'angry',pose:'argue'});}
 // the others' cards, all at once in the wide shot
 async function others(list,pts){cut('stage',{cur:-1,stagePose:null,stageMood:null});S.title='AND THE OTHERS?';await hold(.7,{min:.2});for(const i of list){const ok=R()<.34+hard*.3;S.up={...(S.up||{}),[i]:{ok,pts,t:G.T}};if(ok){S.total[i]+=pts;S.pop[i]=G.T;SH.sfx.ding();}else SH.sfx.buzz();await hold(.75,{min:.2});}await hold(1.1);S.up=null;}
 // ---------- one of you picks one of four (secret): p = whose thumb, subj = who it's about
 const optText=(q,subj)=>q.order.map(k=>fill(q.o[k],{you:false,name:names[subj],other:names[1-subj]}));
 const qText=(q,subj,you)=>fill(q.q,{you,name:names[subj],other:names[1-subj],q:true});
 async function choose(q,n,of,{subj,p,you,read=null,title='',shot='back'}){cut(shot,{});G.music(songs.think);const opts=optText(q,subj),head=qText(q,subj,you);let sel=-1,peeks=read?3:0,flash=null,box=[];const dur=lerp(.42,.15,clamp((hard-.35)/.55,0,1)),tried=new Set();
  const press=i=>{if(flash)return;if(read&&!tried.has(i)&&peeks>0){tried.add(i);peeks--;const L=shuffle(REACT,Math.random).slice(0,5);if(i===read.right)L[1+Math.floor(Math.random()*3)]='❤️';else if(hard>.5&&!L.includes('💔')&&Math.random()<.6)L[2]='💔';flash={L,t:G.T};}sel=i;sfx.play('select');};
  await T.step({enter:'o0',act(id){if(id==='lock'){if(sel>=0&&!flash){sfx.play('stamp');sfx.play('ding',{v:.5});this.end();}}else press(+id.slice(1));},key(k){const i='1234'.indexOf(k)>=0?+k-1:'abcd'.indexOf(k);if(i>=0){press(i);return 1;}if(k==='enter'){this.act('lock');return 1;}},auto(){sel=read&&Math.random()<.7?read.right:Math.floor(Math.random()*4);this.end();},frame(d){T.shown=0;scene.tick?.();if(flash&&G.T-flash.t>dur*5+.25)flash=null;if(st.auto&&this.t>(st.fast?.04:.6))this.auto();},
   draw(q2,W,H){scene(q2,W,H);G.dim(.34);const side=W>H*1.25,fs=clamp(Math.min(W*.044,H*.03),14.5,24),top=G.top+2,cw=side?W*.44:W-24,X=side?14:12;
    // whose card it is
    G.small(`${title}  ·  QUESTION ${n+1} OF ${of}  ·  ${(CATEGORY_LABEL[q.cat]||'Just between us').toUpperCase()}`,side?X:W/2,top+fs*.7,fs*.68,{al:side?'left':'center',max:side?W*.6:W-30,col:'#ffd890',edge:'#2a0a04'});
    const y=top+fs*1.6,ph=side?H-y-14:H*.37,face=chars[you?p:subj],fsz=Math.min(ph*(side?.2:.24),cw*.17);
    const u=UI();G.box(X,y,cw,ph,{r:18,fill:u.fill,line:u.line,lw:3});const [ls,z]=wrapFit(head,cw-34,ph*.36,fs*1.3);ls.forEach((l,i)=>G.small(l,X+cw/2,y+16+z*.6+i*z*1.2,z,{col:'#fff4dc'}));const my=y+16+ls.length*z*1.2+10,mh=y+ph-my-(read?34:14),mw=Math.min(cw-28,mh*(photo()?1.9:1.45)),mx=X+cw/2;
    // the monitor (or just their picture)
    q2.save();G.rr(mx-mw/2,my,mw,mh,18);const g=q2.createLinearGradient(0,my,0,my+mh);g.addColorStop(0,'#ffb868');g.addColorStop(1,'#c8501a');q2.fillStyle=g;q2.fill();q2.lineWidth=5;q2.strokeStyle='#2a1006';q2.stroke();q2.clip();const live=photo();if(!live)A.daisy(q2,mx-mw*.36,my+mh*.3,mh*.26,'#fff6e0','#e8b02a',11,G.T*.1);if(!live)A.daisy(q2,mx+mw*.38,my+mh*.72,mh*.22,'#ffd0dc','#f07a1c',11,-G.T*.1);const fw=Math.min(mh*.44,mw*.34);let em=null,mood=you?'normal':'think';if(flash){const i=Math.floor((G.T-flash.t)/dur);if(i>=0&&i<5){em=flash.L[i];mood=MOODOF[em]||'normal';}}if(!(live&&PH.monitor(q2,mx-mw/2,my,mw,mh,you?p:subj,fw*.86,mood))){G.neck(face,mx,my+mh*.72,fw*.8,q2);G.face(face,mx,my+mh*.54+Math.sin(G.T*2)*2,fw,{mood,g:q2});}if(em)G.text(em,mx+fw*1.05,my+mh*.34,mh*.34,{f:G.BODY});if(read)for(let j=0;j<mh;j+=4){q2.fillStyle='rgba(0,0,0,.08)';q2.fillRect(mx-mw/2,my+j,mw,1.6);}q2.restore();
    if(read){G.small(flash?'WATCH THEIR FACE!':peeks?`Tap an answer to try it: a ❤️ means yes. ${peeks} ${peeks>1?'tries':'try'} left`:'No tries left. Lock one in!',mx,y+ph-17,fs*.78,{max:cw-20,col:flash?'#ffd23f':'#ffe6c0'});}
    // the four answers
    const ox=side?W*.44+28:12,ow=side?W-ox-12:W-24,oy=side?G.top+6:y+ph+10,lockH=clamp(H*.075,42,62),oh=Math.min((H-oy-lockH-22-(side?0:6))/4-7,side?74:86);box=[];opts.forEach((t,i)=>{const Y=oy+i*(oh+7),on=sel===i,k=back(clamp(this.t*4-i*.25,0,1));q2.save();q2.globalAlpha=clamp(k,0,1);q2.translate((1-k)*40,0);G.box(ox,Y,ow,oh,{r:14,fill:on?'#ffb038':'rgba(255,250,236,.96)',line:on?'#fff':live?'#c81e14':'#a8480e',lw:on?4:2.5});G.box(ox+7,Y+7,oh-14,oh-14,{r:10,fill:on?'#7a2406':live?'#c81e14':'#f07a1c',line:null});G.text('ABCD'[i],ox+oh/2,Y+oh/2+1,oh*.44,{col:'#fff'});const [tl,tz]=wrapFit(t,ow-oh-24,oh-10,fs*1.02);tl.forEach((l,j)=>G.small(l,ox+oh+8,Y+oh/2+(j-(tl.length-1)/2)*tz*1.18,tz,{al:'left',col:INK}));q2.restore();if(tried.has(i))G.small('👁️',ox+ow-18,Y+14,14);G.hit('o'+i,ox,Y,ow,oh,!flash);});
    G.btn({id:'lock',X:ox+ow*.12,Y:oy+4*(oh+7)+3,w:ow*.76,h:lockH,label:you?'THAT\'S MY ANSWER':'WRITE IT ON THE CARD',tone:'gold',on:sel>=0&&!flash});}});
  return sel;}
 // ---------- the questions of this show, the same on both phones
 const pool=shuffle([...QUESTIONS,...WINKS,...WINKS],R),used=new Set(),isWho=q=>/^\{S\}$/.test(q.o[0]);const take=(n,ok)=>{const out=[],cat={};for(const q of pool){if(out.length>=n)break;if(used.has(q.q)||!ok(q)||(cat[q.cat]||0)>=(n>2?1:2))continue;cat[q.cat]=(cat[q.cat]||0)+1;used.add(q.q);out.push({...q,order:isWho(q)?[0,1,2,3]:shuffle([0,1,2,3],R)});}return out;};
 s.debug.S=S;s.debug.show=o=>{S.force=o;};s.debug.fams=()=>[...FAM,US];s.debug.GT=()=>G.T;s.debug.skip=()=>{SH.skip();G.end();};
 if(st.auto===false&&globalThis.__nwAuto)st.auto=st.fast=true;
 await G.run(async()=>{
  G.music(songs.open);await art.ready([...PH.shaped('stage','host'),'host','logo'],3000);
  // ---- on your own: who are you married to?
  if(alone){let L=[],reroll=0;const other=chars[0]==='amber'?'sean':'amber';const deal=()=>{const have=new Set([chars[0],...L]);L=[];if(!reroll&&other&&G.exists(other)&&other!==chars[0])L.push(other);for(const id of shuffle(SPOUSES,Math.random)){if(L.length>=6)break;if(!have.has(id)&&!L.includes(id)&&G.exists(id)&&HF.headFacts(id,'normal'))L.push(id);}};deal();
   const got=await T.step({enter:'p0',auto(){this.end(L[0]);},act(id){sfx.play('select');if(id==='re'){reroll++;deal();}else this.end(L[+id.slice(1)]);},draw(q,W,H){bg(q,'host',W,H);G.dim(.5);const side=W>H*1.25,ts=Math.min(W*.085,H*.09,52);G.text('WHO ARE YOU MARRIED TO?',W/2,G.top+ts*.8,ts,{col:YEL,edge:'#3a0c04',max:W*.92});const cols=side?6:W>600?3:2,rows=6/cols,y0=G.top+ts*1.7,gh=(H-y0-84)/rows,gw=Math.min((W-24)/cols,gh*1.1);L.forEach((id,i)=>{const X=W/2+(i%cols-(cols-1)/2)*gw,Y=y0+(Math.floor(i/cols)+.5)*gh,r=Math.min(gw,gh*.84)*.44;q.fillStyle='rgba(58,24,8,.6)';A.heart(q,X,Y-gh*.04,r*1.02);q.fill();q.fillStyle='#f0609a';A.heart(q,X,Y-gh*.06,r);q.fill();G.face(id,X,Y-gh*.08+Math.sin(G.T*2+i)*2,r*.82,{mood:Math.sin(G.T*1.3+i*2)>.6?'win':'normal',g:q});G.small(G.nameOf(id),X,Y+gh*.4,clamp(gw*.1,12,18),{max:gw*.94,edge:'#3a0c04',col:'#fff'});G.hit('p'+i,X-gw/2,Y-gh/2,gw,gh);});G.btn({id:'re',X:W/2-110,Y:H-68,w:220,h:50,label:'🎲 SOMEBODY ELSE',tone:'dark'});}});
   chars[1]=got;names[1]=G.nameOf(got);}
  const look=HFlook,taken=new Set(chars);US={ids:chars,sex:chars.map((id,i)=>look(id,i)),look:[1+Math.floor(R()*6),1+Math.floor(R()*6)],name:`${names[0].split(' ')[0]} and ${names[1].split(' ')[0]}`};
  FAM=shuffle(COUPLES.filter(c=>!taken.has(c.a)&&!taken.has(c.b)&&G.exists(c.a)&&G.exists(c.b)&&HF.headFacts(c.a,'normal')&&HF.headFacts(c.b,'normal')),R).slice(0,3).map(c=>({...c,ids:[c.a,c.b],sex:[look(c.a,0),look(c.b,1)],look:c.looks,qs:shuffle(c.q,R)}));
  for(const c of [...FAM,US])for(const id of c.ids)HF.skinReady(id);const BODY=[...new Set([...FAM,US].flatMap(c=>c.look.map((l,i)=>`body-${c.sex[i]}${l}`)))].flatMap(n=>[n,n+'-mask']);await art.ready([...BODY,...PH.shaped('couple','back'),'row','board','answer-card'],5000);
  // ---- hello
  S.openT=null;cut(photo('stage')?'open':'host',{logoT:G.T,pose:'wave'});if(S.shot==='open'){S.stagePose={3:'cheer'};S.stageMood={0:'win',1:'win',2:'win',3:'win'};}SH.crowd('cheer',.6);SH.crowd('applause',.5);await hold(S.shot==='open'?4.2:1.6,{min:.6});if(S.shot==='open'){S.stagePose=S.stageMood=null;cut('host',{pose:'wave'});}await say(pick1('hello-1','hello-2'),{pose:'wave'});S.logoT=null;G.music(songs.show);
  if(!short){await say('meet',{pose:'point'});for(let i=0;i<3;i++){const c=FAM[i];cut('couple',{cur:i,mood:{0:'win',1:'win'},pose2:{0:'sit',1:'sit'},plate:`${c.name}, from ${c.from}! How did you two meet?`,hp:'point'});SH.crowd('applause',.35);await hold(1.5);await talk(c.met[0]==='a'?0:1,c.met[1],{mood:'happy',pose:'laugh'});}
   cut('couple',{cur:3,mood:{0:'win',1:'win'},pose2:{0:'cheer',1:'cheer'},plate:LINE['meet-last'],hp:'wave'});SH.say('meet-last');SH.crowd('cheer',.7);await hold(2.6);}
  // ---- two rounds: g = who writes the cards, a = who sits in the soundproof room
  let fam=0;const famSketch=()=>{const i=fam%3;fam++;return [i,FAM[i].qs.shift()];};
  for(let r=globalThis.__nwEnd?2:0;r<2;r++){const g=alone||G.cpu?(r?1:0):1-r,a=1-g,Q=take(N,()=>true);cut('host',{pose:'read'});await say('round-'+(r+1),{pose:'point'});if(!r)await say('away',{pose:'lean',text:null});
   let cards;const truth=Q.map(()=>Math.floor(R()*4)),wrong=Q.map(()=>Math.floor(R()*4)),luck=Q.map(()=>R());
   const ask=async()=>{const out=[];for(let i=0;i<Q.length;i++)out.push(await choose(Q[i],i,Q.length,{subj:a,p:g,you:false,title:`WHAT WILL ${names[a].split(' ')[0].toUpperCase()} SAY?`,read:(alone&&g===0)||(G.cpu&&g===0)?{right:truth[i]}:null}));return out;};
   if(alone||G.cpu){if(g===0)cards=await ask();else cards=truth;}
   else cards=await T.decide(g,async()=>{if(!net)await G.pass(g,`${names[a]} goes to the soundproof room: no peeking! ${names[g]}, what will ${names[a]} say?`,'I\'m alone');return ask();},{text:`You are in the soundproof room. ${names[g]} is writing the cards about you…`,fallback:()=>Q.map(()=>0)});
   G.music(songs.show);if(!net&&!alone&&!G.cpu)await G.pass(a,`Come on out, ${names[a]}! Sit down next to ${names[g]}, the cards are written.`,'We\'re both here',true);
   cut('stage',{cur:3});S.stagePose={3:'cheer'};SH.crowd('applause',.5);await say('back',{pose:'wave'});
   for(let i=0;i<Q.length;i++){const q=Q[i],opts=optText(q,a);
    // the one it's about answers out loud
    let v;if(alone||G.cpu){if(a===0)v=await choose(q,i,Q.length,{subj:a,p:a,you:true,title:alone?`WHAT IS ON ${names[1].split(' ')[0].toUpperCase()}'S CARD?`:'YOUR HONEST ANSWER',read:alone?{right:cards[i]}:null,shot:'host'});else v=truth[i];if(G.cpu&&g===1)cards[i]=luck[i]<.25+hard*.5?v:(v+1+wrong[i]%3)%4;}
    else v=await T.decide(a,()=>choose(q,i,Q.length,{subj:a,p:a,you:true,title:`${names[a].split(' ')[0].toUpperCase()}, OUT LOUD`,shot:'host'}),{text:`${names[a]} is thinking…`,fallback:()=>0});
    G.music(songs.show);const short1=t=>String(t).replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,'');
    cut('couple',{cur:3,mood:{[a]:'think',[g]:'normal'},pose2:{},plate:qText(q,a,false),hp:'read'});await hold(1.2);await talk(a,short1(opts[v]),{mood:'happy',pose:'laugh'});S.hp='lean';S.plate=pick1(LINE.card,LINE['card-2'],LINE['card-3']);SH.say('card');await hold(.9);const ok=cards[i]===v;await reveal(3,g,short1(opts[cards[i]]),ok,10);if(ok)S.right[g]++;if(!alone)s.setScores?.([S.right[0]*10,S.right[1]*10]);
    S.plate=null;await say2(ok?pick1('match-1','match-2','match-3'):pick1('miss-1','miss-2','miss-3'));
    // the famous couples: one in close-up, the other two in the wide shot
    const [fi,fq]=famSketch();if(fq)await sketch(fi,fq,10);await others([0,1,2].filter(k=>k!==fi),10);}
   cut('stage',{cur:-1,stagePose:null});S.title=`AFTER ROUND ${r+1}`;SH.crowd('applause',.4);SH.say('scores');await hold(3);}
  // ---- the 25-point question
  cut('host',{pose:'read'});await say('bonus',{pose:'point'});await say('bonus-2',{pose:'wink'});const B=take(1,q=>isWho(q))[0]||take(1,()=>true)[0],bt=Math.floor(R()*4),opt=optText(B,0);
  const one=async p=>{if(!net&&!alone&&!G.cpu)await G.pass(p,`The bonus question, ${names[p]}! Answer in secret, then hand it over.`,'Nobody is looking');return choose(B,0,1,{subj:0,p,you:p===0,title:'25 POINTS · BOTH OF YOU, IN SECRET',read:alone||G.cpu?{right:bt}:null});};
  let ans;if(alone||G.cpu)ans={0:await one(0),1:bt};else ans=await T.each([0,1],one);G.music(songs.show);
  if(!net&&!alone&&!G.cpu)await G.pass(0,'Both of you, look here! The cards are going up.','Show us',true);
  for(const i of [0,1,2]){const q=FAM[i].qs.shift();if(i===(fam%3)&&q&&!short)await sketch(i,q,25);else{cut('stage',{cur:i});const ok=q?!!q[4]:R()<.5;S.title='THE 25-POINT CARD';await hold(.6);S.up={[i]:{ok,pts:25,t:G.T}};if(ok){S.total[i]+=25;S.pop[i]=G.T;SH.sfx.ding();SH.crowd('applause',.4);}else{SH.sfx.buzz();SH.crowd('aww',.35);}await hold(1.3);}}
  {const av=ans?.[0]??0,bv=ans?.[1]??0,ok=av===bv;cut('couple',{cur:3,mood:{0:'think',1:'think'},pose2:{},plate:fill(B.q,{you:false,name:names[0],other:names[1],q:true}),hp:'read'});sfx.play('roll');await hold(1.4);await talk(0,opt[av],{mood:'happy',pose:'laugh'});await reveal(3,1,opt[bv],ok,25);if(ok){S.right[0]+=2.5;S.right[1]+=2.5;}S.plate=null;await say2(ok?'match-2':'miss-2');}
  // ---- who takes it
  const top=Math.max(...S.total),won=S.total[3]===top,tie=S.total.filter(v=>v===top).length>1;cut('stage',{cur:won?3:S.total.indexOf(top)});S.stagePose=Object.fromEntries([0,1,2,3].map(i=>[i,S.total[i]===top?'cheer':'sulk']));S.stageMood=Object.fromEntries([0,1,2,3].map(i=>[i,S.total[i]===top?'win':'sad']));G.music(songs.win);S.title=won?'YOU WIN!':`${coupleOf(S.total.indexOf(top)).name.toUpperCase()} WIN`;sfx.play(won?'win':'lose');if(won){SH.roar(.9);S.hearts=G.T;}else SH.crowd('applause',.5);await hold(3.4,{min:.8});S.title='';await say(tie&&won?'tie':won?'win':'lose',{pose:'clap'});
  S.prize=Math.floor(R()*PRIZES.length);{const f=['prize-'+(S.prize+1),`prize-${S.prize+1}-cut`].filter(n=>art.has(n)).map(n=>'art:newly:'+n);await s.getReady?.(f);}await art.ready([...PH.shaped('prize'),'prize-'+(S.prize+1),`prize-${S.prize+1}-cut`],2500);cut('prize',{});S.T0=G.T;S.bub={who:'host',text:PRIZES[S.prize][1],t:G.T,free:1};SH.crowd('cheer',.5);if(won)S.hearts=G.T;await hold(4,{min:.8});
  cut('host',{pose:'bye',logoT:G.T});await say('bye',{pose:'bye'});
  // ---- a famous spouse may stay with you
  if(won&&!G.board||won&&s.solo?.board){try{const RW=require('src/rewards.js'),ids=FAM.flatMap(c=>c.ids);s.gameRecruits=[[],[]];for(const p of s.players.length<2?[0]:[0,1]){const L=RW.gameRecruitPool(s.game,store.profile,s.players[p]).map(c=>c.id),q=ids.find(id=>L.includes(id)&&!s.gameRecruits[0].includes(id));if(q)s.gameRecruits[p].push(q);}}catch{}}
  const sc=[Math.round(S.right[0]*10),Math.round(S.right[1]*10)],best=[0,1,2].map(i=>`${FAM[i].name} ${S.total[i]}`).join(', ');
  if(alone){G.music(null);const label=`You and ${names[1]} ${S.total[3]} · ${best}`;if(s.solo)soloFinish(s,S.total[3],won?1:0,label,won);else s.finish([S.total[3]],label);return;}
  G.finish(sc,`${won?'You won the show':'No grand prize'}: ${S.total[3]} together · ${best}`);
 });
 async function say2(key){S.hp=/match/.test(key)?'laugh':'shock';S.plate=LINE[key];const v=SH.say(key);await hold(readT(LINE[key])*.55,{voice:v});}
 function HFlook(id,i){let b='any';try{b=require('src/data/castLooks.js').lookOf(id).build;}catch{}return b==='f'?'f':b==='m'?'m':i?'f':'m';}}
Object.assign(exports,{newlywedGame});
