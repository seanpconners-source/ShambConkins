// FLIP CUP at Paddy's, in real 3D (makeover, Dec 24): a relay race. Five cups along the edge of the bar. Hold to drink the beer, then
// flick the empty cup up: it turns, lands and settles with real physics (pub/flipSim.js), and only rim-down counts. Then the next one on
// your team goes. The other team stands across the bar and flips at the same time. A gauge shows how hard your last flick was, so you
// learn it; one and a half turns = TRICK FLIP (the next beer is already gone). RELAY = best of three, or how many in ONE MINUTE.
// Two on one phone race side by side, each half of the screen is one player. Online: both race on their own phone; {c:[seq,power,side]} a
// flick, {d:[done,trick]} a cup standing, {w:[race, seconds]} all standing; snapshots carry the beer. Seams: s.story {flips, sign}.
const {createAct,STOP}=require('src/engines/act/kit.js');
const {createPub}=require('src/engines/pub/stage.js');
const {createHud,COLS}=require('src/engines/pub/hud.js');
const F=require('src/engines/pub/flipSim.js');
const {soloFinish}=require('src/solo.js');
const {netField}=require('src/engines/netField.js');
const {CH,R1,R0,GB}=F,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const TY=1.02,DEEP=.86,WIDE=3.4,GAP=.175,CUPS=['#d0202a','#1f5fc8'],SLOTS=15;
const YES=['FLIP!','FLIPADELPHIA!','NAILED IT!','CLEAN!','STICK IT!'],DRINK=1.05;// seconds of holding for a full cup

async function flipcup(s){
 const G=createAct(s,{bg:'#120b08',hint:'Hold to drink the beer. When it is empty, flick the cup up: a medium flick turns it over once and it lands on its rim. Too soft or too hard and it falls over; try again. The first team with every cup upside down wins the race.'}),P=createPub(G,{at:s.story?820:1230,season:s.story?.season||8,wallZ:-3.4,crowd:4}),sfx=G.sfx,net=G.net,cpu=G.cpu,story=s.story||null,rival=net||cpu,dual=!rival&&G.np>1;
 if(!P)return G.run(async()=>{await G.card({title:'FLIP CUP',lines:['This phone could not open the 3D picture, so the bar calls it a draw.'],btn:'OK'});s.finish([0,0],'No 3D picture on this phone');});
 const H=createHud(G),me=net?net.me:0,N0=story?.flips||5;
 // ---- meshes and pictures
 const cupM=CUPS.map(c=>P.cupMesh(R1,R0,CH,c)),beerM=P.beerMesh(R1,R0,CH,.72),bar=P.tableMesh(WIDE,DEEP,TY,{legs:false,edge:'#2a170c',thick:.05});
 const front=(()=>{const c=P.cvs(1024,512),x=c.getContext('2d');x.fillStyle='#3a2012';x.fillRect(0,0,1024,512);for(let i=0;i<4;i++){const X=i*256;x.fillStyle='#2c170c';x.fillRect(X+18,40,220,430);x.strokeStyle='#5a3620';x.lineWidth=7;x.strokeRect(X+18,40,220,430);x.strokeStyle='#1a0d06';x.lineWidth=3;x.strokeRect(X+30,54,196,402);}x.fillStyle='rgba(255,220,150,.12)';x.fillRect(0,0,1024,14);return P.tex(c,{repeat:true});})();
 const frontM=(()=>{const b=P.builder();b.quad([-WIDE/2,0,-.04],[WIDE/2,0,-.04],[WIDE/2,TY-.05,-.04],[-WIDE/2,TY-.05,-.04],[0,0,1],[0,1,3,0]);return P.mesh(b);})();
 const topT=(()=>{const c=P.cvs(2048,512),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#5a3218');g.addColorStop(.5,'#7a4824');g.addColorStop(1,'#8a5228');x.fillStyle=g;x.fillRect(0,0,2048,512);let v=11;const r=()=>(v=(v*16807)%2147483647)/2147483647;
  for(let i=0;i<9;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,190,120'},${.03+r()*.06})`;x.fillRect(0,i*57,2048,57);x.fillStyle='rgba(20,8,2,.5)';x.fillRect(0,i*57,2048,2);}
  for(let i=0;i<260;i++){x.strokeStyle=`rgba(30,12,4,${.05+r()*.12})`;x.lineWidth=1+r()*2;const a=r()*2048,b=r()*512;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+80,b+(r()-.5)*8,a+160,b+(r()-.5)*8,a+240+r()*200,b+(r()-.5)*10);x.stroke();}
  for(let i=0;i<16;i++){x.strokeStyle='rgba(20,8,2,.28)';x.lineWidth=5;x.beginPath();x.arc(r()*2048,60+r()*400,31,r()*6,r()*6+5);x.stroke();}
  x.save();x.translate(1024,215);x.fillStyle='#ffcf6a';x.globalAlpha=.72;x.font='400 128px "SC Bangers",Impact,sans-serif';x.textAlign='center';x.fillText(story?.sign||'FLIPADELPHIA',0,40);x.restore();
  for(const [X,t,a] of [[330,'NO CRYING ON THE BAR',-.05],[1720,'BYOB · BRING YOUR OWN BIRD',.04]]){x.save();x.translate(X,330);x.rotate(a);x.globalAlpha=.4;x.fillStyle='#1c0b03';x.font='800 30px "SC Nunito",sans-serif';x.textAlign='center';x.fillText(t,0,0);x.restore();}return P.tex(c);})();
 const puddle=P.softT;
 // ---- teams: you and people from the roster; the other side the same. In the story and the short races, fewer
 const deckSeen=new Set(G.chars),crew=[...(story?.cast||[])].sort(()=>G.rand()-.5),pickOne=()=>{while(crew.length){const id=crew.pop();if(!deckSeen.has(id)){deckSeen.add(id);return id;}}for(let i=0;i<30;i++){const id=G.randomChar(G.rand());if(!deckSeen.has(id)){deckSeen.add(id);return id;}}return G.randomChar(G.rand());};
 const team=[0,1].map(p=>[G.chars[p]||G.chars[0],...Array.from({length:4},pickOne)]);const who=(p,i)=>team[p][i%5];
 const watchers=dual||!rival?Array.from({length:5},pickOne):null,cards=new Map(),card=id=>{if(!cards.has(id))cards.set(id,P.personCard(id));return cards.get(id);};
 // ---- a lane = one team's race
 const S={phase:'intro',lanes:[],t:0,race:0,wins:[0,0],pts:[0,0],mode:'relay',n:N0,winner:-1,left:60,shake:0};
 const lane=p=>({p,cur:0,done:0,ph:'drink',beer:1,hold:false,raise:0,slam:0,q:null,sh:null,T:0,flicks:0,tries:0,first:0,trick:0,skip:false,slide:0,mood:'normal',moodT:0,last:null,stood:[],end:null,bot:null,seq:0,streak:0});
 const nameOf=p=>G.NAMES[p]||'YOU',N=()=>S.mode==='minute'?999:S.n;
 const X0=p=>dual?(p?1:-1)*clamp(.8*Math.tan(P.cam.fov*Math.PI/360)*s.W/s.H*.5,.1,.3):0;
 // where cup i of a lane stands: [x, z, upside down, shown]
 function spot(L,i){const k=i-L.cur+L.slide;if(rival&&L.p!==me||S.far?.(L.p))return [-(k*GAP),-DEEP+.055];
  if(dual){if(k>=0&&k<.001)return [X0(L.p),0];const d=L.p?1:-1;return k>0?[X0(L.p)+d*.02*Math.min(1,k),-.14-(k-1)*.125]:[d*(Math.abs(X0(0))+.12),-.04+Math.max(-.5,k+1)*.12];}
  return [k*GAP,0];}
 const mode=(L,m,t=1.2)=>{L.mood=m;L.moodT=t;};
 // ---- what a lane does
 function startCup(L){L.beer=L.skip?0:1;L.ph=L.skip?'flip':'drink';L.skip=false;L.raise=0;L.q=null;L.tries=0;L.hold=false;L.T=0;}
 function drinkStep(L,dt){if(L.ph!=='drink')return;if(L.hold){L.raise=Math.min(1,L.raise+dt*6);if(L.raise>.6){L.beer=Math.max(0,L.beer-dt/DRINK);L.gulp=(L.gulp||0)-dt;if(L.gulp<0){L.gulp=.19;sfx.play('bubble',{p:.55+.5*(1-L.beer),v:1.6,gap:.02});}}}else L.raise=Math.max(0,L.raise-dt*7);
  if(L.beer<=0){L.ph='slam';L.T=0;}}
 function flick(L,pw,side){if(L.ph!=='flip'||L.end!==null)return;L.ph='air';L.q=F.launch(pw,side);L.last={p:pw,side,t:0};L.flicks++;L.tries++;L.acc=0;sfx.play('whoosh',{v:.8,p:.9+pw*.4});if(net&&L.p===me)nf.event({c:[++L.seq,+pw.toFixed(4),+side.toFixed(3)]});}
 const px=(L,y=TY+.1)=>{const [X,Z]=spot(L,L.cur);return P.px(X,y,Z);};
 function landed(L,ok,remote=false){const q=L.q,trick=ok&&Math.abs(q.a)>7;L.ph=ok?'stood':'fell';L.T=0;const [sx,sy]=px(L),far=rival&&L.p!==me;
  if(ok){L.done++;L.stood.push({trick});if(trick)L.trick++;const clean=L.tries===1;if(clean)L.first++;L.streak=clean?L.streak+1:0;const pts=100+(clean?50:0)+(trick?250:0);S.pts[L.p]+=pts;H.bump(L.p);mode(L,'win');sfx.play('wood',{p:1.3});sfx.play('ding',{v:far?.25:.7,p:1+.09*Math.min(8,L.streak)});
   if(!far){G.shake(5);G.vib(18);G.fx.ring(sx,sy,{r:70,col:'#ffe066',life:.3});G.fx.burst(sx,sy,{n:20,col:['#ffe066','#ff9a3d','#7dff8a','#5fd0ff'],speed:230,g:420,size:4,life:.7});G.fx.text(sx,sy-34,trick?'TRICK FLIP!':clean&&L.streak>1?`FIRST TRY ×${L.streak}`:YES[Math.floor(Math.random()*YES.length)],{col:trick?'#7dff8a':'#ffd23f',size:trick?38:30,life:1,vy:-46});if(trick){H.say('ONE AND A HALF!',{col:'#7dff8a',sub:'The next beer is already gone.',secs:1.1,size:.8});sfx.play('power');}}
   if(trick)L.skip=true;if(net&&L.p===me)nf.event({d:[L.done,trick?1:0]});if(L.done>=N()&&L.end===null&&(!net||L.p===me)){L.end=S.t;}}
  else{L.streak=0;mode(L,'sad',.8);sfx.play('clack',{v:far?.3:.9});if(!far){const t=q.power<F.SWEET-.12?'SOFTER THAN THAT? HARDER!':q.power>F.SWEET+.09?'TOO HARD':Math.abs(q.roll)>.6?'STRAIGHT UP!':'SO CLOSE';G.fx.text(sx,sy-24,q.power<F.SWEET-.12?'TOO SOFT':t,{col:'#e8ded0',size:21,life:.8});}}}
 function laneStep(L,dt){L.T+=dt;if(L.moodT>0&&(L.moodT-=dt)<=0)L.mood='normal';if(L.last)L.last.t+=dt;if(L.slide>0)L.slide=Math.max(0,L.slide-dt*5.5);
  if(L.ph==='drink')drinkStep(L,dt);
  else if(L.ph==='slam'){L.raise=Math.max(0,L.raise-dt*7);if(L.raise<=0&&L.T>.12){L.ph='flip';L.T=0;sfx.play('wood',{p:1.1,v:rival&&L.p!==me?.3:.9});if(!(rival&&L.p!==me))G.shake(2);}}
  else if(L.ph==='air'){L.acc=(L.acc||0)+dt;let e=null;while(L.acc>=F.H&&!e){L.acc-=F.H;const r=F.step(L.q);if(r?.k==='hit')sfx.play('clack',{p:.7+Math.random()*.3,v:(rival&&L.p!==me?.25:.8)*Math.min(1,r.v),gap:.05});else if(r)e=r;}
    if(e){if(net&&L.p!==me){L.ph=e.ok?'wait':'fell';L.T=0;if(L.owed){const t=L.owed;L.owed=null;stoodRemote(L,t[1]);}}else landed(L,e.ok);}}
  else if(L.ph==='fell'){if(L.T>.42){L.ph='flip';L.q=null;L.T=0;}}
  else if(L.ph==='stood'){if(L.T>.26){if(L.done<N()){L.cur++;L.slide=1;startCup(L);sfx.play('swish',{v:.35});}else L.ph='over';}}
  L.bot?.(L,dt);}
 // a CPU (or the test bot) on a lane
 const bot=(skill)=>{let w=.35;return (L,dt)=>{if(L.end!==null||S.phase!=='race'){L.hold=false;return;}if(L.ph==='drink'){w-=dt;L.hold=w<=0;}else if(L.ph==='flip'){L.hold=false;w-=dt;if(w<=0){flick(L,F.cpuPower(skill),(Math.random()-.5)*.5);w=.22+(.62-.42*skill)*(.6+Math.random()*.8);}}else if(L.ph==='stood')w=.12+Math.random()*.25*(1.2-skill);};};
 // ---- the other phone
 let nf=null;const stoodRemote=(L,trick)=>{if(!L.q)L.q=F.launch(F.SWEET,0);L.q.a=trick?Math.PI*3:Math.PI;L.q.u=.1;L.q.y=CH-GB;landed(L,true,true);};
 if(net)nf=netField(s,{hz:10,pack:()=>{const L=S.lanes[me];return L?{b:+L.beer.toFixed(2),r:+L.raise.toFixed(2),h:L.ph,n:L.done,g:S.race}:{};},unpack:(i,d)=>{const L=S.lanes[1-me];if(!L||d.g!==S.race)return;if(L.ph==='drink'){L.beer=d.b;L.raise=d.r;if(d.h!=='drink'&&d.n===L.done){L.ph='flip';L.raise=0;L.beer=0;}}},
  onEvent:e=>{const L=S.lanes[1-me];if(e.w){S.theirs={race:e.w[0],t:e.w[1]};return;}if(!L)return;if(e.c){if(L.ph!=='air'){L.ph='flip';L.beer=0;L.raise=0;flick(L,e.c[1],e.c[2]);}}else if(e.d){if(L.ph==='air')L.owed=e.d;else stoodRemote(L,e.d[1]);}}});
 if(nf)s.frame(dt=>nf.tick(dt));
 // ---- picture
 const debug=s.debug={st:G.st,S,G,P,F,get phase(){return S.phase;},get actor(){return 0;},get score(){return [S.lanes[0]?.done||0,S.lanes[1]?.done||0];},set bot(v){const L=S.lanes[me];if(L)L.bot=v?bot(typeof v==='number'?v:.75):null;debug._bot=v;},get bot(){return debug._bot;},cam:null};
 const cam=()=>{if(debug.cam)return debug.cam;const tall=clamp((s.H/s.W-.9)/.9,0,1),fl=dual?.27:.215;if(S.phase==='over'&&S.winner>=0&&rival&&S.winner!==me)return {eye:[0,1.42,.2],tgt:[0,1.22,-1.3],fov:P.fit(.42,1.4,34,60)};return {eye:[0,TY+lerp(.36,.44,tall),.78],tgt:[0,TY+lerp(s.H>s.W?.1:.125,.27,tall),-.32],fov:P.fit(fl,.84,44,62)};};
 function world(dt){P.aim(cam(),S.snap?1:1-Math.pow(.004,dt));S.snap=false;if(!P.begin({amb:1.12,lights:[[0,2.3,.1,4.2,1.35,1.12,.78],[-1.3,2.2,-1,3.6,.8,.62,.4],[1.3,2.2,-1,3.6,.75,.6,.42],[0,2.4,-2.6,4.4,.6,.5,.34]]}))return;
  // across the bar: the other team (the one whose turn it is stands opposite you), or the regulars watching
  const T=rival?S.lanes[1-me]:null;for(let i=0;i<5;i++){let X,id,m='normal',up=0;if(T){const k=i-T.cur%5+T.slide;const kk=((k+2.5)%5+5)%5-2.5;X=-kk*.52;id=who(1-me,i+Math.floor((T.cur-i+2)/5)*0);if(Math.abs(kk)<.5){m=T.mood!=='normal'?T.mood:T.ph==='drink'&&T.raise>.4?'silly':'think';}else m=T.moodT>0?T.mood:'normal';up=T.moodT>0&&T.mood==='win'?Math.abs(Math.sin(G.T*9+i))*.05:0;}else if(watchers){X=(i-2)*.52;id=watchers[i];const L=S.lanes.find(l=>l.moodT>0);m=L?L.mood:'normal';up=L&&L.mood==='win'?Math.abs(Math.sin(G.T*8+i*2))*.05:0;}else continue;P.card(card(id).mood(m),X,-DEEP-.32-(Math.abs(X)>.3?.12:0),{y0:.62+up,h:1.24,tilt:Math.sin(G.T*1.1+i)*.012});}
  P.draw(frontM,null,{tex:front,spec:[.3,20]});P.draw(bar.body,null,{spec:[.3,20]});P.draw(bar.top,null,{tex:topT,spec:[.8,44]});
  for(const L of S.lanes){const far=rival&&L.p!==me,dir=far?-1:1,M=cupM[L.p],vis=dual?3:4;
   for(let i=Math.max(0,L.cur-(dual?4:3));i<=Math.min(N()-1,L.cur+vis);i++){const [X,Z]=spot(L,i),y=TY;if(i<L.cur){const st=dual?(L.cur-1-i):0,yy=dual?y+st*.026:y;if(dual&&st>8)continue;const XX=dual?X0(L.p)*1+(L.p?1:-1)*.125:X,ZZ=dual?-.1:Z-.03;if(!st)P.shadow(XX,y,ZZ,.066,.066,.6);P.draw(M,P.modelOf(XX,yy+CH,ZZ,1,1,1,0,Math.PI),{spec:[.6,34]});continue;}
    if(i>L.cur){P.shadow(X,y,Z-.02,.064,.064,.6);const m=P.modelOf(X,y,Z-.02,1);P.draw(M,m,{spec:[.6,34]});P.draw(beerM,m,{spec:[.9,60],emis:.12});continue;}
    // the cup in play
    if(L.ph==='drink'||L.ph==='slam'){const r=G.ease(L.raise),hx=far?X:X*.8,hy=far?TY+.34:TY+.27,hz=far?-DEEP-.12:.3,cx=lerp(X,hx,r),cy=lerp(TY,hy,r),cz=lerp(Z-.02,hz,r),tilt=dir*r*lerp(.75,1.75,1-L.beer);if(r<.9)P.shadow(X,TY,Z-.02,.064,.064,.6*(1-r));const m=P.modelOf(cx,cy,cz,1,1,1,0,tilt);P.draw(M,m,{spec:[.6,34]});if(L.beer>.02){const k=.25+.75*L.beer;P.draw(beerM,P.modelOf(cx-0,cy+Math.cos(tilt)*0,cz,.72+.28*L.beer,k,.72+.28*L.beer,0,tilt),{spec:[.9,60],emis:.14});}}
    else{const q=L.q||F.stand(),a=q.a,u=q.u,out=L.ph==='fell'&&q.y<-.1;let cx=X+dir*q.x,cy=TY+q.y,cz=Z-dir*u;const roll=L.ph==='air'?0:0;if(out)cy=Math.max(cy,TY-.6);if(q.y>-.02)P.shadow(cx,TY,Math.min(cz,-.01),.05+.02*Math.abs(Math.sin(a)),.05+.02*Math.abs(Math.sin(a)),clamp(.62-q.y*1.6,.12,.62));
     // the axis of the cup from its centre of mass: turn away from the flicker
     const rx=-dir*a,m=P.modelOf(cx,cy-Math.cos(a)*GB,cz+dir*Math.sin(a)*GB,1,1,1,0,rx,roll);P.draw(M,m,{spec:[.6,34]});if(L.ph==='stood'){const k=Math.min(1,L.T*4);P.glow(cx,TY+.07,cz,.1+.06*k,[1,.85,.35],.5*(1-k));}}}}
  P.draw(P.flatM,P.modelOf(0,TY+.0016,-.03,.34,1,.1),{tex:puddle,blend:true,alpha:.16,emis:1,depthWrite:false});}
 const label=(L)=>L.ph==='drink'?(L.hold?'CHUG!':'HOLD TO DRINK'):L.ph==='flip'?'FLICK UP!':'';
 function gauge(L,X,Y,h){const x=G.x,w=13,pm=1.0,at=p=>Y+h-clamp(p/pm,0,1)*h;G.box(X,Y,w,h,{r:6,fill:'rgba(10,8,8,.75)',line:'rgba(255,255,255,.4)'});x.fillStyle='#39c75a';x.fillRect(X+2,at(.44),w-4,at(.23)-at(.44));if(L.last&&L.last.t<5){const y=at(L.last.p),ok=L.last.p>=.23&&L.last.p<=.44;x.globalAlpha=clamp(5-L.last.t,0,1);x.beginPath();x.moveTo(X+w+3,y);x.lineTo(X+w+14,y-7);x.lineTo(X+w+14,y+7);x.closePath();x.fillStyle=ok?'#7dff8a':'#ff6a5a';x.fill();x.fillRect(X-2,y-1.5,w+4,3);x.globalAlpha=1;}}
 const headPx=i=>{if(rival&&i===1-me){const q=P.px(0,1.62,-DEEP-.32),r=P.px(.1,1.62,-DEEP-.32);return [q[0],q[1],Math.max(20,r[0]-q[0])];}return [s.W*(dual&&i?.84:.16),s.H*.72,20];};
 function hud(){const x=G.x,W=s.W,h=s.H,tall=h>W*1.05;
  if(S.mode==='minute'){G.oneplate=true;const L=S.lanes[S.lanes.length-1];H.plates(()=>({big:L.done,sub:L.streak>1?`first try ×${L.streak}`:'cups in a minute',subCol:L.streak>1?'#ffd23f':undefined,on:true,mood:L.mood}));const y=H.bottom+8;G.bar(12,y,Math.min(270,W-24),9,S.left/60,S.left<10?'#ff5a4a':'#7dff5a');G.text(Math.ceil(Math.max(0,S.left)),Math.min(290,W-20),y+5,22,{al:'left',col:S.left<10?'#ff5a4a':'#fff',edge:'#000'});}
  else{H.plates(i=>({big:S.best>1?S.wins[i]:S.lanes[i]?.done||0,pips:[S.lanes[i]?.done||0,S.n,CUPS[i]],on:S.phase==='race',mood:S.lanes[i]?.mood||'normal',fire:(S.lanes[i]?.streak||0)>=3}));if(S.phase==='race'){const t=`${S.best>1?`RACE ${S.race} · `:''}${S.t.toFixed(1)}`,fs=17;x.font=`400 ${fs}px ${G.FONT}`;const w=x.measureText(t).width+24;G.box(W/2-w/2,H.bottom+6,w,26,{r:13,fill:'rgba(14,10,12,.8)',line:'rgba(255,255,255,.25)'});G.text(t,W/2,H.bottom+20,fs);}}
  if(dual){x.fillStyle='rgba(255,255,255,.14)';x.fillRect(W/2-1,H.bottom+40,2,h-H.bottom-90);}
  for(const L of S.lanes){if(rival&&L.p!==me)continue;const cx=dual?W*(L.p?.75:.25):W/2,[qx,qy]=px(L,TY+.02);
   // the faces of who is up and who is next
   if(!dual)for(let i=L.cur+1;i<=Math.min(N()-1,L.cur+3);i++){const [X,Z]=spot(L,i),q=P.px(X,TY-.035,Z+.02);if(q[0]<W-8){G.face(who(L.p,i),q[0],q[1]+24,24,{});}}
   const f=who(L.p,L.cur);if(L.ph!=='over'){const y=Math.min(h-(tall?74:56),qy+(tall?74:60));G.box(cx-(dual?62:82),y-19,dual?124:164,40,{r:20,fill:'rgba(14,10,12,.8)',line:COLS[L.p]});G.face(f,cx-(dual?44:62),y+3,25,{mood:L.mood});G.small(G.nameOf(f).split(' ')[0].toUpperCase().slice(0,10),cx-(dual?26:42),y-6,12,{al:'left',col:'#fff',max:dual?82:110});G.small(L.ph==='drink'?'cup '+(L.cur+1):L.tries?`try ${L.tries+(L.ph==='flip'?1:0)}`:'up now',cx-(dual?26:42),y+8,10,{al:'left',col:'rgba(255,255,255,.65)',w:700});}
   if(S.phase==='race'){gauge(L,dual?(L.p?W-30:8):Math.max(10,W/2-Math.min(W*.44,250)),h*(tall?.4:.36),Math.min(170,h*.3));const t=label(L),p=1+.05*Math.sin(G.T*9);if(t&&!(L.ph==='flip'&&L.done>2&&L.T<.9))G.text(t,cx,h*(tall?.36:.34)+(L.raise>.2?-24:0),Math.min(W*(dual?.068:.1),38)*p,{col:L.ph==='drink'?'#ffcf6a':'#7dff8a',edge:'#120a0c',max:dual?W*.46:W*.9});
    if(L.ph==='flip'&&L.T>1.1&&L.done<2)H.finger(cx,qy+10,G.T,Math.min(120,h*.16));
    if(L.ph==='drink'){const w=dual?88:130,Y=h*(tall?.36:.34)+(L.raise>.2?2:26);G.bar(cx-w/2,Y,w,9,L.beer,'#f0a828');}}}
  G.fx.draw(x);H.draw(headPx);}
 const draw=()=>{world(G.dt||.016);hud();};
 const hold=ms=>G.play({pad:false,draw,step(dt){for(const L of S.lanes)laneStep(L,dt);},frame(){if(this.t>ms/1000*(G.st.fast||debug.fast?.06:1))this.end();}});
 const laneAt=o=>S.lanes.find(L=>L.p===(dual?(o.sx<s.W/2?0:1):S.solo??me));
 // the race itself, for whoever plays on this phone
 function racing(done){const holds=new Map();return {hz:120,pad:false,draw,
   down(o){const L=laneAt(o);if(!L||L.end!==null)return;holds.set(o.id,L);if(L.ph==='drink')L.hold=true;},move(){},
   up(o){const L=holds.get(o.id)||laneAt(o);holds.delete(o.id);if(!L)return;L.hold=false;if(L.ph==='flip'){const v=-o.vy*clamp(s.flickSensitivity||1,.6,1.5);if(o.sy-o.y>14&&v>240)flick(L,clamp((v-520)/2300,.02,1.45),clamp(o.vx/Math.max(200,-o.vy)*1.15,-1,1));}},
   key(k){const L=S.lanes[dual&&(k==='arrowup'||k==='enter')?1:S.solo??me]||S.lanes[0];if(k===' '||k==='arrowup'||k==='enter'||k==='w'){if(L.ph==='drink')L.hold=true;else flick(L,F.SWEET+(Math.random()-.5)*.3,0);return 1;}},
   step(dt){S.t+=dt;if(S.mode==='minute')S.left-=dt;for(const L of S.lanes){laneStep(L,dt);if(G.keys.size===0&&!holds.size&&!L.bot&&L.ph==='drink'&&!(net&&L.p!==me)){/* finger already up */}}},
   frame(d,r){for(const L of S.lanes)if((G.st.auto||debug._bot)&&!L.bot&&!(net&&L.p!==me))L.bot=bot(typeof debug._bot==='number'?debug._bot:.75);
    const w=done();if(w!==undefined)this.end(w);}};}
 async function race(best){S.race++;S.lanes=S.mode==='minute'?[Object.assign(lane(S.solo),{})]:[lane(0),lane(1)];S.lanes.forEach(startCup);S.t=0;S.winner=-1;S.theirs=S.theirs?.race===S.race?S.theirs:null;S.phase='ready';S.snap=true;if(cpu&&S.mode!=='minute')S.lanes[1].bot=bot(clamp(G.skill()*.9+(best&&S.wins[0]>S.wins[1]?.06:0),.05,.96));
  P.song('jig',1);if(nf)await nf.start('flip'+S.race);await G.count(draw,3);S.phase='race';G.musicLevel(2);sfx.play('crowd',{v:.8});
  const w=await G.play(racing(()=>{if(S.mode==='minute')return S.left<=0&&!S.lanes.some(L=>L.ph==='air')||S.left<-1.5?0:undefined;
   if(net){const L=S.lanes[me],o=S.theirs?.race===S.race?S.theirs:null;if(L.end!==null&&!S.sent){S.sent=S.race;nf.event({w:[S.race,+L.end.toFixed(3)]});}
    if(nf.gone)return me;if(o&&L.end===null&&S.t>=o.t)return 1-me;if(L.end!==null){if(o)return o.t<L.end||o.t===L.end&&me===1?1-me:me;if(S.t>L.end+2.2)return me;}return undefined;}
   const a=S.lanes[0].end,b=S.lanes[1].end;if(a!==null||b!==null)return b===null||a!==null&&a<=b?0:1;
   if(S.t>150)return S.lanes[0].done>=S.lanes[1].done?0:1;return undefined;}));
  S.sent=0;return w;}
 async function relay(best){S.best=best;S.mode='relay';const need=Math.ceil(best/2);
  while(Math.max(...S.wins)<need){const w=await race(best>1);S.winner=w;S.wins[w]++;S.pts[w]+=300;S.phase='over';s.setScores([...S.pts]);const mine=dual||w===me;for(const L of S.lanes){L.hold=false;mode(L,L.p===w?'win':'sad',3);}sfx.play(mine?'win':'lose');sfx.play('crowd',{v:1.3});H.quote(w,.5);
   const t=S.lanes[w].end;H.say(`${nameOf(w)} ${best>1&&S.wins[w]<need?'TAKES IT':'WINS'}!`,{col:COLS[w],secs:2.1,sub:`${t?t.toFixed(1)+' seconds · ':''}${S.lanes[0].done}–${S.lanes[1].done} cups${best>1?` · races ${S.wins[0]}–${S.wins[1]}`:''}`});G.musicLevel(1);await hold(2300);}
  const w=S.wins[0]>S.wins[1]?0:1;G.music(null);if(story){const sc=[S.lanes[0].done,S.lanes[1].done];if(sc[w]<=sc[1-w])sc[w]=sc[1-w]+1;s.finish(sc,`Flip Cup · cups ${sc[0]}–${sc[1]}`);return;}
  const sc=[...S.pts];if(sc[w]<=sc[1-w])sc[w]=sc[1-w]+50;s.finish(sc,`Flip Cup · ${best>1?`races ${S.wins[0]}–${S.wins[1]}`:`cups ${S.lanes[0].done}–${S.lanes[1].done}`}`);}
 async function minute(p){S.mode='minute';S.best=1;S.solo=p;S.left=60;S.race=0;await race(false);S.phase='over';const L=S.lanes[0];L.hold=false;sfx.play('ding');H.say('TIME!',{col:'#ffd23f',sub:`${L.done} cups, ${L.first} first try${L.trick?`, ${L.trick} trick`:''}`,secs:1.6});await hold(1700);return {cups:L.done,first:L.first,trick:L.trick,score:L.done*100+L.first*50+L.trick*250};}
 return G.run(async()=>{P.aim(cam(),1);P.song('jig',1);S.lanes=[lane(0),lane(1)];S.n=N0;
  const quick=story||net||s.origin==='board'||G.board;let m=globalThis.__flipMode||(quick?'':null);
  if(m===null)m=await G.menu({title:'FLIP CUP',items:[{id:'three',label:'RELAY RACE',sub:rival?`Best of three against ${G.names[1]}’s team`:'Best of three, side by side'},{id:'one',label:'ONE RACE',sub:'Five cups, winner takes it'},{id:'min',label:'ONE MINUTE',sub:s.solo?'How many can you flip? Beat your best.':'One minute each',tone:'gold'}],draw(){world(G.dt||.016);G.dim(.38);},foot:'Hold to drink. Flick up. Only upside down counts.'});
  if(m==='min'){if(s.solo){s.solo.kind='levels';let best=0;try{best=+localStorage.getItem('sc-flip-best')||0;}catch{}const r=await minute(0),nb=r.score>best;if(nb)try{localStorage.setItem('sc-flip-best',r.score);}catch{}soloFinish(s,r.score,r.cups,`Flip Cup · ${r.cups} cups in a minute${nb&&best?' · your best yet':''}`,nb||r.cups>=10);return;}
   const sc=[0,0];for(const p of [0,1]){await G.pass(p,p?`${G.names[0]} made ${sc[0].toLocaleString()} points. Your minute, ${G.names[1]}!`:`${G.names[0]} goes first. One minute: 100 a cup, 50 more on the first try, 250 for a trick flip.`,'Ready');const r=await minute(p);sc[p]=r.score;s.setScores([...sc]);}s.finish(sc,`Flip Cup · ${sc[0].toLocaleString()} – ${sc[1].toLocaleString()}`);return;}
  await relay(m==='three'||net?3:1);});}
Object.assign(exports,{flipcup});
