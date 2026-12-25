// SHOOTER McGAVIN'S PRO TOUR (game id mcgavin-pro-tour, engine 'arcadegolf'): 3D arcade trackball golf, played like the bar
// cabinets. Our own courses (golf/courses.js), physics (golf/physics.js), swing model (golf/trackball.js), CPU (golf/cpu.js),
// rules (golf/rules.js), 3D scene (golf/render.js) and art (golf/art.js + src/data/golfSprites.js picture slots).
// A shot: the camera sits behind the ball; drag the course left/right (or tap the hole map) to aim, ◀ ▶ picks a club (the
// caddie picks one first), then tap the small TRACKBALL: it comes up big on the cabinet panel. Roll it DOWN (A/B/C), let go if
// you like (it keeps rolling, like the real ball), then UP (1/2/3): back + forward pick the shot shape (trackball.js COMBOS),
// speed through impact = power, too fast = over-swing. Keep rolling right after the hit for AFTERTOUCH: up = run,
// down = backspin, sideways = bend. On the green the grid shows the slope (dots run downhill) and the same stroke putts.
// Turns: the player whose ball is furthest from the hole plays next (honours on the tee). Stroke play; picked up at par + 4.
// 1P = vs a CPU golfer (solo kind 'cpu'). 2P = one phone. Board game: 2 holes. Online: turn by turn; the player's phone sends
// the shot numbers at impact {sh}, any aftertouch {en} in the first second and {ef} when it closes, and both phones fly the
// same deterministic shot; the aim is streamed {am} so the other phone sees the line move.
const {clamp}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const {fullBleed}=require("src/engines/fullBleed.js");
const {snd,noise}=require("src/engines/arenaKit.js");
const {isCpu,cpuSkill,isOnline}=require("src/engines/cpuKit.js");
const GLm=require("src/engines/bowl/gl.js");
const P=require("src/engines/golf/physics.js");
const C=require("src/engines/golf/courses.js");
const CPU=require("src/engines/golf/cpu.js");
const RU=require("src/engines/golf/rules.js");
const TB=require("src/engines/golf/trackball.js");
const R3=require("src/engines/golf/render.js");
const A=require("src/engines/golf/art.js");
const GS=require("src/data/golfSprites.js");
const WA=require("src/engines/golf/worldArt.js");
const MN=require("src/engines/golf/menu.js");
const TR=require("src/engines/golf/tour.js");
const {EVENTS,GEAR}=require("src/data/golfTour.js");
const YD=P.YD,FT=.3048,ENG_WINDOW=1.0;
const r4=v=>Math.round(v*1e4)/1e4;

async function arcadegolf(s){
 const [c]=s.canvas(900,560,{fill:true});const fb=fullBleed(s,{bg:'#0b1a0e'});s.controls?.([]);
 const frame=c.parentElement;frame.style.position='relative';c.style.touchAction='none';
 const mkc=()=>{const e=document.createElement('canvas');e.style.cssText='position:absolute;pointer-events:none;left:0;top:0';frame.appendChild(e);return e;};
 const glc=mkc(),hud=mkc(),x=hud.getContext('2d');
 let G=null;try{G=GLm.createGL(glc);}catch(e){console.warn('golf gl',e);G=null;}
 if(!G){await s.pass(0,"Shooter McGavin's Pro Tour needs WebGL 2 (3D graphics), which this browser has turned off. The round is called off as a tie.",'OK');s.finish([0,0],'Golf could not start: WebGL 2 is unavailable.');return;}
 let scene=null;s.cleanup(()=>{try{scene?.dispose();G.destroy();}catch{}glc.remove();hud.remove();});
 const net=isOnline(s)?s.online:null,me=net?net.me:0,cpu=!net&&isCpu(s),board=s.origin==='board',names=s.players.map(p=>p.name||'Player'),names0=names.slice();
 if(net)s.hotseat=true;GS.preload();
 // ---- sounds (synth)
 const sfx={whoosh:k=>noise(.22,{vol:.05*k,freq:900+k*900,q:.6}),crack:(iron)=>{noise(.018,{vol:.22,freq:iron?5200:3600,q:.8});snd(iron?1480:2350,iron?.05:.12,{type:'sine',vol:iron?.07:.1,to:iron?900:2200});snd(iron?210:300,.07,{type:'triangle',vol:.12,to:90});if(iron)noise(.09,{vol:.05,freq:700,q:.5,delay:.015});},
  putt:()=>snd(900,.04,{type:'triangle',vol:.06,to:700}),thud:()=>noise(.12,{vol:.05,freq:400,q:.7}),sand:()=>noise(.25,{vol:.06,freq:1800,q:.4}),splash:()=>{noise(.5,{vol:.08,freq:900,q:.4});snd(300,.3,{type:'sine',vol:.04,to:120});},
  tree:()=>{snd(220,.08,{type:'square',vol:.05,to:140});noise(.18,{vol:.05,freq:2600,q:.5,delay:.03});},pin:()=>{snd(2600,.25,{type:'sine',vol:.09,to:2500});snd(3900,.18,{type:'sine',vol:.05});noise(.04,{vol:.08,freq:3000,q:1});},cup:()=>{snd(700,.06,{type:'square',vol:.05});snd(500,.08,{type:'square',vol:.05,delay:.07});snd(380,.1,{type:'square',vol:.05,delay:.15});},
  cheer:()=>{for(let i=0;i<6;i++)noise(.5,{vol:.035,freq:1200+i*300,q:.5,delay:i*.05});},ooh:()=>snd(330,.6,{type:'sine',vol:.04,to:240}),
  tick:()=>snd(1500,.02,{type:'square',vol:.02}),bird:()=>{const f=2200+Math.random()*900;snd(f,.07,{type:'sine',vol:.012,to:f*1.3});snd(f*1.1,.06,{type:'sine',vol:.01,delay:.1,to:f*.9});}};
 // ---- clubhouse music (own songs, act/songs.js): the menus, and a quiet one per world while you play; a drum-and-brass one for the last hole of a tournament
 const SONGS={club:{style:'lounge',key:'F',minor:false,prog:'I vi ii V I vi IV V',bpm:104,seed:21},links:{style:'castle',key:'G',minor:false,prog:'I V vi iii IV I IV V',bpm:84,seed:7},island:{style:'reef',key:'D',minor:false,prog:'I IV vi V',bpm:88,seed:12},snow:{style:'castle',key:'E',prog:'i VI iv V',bpm:72,seed:31},moon:{style:'reef',key:'C',prog:'i VI III VII',bpm:66,seed:44},desert:{style:'spy',key:'A',prog:'i bVII VI V',bpm:96,seed:9},final:{style:'march',key:'Bb',minor:false,prog:'I IV V I vi ii V I',bpm:112,seed:18}};
 let tuneOb=null,tuneN='';const song=(n,lv=1)=>{if(n===tuneN){tuneOb?.level(lv);return;}tuneOb?.stop();tuneOb=null;tuneN=n;if(!n||!SONGS[n])return;try{const {createTune}=require('src/engines/table/tunes.js'),{makeSong}=require('src/engines/act/songs.js');tuneOb=createTune(s,makeSong({id:'golf-'+n,...SONGS[n]}));tuneOb.level(lv);tuneOb.start?.();}catch(e){console.warn('golf song',e);}};s.cleanup(()=>{try{tuneOb?.stop();}catch{}});
 // ---- round set-up
 let set={mode:'stroke',course:'bushwood',holes:3};
 // what is being played besides stroke play: alone = no player 2 (the tour), ev = the tournament (field, scores), spec = a shooting
 // game (closest to the pin, long drive, the range), skins = money per hole
 let alone=false,ev=null,spec=null,skins=null,rival=null;const act=()=>alone?[PL[0]]:PL;
 const tourOK=!!(s.solo&&!s.solo.board&&!s.solo.duel&&!net),prof=()=>require('src/state.js').store.profile,tourRec=()=>{const p=prof();if(!p.golfTour)p.golfTour=TR.fresh();return p.golfTour;},saveTour=()=>{try{require('src/profile.js').saveProfile(prof());}catch{}};
 const gearOn=i=>ev&&i===0?tourRec():null;
 const PL=[0,1].map(i=>({i,ball:{x:0,z:0},lie:'tee',strokes:0,done:false,cards:[],total:0,dist:0,gsp:0}));
 let course=null,hole=null,holeIdx=0,mapC=null,mode='loading',t=0,banner=null,cur=0,yaw=0,clubI=0,swing=null,shot=null,trail=[],cam={eye:[0,3,-8],tgt:[0,0,40],fov:50},camGoal=null;
 let fastK=1,flyU=0,result=null,card=null,frameNo=0,after=0,aftT=0,engBuf=[],remoteAim=null,autopilot=false,ballM=TB.ROT0(),tball=TB.makeBall(),tbHold=null,tbOpen=0,tbGoal=0,spinOn=false,comboTag=null,clubFlash=null,aftAcc=null,swingFrame=0,followT=-1,birdT=4,hudBtns=[];
 const mine=i=>net?i===me:!(cpu&&i===1);
 const lieName=l=>course?.theme==='moon'&&l==='sand'?'CRATER':({tee:'TEE',fair:'FAIRWAY',fringe:'FRINGE',green:'GREEN',rough:'ROUGH',deep:'DEEP ROUGH',sand:'BUNKER',waste:'DESERT',snow:'SNOW',dust:'MOON DUST',beach:'BEACH',ice:'ICE',water:'WATER',ob:'OUT OF BOUNDS',cup:'IN THE CUP',path:'CART PATH'})[l]||String(l||'').toUpperCase();
 const clubsFor=(lie,i=cur)=>(spec&&spec.kind==='drive'?P.CLUBS.slice(0,1):P.CLUBS).map(cl=>TR.clubWith(gearOn(i),cl)).filter(cl=>(cl.id!=='dr'||lie==='tee')&&(lie==='green'?true:cl.kind!=='putter'||lie==='fringe'));
 const dToCup=p=>Math.hypot(hole.cup.x-p.ball.x,hole.cup.z-p.ball.z);
 const dirOf=a=>[Math.sin(a),Math.cos(a)];
 // ---- layout
 let W=s.W,H=s.H,dpr=1,L={};
 function layout(){W=s.W;H=s.H;dpr=Math.min(1.75,window.devicePixelRatio||1);for(const e of [glc,hud]){e.style.width=W+'px';e.style.height=H+'px';}
  const cw=Math.round(W*dpr),ch=Math.round(H*dpr);if(hud.width!==cw||hud.height!==ch){hud.width=cw;hud.height=ch;}
  const tall=H>W*1.1,m=Math.min(W,H),tbR=clamp(m*(tall?.1:.085),30,62);
  L={tall,tbR,tbX:W-tbR*1.45-8,tbY:H-tbR*1.55-10,top:(fb.top||40)+6,fs:clamp(m*.036,12,19)};
  // the big cabinet panel: chart card (.86 R) over a panel of 4.5 x 4.05 R, centred
  const avail=H-L.top-14;
  if(W>H*1.35){// wide: the chart is a 3x3 card beside the panel
   const bigR=clamp(Math.min(avail/4.55,W*.96/7.2),40,150),gw=bigR*7.1,x0=(W-gw)/2,top=L.top+Math.max(0,(avail-bigR*4.5)/2);
   L.bigR=bigR;L.chart={x:x0,y:top+bigR*.6,w:bigR*2.5,h:bigR*3.3,cols:3};L.bigX=x0+bigR*2.6+bigR*2.25;L.bigY=top+bigR*2.25;}
  else{const bigR=clamp(Math.min(W*.97/4.5,avail/5.5),40,150),total=bigR*5.48,top=Math.max(L.top+2,L.top+(avail-total)/2);
   L.bigR=bigR;L.chart={x:W/2-bigR*2.25,y:top,w:bigR*4.5,h:bigR*.86,cols:9};L.bigX=W/2;L.bigY=top+bigR*.98+bigR*2.25;}
  L.mapW=clamp(m*(tall?.27:.22),90,180);L.mapH=L.mapW*1.45;L.mapX=W-L.mapW-10;L.mapY=L.top+4;}
 // ---- the clubhouse (Arcade): modes, courses, the tour (golf/menu.js); online seat 0 picks, the board game takes something short from the seed
 let menu=null,forced=null;
 async function choose(){
  if(!board&&!(net&&me!==0))song('club');
  if(board){const r=s.random(),q=s.random();set={mode:q<.6?'stroke':'pin',course:C.COURSES[Math.floor(r*C.COURSES.length)%C.COURSES.length].id,holes:2,start:Math.floor(s.random()*7),short:1};return true;}
  if(net&&me!==0){mode='waitpick';const m=await net.next();if(m?.setup)set=m.setup;return true;}
  for(;;){mode='pick';const m=forced?'':await menu.open('main');if(!s.alive)return false;if(forced){set={...set,...forced};forced=null;break;}
   if(m==='tour'){const r=await tourLoop();if(r==='done'||!s.alive)return false;continue;}
   menu.st.course=set.course;const r=await menu.open('course',{mode:m});if(!s.alive)return false;if(forced){set={...set,...forced};forced=null;break;}if(r!=='go')continue;set={mode:m,course:menu.st.course,holes:menu.st.holes};break;}
  menu.close();if(net)net.send({setup:set});return true;}
 let frozen=null,turbo=false;// turbo = tests: shots land at once, no fly-overs
 // 3D picture size: starts sharp, steps down when this device can't keep up (the HUD stays sharp)
 let glK=1,perf={n:0,sum:0,wait:30};function autoRes(raw){/* counted in frames on a fast phone, in time on a slow one: it finds its level within ~2 s */if(perf.hold)return;perf.gone=(perf.gone||0)+raw;if(perf.wait-->0&&perf.gone<.8)return;perf.wait=0;perf.n++;perf.sum+=Math.min(raw,.25);if(perf.n<30&&!(perf.sum>.75&&perf.n>2))return;const a=perf.sum/perf.n;perf={n:0,sum:0,wait:12};if(a>.024&&glK>.42)glK=a>.12?.42:Math.max(.42,glK*(a>.05?.7:.85));}
 // ---- the round
 async function play(){layout();await GS.ready(['logo','title-bg','golfer-p1','golfer-p2','trackball','flag','ground-detail','water'],4000);WA.preload();
  menu=MN.makeMenu({x,W:()=>W,H:()=>H,fs:()=>L.fs,top:()=>L.top,txt,bg:drawTitleBg,solo:tourOK,names,tour:tourRec,click:()=>sfx.tick(),sprite:(i,X,Y,d,m)=>s.sprite(x,i,X,Y,d,{exact:true,still:true,noBadge:true,mood:m}),
   buy:k=>{const T=tourRec(),nx=GEAR[k].steps[T.gear[k]+1];if(nx&&T.money>=nx.cost){T.money-=nx.cost;T.gear[k]++;saveTour();sfx.cheer();}}});
  if(!await choose()||!s.alive)return;
  await loadCourse(set.course);if(!s.alive)return;
  if(set.mode==='pin'||set.mode==='drive'||set.mode==='range'){await special(set.mode);return;}
  const start=set.start||0,n=Math.min(set.holes,course.holes.length-start);if(set.mode==='skins')skins={won:[0,0],carry:0,log:[]};
  for(let h=0;h<n;h++){if(!s.alive)return;await playHole(start+h,h,n);}
  finishRound();}
 async function loadCourse(id){course=C.getCourse(id);mode='walk';walkTo='WALKING TO THE FIRST TEE…';const K=C.THEMES[course.theme];
  await GS.ready(['sky-'+course.theme,...GS.GROUND,'turf-snow','turf-dust','turf-beach',...K.trees.map(k=>'tree-'+k),...(K.marks||[]).map(k=>'mark-'+k)],9000);const t1=performance.now();while(s.alive&&!WA.readyAll()&&performance.now()-t1<4000)await new Promise(r=>setTimeout(r,60));}
 async function buildScene(msg){scene?.dispose();scene=null;walkTo=msg;mode='walk';await new Promise(r=>setTimeout(r,90));if(!s.alive)return;const c0=performance.now();scene=R3.createScene(G,hole,course.theme,{gallery:ev&&!hole.range?WA.gallery([...ev.F.map(q=>q.id)]):null});buildMs=Math.round(performance.now()-c0);mapC=R3.holeMap(hole,course.theme,Math.round(L.mapW*dpr),Math.round(L.mapH*dpr));}
 async function playHole(hi,k,n){holeIdx=hi;hole=course.holes[hi];hole.wind=C.windFor(course.theme,String(s.seed||1)+':'+set.course,hi+1);
  song(ev&&k===n-1?'final':SONGS[course.theme]?course.theme:'club',ev&&k===n-1?.75:.42);await buildScene(`WALKING TO HOLE ${hi+1}…`);if(!s.alive)return;
  for(const p of PL){p.ball={x:0,z:0};p.lie='tee';p.strokes=0;p.done=!act().includes(p);}
  // honours: the lower total so far tees off first
  const order=act().map(p=>p.i).sort((a,b)=>PL[a].total-PL[b].total||a-b);if(skins)skins.pot=[1,1,2,2,3,3,4,4,5][n===3?k*2+2:k]*1000;
  mode='fly';flyU=0;banner={t:3.6,big:`HOLE ${hi+1}`,small:skins?`PAR ${hole.par} · THIS HOLE IS WORTH ${MN.usd(skins.pot+skins.carry)}`:`PAR ${hole.par} · ${hole.yards} YDS${k===n-1&&n>1?' · LAST HOLE':''}`};
  await waitFor(()=>flyU>=1);
  while(act().some(p=>!p.done)){if(!s.alive)return;
   const unteed=order.filter(q=>PL[q].strokes===0&&!PL[q].done);let i;
   if(unteed.length)i=unteed[0];else{const left=act().filter(p=>!p.done);i=left.sort((a,b)=>dToCup(b)-dToCup(a)||a.i-b.i)[0].i;}
   await takeShot(i);}
  for(const p of act()){p.cards[hi]=p.strokes;p.total+=p.strokes-hole.par;}
  card={t:0,hi};if(skins){const [a,b]=[PL[0].strokes,PL[1].strokes],v=skins.pot+skins.carry,w=a<b?0:b<a?1:-1;if(w>=0){skins.won[w]+=v;skins.carry=0;}else if(k===n-1){skins.won[0]+=v/2;skins.won[1]+=v/2;skins.carry=0;}else skins.carry=v;skins.log[hi]=w;card.big=w>=0?`${names[w].toUpperCase()} TAKES ${MN.usd(v)}`:k===n-1?`HALVED: ${MN.usd(v/2)} EACH`:`NO BLOOD: ${MN.usd(v)} CARRIES OVER`;if(w>=0)sfx.cheer();}
  if(ev){ev.me.push(PL[0].strokes-hole.par);if(ev.final){const q=ev.F.find(f=>f.id===ev.final);if(q)q.scores[k]=PL[1].strokes-hole.par;}ev.thru=k+1;ev.rows=TR.board(ev.F,ev.me,ev.thru);const mine0=ev.rows.find(r=>r.me);card.big=`${RU.scoreName(PL[0].strokes,hole.par)} · ${mine0.tie?'TIED ':''}${mine0.place===1?'FOR THE LEAD':'PLACE '+mine0.place}`.replace('TIED FOR','TIED FOR').replace('· FOR THE LEAD','· IN THE LEAD');}
  mode='card';await waitFor(()=>card.t>(card.tap?0:ev?9:6)||card.tap);card=null;}
 // ---- the tour: hub -> tournament -> results, until the player goes back
 async function tourLoop(){const T0=tourRec(),e0=T0.earned;let played=0;alone=true;const out=()=>{alone=false;ev=null;rival=null;names[1]=names0[1];};
  for(;;){song('club');mode='pick';const r=await menu.open('tour');if(!s.alive)return 'done';if(forced){out();return 'forced';}
   if(r==='gear'){await menu.open('gear');continue;}
   if(r==='go'){played++;s.solo.kind='levels';await playEvent(EVENTS[tourRec().event]);if(!s.alive)return 'done';continue;}
   const T=tourRec();out();if(!played)return 'back';require('src/solo.js').soloFinish(s,T.earned-e0,Object.values(T.wins).reduce((a,b)=>a+b,0),`Season ${T.season}, stop ${T.event+1} of ${EVENTS.length} · ${MN.usd(T.earned-e0)} won today · ${MN.usd(T.money)} in the bank`,T.earned>e0);return 'done';}}
 async function playEvent(E){const T=tourRec(),try0=T.rounds;set={mode:'tour',course:E.course,holes:E.holes,start:E.start};menu.close();await loadCourse(E.course);if(!s.alive)return;
  const pars=course.holes.slice(E.start,E.start+E.holes).map(h=>h.par),mineId=s.players[0].character;alone=!E.final;rival=E.final||null;names[1]=rival?MN.shortName(rival):names0[1];
  ev={E,final:E.final,F:TR.simField(E,pars,T.season,try0,[mineId]),me:[],thru:0,rows:null};ev.rows=TR.board(ev.F,[],0);for(const p of PL){p.cards=[];p.total=0;p.gsp=0;}
  for(let k=0;k<E.holes;k++){await playHole(E.start+k,k,E.holes);if(!s.alive)return;}
  const rows=TR.board(ev.F,ev.me,E.holes),me0=rows.find(r=>r.me),place=me0.place,cash=TR.pay(E,T.season,place),won=place===1,next=place<=E.need;let join=null,title=false;
  T.money+=cash;T.earned+=cash;T.rounds++;if(won){T.wins[E.id]=(T.wins[E.id]||0)+1;try{const pool=new Set(require('src/rewards.js').gameRecruitPool(s.game,prof(),s.players[0]).map(q=>q.id));join=E.prize.find(id=>pool.has(id)&&!(s.gameRecruits?.[0]||[]).includes(id))||null;if(join){s.gameRecruits=s.gameRecruits||[[],[]];s.gameRecruits[0].push(join);}}catch{}}
  if(next){if(E.final){T.titles++;T.season++;T.event=0;title=true;}else T.event=Math.min(EVENTS.length-1,T.event+1);}
  saveTour();require('src/solo.js').soloProgress(s,T.earned,Object.values(T.wins).reduce((a,b)=>a+b,0),`${MN.usd(T.earned)} career winnings`);
  scene?.dispose();scene=null;hole=null;alone=true;if(won||next)sfx.cheer();else sfx.ooh();mode='pick';await menu.open('results',{ev:E,rows,place,won,cash,next,join,title});ev=null;rival=null;names[1]=names0[1];}
 // ---- the shooting games: closest to the pin, long drive, the range
 const TARGETS=[[0,62,9,100],[-20,95,8,150],[22,128,8,200],[-8,168,9,300],[16,212,10,400]];
 async function special(kind){const R=C.rng(String(s.seed||1)+':'+kind+':'+set.course),K=C.THEMES[course.theme].len||1,n=board||set.short?{pin:3,drive:2,range:5}[kind]:{pin:5,drive:4,range:10}[kind];spec={kind,k:0,n,tot:[0,0],best:[0,0],log:[[],[]],combo:[0,0],marks:[],K,rings:[],lines:[]};
  if(kind!=='pin'){hole=C.rangeHole(set.course,kind==='drive'?430:320,kind==='drive'?19:36);hole.wind=C.windFor(course.theme,String(s.seed||1)+kind,1);if(kind==='range')hole.wind={x:0,z:0,mph:0,a:0};
   const L0=hole.pts[1].z;hole.marks=[{k:(C.THEMES[course.theme].marks||['grandstand'])[0],x:0,z:L0+48,y:hole.height(0,L0+48)}];
   if(kind==='drive')for(let y=150;y<=(K>1?750:450);y+=50)spec.lines.push({z:y*YD,x0:-19,x1:19,col:[255,255,255,y%100?120:210],w:y%100?.22:.45,yd:y});
   else for(const [tx,tz,r,pts] of TARGETS){const z=tz*YD*K,q=r*(K>1?1.35:1);spec.rings.push({x:tx,z,r:q,r0:q*.62,col:[230,40,50,190],pts},{x:tx,z,r:q*.62,r0:q*.24,col:[255,255,255,190],pts,in:1},{x:tx,z,r:q*.24,r0:0,col:[255,210,40,230],pts,in:2});}
   await buildScene(kind==='drive'?'WALKING TO THE LONG DRIVE TEE…':'WALKING TO THE RANGE…');if(!s.alive)return;}
  song(SONGS[course.theme]?course.theme:'club',.42);const order=[...course.holes.keys()].sort(()=>R()-.5),DD=[95,140,70,175,115].map((v,i)=>i===0?v:v+(R()-.5)*16);
  for(let k=0;k<n;k++){spec.k=k;spec.marks=[];
   if(kind==='pin'){holeIdx=order[k%order.length];hole=course.holes[holeIdx];hole.wind=C.windFor(course.theme,String(s.seed||1)+':pin',k+1);const D=DD[k%5]*YD*K;let lo=0,hi=hole.pts.reduce((a,q,j)=>j?a+Math.hypot(q.x-hole.pts[j-1].x,q.z-hole.pts[j-1].z):0,0),sp=null;for(let j=0;j<26;j++){const m=(lo+hi)/2;sp=CPU.along(hole,0,0,m);if(Math.hypot(sp.x-hole.cup.x,sp.z-hole.cup.z)>D)lo=m;else hi=m;}spec.spot=sp;await buildScene(`SHOT ${k+1} OF ${n}…`);if(!s.alive)return;}
   else spec.spot={x:0,z:0};
   for(const i of k%2?[1,0]:[0,1]){if(!s.alive)return;for(const p of PL){p.ball={...spec.spot};p.done=p.i!==i;p.strokes=0;p.lie=kind==='pin'?'fair':'tee';}await takeShot(i);}}
  mode='card';card={t:0,spec:true};await waitFor(()=>card.t>9||card.tap);card=null;if(!s.alive)return;
  const nm={pin:'Closest to the Pin',drive:'Long Drive',range:'Range Rampage'}[kind],v=kind==='drive'?spec.best:spec.tot,un=kind==='drive'?' yds':' pts';const sc=v.map(q=>Math.max(1,Math.round(q)));if(sc[0]===sc[1]&&spec.tot[0]!==spec.tot[1])sc[spec.tot[0]>spec.tot[1]?0:1]++;try{const T=tourRec();for(const i of [0,1])if(mine(i)&&!net&&v[i]>(T.best[kind]||0))T.best[kind]=Math.round(v[i]);saveTour();}catch{}
  s.finish(sc,`${nm} at ${course.name}: ${names[0]} ${Math.round(v[0])}${un} · ${names[1]} ${Math.round(v[1])}${un}`);}
 // where the range cart is `t` seconds after a hit that found it at phase ph
 const cartAt=(ph,t)=>({x:27*Math.sin(ph+t*.42),z:150*YD*(spec?spec.K:1),dir:Math.cos(ph+t*.42)>0?1:-1});let cartPh=0;
 function specScore(i,p,shot,club){void club;const k=spec.kind,r=shot.result,lg=spec.log[i];
  if(k==='pin'){const bad=r.why==='water'||r.why==='ob',ft=bad?999:Math.hypot(r.x-hole.cup.x,r.z-hole.cup.z)/FT,pts=r.why==='holed'?1000:bad?0:Math.max(0,Math.round(500-ft*5+(r.lie==='green'?50:0)));lg.push(r.why==='holed'?'IN':bad?'✗':ft<10?ft.toFixed(1)+"'":Math.round(ft)+"'");spec.tot[i]+=pts;if(!bad)spec.marks.push({x:r.x,z:r.z,r:.5,r0:.32,col:i?[120,170,255,230]:[255,120,110,230]});if(ft<15)sfx.cheer();
   return {t:2.6,big:r.why==='holed'?'IN THE HOLE!':bad?(r.why==='water'?'IN THE WATER':'OUT OF BOUNDS'):ft<10?`${Math.floor(ft)} FT ${Math.round(ft%1*12)} IN`:`${Math.round(ft)} FEET`,small:`${names[i]} · +${pts} points`,good:ft<30,star:pts>=400?pts:0};}
  if(k==='drive'){const y=Math.round((r.z)/YD),inn=Math.abs(r.x)<=19.2&&r.why!=='ob'&&y>0,v=inn?y:0;lg.push(inn?String(y):'OUT');spec.tot[i]+=v;const rec=v>spec.best[i];spec.best[i]=Math.max(spec.best[i],v);if(inn)spec.marks.push({x:r.x,z:r.z,r:1.4,r0:.9,col:i?[120,170,255,230]:[255,120,110,230]});if(inn&&rec)sfx.cheer();else if(!inn)sfx.ooh();
   return {t:2.4,big:inn?`${y} YARDS`:'OUT OF THE GRID',small:inn?rec?`${names[i]} · best so far`:`${names[i]} · best is ${spec.best[i]}`:`${names[i]} · that one doesn't count`,good:inn};}
  // the range: the cart first, then the rings, by where it came down
  const la=shot.landAt||{x:r?r.x:0,z:r?r.z:0,t:0};let pts=0,big='MISSED EVERYTHING',cart=false;for(const q of shot.path){if((q[3]||0)<.6)continue;const c0=cartAt(shot.ph||0,q[3]||0);if(q[1]-hole.height(q[0],q[2])<3&&Math.hypot(q[0]-c0.x,q[2]-c0.z)<3.6*(spec.K>1?1.3:1)){cart=true;break;}}
  if(cart){pts=500;big='YOU HIT THE CART!';sfx.crack(true);}else for(const q of spec.rings)if(Math.hypot(la.x-q.x,la.z-q.z)<=q.r){const v=q.pts*(q.in===2?3:q.in?1.5:1);if(v>pts){pts=v;big=q.in===2?'BULLSEYE!':q.in?'GOOD ONE!':'ON THE TARGET';}}
  spec.combo[i]=pts?spec.combo[i]+1:0;const m=Math.min(5,Math.max(1,spec.combo[i]));pts*=m;lg.push(pts?String(pts):'–');spec.tot[i]+=pts;if(pts)sfx.cheer();else sfx.ooh();return {t:1.7,big,small:`${names[i]} · ${pts?'+'+pts:'0'}${m>1?` · ${m} IN A ROW x${m}`:''}`,good:!!pts};}
 function specPlan(i,rnd,skill){const g=()=>(rnd()+rnd()+rnd()-1.5)*2,k=1-skill;
  if(spec.kind==='drive')return {club:clubsFor('tee',i)[0],yaw:g()*.03*k,power:Math.min(1.02,.93+.07*skill+g()*.04*k),curve:g()*.4*k};
  const q=spec.rings.filter(r=>r.in===2)[Math.floor(rnd()*5)%5],D=Math.hypot(q.x,q.z),L=clubsFor('tee',i).filter(c=>c.kind!=='putter'),y0=CPU.yawTo(0,0,q.x,q.z),carry=(c,pw)=>{const S=P.makeShot(hole,{x:0,y:hole.height(0,0),z:0,yaw:y0,power:pw},c,'tee');let n=0;while(!S.landAt&&!S.done&&n++<9000)S.step();return S.landAt?Math.hypot(S.landAt.x,S.landAt.z):0;};
  let club=L[0];for(const c of L)if(P.clubDistance(c,1,'tee',hole.env).carry>=D*1.01)club=c;let lo=.35,hi=1.05;for(let k2=0;k2<8;k2++){const m=(lo+hi)/2;if(carry(club,m)<D)lo=m;else hi=m;}return {club,yaw:y0+g()*(.012+.07*k),power:Math.max(.1,(lo+hi)/2*(1+g()*(.015+.08*k))),curve:g()*.25*k};}
 const waitFor=f=>new Promise(r=>{const go=()=>{if(!s.alive||f())return r();setTimeout(go,40);};go();});
 // ---- one shot
 // the caddie's club and line for a ball: the hole, or a lay-up spot along the fairway
 function initAim(p){const putt=p.lie==='green'||p.lie==='fringe'&&dToCup(p)<16;
  const list=clubsFor(p.lie);const sug=putt?P.CLUBS.find(q=>q.kind==='putter'):CPU.suggestClub(dToCup(p),p.lie,hole.env);clubI=Math.max(0,list.findIndex(q=>q.id===sug.id));
  if(spec&&spec.kind!=='pin'){yaw=0;clubI=0;if(spec.kind==='range'){const q=spec.rings.filter(o=>o.in===2)[spec.k%5];clubI=Math.max(0,list.findIndex(c=>c.id===CPU.suggestClub(Math.hypot(q.x,q.z),'tee',hole.env).id));yaw=CPU.yawTo(0,0,q.x,q.z);}return {putt:false,list,D:hole.pts[1].z};}
  const reach=P.clubDistance(list[clubI],1,p.lie,hole.env).total*(P.LIES[p.lie]?.next||1),D=dToCup(p);
  const tgt=putt||D<reach*1.05?hole.cup:CPU.along(hole,p.ball.x,p.ball.z,Math.min(reach*.95,D-40));yaw=CPU.yawTo(p.ball.x,p.ball.z,tgt.x,tgt.z);return {putt,list,D};}
 async function takeShot(i){cur=i;const p=PL[i];const {putt,list,D}=initAim(p);
  swing=mine(i)?TB.newSwing():null;tbGoal=0;tbHold=null;comboTag=null;spinOn=false;shot=null;trail=[];followT=-1;swingFrame=0;banner={t:1.4,big:`${names[i].toUpperCase()}`,small:spec&&spec.kind!=='pin'?`${spec.kind==='drive'?'DRIVE':'BALL'} ${spec.k+1} OF ${spec.n}`:`${spec?`SHOT ${spec.k+1} OF ${spec.n} · `:''}${lieName(p.lie)} · ${putt?Math.round(D/FT)+' FT':Math.round(D/YD)+' YDS'} TO THE PIN`};
  mode='aim';
  let sh=null;
  if(mine(i)&&!(net&&false)){sh=await new Promise(res=>{onImpact=res;});}
  else if(cpu&&i===1)sh=await cpuShot(p);
  else sh=await remoteShot(p);
  if(!sh||!s.alive)return;
  // fly it
  const club=clubsFor(p.lie).find(q=>q.id===sh.c)||P.CLUBS.find(q=>q.id===sh.c)||list[clubI],gT=gearOn(i);
  const shotIn={x:p.ball.x,y:hole.height(p.ball.x,p.ball.z),z:p.ball.z,yaw:sh.yaw,power:sh.power,curve:TR.curveWith(gT,sh.curve),bite:gT?TR.gearK(gT,'wedges'):0,spin:sh.spin?1:0,eng:sh.eng||[]};
  shot=P.makeShot(hole,shotIn,club,p.lie);shot.club=club;shot.owner=i;shot.live=mine(i)&&!sh.replay;shot.ph=sh.ph||0;trail=[[shotIn.x,shotIn.y+.05,shotIn.z]];
  if(club.kind==='putter')sfx.putt();else{sfx.whoosh(1);sfx.crack(club.kind!=='wood');}vibrate(12);
  followT=0;mode='flight';aftT=0;landCam=null;axis=dirOf(yaw);if(!shot.live)predict(shotIn,club,p.lie);else shot.again=()=>predict({...shotIn,eng:shot.engLog.slice()},club,p.lie);
  if(spec&&spec.kind==='range')await waitFor(()=>shot.done&&shot.endT>.5||shot.landAt&&shot.t>shot.landAt.t+.8);else await waitFor(()=>shot.done&&shot.endT>1.4);if(!s.alive||!shot||!shot.result&&!(spec&&spec.kind==='range'))return;
  if(spec){result=specScore(i,p,shot,club);p.done=true;mode='result';await waitFor(()=>result.t<=0||result.tap);result=null;shot=null;trail=[];return;}
  // settle
  const before={ball:p.ball,lie:p.lie,strokes:p.strokes},st=RU.settle(hole,before,shot.result,shot);
  p.strokes=st.strokes;if(st.ball)p.ball=st.ball;if(st.lie)p.lie=st.lie;if(st.holed||st.picked)p.done=true;
  const r=shot.result,yds=Math.round(r.total/YD);
  if(st.holed){const nm=RU.scoreName(p.strokes,hole.par);result={t:2.6,big:nm,small:`${names[i]} · ${p.strokes} STROKE${p.strokes>1?'S':''}`,good:p.strokes<=hole.par};sfx.cup();if(p.strokes<=hole.par)sfx.cheer();}
  else if(st.note==='WATER'){result={t:2.2,big:'WATER',small:'+1 stroke · drop'};}
  else if(st.note==='OUT OF BOUNDS'){result={t:2.2,big:'OUT OF BOUNDS',small:'+1 stroke · play it again'};sfx.ooh();}
  else if(st.picked){result={t:2.2,big:'PICKED UP',small:`${names[i]} takes ${p.strokes}`};}
  else{const left=dToCup(p);result={t:1.8,big:lieName(p.lie),small:club.kind==='putter'?`${Math.round(left/FT)} FT LEFT`:`${yds} YDS · ${left<20?Math.round(left/FT)+' FT':Math.round(left/YD)+' YDS'} TO GO`};}
  {const n=niceShot(p,before,st,r,club);if(n){p.gsp+=n.pts;if(!st.holed||n.big2){if(st.holed)result.big=n.big2+' '+result.big;else{result.small=`${result.big==='GREEN'?'':result.big+' · '}${result.small}`;result.big=n.big;}}result.star=n.pts;result.good=true;result.t+=.6;sfx.cheer();}
   const [ax,az]=[Math.sin(shotIn.yaw),Math.cos(shotIn.yaw)],bend=-(r.x-shotIn.x)*az+(r.z-shotIn.z)*ax,by=Math.round(Math.abs(bend)/YD);if(club.kind!=='putter'&&by>=8&&Math.abs(sh.curve)>.15&&!shot.hitTree)result.small+=` · BENT ${by} YDS ${bend>0?'RIGHT':'LEFT'}`;}
  mode='result';await waitFor(()=>result.t<=0||result.tap);result=null;shot=null;trail=[];}
 let onImpact=null,landCam=null,axis=[0,1];
 // where will it land? (the same maths run ahead) -> a second camera waits there: behind the green looking back when it is coming
 // at the pin, else past the landing spot; the first spot with a clear view of the landing wins
 function predict(shotIn,club,lie){if(club.kind==='putter')return;const S=P.makeShot(hole,shotIn,club,lie);S.run(45);const L0=S.landAt||(S.result&&{x:S.result.x,z:S.result.z,t:S.result.t});if(!L0||S.carry<70)return;
  const near=Math.hypot(L0.x-hole.cup.x,L0.z-hole.cup.z)<45,[ax,az]=axis,ground=hole.height(L0.x,L0.z);let best=null;
  for(const [f,sd,up] of near?[[17,6,3.6],[17,-6,3.6],[14,13,4.5],[14,-13,4.5],[24,0,7],[-16,9,5]]:[[20,9,4.5],[20,-9,4.5],[-18,10,6],[-18,-10,6],[30,0,9]]){const ex=L0.x+ax*f-az*sd,ez=L0.z+az*f+ax*sd,ey=Math.max(hole.height(ex,ez),ground)+up;
   const mx=(ex+L0.x)/2,mz=(ez+L0.z)/2;if(hole.trees.some(q=>Math.hypot(q.x-ex,q.z-ez)<q.cr+3.5||Math.hypot(q.x-mx,q.z-mz)<q.cr+1.5))continue;best={eye:[ex,ey,ez]};break;}
  if(best)landCam={...best,x:L0.x,z:L0.z,t:Math.max(.6,L0.t-(near?2.1:1.5)),near,on:false};}
 // Great Shot points: the cabinet's pat on the back (they break a tied round)
 function niceShot(p,before,st,r,club){const ft=Math.round(dToCup(p)/FT),yd=Math.round(r.total/YD),was=Math.round(Math.hypot(hole.cup.x-before.ball.x,hole.cup.z-before.ball.z)/FT),putt=club.kind==='putter';
  if(st.holed){if(shot.slam)return {pts:200,big2:'SLAM DUNK!'};if(shot.pin)return {pts:150,big2:'OFF THE STICK!'};if(!putt)return {pts:125,big2:'HOLED OUT!'};if(was>=30)return {pts:Math.min(120,was*2),big2:`${was} FOOTER!`};return null;}
  if(st.note||st.picked)return null;if(shot.pin)return {pts:60,big:'HIT THE STICK!'};
  if(!putt&&p.lie==='green'&&was>90){if(ft<=6)return {pts:80,big:'STUCK IT!'};if(ft<=15)return {pts:40,big:'DIALED IN'};}
  if(club.id==='dr'&&yd>=290&&(p.lie==='fair'||p.lie==='green'))return {pts:Math.min(90,yd-250),big:'BOMB!'};
  return null;}
 // CPU: think, turn to the line, swing on the trackball
 async function cpuShot(p){await new Promise(r=>setTimeout(r,350));
  const sk=rival?.92:.4+.55*cpuSkill(s);const pl=spec&&spec.kind!=='pin'?specPlan(1,s.random,sk):p.lie==='green'||p.lie==='fringe'&&dToCup(p)<16?CPU.planPutt(hole,p.ball,p.lie,sk,s.random):CPU.plan(hole,p.ball,p.lie,{skill:sk,rand:s.random});
  const list=clubsFor(p.lie);clubI=Math.max(0,list.findIndex(q=>q.id===pl.club.id));const y0=yaw,dy=pl.yaw-y0;
  for(let k=1;k<=20;k++){yaw=y0+dy*k/20;await new Promise(r=>setTimeout(r,30));}
  const pts=TB.strokeFor(pl.power,pl.curve),t0=performance.now();
  await new Promise(res=>{const go=()=>{if(!s.alive)return res();const tt=(performance.now()-t0)/1000*.9;const q=pts.find(q=>q.t>=tt)||pts[pts.length-1];ballM=TB.rollRot(ballM,q.x-(go.px||0),q.y-(go.py||0));go.px=q.x;go.py=q.y;const back=Math.max(0,q.y);swingFrame=q.t<pts[12].t?Math.min(3,Math.round(back/1.1*3)):3;if(tt>=pts[pts.length-1].t)return res();setTimeout(go,16);};go();});
  return {c:pl.club.id,yaw:r4(pl.yaw),power:r4(pl.power),curve:r4(pl.curve),eng:[],ph:r4(cartPh)};}
 // the other phone: aim stream, then the shot at impact, its aftertouch, and the go
 async function remoteShot(p){let sh=null;const eng=[];
  for(;;){const m=await net.next();if(!m||!s.alive)return null;
   if(m.am){yaw=+m.am[0]||yaw;clubI=+m.am[1]||0;swingFrame=+m.am[2]||0;}
   else if(m.sh){sh=m.sh;}
   else if(m.en&&sh)eng.push(m.en);
   else if(m.ef&&sh){return {...sh,eng};}}}
 // ---- input: aim drag on the course, the trackball, the buttons
 const ptrs=new Map();let aimDrag=null,lastAimSend=0;
 // the trackball: small in the corner; tap it on your turn and it comes up big in the middle of the cabinet panel
 const nowS=()=>performance.now()/1000,evT=ev=>Math.min(nowS(),(ev.timeStamp||performance.now())/1000);
 const tbView=()=>{const k=easeIO(clamp(tbOpen,0,1));return {k,x:L.tbX+(L.bigX-L.tbX)*k,y:L.tbY+(L.bigY-L.tbY)*k,r:L.tbR+(L.bigR-L.tbR)*k};};
 const canSwing=()=>mode==='aim'&&mine(cur)&&!!onImpact&&!autopilot;
 function openTB(){if(!canSwing())return;tbGoal=1;if(!swing||swing.state==='done')swing=TB.newSwing();TB.recentre(swing,{x:tball.x,y:tball.y,t:nowS()});sfx.tick();}
 function closeTB(){tbGoal=0;if(tbHold){TB.release(tball,nowS());tbHold=null;}if(swing&&swing.state!=='done')TB.recentre(swing,{x:tball.x,y:tball.y,t:nowS()});}
 const inBox=(pt,b)=>b&&pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h;
 function grabBall(ev,pt,after){tbHold={id:ev.pointerId,after,t0:nowS()};TB.grab(tball,{x:pt.x/L.bigR,y:pt.y/L.bigR,t:evT(ev)});if(after)aftAcc={dx:0,dy:0,t:nowS()};s.capture?.(ev);}
 // feed the swing reader with where the BALL is (it may still be rolling after you let go)
 function feedSwing(){feedSwingAt(nowS());}
 function feedSwingAt(tt){if(!swing||swing.state==='done'||!canSwing()||tbOpen<.5)return;const e=TB.feed(swing,{x:tball.x,y:tball.y,t:Math.max(tt,(swing.pts.length?swing.pts[swing.pts.length-1].t:0))});
  const S=swing;swingFrame=S.state==='back'?Math.min(3,1+Math.floor(S.back/1.1*2.2)):S.state==='forward'?4:0;
  if(net&&performance.now()-lastAimSend>120){lastAimSend=performance.now();net.send({am:[r4(yaw),clubI,swingFrame]});}
  if(e==='club+'||e==='club-'){club(e==='club+'?1:-1);clubFlash={id:e,t:nowS()};return;}
  if(e==='impact'){const im=S.impact,putt=clubOf().kind==='putter',sh=TB.toShot(im,{putt});
   const out={c:clubOf().id,yaw:r4(yaw+(sh.push||0)),power:r4(clamp(sh.power,.02,1.25)),curve:r4(sh.curve||0),spin:spinOn?1:0,ph:r4(cartPh)};
   comboTag={combo:sh.combo,name:putt?'PUTT':sh.name,over:sh.over,pw:Math.round(sh.power*100),t:2.4};tbGoal=0;
   if(tbHold){tbHold.after=true;tbHold.t0=nowS();aftAcc={dx:0,dy:0,t:nowS()};}
   if(net)net.send({sh:out});const f=onImpact;onImpact=null;f?.(out);}}
 s.on(c,'pointerdown',ev=>{if(s.paused)return;const pt=s.pointer(ev);ev.preventDefault();
  if(mode==='pick'){menu?.tap(pt.x,pt.y);return;}
  if(mode==='fly'){flyU=Math.max(flyU,.999);return;}
  if(mode==='result'&&result){if(result.t<1.4)result.tap=true;return;}
  if(mode==='card'&&card){if(card.t>.8)card.tap=true;return;}
  // the big panel is up: ball, club arrows, backspin, close
  if(canSwing()&&tbGoal===1){const v=tbView(),G=A.panelGeom(v.x,v.y,v.r);
   if(Math.hypot(pt.x-v.x,pt.y-v.y)<v.r*1.25){grabBall(ev,pt,false);return;}
   if(inBox(pt,G.close)){closeTB();return;}
   if(inBox(pt,G.spin)){spinOn=!spinOn;sfx.tick();return;}
   for(const a of G.arrows)if(a.id.startsWith('club')&&Math.hypot(pt.x-a.x,pt.y-a.y)<a.s*1.1){club(a.id==='club+'?1:-1);clubFlash={id:a.id,t:nowS()};return;}
   if(!inBox(pt,G.box)&&!inBox(pt,L.chart)&&(!swing||swing.state==='address'))closeTB();
   return;}
  for(const b of hudBtns)if(pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h){if(mode==='aim'&&mine(cur))b.act();return;}
  if(mode==='aim'&&mine(cur)){
   if(Math.hypot(pt.x-L.tbX,pt.y-L.tbY)<L.tbR*1.6){openTB();return;}
   // tap the hole map = aim there
   if(pt.x>=L.mapX&&pt.x<=L.mapX+L.mapW&&pt.y>=L.mapY&&pt.y<=L.mapY+L.mapH&&mapC){const m=mapToWorld(pt.x,pt.y);if(m){yaw=CPU.yawTo(PL[cur].ball.x,PL[cur].ball.z,m.x,m.z);sendAim();}return;}
   aimDrag={id:ev.pointerId,x:pt.x};s.capture?.(ev);return;}
  // aftertouch: any touch while your ball is in the air (first second)
  if(mode==='flight'&&shot&&shot.live&&aftT<ENG_WINDOW){grabBall(ev,pt,true);}});
 s.on(c,'pointermove',ev=>{const pt=s.pointer(ev);
  if(aimDrag&&ev.pointerId===aimDrag.id&&mode==='aim'){const putt=clubOf().kind==='putter';yaw-=(pt.x-aimDrag.x)*(putt?.0012:.0028);aimDrag.x=pt.x;sendAim();return;}
  if(tbHold&&ev.pointerId===tbHold.id){const [dx,dy]=TB.drag(tball,{x:pt.x/L.bigR,y:pt.y/L.bigR,t:evT(ev)});feedSwingAt(evT(ev));ballM=TB.rollRot(ballM,dx,dy);
   if(!tbHold.after)return;
   // aftertouch from the hand on the ball (the swing's own follow-through doesn't count for the first .15 s)
   if(mode==='flight'&&shot&&shot.live&&shot.phase==='air'&&aftT<ENG_WINDOW&&nowS()-tbHold.t0>.15&&aftAcc){aftAcc.dx+=dx;aftAcc.dy+=dy;
    if(nowS()-aftAcc.t>.07){const [spin,side]=TB.english(aftAcc.dx,aftAcc.dy);aftAcc={dx:0,dy:0,t:nowS()};
     if(Math.abs(spin)+Math.abs(side)>.01){const evn=shot.english(spin,side);if(net&&evn)net.send({en:evn});}}}}});
 const up=ev=>{if(aimDrag&&ev.pointerId===aimDrag.id)aimDrag=null;if(tbHold&&ev.pointerId===tbHold.id){TB.release(tball,evT(ev));tbHold=null;}s.release?.(ev);};
 s.on(c,'pointerup',up);s.on(c,'pointercancel',up);
 s.on(window,'keydown',ev=>{if(mode!=='aim'||!mine(cur))return;const k=ev.key;if(k==='ArrowLeft'){yaw+=.02;sendAim();}else if(k==='ArrowRight'){yaw-=.02;sendAim();}else if(k==='ArrowUp')club(-1);else if(k==='ArrowDown')club(1);else if(k===' '){ev.preventDefault();botSwing(.95,0);}});
 function sendAim(){if(net&&performance.now()-lastAimSend>100){lastAimSend=performance.now();net.send({am:[r4(yaw),clubI,swingFrame]});}}
 const clubOf=()=>{const l=clubsFor(PL[cur].lie);return l[clamp(clubI,0,l.length-1)];};
 function club(d){const l=clubsFor(PL[cur].lie);clubI=clamp(clubI+d,0,l.length-1);sfx.tick();sendAim();}
 // autopilot / keyboard swing: a straight stroke at a power (tests, the online bot)
 function botSwing(power,curve){if(mode!=='aim'||!onImpact)return;const out={c:clubOf().id,yaw:r4(yaw),power:r4(power),curve:r4(curve),ph:r4(cartPh)};if(net)net.send({sh:out});const f=onImpact;onImpact=null;f(out);}
 function mapToWorld(px,py){if(!mapC)return null;const xs=hole.pts.map(p=>p.x),zs=hole.pts.map(p=>p.z),x0=Math.min(...xs)-45,x1=Math.max(...xs)+45,z0=-25,z1=Math.max(...zs)+25,Wm=L.mapW,Hm=L.mapH,k=Math.min(Wm/(x1-x0),Hm/(z1-z0)),ox=(Wm-(x1-x0)*k)/2,oy=(Hm-(z1-z0)*k)/2;
  return {x:x1-(px-L.mapX-ox)/k,z:z1-(py-L.mapY-oy)/k};}
 // ---- frame
 s.frame(dt=>{autoRes(dt);dt=Math.min(dt,.05)*fastK;t+=dt;frameNo++;layout();if(s.paused){draw(0);return;}
  if(turbo){if(mode==='fly')flyU=1;if(shot&&!shot.done&&mode==='flight'){shot.run(60);shot.endT=9;shot.events.length=0;}if(result&&mode==='result')result.tap=true;}
  if(banner){banner.t-=dt;if(banner.t<=0)banner=null;}
  if(mode==='fly'){flyU=Math.min(1,flyU+dt/3.8);}
  if(result)result.t-=dt;if(card)card.t+=dt;
  if(spec&&spec.kind==='range'&&!(shot&&mode!=='aim'))cartPh=(cartPh+dt*.42)%6.283185;
  if(shot){if(!shot.done)shot.advance(dt*(mode==='flight'&&shot.phase==='air'&&hole&&hole.env?C.THEMES[course.theme].rate||1:1));else shot.endT=(shot.endT||0)+(turbo?9:dt);const b=shot.b;if(!shot.done&&frameNo%2===0){trail.push([b.x,b.y+.05,b.z]);if(trail.length>600)trail.splice(1,2);}
   if(shot.live&&mode==='flight'){aftT+=dt;if(aftT>=ENG_WINDOW&&!shot.efSent){shot.efSent=true;shot.again?.();aftAcc=null;if(net)net.send({ef:1});}}
   for(const e of shot.events.splice(0))sfxEvent(e);}
  if(followT>=0)followT+=dt;
  {const rd=Math.min(.05,dt/fastK),[dx,dy]=TB.step(tball,rd,nowS());if(dx||dy)ballM=TB.rollRot(ballM,dx,dy);
   tbOpen+=(tbGoal-tbOpen)*Math.min(1,rd*9);if(Math.abs(tbGoal-tbOpen)<.01)tbOpen=tbGoal;if(!canSwing()&&tbGoal&&!comboTag)tbGoal=0;
   if(canSwing()&&tbGoal)feedSwing();
   if(swing&&(swing.state==='back'||swing.state==='forward')&&!TB.spinning(tball)&&nowS()-tball.moveT>4.5){TB.recentre(swing,{x:tball.x,y:tball.y,t:nowS()});swingFrame=0;banner={t:1.1,big:'SWING RESET',small:'Roll back, then forward'};}
   if(comboTag){comboTag.t-=rd;if(comboTag.t<=0)comboTag=null;}}
  birdT-=dt;if(birdT<=0){birdT=3+Math.random()*6;if(course&&!['desert','moon','snow'].includes(course.theme))sfx.bird();else if(course&&course.theme==='snow')noise(1.6,{vol:.02,freq:420,q:.6});}
  if(autopilot&&mode==='aim'&&mine(cur)&&onImpact){const p=PL[cur],putt=clubOf().kind==='putter';const pl=spec&&spec.kind!=='pin'?specPlan(cur,Math.random,.7):putt?CPU.planPutt(hole,p.ball,p.lie,.7,Math.random):CPU.plan(hole,p.ball,p.lie,{skill:.7,rand:Math.random});
   const l=clubsFor(p.lie);clubI=Math.max(0,l.findIndex(q=>q.id===pl.club.id));yaw=pl.yaw;botSwing(pl.power,pl.curve);}
  draw(dt);});
 function sfxEvent(e){if(e.k==='tree'||e.k==='trunk')sfx.tree();else if(e.k==='bounce'){if(e.lie==='sand')sfx.sand();else if(e.lie==='water')sfx.splash();else if(e.v>3)sfx.thud();}else if(e.k==='lip')sfx.ooh();else if(e.k==='pin')sfx.pin();}
 // ---- cameras
 function camFor(){const p=PL[cur]||PL[0];
  if(mode==='fly'&&hole){const pts=hole.pts,len=pts.reduce((s,q,k)=>k?s+Math.hypot(q.x-pts[k-1].x,q.z-pts[k-1].z):0,0),u=easeIO(flyU);
   const at=d=>{let acc=0;for(let k=0;k+1<pts.length;k++){const a=pts[k],b=pts[k+1],l=Math.hypot(b.x-a.x,b.z-a.z);if(acc+l>=d||k===pts.length-2){const f=clamp((d-acc)/l,0,1);return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l};}acc+=l;}return {x:0,z:0,dx:0,dz:1};};
   const q=at(u*len*.92),f=at(Math.min(len,u*len*.92+60)),hgt=hole.height(q.x,q.z);return {eye:[q.x-q.dx*30,hgt+30-u*14,q.z-q.dz*30],tgt:[f.x,hole.height(f.x,f.z)+2,f.z],fov:55};}
  if(mode==='card'&&spec&&spec.kind!=='pin'){const zz=hole.pts[1].z,h0=hole.height(0,zz*.4);return {eye:[Math.sin(t*.2)*14,h0+22,zz*.12],tgt:[0,h0,zz*.62],fov:50};}
  if(mode==='card'&&hole){const g=hole.green,q=hole.pts[hole.pts.length-2],a=Math.atan2(q.x-g.x,q.z-g.z)+Math.sin(t*.22)*.95,h0=hole.height(g.x,g.z);return {eye:[g.x+Math.sin(a)*46,h0+19,g.z+Math.cos(a)*46],tgt:[g.x,h0,g.z],fov:48};}
  if(mode==='card'||mode==='pick'||mode==='waitpick'){const g=hole?hole.green:{x:0,z:60};const a=t*.15;return {eye:[g.x+Math.sin(a)*60,(hole?hole.height(g.x,g.z):0)+25,g.z+Math.cos(a)*60],tgt:[g.x,hole?hole.height(g.x,g.z):0,g.z],fov:48};}
  if((mode==='flight'||mode==='result')&&shot){const b=shot.b,vx=b.vx,vz=b.vz,v=Math.hypot(vx,vz),st=shot.start||{x:b.x,z:b.z},d0=Math.hypot(b.x-st.x,b.z-st.z),putt=shot.club.kind==='putter';
   const gy=hole.height(b.x,b.z);
   if(!putt){const by=Math.max(gy,b.y);if(landCam&&!landCam.on&&shot.t>=landCam.t){landCam.on=true;cutCam=true;}
    if(landCam&&landCam.on){const e=landCam.eye,k=Math.min(.55,Math.max(0,shot.t-landCam.t-2.6)*.16),lx=e[0]+(b.x-e[0])*k,lz=e[2]+(b.z-e[2])*k;return {eye:[lx,Math.max(e[1]-(e[1]-gy)*k*.4,hole.height(lx,lz)+1.8),lz],tgt:landCam.near?[b.x*.68+hole.cup.x*.32,by*.8+.2*hole.height(hole.cup.x,hole.cup.z)+.5,b.z*.68+hole.cup.z*.32]:[b.x,by+.4,b.z],fov:52};}
    // on the AIM line behind the ball: it leaves left or right of the line and you watch it bend across
    const [ax,az]=axis,al=(b.x-st.x)*ax+(b.z-st.z)*az,lt=-(b.x-st.x)*az+(b.z-st.z)*ax,bk=clamp(9+d0*.07,9,28)+Math.abs(lt)*.75,up=clamp(2.8+d0*.035,2.8,11),ex=st.x+ax*(al-bk)-az*lt*.4,ez=st.z+az*(al-bk)+ax*lt*.4;
    return {eye:[ex,Math.max(hole.height(ex,ez)+2.2,by*.92+hole.height(ex,ez)*.08+up),ez],tgt:[st.x+ax*(al+7)-az*lt*.78,by+1,st.z+az*(al+7)+ax*lt*.78],fov:52};}
   let dx=Math.sin(yaw),dz=Math.cos(yaw);if(v>1){dx=vx/v;dz=vz/v;}const back=putt?3.2:clamp(8+d0*.06,8,22),up=putt?1.4:clamp(3+d0*.03,3,10);
   return {eye:[b.x-dx*back,Math.max(gy,b.y)+up,b.z-dz*back],tgt:[b.x+dx*4,Math.max(gy,b.y)+(putt?0:1),b.z+dz*4],fov:putt?46:52};}
  // aim
  const putt=clubOf().kind==='putter',[dx,dz]=dirOf(yaw),bx=p.ball.x,bz=p.ball.z,by=hole.height(bx,bz);
  if(putt){const d=Math.min(dToCup(p),30),back=2.6+d*.12;return {eye:[bx-dx*back,by+1.2+d*.06,bz-dz*back],tgt:[bx+dx*Math.max(3,d),by-.2,bz+dz*Math.max(3,d)],fov:48};}
  if(spec&&spec.kind!=='pin'){const R=spec.kind==='range',ax=bx+dx*(R?95:120),az=bz+dz*(R?95:120);return {eye:[bx-dx*(R?11:9),by+(R?8.5:5),bz-dz*(R?11:9)],tgt:[ax,by-(R?3:1),az],fov:50};}
  const ax=bx+dx*60,az=bz+dz*60;return {eye:[bx-dx*7.5,by+2.6,bz-dz*7.5],tgt:[ax,hole.height(ax,az)+3,az],fov:52};}
 let walkTo='',cutCam=false,buildMs=0;
 const easeIO=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
 // ---- draw
 function draw(dt){const cw=hud.width,ch=hud.height;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  if(!hole||!scene){drawTitleBg();if(mode==='pick'){if(menu)menu.draw();}else if(mode==='walk'){if(course){const cc=MN.courseCard(set.course),k=Math.max(W/cc.width,H/cc.height);x.drawImage(cc,(W-cc.width*k)/2,(H-cc.height*k)/2,cc.width*k,cc.height*k);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,W,H);txt(course.name.toUpperCase(),W/2,H*.4,{size:Math.min(L.fs*2.6,W*.075),align:'center',w:'400',col:'#ffd23f',font:'"SC Bangers","SC Nunito",sans-serif'});}centerMsg(walkTo);}else if(mode==='waitpick')centerMsg('WAITING FOR '+names[0].toUpperCase()+' TO PICK A COURSE');return;}
  const want=frozen||camFor();if(!camGoal||mode==='fly'||mode==='pick'||mode==='card')camGoal=want;
  const k=Math.min(1,dt*(mode==='flight'?4:6));for(const key of ['eye','tgt'])cam[key]=cam[key].map((v,j)=>mode==='fly'||!dt||cutCam?want[key][j]:v+(want[key][j]-v)*k);cam.fov=want.fov;cutCam=false;
  const p=PL[cur]||PL[0],putt=mode==='aim'&&clubOf().kind==='putter';
  let marker=null;if(mode==='aim'){const cl=clubOf(),[dx,dz]=dirOf(yaw);if(putt){const d=dToCup(p);marker={x:p.ball.x+dx*d,z:p.ball.z+dz*d,r:.25,col:[255,255,255],from:p.ball};}
   else{const dist=P.clubDistance(cl,1,p.lie,hole.env).carry*(P.LIES[p.lie]?.next||1);marker={x:p.ball.x+dx*dist,z:p.ball.z+dz*dist,r:Math.max(2.2,dist*.03),from:p.ball};}}
  const balls=PL.filter(q=>!q.done&&!(shot&&shot.owner===q.i)).map(q=>({x:q.ball.x,y:hole.height(q.ball.x,q.ball.z),z:q.ball.z,tint:q.i===cur?[1,1,1,1]:[1,.92,.7,1]}));
  if(shot&&!(shot.done&&shot.result.why==='holed'))balls.push({x:shot.b.x,y:shot.b.y,z:shot.b.z});
  scene.draw(Math.round(W*dpr*glK),Math.round(H*dpr*glK),cam,{dt,q:glK<.62?0:1,grass:mode==='aim'?[p.ball.x+Math.sin(yaw)*4,p.ball.z+Math.cos(yaw)*4]:mode==='flight'&&landCam&&landCam.on?[landCam.x,landCam.z]:null,marker,balls,trail:mode==='flight'||mode==='result'?trail:null,path:putt?puttLine(p):null,rings:spec?[...spec.rings,...spec.marks]:null,lines:spec?spec.lines:null,grid:putt||mode!=='aim'&&shot&&shot.club.kind==='putter'});
  drawSpec();
  // the golfer, at the ball, while aiming and through the follow-through
  if(mode==='aim'||(mode==='flight'&&followT>=0&&followT<1.1&&shot&&shot.club.kind!=='putter'&&cur===shot.owner)||(mode==='flight'&&shot&&shot.club.kind==='putter'&&followT<.8))drawGolferAt(p);
  hudLayer();}
 function proj(x0,y0,z0){const r=scene.project(x0,y0,z0);const k=dpr*glK;return r?[r[0]/k,r[1]/k,r[2]]:null;}
 // the green book: where this putt goes at a good pace, the first part of it (all of it with the best putter)
 let pline=null;function puttLine(p){const D=dToCup(p),gT=gearOn(cur),k=gT?TR.gearK(gT,'putter'):.34;if(!mine(cur)||D>30)return null;const key=[p.ball.x.toFixed(2),p.ball.z.toFixed(2),yaw.toFixed(4)].join();if(pline&&pline.key===key)return pline.pts;const pw=Math.min(1.05,Math.sqrt((D+.35)/28)+.04),S=P.makeShot(hole,{x:p.ball.x,y:hole.height(p.ball.x,p.ball.z),z:p.ball.z,yaw,power:pw,curve:0},P.CLUBS[P.CLUBS.length-1],p.lie);S.run(12);const pts=[],Lm=D*k;let acc=0;for(let i=0;i<S.path.length;i++){const q=S.path[i];if(i)acc+=Math.hypot(q[0]-S.path[i-1][0],q[2]-S.path[i-1][2]);if(acc>Lm)break;pts.push([q[0],q[2]]);}pline={key,pts};return pts;}
 // the range cart and the yard signs, drawn over the 3D picture
 function drawSpec(){if(!spec||!hole||!scene)return;if(spec.kind==='drive')for(const l of spec.lines){for(const sx of [-21]){const q=proj(sx,hole.height(sx,l.z)+1.6,l.z),b=proj(sx,hole.height(sx,l.z),l.z);if(!q||!b||q[0]<-40||q[0]>W+40)continue;const sz=clamp((b[1]-q[1])*1.1,7,40);x.fillStyle='rgba(6,20,10,.8)';x.beginPath();x.roundRect(q[0]-sz*1.1,q[1]-sz*.7,sz*2.2,sz*1.3,4);x.fill();txt(String(l.yd),q[0],q[1],{size:sz*.95,align:'center',w:'900',col:'#ffe07a'});}}
  if(spec.kind==='range'){for(const r0 of spec.rings)if(r0.in===2){const q=proj(r0.x,hole.height(r0.x,r0.z)+4.2,r0.z+r0.r);if(q)txt(String(r0.pts),q[0],q[1],{size:clamp(900/Math.max(20,Math.hypot(cam.eye[0]-r0.x,cam.eye[2]-r0.z)),9,24),align:'center',w:'900',col:'#fff'});}
   const c0=shot&&mode!=='aim'?cartAt(shot.ph||0,shot.t):cartAt(cartPh,0),y0=hole.height(c0.x,c0.z),a=proj(c0.x,y0,c0.z),b=proj(c0.x,y0+2.1,c0.z);if(a&&b){const h=Math.max(10,(a[1]-b[1])*1.5),im=WA.cart();x.save();x.translate(a[0],a[1]);if(c0.dir>0)x.scale(-1,1);x.drawImage(im,-h*im.width/im.height/2,-h,h*im.width/im.height,h);x.restore();}}}
 function drawGolferAt(p){const [dx,dz]=dirOf(yaw),lx=dz,lz=-dx,putt=(shot?shot.club:clubOf()).kind==='putter',off=putt?.55:.78,gx=p.ball.x+lx*off-dx*.1,gz=p.ball.z+lz*off-dz*.1,gy=hole.height(gx,gz);
  const f=proj(gx,gy,gz),hd=proj(gx,gy+1.85,gz);if(!f||!hd)return;const h=(f[1]-hd[1])*1.12;if(h<20)return;
  let fr=putt?(followT>=0?9:8):swingFrame;if(!putt&&followT>=0)fr=followT<.12?5:followT<.45?6:7;
  const head=A.drawGolfer(x,cur,fr,f[0],f[1],h);if(rival&&cur===1){menu.face(rival,head.x,head.y,head.d*1.12,result?.good?'win':'normal');return;}try{s.sprite(x,cur,head.x,head.y,head.d,{exact:true,still:true,noBadge:true,mood:result?.good?'win':'normal'});}catch{}}
 // ---- HUD
 function panel(x0,y0,w,h,a=.62){x.fillStyle=`rgba(6,14,8,${a})`;x.beginPath();x.roundRect(x0,y0,w,h,10);x.fill();x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=1;x.stroke();}
 function txt(t0,x0,y0,{size=L.fs,col='#fff',w='800',align='left',font='"SC Nunito",sans-serif'}={}){x.font=`${w} ${size}px ${font}`;x.textAlign=align;x.textBaseline='middle';x.fillStyle=col;x.fillText(t0,x0,y0);}
 function hudLayer(){hudBtns=[];const fs=L.fs,p=PL[cur]||PL[0];if(mode==='card'&&card){x.fillStyle='rgba(2,10,6,.35)';x.fillRect(0,0,W,H);scorecard();return;}
  // top-left: hole card + scores
  const pw=Math.min(W*.46,fs*14.5),ph=fs*4.6;panel(8,L.top,pw,ph);
  const spT=spec&&{pin:'CLOSEST',drive:'LONG DRIVE',range:'RANGE'}[spec.kind];
  txt(spT||`HOLE ${holeIdx+1}`,18,L.top+fs*1,{size:fs*1.15,col:'#ffd23f',w:'900',font:'"SC Bangers","SC Nunito",sans-serif'});txt(spec?`${spec.k+1} OF ${spec.n}`:`PAR ${hole.par} · ${hole.yards} YDS`,spec?8+pw-10:18+fs*5.2,L.top+fs*1,{size:fs*.8,col:'#d8ecd8',align:spec?'right':'left'});
  if(alone&&ev){const m=ev.rows.find(q=>q.me),ld=ev.rows[0],y0=L.top+fs*3.5;txt(ev.thru?`${m.tie?'T':''}${m.place} OF ${ev.rows.length}`:`${ev.rows.length} GOLFERS`,18,y0,{size:fs*.8,col:'#8aff9a',w:'900'});txt(ev.thru?`LEAD ${MN.relTxt(ld.total)}${ld.me?' (YOU)':L.tall?'':' '+MN.shortName(ld.id).split(' ')[0]}`:ev.E.need===1?'WIN IT':'TOP '+ev.E.need,8+pw-10,y0,{size:fs*.7,align:'right',col:'#ffe07a'});}
  act().forEach((q,j)=>{const y0=L.top+fs*(2.25+j*1.25),act=j===cur&&(mode==='aim'||mode==='flight');if(act){x.fillStyle='rgba(255,210,63,.22)';x.fillRect(12,y0-fs*.6,pw-8,fs*1.2);}
   const tot=q.total+(q.done?0:0),rel=tot===0?'E':tot>0?'+'+tot:String(tot);txt(`${names[j].slice(0,16)}`,18,y0,{size:fs*.82,col:act?'#ffe07a':'#fff'});
   txt(spec?(spec.kind==='drive'?`${spec.best[j]} YDS`:String(spec.tot[j])):skins?`${q.strokes} · ${MN.usd(skins.won[j])}`:`${q.strokes} · ${rel}`,8+pw-10,y0,{size:fs*.82,align:'right',col:'#fff'});if(q.gsp)txt('★ '+q.gsp,8+pw-fs*4.2,y0,{size:fs*.66,align:'right',col:'#ffe07a'});});
  // wind (relative to where the camera looks)
  const wnd=hole.wind,camYaw=Math.atan2(cam.tgt[0]-cam.eye[0],cam.tgt[2]-cam.eye[2]),wa=Math.atan2(wnd.x,wnd.z)-camYaw,narrow=8+pw+fs*6.6>L.mapX,wTop=narrow?L.top+ph+6:L.top,wx=narrow?8+fs*3.2:8+pw+8+fs*3.2,wy=wTop+fs*1.6;
  panel(wx-fs*3.2,wTop,fs*6.4,fs*3.4);x.save();x.translate(wx-fs*1.2,wy+fs*.1);x.rotate(-wa);x.fillStyle='#7fd6ff';x.beginPath();x.moveTo(0,-fs*1.1);x.lineTo(fs*.55,fs*.4);x.lineTo(0,fs*.1);x.lineTo(-fs*.55,fs*.4);x.closePath();x.fill();x.restore();
  if(skins&&skins.pot){const X=wx+fs*3.8;panel(X,wTop,fs*6.6,fs*3.4);txt('THIS HOLE',X+fs*3.3,wTop+fs*.95,{size:fs*.62,align:'center',col:'#cfe'});txt(MN.usd(skins.pot+skins.carry),X+fs*3.3,wTop+fs*2.2,{size:fs*1.15,align:'center',col:'#8aff9a',w:'900'});}
  txt(`${wnd.mph}`,wx+fs*.6,wy-fs*.1,{size:fs*1.25,w:'900',align:'center'});txt('MPH',wx+fs*.6,wy+fs*.9,{size:fs*.6,align:'center',col:'#cfe'});
  // hole map + balls + aim line
  if(mapC){x.save();x.globalAlpha=.92;panel(L.mapX-4,L.mapY-4,L.mapW+8,L.mapH+8,.5);x.drawImage(mapC.c,L.mapX,L.mapY,L.mapW,L.mapH);x.restore();
   const mp=(wx0,wz0)=>{const m=mapC.map(wx0,wz0);return [L.mapX+m[0]/dpr,L.mapY+m[1]/dpr];};
   const [fx,fy]=mp(hole.cup.x,hole.cup.z);x.fillStyle='#e3262e';x.fillRect(fx,fy-9,7,5);x.fillStyle='#fff';x.fillRect(fx-1,fy-9,1.5,10);
   if(mode==='aim'){const [dx,dz]=dirOf(yaw),cl=clubOf(),dist=cl.kind==='putter'?dToCup(p):P.clubDistance(cl,1,p.lie,hole.env).total;const [ax,ay]=mp(p.ball.x,p.ball.z),[bx,by]=mp(p.ball.x+dx*dist,p.ball.z+dz*dist);x.strokeStyle='#ffe07a';x.lineWidth=2;x.setLineDash([4,3]);x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();x.setLineDash([]);x.beginPath();x.arc(bx,by,4,0,6.28);x.stroke();}
   if(shot&&(mode==='flight'||mode==='result')&&trail.length>1){x.strokeStyle='#fff';x.lineWidth=1.6;x.beginPath();trail.forEach((q,k)=>{const [a,b]=mp(q[0],q[2]);k?x.lineTo(a,b):x.moveTo(a,b);});x.stroke();}
   act().forEach(q=>{if(spec&&q.i!==cur)return;const b=shot&&shot.owner===q.i?shot.b:q.ball;const [qx,qy]=mp(b.x,b.z);x.fillStyle=q.i?'#7fb2ff':'#ff8a8a';x.strokeStyle='#000';x.lineWidth=1.5;x.beginPath();x.arc(qx,qy,4.5,0,6.28);x.fill();x.stroke();});}
  // bottom-left: club, lie, distance (aiming)
  if(mode==='aim'){const cl=clubOf(),putt=cl.kind==='putter',D=dToCup(p),bw=Math.min(W*.5,fs*13),by0=H-fs*5.4-10;panel(8,by0,bw,fs*5);
   const carry=P.clubDistance(cl,1,p.lie,hole.env);txt(cl.name.toUpperCase(),8+bw/2,by0+fs*1.1,{size:fs*1.1,w:'900',align:'center',font:'"SC Bangers","SC Nunito",sans-serif'});
   txt(putt?'PUTTER':`${Math.round(carry.carry*(P.LIES[p.lie]?.next||1)/YD)} YD CARRY`,8+bw/2,by0+fs*2.2,{size:fs*.72,align:'center',col:'#cfe'});
   txt(spec&&spec.kind!=='pin'?(spec.kind==='drive'?'KEEP IT IN THE GRID':'PICK A TARGET'):`${lieName(p.lie)} · ${putt?Math.round(D/FT)+' FT':Math.round(D/YD)+' YDS'}`,8+bw/2,by0+fs*3.3,{size:fs*.78,align:'center',col:'#ffe07a'});
   if(mine(cur)){const bh=fs*1.6,bwid=fs*2.2;for(const [d,lbl,x0] of [[-1,'◀',14],[1,'▶',8+bw-bwid-6]]){const b={x:x0,y:by0+fs*.25,w:bwid,h:bh,act:()=>club(d)};hudBtns.push(b);x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.fill();txt(lbl,b.x+b.w/2,b.y+b.h/2,{size:fs,align:'center'});}}
   if(!mine(cur))txt(cpu&&cur===1?`${names[1]} is lining it up…`:`${names[cur]} is lining it up…`,8+bw/2,by0+fs*4.35,{size:fs*.7,align:'center',col:'#fff'});
   else txt(putt?'Read the grid: dots run downhill':'Drag the course to aim · tap the map',8+bw/2,by0+fs*4.35,{size:fs*.62,align:'center',col:'#bcd'});}
  // trackball: small in the corner, or up big on the cabinet panel
  const v=tbView(),myTurn=mode==='aim'&&mine(cur);
  if(v.k>.02){x.save();x.globalAlpha=v.k*.55;x.fillStyle='#000';x.fillRect(0,0,W,H);x.restore();
   x.save();x.globalAlpha=Math.min(1,v.k*1.4);const R=L.bigR,la=swing?TB.liveAngles(swing):{back:null,fwd:null},lit={};
   const bl=TB.letter(la.back,TB.BACKS),fl=TB.letter(la.fwd,TB.FWDS);if(bl)lit[bl]=1;if(fl)lit[fl]=1;if(clubFlash&&nowS()-clubFlash.t<.35)lit[clubFlash.id]=1;
   const cl=clubOf(),st=swing?swing.state:'address',putt=cl.kind==='putter';
   const hint=st==='address'?(putt?'ROLL BACK · THEN THROUGH':'ROLL DOWN · THEN UP'):st==='back'?'NOW ROLL UP!':'';
   A.drawComboChart(x,L.chart.x,L.chart.y,L.chart.w,L.chart.h,{TB,cols:L.chart.cols,lit:bl&&fl?bl+fl:null});
   A.drawPanel(x,L.bigX,L.bigY,R,{lit,backspin:spinOn,club:cl.name.toUpperCase(),hint});
   // back swing meter at the panel's left edge
   if(swing&&(st==='back'||st==='forward')){const k=clamp(swing.back/1.1,0,1),bx=L.bigX-R*2.06,by0=L.bigY-R*.95,bh=R*1.9;x.fillStyle='rgba(255,255,255,.12)';x.fillRect(bx,by0,R*.1,bh);
    x.fillStyle=k>=1?'#ff5a3c':'#ffd23f';x.fillRect(bx,by0,R*.1,bh*k);}
   x.restore();}
  A.drawTrackball(x,v.x,v.y,v.r,ballM,{glow:myTurn&&v.k<.05&&canSwing()?.35+.25*Math.sin(t*4):0});
  if(myTurn&&v.k<.05&&canSwing())txt('TAP TO SWING',L.tbX,L.tbY-L.tbR*1.5,{size:fs*.72,align:'center',w:'900',col:'#ffe07a'});
  if(mode==='flight'&&shot&&shot.live&&aftT<ENG_WINDOW&&v.k<.3)txt('SPIN IT! AFTERTOUCH',W/2,H*.62,{size:fs*1.05,align:'center',w:'900',col:'#7fd6ff'});
  if(comboTag&&v.k<.5){const tx=W/2,ty=L.top+fs*6.4,tw=fs*12;panel(tx-tw/2,ty-fs*1.3,tw,fs*2.6);
   txt(`${comboTag.combo} · ${comboTag.name}`,tx,ty-fs*.2,{size:fs*1.15,w:'900',align:'center',col:'#ffe07a',font:'"SC Bangers","SC Nunito",sans-serif'});
   txt(comboTag.over?`OVERSWING! ${comboTag.pw}%`:`POWER ${comboTag.pw}%`,tx,ty+fs*.75,{size:fs*.7,align:'center',col:comboTag.over?'#ff8a6a':'#cfe'});}
  // live distance in flight
  if((mode==='flight'||mode==='result')&&shot){const b=shot.b,st=shot.start||{x:0,z:0},yd=Math.round(Math.hypot(b.x-st.x,b.z-st.z)/YD);panel(W/2-fs*3.5,H-fs*3.4-8,fs*7,fs*2.6);txt(`${yd} YDS`,W/2,H-fs*2.1-8,{size:fs*1.3,w:'900',align:'center',font:'"SC Bangers","SC Nunito",sans-serif'});}
  // banners
  if(banner)bigBanner(banner.big,banner.small,Math.min(1,banner.t*2.5));
  if(result){bigBanner(result.big,result.small,Math.min(1,result.t*3),result.good?'#ffe07a':'#fff');if(result.star)txt(`★ GREAT SHOT  +${result.star}`,W/2,H*.34+L.fs*3.1,{size:L.fs*1.05,w:'900',align:'center',col:'#ffe07a',font:'"SC Bangers","SC Nunito",sans-serif'});}
  if(card)scorecard();}
 function bigBanner(big,small,a,col='#fff'){x.save();x.globalAlpha=a;const fs=L.fs,y0=H*.34;x.fillStyle='rgba(4,12,6,.72)';x.fillRect(0,y0-fs*2.2,W,fs*4.4);
  txt(big,W/2,y0-fs*.3,{size:Math.min(fs*2.6,W/Math.max(6,big.length)*1.4),w:'900',align:'center',col,font:'"SC Bangers","SC Nunito",sans-serif'});txt(small,W/2,y0+fs*1.35,{size:fs*.9,align:'center',col:'#cfe'});x.restore();}
 function scorecard(){if(card.spec){specCard();return;}if(ev&&!ev.final){tourCard();return;}const fs=L.fs,n=course.holes.length,cw=Math.min(W-20,fs*2.2*(n+4)),ch=fs*7.5,x0=(W-cw)/2,y0=ev?H-ch-fs*2.2:H*.5-ch/2,col=(cw-fs*7)/n;x.fillStyle='rgba(250,248,236,.97)';x.beginPath();x.roundRect(x0,y0,cw,ch,10);x.fill();
  txt(course.name.toUpperCase(),x0+12,y0+fs*.9,{size:fs*.85,col:'#1a3a20',w:'900'});
  const row=(lbl,vals,y,b)=>{txt(lbl,x0+12,y,{size:fs*.78,col:'#1a3a20',w:b?'900':'700'});vals.forEach((v,j)=>txt(v,x0+fs*5.5+col*(j+.5),y,{size:fs*.78,col:'#1a3a20',align:'center',w:b?'900':'700'}));};
  row('HOLE',course.holes.map((h,j)=>String(j+1)),y0+fs*2.3,true);row('PAR',course.holes.map(h=>String(h.par)),y0+fs*3.5);
  act().forEach((q,j)=>{row(names[j].replace(/\s*\(CPU\)/,'').slice(0,7)+(cpu&&j===1?'*':''),course.holes.map((h,k)=>q.cards[k]!=null?String(q.cards[k]):''),y0+fs*(4.8+j*1.2));
   course.holes.forEach((h,k)=>{const v=q.cards[k];if(v==null)return;const cx=x0+fs*5.5+col*(k+.5),cy=y0+fs*(4.8+j*1.2);if(v<h.par){x.strokeStyle='#c22';x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,fs*.52,0,6.28);x.stroke();}else if(v>h.par){x.strokeStyle='#335';x.lineWidth=1.2;x.strokeRect(cx-fs*.5,cy-fs*.5,fs,fs);}});
   const tot=q.total,rel=tot===0?'E':tot>0?'+'+tot:String(tot);txt(rel,x0+cw-12,y0+fs*(4.8+j*1.2),{size:fs*.85,col:tot<0?'#c22':'#1a3a20',align:'right',w:'900'});});
  if(card.big)MNbang(card.big,W/2,Math.max(L.top+fs*1.6,ev?L.top+fs*1.6:y0-fs*2),fs*2.2,W*.94,'#ffd23f');if(ev)menu.rowsBox(ev.rows,(W-Math.min(W-20,460))/2,L.top+fs*3.4,Math.min(W-20,460),Math.max(80,y0-L.top-fs*4.4),{thru:ev.thru,max:Math.max(3,Math.min(8,Math.floor((y0-L.top-fs*4.4-30)/24)))});
  txt('tap to continue',W/2,y0+ch+fs*.9,{size:fs*.7,align:'center',col:'#fff'});}
 const MNbang=(...a)=>menu.bang(...a);
 // between tournament holes: how the hole went and the board
 function tourCard(){const fs=L.fs,w=Math.min(W-20,520),y0=L.top+fs*3.4,h=Math.min(H-y0-fs*2.4,L.tall?430:H);MNbang(card.big||'',W/2,L.top+fs*1.6,fs*2.1,W*.94,'#ffd23f');menu.rowsBox(ev.rows,(W-w)/2,y0,w,h,{thru:ev.thru,max:Math.max(4,Math.min(12,Math.floor((h-30)/26)))});txt('tap to continue',W/2,y0+h+fs*1.1,{size:fs*.7,align:'center',col:'#fff'});}
 // the end of a shooting game: every shot of both players
 function specCard(){const fs=L.fs,n=spec.n,cw=Math.min(W-20,fs*(9+n*4.2)),ch=fs*7.6,x0=(W-cw)/2,y0=H*.5-ch/2,col=(cw-fs*12.5)/n,v=spec.kind==='drive'?spec.best:spec.tot,w=v[0]===v[1]?-1:v[0]>v[1]?0:1;MNbang(w<0?'ALL SQUARE':`${names[w].toUpperCase()} ${names[w].endsWith('s')?'WIN':'WINS'} IT!`,W/2,y0-fs*2,fs*2.4,W*.94,'#ffd23f');x.fillStyle='rgba(250,248,236,.97)';x.beginPath();x.roundRect(x0,y0,cw,ch,10);x.fill();txt({pin:'CLOSEST TO THE PIN',drive:'LONG DRIVE (YARDS)',range:'RANGE RAMPAGE'}[spec.kind],x0+12,y0+fs*1,{size:fs*.9,col:'#1a3a20',w:'900'});for(let k=0;k<n;k++)txt(String(k+1),x0+fs*6.6+col*(k+.5),y0+fs*2.4,{size:fs*.7,col:'#5a6a50',align:'center'});[0,1].forEach(j=>{const y=y0+fs*(4+j*1.8);txt(names[j].replace(/\s*\(CPU\)/,'').slice(0,9),x0+12,y,{size:fs*.86,col:'#1a3a20',w:'900'});spec.log[j].forEach((q,k)=>txt(q,x0+fs*6.6+col*(k+.5),y,{size:Math.min(fs*.8,col*.42),col:q==='OUT'||q==='✗'||q==='–'?'#b04030':'#1a3a20',align:'center'}));txt(String(Math.round(v[j])),x0+cw-14,y,{size:fs*1.25,col:'#1a7a2a',align:'right',w:'900'});});txt('tap to continue',W/2,y0+ch+fs*.9,{size:fs*.7,align:'center',col:'#fff'});}
 function centerMsg(m){txt(m,W/2,H/2,{size:L.fs,align:'center',w:'900'});}
 let titleCv=null;function drawTitleBg(){const pic=GS.picture('title-bg');if(pic){const k=Math.max(W/pic.width,H/pic.height);x.drawImage(pic,(W-pic.width*k)/2,(H-pic.height*k)/2,pic.width*k,pic.height*k);}
  else{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6aa7e6');g.addColorStop(.55,'#cfe6ff');g.addColorStop(.56,'#4f8f46');g.addColorStop(1,'#2a5a2a');x.fillStyle=g;x.fillRect(0,0,W,H);
   if(!titleCv)titleCv=A.treeCanvas('oak');for(let i=0;i<7;i++){const s0=H*(.22+((i*37)%5)*.03);x.drawImage(titleCv,(i*W/6.2+((i*53)%40))-s0*.33,H*.56-s0,s0*.67,s0);}}
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,W,H);}
 function finishRound(){const tot=PL.map(q=>q.cards.reduce((a,b)=>a+(b||0),0)),par=course.holes.slice(set.start||0,(set.start||0)+set.holes).reduce((a,h)=>a+h.par,0);
  const sc=tot.map(v=>Math.max(1,200-(v-par)*10));if(sc[0]===sc[1]&&PL[0].gsp!==PL[1].gsp)sc[PL[0].gsp>PL[1].gsp?0:1]++;const rel=v=>{const d=v-par;return d===0?'E':d>0?'+'+d:String(d);};
  if(skins){s.finish(skins.won.map(v=>Math.max(1,Math.round(v/100))),`Skins at ${course.name}: ${names[0]} ${MN.usd(skins.won[0])} · ${names[1]} ${MN.usd(skins.won[1])}`);return;}
  s.finish(sc,`${course.name}: ${names[0]} ${tot[0]} (${rel(tot[0])}) · ${names[1]} ${tot[1]} (${rel(tot[1])})${PL[0].gsp+PL[1].gsp?` · Great Shot points ${PL[0].gsp} to ${PL[1].gsp}`:''}`);}
 s.debug={get mode(){return mode;},set turbo(v){turbo=!!v;},get turbo(){return turbo;},PL,get hole(){return hole;},get cur(){return cur;},get shot(){return shot;},set autopilot(v){autopilot=!!v;},get L(){return L;},get swingState(){return swing&&swing.state;},get impact(){return swing&&swing.impact;},get combo(){return comboTag;},get tbOpen(){return tbOpen;},openTB:()=>openTB(),set fast(v){fastK=Math.max(1,+v||1);},get autopilot(){return autopilot;},
  at:(q,lie)=>{const p=PL[cur];p.ball={x:q.x,z:q.z};p.lie=lie||hole.lie(q.x,q.z);p.strokes=Math.max(p.strokes,1);initAim(p);},setClub:id=>{clubI=Math.max(0,clubsFor(PL[cur].lie).findIndex(c=>c.id===id));},freeze:c=>{frozen=c;},res:v=>{glK=v;perf.wait=1e9;perf.hold=true;},get cam(){return cam;},get landCam(){return landCam;},get buildMs(){return buildMs;},
  place:(i,dx,dz)=>{const p=PL[i],c0=hole.cup;p.ball={x:c0.x+dx,z:c0.z+dz};p.lie=hole.lie(p.ball.x,p.ball.z);p.strokes=Math.max(p.strokes,1);if(i===cur)initAim(p);},
  pick:(co,n,st,md)=>{forced={mode:md||'stroke',course:co||set.course,holes:n||set.holes};if(st!=null)forced.start=st;menu.act('debug');},get menu(){return menu;},get spec(){return spec;},get ev(){return ev;},get skins(){return skins;},tour:tourRec,get card(){return card;},swing:(pw=.9,cv=0)=>botSwing(pw,cv),aim:(y)=>{yaw=y;},skipFly:()=>{flyU=1;},
  bot:net?()=>{if(!autopilot){autopilot=true;fastK=6;glK=.4;perf.wait=1e9;perf.hold=true;return 'auto';}if(mode==='pick'&&menu&&menu.scr&&!forced){s.debug.pick(null,1);return 'pick';}if(mode==='fly')flyU=1;if(mode==='result'&&result)result.tap=true;if(mode==='card'&&card)card.tap=true;return '';}:null};
 const intro=net?"Shooter McGavin's Pro Tour online: take turns; the ball furthest from the hole plays next.":cpu?`Shooter McGavin's Pro Tour vs ${names[1]}. Aim by dragging the course, tap the trackball, roll it DOWN then UP to swing.`:"Shooter McGavin's Pro Tour: two golfers, one phone. Aim by dragging the course, tap the trackball, roll it DOWN then UP to swing.";
 if(!await s.pass(0,intro,'Tee it up'))return;
 await play();
}
Object.assign(exports,{arcadegolf});
