// OPEN-WORLD CITY GAME (working id 'midwest'; the name isn't picked yet, owner Dec 20). ROADMAP R106. Slice 1 = downtown
// Cincinnati (mw/city.js), free roam in 3D on the Boulder Run renderer (trun/render.js + skel.js):
//  - pick who you are: Sean, Amber or your own character (male/female body); Loki, Mylo and KC come later (dog bodies).
//  - on foot: walk/run/jump, punch, a pistol (auto-aim), get into any car (drag the driver out), people on the sidewalks
//    with roster faces, who scatter when things go wrong.
//  - cars: traffic on lanes with lights, parked cars to steal, arcade driving with drifts on the handbrake, crashes,
//    smoke and fire when a car is wrecked.
//  - police: wanted stars from crimes; foot cops, then cruisers that chase and ram; lose them out of sight; BUSTED /
//    WASTED send you home.
//  - jobs: two story missions (the welcome call, a chili delivery against the clock), store robberies, cash pickups and
//    hidden goetta packages; billboards show the Price Is Right commercials.
// Touch: left thumb = floating stick; drag the right side = look; buttons on the right (jump, attack, car). In a car:
// stick = steer, GAS / BRAKE / DRIFT / EXIT. Keys: WASD, Shift run, Space jump/drift, F car, J or click attack, Q switch
// weapon, H horn. 1P only (2P later = R106h); the Arcade's Exit banks your cash as the score.
const {fullBleed}=require("src/engines/fullBleed.js");
const {vibrate,audioContext}=require("src/audio.js");
const {voice,noise}=require("src/engines/tarantinoKit.js");
const {seededRandom}=require("src/utils.js");
const {soloProgress}=require("src/solo.js");
const S=require("src/engines/trun/skel.js");
const G=require("src/engines/trun/render.js");
const CITY=require("src/engines/mw/city.js");
const WB=require("src/engines/mw/world.js");
const IN=require("src/engines/mw/interiors.js");
const SI=require("src/engines/mw/shopInterior.js");
const HI=require("src/engines/mw/houseInterior.js");
const RK=require("src/engines/mw/roomKit.js");
const K=require("src/engines/mw/cars.js");
const P=require("src/engines/mw/people.js");
const TR=require("src/engines/mw/traffic.js");
const LT=require("src/engines/mw/light.js");

const nrm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l);};
const START_HOUR=15.6;// a fresh city starts mid-afternoon; the clock then runs one game hour per real minute (mw/light.js)
const dpr=()=>Math.min(1.75,window.devicePixelRatio||1);
const STORE='sc-mw-v1';
function loadStore(){try{const o=JSON.parse(localStorage.getItem(STORE)||'{}');return {money:Math.max(0,o.money|0),done:Array.isArray(o.done)?o.done.filter(x=>typeof x==='string'):[],pk:Array.isArray(o.pk)?o.pk.filter(Number.isInteger):[],who:typeof o.who==='string'?o.who:'',body:o.body==='f'?'f':'m'};}catch{return {money:0,done:[],pk:[],who:'',body:'m'};}}
function saveStore(o){try{localStorage.setItem(STORE,JSON.stringify(o));}catch{}}
const fmt$=n=>'$'+String(Math.max(0,Math.floor(n))).padStart(8,'0');

async function midwest(s){
 const [c]=s.canvas(390,720,{fill:true});s.body.classList.add('drag-arena-body');const fb=fullBleed(s,{bg:'#101418'});
 const frame=c.parentElement;frame.style.position='relative';c.style.touchAction='none';
 const mk=()=>{const e=document.createElement('canvas');e.style.cssText='position:absolute;pointer-events:none;left:0;top:0';frame.appendChild(e);return e;};
 const glc=mk(),hud=mk(),hx=hud.getContext('2d');
 const R=G.createRenderer(glc);
 if(!R){await s.pass(0,'This game needs WebGL 2 (3D graphics), which this browser has turned off.','OK');s.finish([0,0],'Could not start: WebGL 2 is unavailable.');return;}
 s.cleanup(()=>R.destroy());
 const store=loadStore(),rand=seededRandom(s.seed+':mw');
 // ---------------------------------------------------------------- loading
 const {USER_PORTRAITS,assetBytes}=require("src/data/userPortraits.js");
 const {gunzip}=require("src/engines/doom/wad.js");
 const skm=async n=>{const u=USER_PORTRAITS['trun:'+n];if(!u)throw new Error('missing trun:'+n);return S.parseSKM(await gunzip(await assetBytes(u)));};
 const pic=n=>new Promise(res=>{const u=USER_PORTRAITS[n];if(!u)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u;});
 let loadMsg='Loading the city…',loadK=0;const W={phase:'load'};
 let clips,kits={},city,world,worldN,worlds=[],carM,traffic,adTex={},shop=null,house=null,carlos=null,homeFolks=null,roomMesh={},folks={},cityArt={},masks={},blob=null,flatQuad=null;W.hour=START_HOUR;W.timeK=1;
 const ready=(async()=>{
  clips=S.makeClips(await skm('anims'));loadK=.15;
  kits.m=await P.loadBody(R,'citym',skm,pic);loadK=.35;kits.f=await P.loadBody(R,'cityf',skm,pic);loadK=.5;
  city=CITY.makeCity('cincy');
  // billboards: a dozen of the Price Is Right commercials, shrunk to 512 wide
  let ids=[];try{ids=require("src/data/tpirAds.js").ADS.map(a=>a[0]).filter(id=>USER_PORTRAITS['show:ad-'+id]);}catch{}
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}ids=ids.slice(0,12);
  await Promise.all(ids.map(async id=>{const im=await pic('show:ad-'+id);if(!im)return;const cv=document.createElement('canvas');cv.width=512;cv.height=288;cv.getContext('2d').drawImage(im,0,0,512,288);adTex[id]=R.texture(cv,{mips:true});}));
  loadK=.7;loadMsg='Building downtown…';await new Promise(r=>setTimeout(r,20));
  const art=await require("src/data/cityTextures.js").loadCityArt(pic);W.art=Object.keys(art);
  // the owner's real logos (Dec 21): Slow Ride Vintage's round logo (blade sign), Unlimited Savory Systems' monument sign face;
  // missing = the drawn signs
  for(const k of ['srlogo','ussign']){const lg=await pic('city:'+k);if(lg)art[k]=lg;}
  {const ads=ids.filter(id=>adTex[id]);world=WB.buildWorld(R,CITY.cityPart(city,'c'),{ads,art,zone:'c'});loadK=.8;loadMsg='Building the road to Indianapolis…';await new Promise(r=>setTimeout(r,20));
   worldN=WB.buildWorld(R,CITY.cityPart(city,'n'),{ads,art,zone:'n',share:world});loadK=.82;loadMsg='Building I-65 to Gary…';await new Promise(r=>setTimeout(r,20));
   const worldH=WB.buildWorld(R,CITY.cityPart(city,'h'),{ads,art,zone:'h',share:world});loadK=.84;loadMsg='Building Chicago…';await new Promise(r=>setTimeout(r,20));
   const worldK=WB.buildWorld(R,CITY.cityPart(city,'k'),{ads,art,zone:'k',share:world});
   world.box={x0:-1500,x1:1500,z0:-1000,z1:1700};worldN.box={x0:-3800,x1:600,z0:-6900,z1:-300};worldH.box={x0:-3800,x1:-1400,z0:-10300,z1:-4800};worldK.box={x0:-5800,x1:-1300,z0:-15000,z1:-10300};worlds=[world,worldN,worldH,worldK];}loadK=.85;
  try{masks=LT.windowMasks(R,world.src,require("src/data/cityTextures.js").SLOTS);}catch(e){console.warn('window masks',e);}
  {const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);blob=R.texture(cv,{mips:true});
   const q=WB.geo();WB.quad(q,[-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[0,1,0],[[0,1],[1,1],[1,0],[0,0]]);flatQuad=WB.bake(R,q);}
  shop=SI.buildShop(R,undefined,art);house=HI.buildHouse(R,undefined,art);roomMesh.slowride=shop;roomMesh.momdad=house;cityArt=art;carM=K.buildCarMeshes(R,world.atlas.at);
  try{const u=USER_PORTRAITS['trun:citycars'];if(u)carM.models=K.buildModelMeshes(R,K.parseCarLib(await gunzip(await assetBytes(u))));}catch(e){console.warn('car models',e);}traffic=TR.makeTraffic(city,rand);traffic.park();loadK=1;
 })().catch(e=>{console.error(e);loadMsg='The city failed to load: '+e.message;W.failed=true;});

 // ---------------------------------------------------------------- who you are
 const mine=s.players[0]?.character||'sean';
 const CHOICES=[{id:'sean',name:'SEAN',body:'m'},{id:'amber',name:'AMBER',body:'f'}];
 if(mine!=='sean'&&mine!=='amber')CHOICES.push({id:mine,name:(s.players[0]?.name||'YOU').toUpperCase(),body:store.body,own:true});
 const LATER=[{id:'loki',name:'LOKI'},{id:'mylo',name:'MYLO'},{id:'kc',name:'KC'}];
 let pickI=Math.max(0,CHOICES.findIndex(ch=>ch.id===store.who));

 // ---------------------------------------------------------------- input
 const keys=new Set();const touch={stick:null,look:null,btn:new Map()};let btnRects=[];
 const onKey=(e,d)=>{const k=e.key.toLowerCase();if(d){keys.add(k);if(W.phase==='play')keyPress(k);}else keys.delete(k);if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();};
 s.on(window,'keydown',e=>onKey(e,true));s.on(window,'keyup',e=>onKey(e,false));
 const pos=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 s.on(c,'pointerdown',e=>{const [x,y]=pos(e);try{c.setPointerCapture(e.pointerId);}catch{}
  if(W.phase==='pick'){pickTap(x,y);return;}if(W.phase!=='play')return;
  const b=btnRects.find(r=>Math.hypot(x-r.x,y-r.y)<r.r*1.08);if(b){touch.btn.set(e.pointerId,b.id);press(b.id,true);return;}
  if(x<L.w*.46&&y>L.h*.3&&!touch.stick){touch.stick={id:e.pointerId,x0:x,y0:y,x,y};return;}
  if(!touch.look){touch.look={id:e.pointerId,x,y,t:performance.now(),moved:0};}});
 s.on(c,'pointermove',e=>{const [x,y]=pos(e);const st=touch.stick;if(st&&st.id===e.pointerId){st.x=x;st.y=y;return;}
  const lk=touch.look;if(lk&&lk.id===e.pointerId){const dx=x-lk.x,dy=y-lk.y;lk.x=x;lk.y=y;lk.moved+=Math.abs(dx)+Math.abs(dy);cam.yaw-=dx*.0065;cam.pitch=Math.max(-.1,Math.min(.9,cam.pitch+dy*.004));cam.userT=2.2;}});
 const up=e=>{const st=touch.stick;if(st&&st.id===e.pointerId)touch.stick=null;const lk=touch.look;if(lk&&lk.id===e.pointerId){if(lk.moved<12&&performance.now()-lk.t<300&&W.phase==='play')tapWorld();touch.look=null;}
  const b=touch.btn.get(e.pointerId);if(b){touch.btn.delete(e.pointerId);press(b,false);}};
 s.on(c,'pointerup',up);s.on(c,'pointercancel',up);
 const held=id=>[...touch.btn.values()].includes(id);
 function stick(){let x=0,y=0;const st=touch.stick;if(st){const R0=Math.min(L.w,L.h)*.11;x=(st.x-st.x0)/R0;y=(st.y-st.y0)/R0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}}
  if(keys.has('a')||keys.has('arrowleft'))x=-1;if(keys.has('d')||keys.has('arrowright'))x=1;if(keys.has('w')||keys.has('arrowup'))y=-1;if(keys.has('s')||keys.has('arrowdown'))y=1;return [x,y];}

 // ---------------------------------------------------------------- audio
 const A=(()=>{const ac=audioContext();if(!ac)return {set(){},stop(){},siren(){}};const out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);
  const eng=ac.createOscillator(),eng2=ac.createOscillator(),lp=ac.createBiquadFilter(),eg=ac.createGain();eng.type='sawtooth';eng2.type='square';lp.type='lowpass';lp.frequency.value=500;eg.gain.value=0;
  eng.connect(lp);eng2.connect(lp);lp.connect(eg);eg.connect(out);eng.start();eng2.start();
  const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const sk=ac.createBufferSource();sk.buffer=nb;sk.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=3;const sg=ac.createGain();sg.gain.value=0;sk.connect(bp);bp.connect(sg);sg.connect(out);sk.start();
  const amb=ac.createBufferSource();amb.buffer=nb;amb.loop=true;const alp=ac.createBiquadFilter();alp.type='lowpass';alp.frequency.value=380;const ag=ac.createGain();ag.gain.value=.05;amb.connect(alp);alp.connect(ag);ag.connect(out);amb.start();
  const sir=ac.createOscillator(),sg2=ac.createGain();sir.type='square';sir.frequency.value=700;sg2.gain.value=0;const slp=ac.createBiquadFilter();slp.type='lowpass';slp.frequency.value=1800;sir.connect(slp);slp.connect(sg2);sg2.connect(out);sir.start();
  return {set(rpm,thr,skid,on){const t=ac.currentTime;eng.frequency.setTargetAtTime(38+rpm*95,t,.05);eng2.frequency.setTargetAtTime(19+rpm*47.5,t,.05);lp.frequency.setTargetAtTime(300+rpm*900+thr*600,t,.05);
    eg.gain.setTargetAtTime(on?.05+thr*.06:0,t,.08);sg.gain.setTargetAtTime(on?Math.min(.12,Math.max(0,skid-2.5)*.03):0,t,.05);},
   siren(k,t0){const t=ac.currentTime;sg2.gain.setTargetAtTime(k*.04,t,.2);sir.frequency.setTargetAtTime(t0%1.2<.6?720:960,t,.02);},
   stop(){try{for(const n of [eng,eng2,sk,amb,sir])n.stop();out.disconnect();}catch{}}};})();
 s.cleanup(()=>A.stop());
 const SFX={gun(){noise(.18,.2,{f0:3000,f1:240});voice(140,.16,.14,'sine',{slide:.3});},punch(){noise(.07,.12,{f0:900,f1:200});voice(120,.08,.1,'sine',{slide:.5});},
  crash(k=1){noise(.35,.12*k,{f0:1400,f1:120});voice(70,.3,.12*k,'sine',{slide:.4});},honk(){voice(410,.25,.05,'square');voice(520,.25,.04,'square');},
  pick(){voice(880,.08,.05,'square');voice(1320,.12,.05,'square',{delay:.08});},pass(){[523,659,784,1047].forEach((f,i)=>voice(f,.25,.06,'triangle',{delay:i*.12}));},
  fail(){[300,220,160].forEach((f,i)=>voice(f,.3,.06,'sawtooth',{delay:i*.15}));},boom(){noise(1.1,.25,{f0:900,f1:60});voice(45,.9,.2,'sine',{slide:.5});},
  door(){noise(.08,.08,{f0:600,f1:200});voice(90,.06,.08,'square');},scream(){voice(900+Math.random()*300,.4,.025,'sawtooth',{slide:-.3});},cash(){[1200,1500,1800].forEach((f,i)=>voice(f,.08,.05,'square',{delay:i*.06}));},
  alarm(){voice(1400,.25,.03,'square');voice(1100,.25,.03,'square',{delay:.25});}};

 // ---------------------------------------------------------------- layout + frame loop
 let L={w:390,h:720,k:1};
 function layout(){const r=c.getBoundingClientRect(),fr=frame.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height)),k=dpr();
  for(const e of [glc,hud]){e.style.left=(r.left-fr.left)+'px';e.style.top=(r.top-fr.top)+'px';e.style.width=w+'px';e.style.height=h+'px';}
  const pw=Math.round(w*k),ph=Math.round(h*k);if(hud.width!==pw||hud.height!==ph){hud.width=pw;hud.height=ph;}L={w,h,k,pw,ph};return L;}
 let last=0;
 s.frame((dt,t)=>{const t0=performance.now();layout();dt=Math.min(dt,1/20);try{if(W.phase==='load'||W.phase==='pick')attract(dt,t);else step(dt,t);draw(t);}catch(e){console.error(e);W.err=String(e&&e.message||e);}last=t;const ms=performance.now()-t0;W.ms=W.ms==null?ms:W.ms*.95+ms*.05;W.msMax=Math.max((W.msMax||0)*.995,ms);});

 // ---------------------------------------------------------------- the world state
 const cam={x:0,y:30,z:40,tx:0,ty:0,tz:0,yaw:Math.PI,pitch:.3,dist:4.8,userT:0,fov:1.05,shake:0};
 const peds=[],cops=[],fx=[],pickups=[],threats=[];let player=null;
 const ST={money:store.money,hp:100,wanted:0,heat:0,lostT:0,weapon:0,ammo:0,hasGun:false,mode:'foot',car:null,enter:null,attackCD:0,combo:0,msg:null,big:null,mission:null,missionStep:0,timer:0,deadT:0,
  busy:0,inCover:0,jumpV:0,air:false,doneM:new Set(store.done),robbedT:{},pk:new Set(store.pk),stats:{killed:0,crashes:0},target:null,hint:0};
 const faceTex=new Map();let deal=null;
 function faceFor(id){if(!id)return null;let f=faceTex.get(id);if(!f){if(faceTex.size>=36){const all=[...faceTex.values()];return all[Math.floor(Math.random()*all.length)];}f=P.faceTexture(R,id);faceTex.set(id,f);}return f;}
 function say(text,secs=3.5,who=null){ST.msg={text,t:secs,who};}
 function big(text,col='#ffd23a',secs=3){ST.big={text,col,t:secs};}
 function cash(n,why){ST.money+=n;store.money=ST.money;saveStore(store);soloProgress(s,ST.money,ST.doneM.size,`${fmt$(ST.money)} · ${ST.doneM.size} jobs`);if(n>0){SFX.cash();if(why)say(`+$${n} ${why}`,2.2);}}
 const HOME={x:66,z:-302,yaw:Math.PI};// outside your building on Walnut

 // ---------------------------------------------------------------- the attract / pick screen: camera circles downtown
 let attractA=0;
 function attract(dt,t){attractA+=dt*.05;const r=260,cx=20,cz=60;cam.x=cx+Math.sin(attractA)*r;cam.z=cz+Math.cos(attractA)*r;cam.y=150;cam.tx=cx;cam.ty=45;cam.tz=cz;
  if(W.phase==='load'&&loadK>=1&&!W.failed){W.phase='pick';}
  if(traffic){traffic.step(dt,{obstacles:[]});traffic.maintain(cx,cz,26);for(const p of peds)P.stepPed(p,dt,envFor());keepPeds(cx,cz,30);}}
 function pickTap(x,y){for(const r of btnRects){if(Math.hypot(x-r.x,y-r.y)<r.r||(r.w&&x>r.x-r.w/2&&x<r.x+r.w/2&&y>r.y-r.h/2&&y<r.y+r.h/2)){
   if(r.id==='start'){begin();return;}if(r.id==='body'){const ch=CHOICES[pickI];ch.body=ch.body==='m'?'f':'m';store.body=ch.body;saveStore(store);SFX.pick();return;}
   if(r.id.startsWith('pick:')){pickI=+r.id.slice(5);SFX.pick();return;}if(r.id.startsWith('later:')){say('Loki, Mylo and KC are coming: they need dog bodies first.',2.5);return;}}}}
 s.on(window,'keydown',e=>{if(W.phase!=='pick')return;if(e.key==='Enter'||e.key===' ')begin();if(e.key==='ArrowRight')pickI=(pickI+1)%CHOICES.length;if(e.key==='ArrowLeft')pickI=(pickI+CHOICES.length-1)%CHOICES.length;});

 // ---------------------------------------------------------------- start
 function begin(){const ch=CHOICES[pickI];store.who=ch.id;saveStore(store);const kit=kits[ch.body]||kits.m;
  player=P.makePerson(kit,clips,{x:HOME.x,z:HOME.z,yaw:HOME.yaw,face:ch.id,outfit:0,hair:ch.body==='f'?0:0,role:'player',hp:100});player.faceT=faceFor(ch.id);if(store.outfit!=null)player.outfit=store.outfit|0;
  W.phase='play';W.who=ch;cam.yaw=player.yaw;cam.pitch=.28;
  for(const c2 of traffic.cars.slice())traffic.cars.splice(traffic.cars.indexOf(c2),1);peds.length=0;
  deal=require("src/engines/gameshow/guests.js").guestDeck(s.seed,[ch.id],'mw');
  placePickups();
  // a car waiting outside home
  const car=K.makeCar('muscle',HOME.x+9.2,HOME.z+8,0,[170,30,40]);car.parked=true;car.keep=true;traffic.parked.push(car);
  W.t0=0;ST.hint=10;
  setTimeout(()=>{if(!ST.doneM.has('welcome'))startMission('welcome');else say('Free roam. Yellow markers on the radar are jobs.',4);},900);}

 // pickups: the pistol at Fountain Square, cash bundles, hidden goetta packages, health
 const PK_SPOTS=[[-176,-128],[118,212],[-250,300],[252,-300],[35,560],[-30,700],[205,140],[-120,-300]];
 function placePickups(){pickups.length=0;pickups.push({kind:'gun',x:24,z:12,r:1.2});pickups.push({kind:'health',x:-60,z:300,r:1.2});pickups.push({kind:'health',x:150,z:-200,r:1.2});
  for(let i=0;i<10;i++){const c2=city.cells[Math.floor(rand()*city.cells.length)],w=c2.walk;if(c2.noSlab)continue;pickups.push({kind:'cash',x:w.x0+1.5+rand()*(w.x1-w.x0-3),z:w.z0+1.2,r:1.2,n:20+Math.floor(rand()*6)*10});}
  PK_SPOTS.forEach(([x,z],i)=>{if(!ST.pk.has(i))pickups.push({kind:'goetta',x,z,r:1.4,i});});}

 // ---------------------------------------------------------------- missions
 const MARK={chili:[-122,-8],square:[24,30],ballpark:[180,262],home:[HOME.x,HOME.z+3],ky:[72,640]};
 const ROBS=[{id:'kwik',name:'the Kwik-E-Mart',x:-40,z:-160},{id:'pawn',name:'Big Pig Pawn',x:170,z:-8.2},{id:'liquor',name:'Riverboat Liquor',x:-190,z:159.8}];
 let giver=null;
 function startMission(id){const g=deal&&deal();giver=g;ST.mission=id;ST.missionStep=0;ST.timer=0;
  if(id==='welcome'){big('WELCOME TO THE QUEEN CITY','#ffd23a',3);phone(`${g?g.short:'Your cousin'}: You made it! First thing in this town: wheels. Grab any car. There's one out front.`);}
  if(id==='chili'){big('THREE-WAY RUSH','#ffd23a',3);phone(`${g?g.short:'Frankie'}: The guys at the ballpark need chili. Pick it up at Queen City Chili on Elm and get it there hot.`);}}
 function phone(text){say(text,6,giver?giver.id:null);SFX.pick();}
 function missionTarget(){const m=ST.mission;if(!m)return null;if(m==='welcome'){if(ST.missionStep===0)return null;return MARK.square;}
  if(m==='chili')return ST.missionStep===0?MARK.chili:MARK.ballpark;return null;}
 function missionStep(dt){const m=ST.mission;if(!m)return;const px=player.x,pz=player.z,near=(p,r=6)=>Math.hypot(px-p[0],pz-p[1])<r;
  if(m==='welcome'){if(ST.missionStep===0&&ST.mode==='car'){ST.missionStep=1;phone('Nice ride. Meet me at Fountain Square, Fifth and Vine. Follow the yellow blip.');}
   else if(ST.missionStep===1&&near(MARK.square,ST.mode==='car'?14:6)){ST.missionStep=2;passMission('welcome',250,'Here\'s some walking-around money. Call me when you want work: the chili place on Elm has a job.');}}
  if(m==='chili'){if(ST.missionStep===0&&near(MARK.chili,9)){if(ST.mode!=='car'){if(ST.hint<=0){say('Bring a car for the delivery.',2);ST.hint=3;}return;}ST.missionStep=1;ST.timer=80;phone('Three 3-ways, extra cheese. 80 seconds to the ballpark. Don\'t wreck the car!');ST.chiliCar=ST.car;}
   else if(ST.missionStep===1){ST.timer-=dt;if(ST.timer<=0)return failMission('The chili went cold.');if(ST.car!==ST.chiliCar)return failMission('You left the chili behind!');if(ST.chiliCar&&ST.chiliCar.health<=0)return failMission('The chili is all over the dashboard.');
    if(near(MARK.ballpark,12))passMission('chili',600,'Hot chili at the ballpark. The guys love you.');}}}
 function passMission(id,pay,line){big('MISSION PASSED','#7dff5a',3.2);SFX.pass();cash(pay,'');ST.doneM.add(id);store.done=[...ST.doneM];saveStore(store);ST.mission=null;phone(line);ST.timer=0;}
 function failMission(why){big('MISSION FAILED','#ff5040',3);SFX.fail();say(why+' Walk back into the yellow marker to try again.',4);ST.mission=null;ST.timer=0;}
 function jobMarkers(){const out=[];if(ST.mission){const t=missionTarget();if(t)out.push({x:t[0],z:t[1],col:[1,.85,.15],kind:'mission'});return out;}
  if(!ST.doneM.has('welcome'))out.push({x:MARK.square[0],z:MARK.square[1],col:[1,.85,.15],kind:'start:welcome'});
  else out.push({x:MARK.chili[0],z:MARK.chili[1],col:[1,.85,.15],kind:'start:chili'});
  for(const r of ROBS)if(!(ST.robbedT[r.id]>0))out.push({x:r.x,z:r.z,col:[.3,1,.4],kind:'rob:'+r.id});return out;}

 // ---------------------------------------------------------------- people on the sidewalks
 function envFor(){return {city,threats,scream:p=>{if(Math.random()<.3)SFX.scream();}};}
 function keepPeds(px,pz,n){for(let i=peds.length-1;i>=0;i--){const p=peds[i];if(Math.hypot(p.x-px,p.z-pz)>130||(p.dead&&p.deadT>25)){peds.splice(i,1);}}
  let tries=0;while(peds.length<n&&tries++<12){const cell=city.cells[Math.floor(rand()*city.cells.length)];if(cell.edge||cell.noSlab||Math.hypot(cell.cx-px,cell.cz-pz)>120||cell.lm==='ballpark')continue;
   const ring=P.ringOf(cell),t=rand()*P.ringLen(ring),[x,z]=P.ringPos(ring,t),d=Math.hypot(x-px,z-pz);if(d<35&&player)continue;
   const body=rand()<.5?'m':'f',g=deal?deal():null;const p=P.makePerson(kits[body],clips,{x,z,face:g?g.id:null,outfit:Math.floor(rand()*6),hair:Math.floor(rand()*4),ring,ringT:t,ringDir:rand()<.5?1:-1});
   p.y=.15;p.faceT=faceFor(p.face);p.name=g?g.short:'';peds.push(p);}}

 // ---------------------------------------------------------------- police
 function crime(stars,x,z){if(ST.wanted<stars)ST.wanted=Math.min(5,stars);else ST.heat+=stars*.4;if(ST.heat>2&&ST.wanted<5){ST.wanted++;ST.heat=0;}ST.lostT=0;void x;void z;}
 function spawnCop(onFoot){const px=player.x,pz=player.z;
  if(onFoot){for(let k=0;k<10;k++){const a=Math.random()*Math.PI*2,r=40+Math.random()*25,x=px+Math.sin(a)*r,z=pz+Math.cos(a)*r;if(CITY.surfaceAt(city,x,z)!=='walk'&&CITY.surfaceAt(city,x,z)!=='road')continue;
    const p=P.makePerson(kits.m,clips,{x,z,role:'cop',outfit:1,hair:1,hp:70});p.cop=true;p.gun=true;p.face=null;p.copCol=true;cops.push(p);return p;}}
  else{const e=traffic.E.filter(e=>{const x=e.x0,z=e.z0,d=Math.hypot(x-px,z-pz);return d>90&&d<160;});if(!e.length)return null;const ed=e[Math.floor(Math.random()*e.length)];
   const car=K.makeCar('cruiser',ed.x0,ed.z0,Math.atan2(ed.ux,ed.uz),[245,245,245]);car.cop={t:0,crew:2};car.keep=true;car.siren=true;traffic.cars.push(car);return car;}}
 function stepPolice(dt){const want=ST.wanted;if(!player)return;
  // how many chasing
  const footCops=cops.filter(p=>!p.dead).length,cruisers=traffic.cars.filter(c2=>c2.cop&&!c2.dead).length;
  if(want>=1&&footCops<Math.min(4,want+1)&&Math.random()<dt*.5)spawnCop(true);
  if(want>=2&&cruisers<Math.min(4,want-1)&&Math.random()<dt*.35)spawnCop(false);
  let seen=false;const tx=player.x,tz=player.z;
  for(const p of cops){if(p.dead){P.stepPed(p,dt,envFor());continue;}if(p.hitT>0){p.hitT-=dt;if(p.ragdoll>0){p.ragdoll-=dt;P.knock;}}
   const d=Math.hypot(tx-p.x,tz-p.z);if(d<70)seen=true;
   if(!want){p.speed=1.2;P.play(p,'walk');P.move(p,dt,envFor());if(d>140)p.gone=true;continue;}
   P.turnTo(p,Math.atan2(tx-p.x,tz-p.z),dt*6);p.cd-=dt;
   if(d>14||ST.mode==='car'&&d>6){p.speed=d>30?6:4.5;P.play(p,'run');P.move(p,dt,envFor());}
   else if(ST.mode==='foot'&&d<1.8){p.speed=0;P.play(p,'gunIdle');ST.cuff=(ST.cuff||0)+dt*(Math.hypot(player.vx,player.vz)<1.5?1:.2);}
   else{p.speed=0;P.play(p,'gunIdle');if(p.cd<=0&&want>=1){p.cd=.9+Math.random()*.9;copShoot(p);}}
   p.y=.15+CITY.heightAt(p.x,p.z);}
  for(let i=cops.length-1;i>=0;i--)if(cops[i].gone||(cops[i].dead&&cops[i].deadT>20))cops.splice(i,1);
  for(const c2 of traffic.cars)if(c2.cop&&!c2.dead){const d=Math.hypot(c2.x-tx,c2.z-tz);if(d<90)seen=true;c2.cop.t+=dt;
   if(!want){c2.siren=false;c2.ai=c2.ai||null;if(!c2.ai&&!c2.loose){const n=traffic.nearestEdge(c2.x,c2.z,c2.yaw);if(n)c2.ai={e:n.e.id,s:n.s,turn:null,ts:0,v:0,want:12,wait:0};else c2.keep=false;}continue;}
   c2.siren=true;c2.ai=null;
   // pursuit: aim at where you'll be, full gas, ram; crew gets out when you're on foot nearby
   const lead=ST.mode==='car'&&ST.car?.6:0,ax=tx+(ST.car?ST.car.vx:0)*lead,az=tz+(ST.car?ST.car.vz:0)*lead;let want2=Math.atan2(ax-c2.x,az-c2.z)-c2.yaw;while(want2>Math.PI)want2-=2*Math.PI;while(want2<-Math.PI)want2+=2*Math.PI;
   const steer=Math.max(-1,Math.min(1,-want2*2.2)),thr=ST.mode==='foot'&&d<14?-.6:1;
   K.stepCar(c2,dt,{thr,steer,hb:Math.abs(want2)>1.2&&c2.vf>9});K.collideWorld(c2,city);
   if(ST.mode==='foot'&&d<16&&c2.cop.crew>0&&Math.abs(c2.vf)<3){c2.cop.crew--;const p=P.makePerson(kits.m,clips,{x:c2.x+Math.cos(c2.yaw)*2,z:c2.z-Math.sin(c2.yaw)*2,role:'cop',outfit:1,hair:1,hp:70});p.cop=true;p.copCol=true;cops.push(p);}}
  if(want){if(!seen){ST.lostT+=dt;if(ST.lostT>6+want*2){ST.wanted--;ST.lostT=0;if(!ST.wanted){say('You lost them.',2);}}}else ST.lostT=Math.max(0,ST.lostT-dt*2);}
  if(ST.cuff>1.4&&ST.mode==='foot'){busted();}
  if(!want)ST.cuff=0;}
 function copShoot(p){SFX.gun();const miss=Math.random()<.45+(ST.mode==='car'?.25:0);fx.push({kind:'tracer',x0:p.x,y0:p.y+1.4,z0:p.z,x1:player.x+(miss?(Math.random()-.5)*3:0),y1:player.y+1.2,z1:player.z+(miss?(Math.random()-.5)*3:0),t:.08});
  if(!miss){if(ST.mode==='car'&&ST.car){ST.car.health-=25;}else hurt(9);}}
 function hurt(n){ST.hp-=n;cam.shake=.25;vibrate(30);if(player&&player.anim!=='hitHead'&&ST.mode==='foot'&&!ST.air)P.play(player,'stumble',{fade:.05,restart:true});if(ST.hp<=0)wasted();}
 function wasted(){if(W.phase!=='play'||ST.deadT>0)return;ST.hp=0;ST.deadT=4;big('WASTED','#d8261e',4);SFX.fail();if(ST.mode==='car')leaveCar(true);P.play(player,'die',{fade:.1});player.dead=true;}
 function busted(){if(ST.deadT>0)return;ST.deadT=4;ST.busted=true;big('BUSTED','#3a8dff',4);SFX.fail();P.play(player,'foldArms',{fade:.2});}
 function respawn(){const fine=Math.min(ST.money,ST.busted?150:100);ST.money-=fine;store.money=ST.money;saveStore(store);
  if(ST.busted){ST.hasGun=false;ST.ammo=0;ST.weapon=0;}ST.busted=false;ST.hp=100;ST.wanted=0;ST.heat=0;ST.cuff=0;player.dead=false;player.x=HOME.x;player.z=HOME.z;player.yaw=HOME.yaw;cam.yaw=HOME.yaw;
  for(const p of cops)p.gone=true;for(const c2 of traffic.cars)if(c2.cop){c2.keep=false;c2.cop=null;c2.siren=false;}
  if(ST.mission)failMission('You\'re out of action.');say(`Back home. -$${fine} ${fine?'(medical bills, or the lawyer)':''}`,3);P.play(player,'idle',{fade:0});}

 // ---------------------------------------------------------------- cars: getting in and out
 const allCars=()=>traffic?traffic.cars.concat(traffic.parked):[];
 function nearCar(){let best=null,bd=4.2;for(const c2 of allCars()){if(c2.dead||c2.burnt)continue;const d=Math.hypot(c2.x-player.x,c2.z-player.z)-c2.M.L*.3;if(d<bd){bd=d;best=c2;}}return best;}
 function enterCar(c2){ST.enter={car:c2,t:0};SFX.door();
  if(c2.ai||c2.loose){// drag the driver out: they run off yelling
   const side=K.rgt(c2);const p=P.makePerson(kits[rand()<.5?'m':'f'],clips,{x:c2.x+side[0]*1.7,z:c2.z+side[1]*1.7,outfit:Math.floor(rand()*6),hair:Math.floor(rand()*4)});const g=deal&&deal();p.face=g?g.id:null;p.faceT=faceFor(p.face);
   p.fear=8;p.fleeFrom=[player.x,player.z];peds.push(p);c2.ai=null;c2.loose=null;if(ST.wanted||nearCops(30))crime(1);
   const i=traffic.cars.indexOf(c2);if(i>=0){traffic.cars.splice(i,1);traffic.parked.push(c2);}}
  else if(c2.parked&&rand()<.25){c2.alarm=6;SFX.alarm();}
  c2.parked=false;c2.keep=true;}
 function nearCops(r){return cops.some(p=>!p.dead&&Math.hypot(p.x-player.x,p.z-player.z)<r)||traffic.cars.some(c2=>c2.cop&&Math.hypot(c2.x-player.x,c2.z-player.z)<r);}
 function leaveCar(dead){const c2=ST.car;if(!c2)return;const side=K.rgt(c2);player.x=c2.x+side[0]*1.6;player.z=c2.z+side[1]*1.6;player.yaw=c2.yaw;[player.x,player.z]=P.pushOut(city,player.x,player.z,.4);
  c2.driverPlayer=false;c2.parked=!dead;ST.car=null;ST.mode='foot';SFX.door();cam.yaw=c2.yaw;cam.dist=4.8;}

 // ---------------------------------------------------------------- actions
 function press(id,down){if(W.phase!=='play')return;
  if(down){if(id==='jump')jump();if(id==='attack')attack();if(id==='car')carButton();if(id==='weapon')switchWeapon();if(id==='horn'){SFX.honk();honkAt();}if(id==='buy')buyOutfit();}}
 function keyPress(k){if(k==='f'||k==='enter')carButton();if(k===' '&&ST.mode==='foot')jump();if(k==='j')attack();if(k==='q')switchWeapon();if(k==='h'&&ST.mode==='car'){SFX.honk();honkAt();}}
 function tapWorld(){if(ST.mode==='foot')attack();}
 function honkAt(){threats.push({x:player.x,z:player.z,r:6,k:.2,t:.2});}
 function carButton(){if(ST.deadT>0)return;if(ST.mode==='car'){if(Math.abs(ST.car.vf)<9)leaveCar();return;}if(ST.enter)return;const c2=nearCar();if(c2)enterCar(c2);}
 function switchWeapon(){if(!ST.hasGun)return;ST.weapon=ST.weapon?0:1;SFX.pick();}
 function jump(){if(ST.mode!=='foot'||ST.air||ST.deadT>0)return;ST.air=true;ST.jumpV=5.4;P.play(player,'jumpStart',{fade:.05,restart:true,speed:1.6});}
 function attack(){if(W.inside)return;if(ST.mode!=='foot'||ST.attackCD>0||ST.deadT>0)return;const tgt=autoTarget(ST.weapon?40:2.2);
  if(ST.weapon===1&&ST.ammo>0){ST.attackCD=.32;ST.ammo--;SFX.gun();P.play(player,'gunShoot',{fade:.05,restart:true,speed:1.5});ST.busy=.35;
   if(tgt)player.yaw=Math.atan2(tgt.x-player.x,tgt.z-player.z);const [hx,hy,hz]=handPos();let ex=hx+Math.sin(player.yaw)*40,ey=hy,ez=hz+Math.cos(player.yaw)*40;
   if(tgt&&Math.random()<.85){ex=tgt.x;ey=tgt.y+1.3;ez=tgt.z;damage(tgt,34,Math.sin(player.yaw)*3,Math.cos(player.yaw)*3);}
   fx.push({kind:'tracer',x0:hx,y0:hy,z0:hz,x1:ex,y1:ey,z1:ez,t:.07},{kind:'flash',x:hx+Math.sin(player.yaw)*.3,y:hy,z:hz+Math.cos(player.yaw)*.3,t:.05});
   threats.push({x:player.x,z:player.z,r:40,k:1,t:.5});crime(tgt&&tgt.cop?2:1);if(!ST.ammo){ST.weapon=0;say('Out of ammo.',1.5);}
   // shoot a car: hurts it
   for(const c2 of allCars()){const d=Math.hypot(c2.x-ex,c2.z-ez);if(!tgt&&d<3)c2.health-=30;}}
  else{ST.attackCD=.45;ST.combo=(ST.combo+1)%2;P.play(player,ST.combo?'cross':'jab',{fade:.05,restart:true,speed:1.5});ST.busy=.4;
   setTimeout(()=>{if(!player)return;const t2=autoTarget(1.9);if(t2){SFX.punch();damage(t2,14,Math.sin(player.yaw)*2,Math.cos(player.yaw)*2);if(!t2.cop&&!t2.dead)t2.fear=6;t2.fleeFrom=[player.x,player.z];crime(t2.cop?2:1);}else voice(200,.05,.04,'sine');},180);
   if(tgt)player.yaw=Math.atan2(tgt.x-player.x,tgt.z-player.z);}}
 function autoTarget(range){let best=null,bs=1e9;const fy=player.yaw;for(const p of peds.concat(cops)){if(p.dead)continue;const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);if(d>range)continue;
   let da=Math.atan2(dx,dz)-fy;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;if(Math.abs(da)>(range<3?1.1:.7))continue;const sc=d+Math.abs(da)*8-(p.cop?3:0);if(sc<bs){bs=sc;best=p;}}return best;}
 function damage(p,n,kx,kz){p.hp-=n;p.fear=8;p.fleeFrom=[player.x,player.z];fx.push(...blood(p.x,p.y+1.3,p.z,6));
  if(p.hp<=0&&!p.dead){p.dead=true;p.deadT=0;P.knock(p,kx,kz,1.5);P.play(p,'die',{fade:.05});ST.stats.killed++;crime(p.cop?3:2);if(Math.random()<.5)pickups.push({kind:'cash',x:p.x,z:p.z,r:1.2,n:10+Math.floor(Math.random()*4)*10});}
  else{P.play(p,'hitHead',{fade:.05,restart:true});p.hitT=.35;}}
 function blood(x,y,z,n){const o=[];for(let i=0;i<n;i++)o.push({kind:'bit',x,y,z,vx:(Math.random()-.5)*3,vy:Math.random()*3,vz:(Math.random()-.5)*3,t:.5+Math.random()*.4,col:[.6,.05,.04]});return o;}
 const handM=new Float32Array(16);
 function handPos(){if(!player)return [0,0,0];const m=player.rig.jointMatrix('hand_r',handM),pm=G.placeY(player.x,player.y,player.z,player.yaw);const x=m[12],y=m[13],z=m[14];return [pm[0]*x+pm[4]*y+pm[8]*z+pm[12],pm[1]*x+pm[5]*y+pm[9]*z+pm[13],pm[2]*x+pm[6]*y+pm[10]*z+pm[14]];}

 // ---------------------------------------------------------------- one frame of play
 function step(dt,t){if(!player)return;W.time=(W.time||0)+dt;ST.hint-=dt;ST.attackCD-=dt;ST.busy-=dt;if(ST.msg){ST.msg.t-=dt;if(ST.msg.t<=0)ST.msg=null;}if(ST.big){ST.big.t-=dt;if(ST.big.t<=0)ST.big=null;}
  for(const k in ST.robbedT)ST.robbedT[k]-=dt;cam.userT-=dt;
  for(let i=threats.length-1;i>=0;i--){threats[i].t-=dt;if(threats[i].t<=0)threats.splice(i,1);}
  if(ST.deadT>0){ST.deadT-=dt;player.rig.update(dt);if(ST.deadT<=0)respawn();stepWorld(dt);return;}
  const [sx,sy]=stick();
  if(ST.enter){ST.enter.t+=dt;const c2=ST.enter.car,side=K.rgt(c2),dx=c2.x+side[0]*1.3,dz=c2.z+side[1]*1.3;player.x+=(dx-player.x)*Math.min(1,dt*8);player.z+=(dz-player.z)*Math.min(1,dt*8);P.play(player,'interact',{speed:2});
   if(ST.enter.t>.45){ST.mode='car';ST.car=c2;c2.driverPlayer=true;ST.enter=null;c2.vx*=.2;c2.vz*=.2;cam.dist=7;}player.rig.update(dt);stepWorld(dt);return;}
  if(ST.mode==='foot')stepFoot(dt,sx,sy);else stepDrive(dt,sx,sy);
  stepWorld(dt);missionStep(dt);doors(dt);
  // markers: start jobs / robberies
  for(const m of jobMarkers()){if(Math.hypot(m.x-player.x,m.z-player.z)>(ST.mode==='car'?7:2.6))continue;
   if(m.kind.startsWith('start:')&&!ST.mission){const id=m.kind.slice(6);if(id==='chili'&&ST.mode==='car'||id!=='chili'||true)startMission(id);}
   if(m.kind.startsWith('rob:')&&ST.mode==='foot'){const r=ROBS.find(q=>'rob:'+q.id===m.kind);if(!ST.weapon){if(ST.hint<=0){say(`Rob ${r.name}: you need a gun out (find one at Fountain Square).`,3);ST.hint=4;}}
    else{ST.rob=(ST.rob||0)+dt;if(ST.rob>.1&&!ST.robbing){ST.robbing=r;SFX.alarm();say(`"Take it, take it!" Hold still while they empty the register…`,3);}if(ST.rob>4){ST.rob=0;ST.robbing=null;ST.robbedT[r.id]=120;cash(250+Math.floor(rand()*5)*50,`from ${r.name}`);crime(2);threats.push({x:r.x,z:r.z,r:30,k:1,t:2});}}}}
  if(ST.robbing&&Math.hypot(ST.robbing.x-player.x,ST.robbing.z-player.z)>3){ST.robbing=null;ST.rob=0;say('You ran off before they finished.',2);}
  // pickups
  for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];if(Math.hypot(p.x-player.x,p.z-player.z)>(ST.mode==='car'?2.6:p.r))continue;
   if(p.kind==='gun'){ST.hasGun=true;ST.ammo+=48;ST.weapon=1;say('PISTOL. Tap ATTACK (or J) to shoot: it aims for you.',3);SFX.pick();pickups.splice(i,1);setTimeout(()=>pickups.push({kind:'gun',x:p.x,z:p.z,r:p.r}),60000);}
   else if(p.kind==='cash'){cash(p.n,'');pickups.splice(i,1);}
   else if(p.kind==='health'){if(ST.hp<100){ST.hp=100;SFX.pick();pickups.splice(i,1);setTimeout(()=>pickups.push(p),45000);}}
   else if(p.kind==='goetta'){ST.pk.add(p.i);store.pk=[...ST.pk];saveStore(store);pickups.splice(i,1);cash(100,'');big(`HIDDEN GOETTA ${ST.pk.size} OF ${PK_SPOTS.length}`,'#ffb347',2.5);}}}

 // ---- walk-in places (rooms in mw/interiors.js, built far off the map; a door teleports you). ENTRANCES = the doors on
 // the street; a room's `links` = its doors and stairs (to another room or back out to the street).
 const SR=IN.SLOWRIDE;const entSpots={};
 function entSpot(id){if(entSpots[id])return entSpots[id];const e=IN.ENTRANCES.find(q=>q.id===id);if(!e)return null;const b=city.blds.find(q=>q.lm===e.lm);if(!b)return null;return entSpots[id]={...IN.entranceSpot(e,b),e};}
 function srOutside(){return entSpot('slowride');}
 function mdOutside(){return entSpot('momdad');}
 const OUTFIT_COST=150,OUTFITS=[0,2,3,4,5];
 const CARLOS_LINES=['Welcome to Slow Ride! Everything on the wall is one of a kind.','Those Levi\'s just came in this morning.','Crystal found that jacket at an estate sale in Fort Thomas.',"If it doesn't fit, it's vintage. That's the look.",'Jeans are sorted by waist on the middle rack.','Check the window — new boots.'];
 const HOME_LINES=['Hey! You\'re home early.','The dogs already ate, don\'t let them tell you otherwise.','Want to order pizza tonight?','Did you see the Colts score?','Shoes off, I just vacuumed.'];
 const FOLKS_LINES={dad:['Dad: Hey bud! Grab a pop from the fridge.','Dad: Bengals are on later. You staying?','Dad: Wipe your feet, your mother just did the floors.','Dad: Did you see the river today? Barge traffic all morning.','Dad: You hungry? There\'s Skyline in the freezer.'],
  mom:['Mom: Hi honey! Are you hungry?','Mom: Take your shoes off, the floors are new.','Mom: Call your grandma back, she asked about you.','Mom: There\'s goetta in the fridge if you want breakfast.','Mom: Did you bring the dogs? Bring the dogs next time.']};
 const roomOf=id=>IN.ROOMS[id];
 function meshOf(id){if(!roomMesh[id])roomMesh[id]=RK.buildRoom(R,roomOf(id),cityArt);return roomMesh[id];}
 function doors(dt){ST.doorCD=(ST.doorCD||0)-dt;if(ST.mode!=='foot'||ST.deadT>0||ST.doorCD>0)return;
  if(!W.inside){if(ST.noEnter){if(IN.ENTRANCES.every(e=>{const d=entSpot(e.id);return !d||Math.hypot(player.x-d.x,player.z-d.z)>2.2;}))ST.noEnter=false;else return;}
   for(const e of IN.ENTRANCES){const d=entSpot(e.id);if(!d||Math.hypot(player.x-d.x,player.z-d.z)>=1.6)continue;
    if(ST.wanted>0){if(ST.hint<=0){say(roomOf(e.room).hud[0]+': lose the cops before you go in.',2.5);ST.hint=3;}return;}enterRoom(e.room,e.at,e.face);return;}return;}
  const r=roomOf(W.inside),L=IN.linkAt(r,player.x,player.z);
  if(L){if(L.to==='out'){leaveRoom(L.exit);return;}enterRoom(L.to,L.at,L.face,true);if(L.say)say(L.say,1.6);return;}
  if(W.inside==='slowride'&&carlos){const n=Math.hypot(player.x-carlos.x,player.z-carlos.z);ST.nearCarlos=n<2.6;if(ST.nearCarlos&&!ST.carlosHi){ST.carlosHi=true;say('Carlos: '+CARLOS_LINES[Math.floor(rand()*CARLOS_LINES.length)],4);P.play(carlos,'talk');}if(!ST.nearCarlos&&ST.carlosHi&&n>4){ST.carlosHi=false;P.play(carlos,'idle');}}
  for(const f of folks[W.inside]||[]){const n=Math.hypot(player.x-f.x,player.z-f.z),L2=f.who==='partner'?HOME_LINES.map(t=>(store.who==='amber'?'Sean: ':'Amber: ')+t):FOLKS_LINES[f.who]||r.lines&&r.lines[f.who];if(n<2.4&&!f.hi){f.hi=true;if(L2)say(L2[Math.floor(rand()*L2.length)],4);P.play(f,'talk');f.yaw=Math.atan2(player.x-f.x,player.z-f.z);}
   if(n>4&&f.hi){f.hi=false;P.play(f,'idle');}}}
 function enterRoom(id='slowride',at,face,within){const r=roomOf(id);meshOf(id);W.inside=id;const [x,z]=IN.toWorld(r,...(at||r.spawn));const yaw=IN.yawOf(r,face||r.face||[0,1]);
  player.x=x;player.z=z;player.y=.15;player.yaw=yaw;cam.yaw=yaw;cam.pitch=.22;cam.tx=x;cam.tz=z;cam.cd=null;ST.doorCD=.9;
  if(id==='slowride'&&!carlos){const [cx,cz]=IN.toWorld(SR,...SR.carlos);carlos=P.makePerson(kits.m,clips,{x:cx,z:cz,yaw:Math.PI,face:'carlos-valle',outfit:3,hair:1,role:'shop'});carlos.faceT=faceFor('carlos-valle');carlos.y=.15;P.play(carlos,'idle');}
  // at Home, whoever you didn't pick is there (Sean or Amber)
  const people=id==='indyhome'?{partner:[store.who==='amber'?'sean':'amber',5.6,7.4,{kit:store.who==='amber'?'m':'f',outfit:2,hair:store.who==='amber'?1:2,yaw:Math.PI}]}:r.people;
  if(people&&!folks[id]){folks[id]=Object.entries(people).map(([who,[face,lx,lz,o={}]])=>{const [px,pz]=IN.toWorld(r,lx,lz);const f=P.makePerson(o.kit==='f'?kits.f:kits.m,clips,{x:px,z:pz,yaw:o.yaw??0,face,outfit:o.outfit??2,hair:o.hair??1,role:'home'});
    f.faceT=faceFor(face);f.y=.15;f.who=who;P.play(f,'idle');return f;});if(id==='momdad')homeFolks=folks[id];}
  SFX.pick();if(!within)big(r.hud[0],r.hud[2],2);}
 function leaveRoom(exit){const d=entSpot(exit||IN.ENTRANCES.find(e=>e.room===W.inside)?.id);W.inside=null;if(!d)return;player.x=d.x+d.n[0]*.6;player.z=d.z+d.n[1]*.6;player.yaw=d.yaw;cam.yaw=d.yaw;cam.cd=null;cam.tx=player.x;cam.tz=player.z;ST.doorCD=1.2;ST.noEnter=true;ST.carlosHi=false;ST.nearCarlos=false;for(const k in folks)for(const f of folks[k])f.hi=false;}
 function buyOutfit(){if(!ST.nearCarlos)return;if(ST.money<OUTFIT_COST){say("Carlos: Come back when you've got $"+OUTFIT_COST+'.',2.5);return;}
  const i=OUTFITS.indexOf(player.outfit);player.outfit=OUTFITS[(i+1)%OUTFITS.length];store.outfit=player.outfit;cash(-OUTFIT_COST,'');saveStore(store);SFX.pick();say('Carlos: Looking sharp. Very 1978.',2.5);}
 function stepFoot(dt,sx,sy){const p=player;const mag=Math.hypot(sx,sy),run=mag>.62||keys.has('shift');
  const fwd=[Math.sin(cam.yaw),Math.cos(cam.yaw)],right=[-fwd[1],fwd[0]];// screen right = camera's right
  if(mag>.12&&ST.busy<=0){const dx=fwd[0]*-sy+right[0]*sx,dz=fwd[1]*-sy+right[1]*sx;P.turnTo(p,Math.atan2(dx,dz),dt*10);p.speed=run?6.2:2.1*Math.min(1,mag/.6+.2);}
  else p.speed=ST.busy>0?0:Math.max(0,p.speed-dt*20);
  if(ST.air){ST.jumpV-=16*dt;p.y+=ST.jumpV*dt;const g=CITY.heightAt(p.x,p.z)+P.curbAt(city,p.x,p.z);if(p.y<=g&&ST.jumpV<0){p.y=g;ST.air=false;P.play(p,'jumpLand',{fade:.05,speed:2});ST.busy=.12;}else if(ST.jumpV<1)P.play(p,'jumpAir',{fade:.1});}
  const vx=Math.sin(p.yaw)*p.speed,vz=Math.cos(p.yaw)*p.speed;let nx=p.x+vx*dt,nz=p.z+vz*dt;[nx,nz]=P.pushOut(city,nx,nz,.35);
  // cars are solid; a moving car knocks you down
  for(const c2 of allCars()){if(Math.abs(c2.x-nx)>5||Math.abs(c2.z-nz)>5)continue;const h=K.vsCircle(c2,nx,nz,.4);if(!h)continue;const sp=Math.hypot(c2.vx,c2.vz);
   if(sp>5&&!c2.driverPlayer){hurt(sp*1.6);P.knock(p,c2.vx*.8,c2.vz*.8,3);ST.air=true;ST.jumpV=3;}nx-=h.nx*h.d;nz-=h.nz*h.d;}
  p.vx=(nx-p.x)/dt;p.vz=(nz-p.z)/dt;p.x=nx;p.z=nz;if(!ST.air)p.y=CITY.heightAt(p.x,p.z)+P.curbAt(city,p.x,p.z);
  if(!ST.air&&ST.busy<=0){if(p.speed>4)P.play(p,'run',{speed:1});else if(p.speed>.3)P.play(p,'walk',{speed:p.speed/1.5});else P.play(p,ST.weapon?'gunIdle':'idle');}
  p.rig.update(dt);
  // camera drifts back behind you while you walk
  if(cam.userT<=0&&p.speed>1){let d=p.yaw-cam.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;cam.yaw+=d*Math.min(1,dt*1.2);}
  ST.near=nearCar();}

 function stepDrive(dt,sx,sy){const c2=ST.car;let thr=0;if(held('gas')||keys.has('w')||keys.has('arrowup'))thr=1;if(held('brake')||keys.has('s')||keys.has('arrowdown'))thr=-1;
  if(!touch.stick&&!keys.size&&!thr){}else if(touch.stick&&!held('gas')&&!held('brake')){thr=Math.max(-1,Math.min(1,-sy*1.3));if(Math.abs(thr)<.2)thr=0;}
  const hb=held('drift')||keys.has(' ');const steer=sx;
  const sub=3;let hard=0;for(let i=0;i<sub;i++){K.stepCar(c2,dt/sub,{thr:c2.health>0?thr:0,steer,hb});hard=Math.max(hard,K.collideWorld(c2,city));}
  if(hard>3){c2.health-=hard*7;cam.shake=Math.min(.6,hard*.04);SFX.crash(Math.min(1.4,hard/12));vibrate(Math.min(80,hard*4));ST.stats.crashes++;}
  player.x=c2.x;player.z=c2.z;player.y=c2.y+.25;player.yaw=c2.yaw;P.play(player,'drive');player.rig.update(dt);
  A.set(Math.min(1.3,Math.abs(c2.vf)/c2.M.top*1.6+.08),Math.abs(thr),c2.skid,true);
  // running people over
  for(const p of peds.concat(cops)){if(p.dead&&p.ragdoll<=0)continue;if(Math.abs(p.x-c2.x)>4||Math.abs(p.z-c2.z)>4)continue;const sp=Math.hypot(c2.vx,c2.vz);if(sp<3.5)continue;
   const h=K.vsCircle(c2,p.x,p.z,.45);if(!h)continue;if(p.ragdoll>0)continue;P.knock(p,c2.vx*1.05,c2.vz*1.05,2+sp*.12);p.hp-=sp*5;SFX.crash(.5);fx.push(...blood(p.x,p.y+1,p.z,5));
   if(p.hp<=0&&!p.dead){p.dead=true;p.deadT=0;ST.stats.killed++;crime(p.cop?3:2);}else crime(1);c2.vx*=.94;c2.vz*=.94;}
  // on the sidewalk at speed: people run
  if(CITY.surfaceAt(city,c2.x,c2.z)==='walk'&&Math.abs(c2.vf)>6)threats.push({x:c2.x+c2.vx*.6,z:c2.z+c2.vz*.6,r:14,k:.5,t:.3});}

 function stepWorld(dt){
  if(ST.mode!=='car')A.set(0,0,0,false);
  const px=player.x,pz=player.z;
  const obstacles=[{x:px,z:pz,r:ST.mode==='car'?2.2:.6}];for(const p of peds)if(!p.dead&&CITY.surfaceAt(city,p.x,p.z)==='road')obstacles.push({x:p.x,z:p.z,r:.6});
  traffic.step(dt,{obstacles});traffic.maintain(px,pz,22);
  // loose cars + every car vs every other near you
  const near=allCars().filter(c2=>Math.abs(c2.x-px)<70&&Math.abs(c2.z-pz)<70);
  for(const c2 of near){if(c2.loose)traffic.stepLoose(c2,dt);else if(!c2.ai&&!c2.driverPlayer&&!c2.cop&&(Math.abs(c2.vx)+Math.abs(c2.vz)>.05)){K.stepCar(c2,dt,{thr:0,steer:0,hb:true});K.collideWorld(c2,city);}
   if(c2.health<=0&&!c2.dead){c2.dead=true;c2.fireT=5;}if(c2.fireT>0){c2.fireT-=dt;if(Math.random()<dt*20)fx.push({kind:'fire',x:c2.x+(Math.random()-.5),y:c2.y+1,z:c2.z+(Math.random()-.5),vy:2,t:.6});if(c2.fireT<=0)explode(c2);}
   else if(c2.health<c2.M.hp*.35&&Math.random()<dt*8)fx.push({kind:'smoke',x:c2.x+Math.sin(c2.yaw)*c2.M.L*.4,y:c2.y+1,z:c2.z+Math.cos(c2.yaw)*c2.M.L*.4,vy:1.4,t:1.4});
   if(c2.alarm>0){c2.alarm-=dt;if(Math.random()<dt*2)SFX.alarm();}}
  for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){const a=near[i],b=near[j];if(Math.abs(a.x-b.x)>7||Math.abs(a.z-b.z)>7)continue;const h=K.vsCar(a,b);if(!h)continue;
   if(a.ai&&!b.driverPlayer&&b.ai){continue;}// two traffic cars don't bump each other (they keep their distance)
   const imp=K.resolveCars(a,b,h);if(imp>2){for(const q of [a,b]){q.health-=imp*6;if(q.ai)traffic.loosen(q);}if(a.driverPlayer||b.driverPlayer){SFX.crash(Math.min(1.4,imp/10));cam.shake=Math.min(.5,imp*.04);const other=a.driverPlayer?b:a;if(other.cop)crime(2);else if(imp>6&&(other.ai||other.loose))crime(1);}}}
  for(const p of peds){if(!p.dead||p.ragdoll>0)P.stepPed(p,dt,envFor());p.rig.update(dt);if(p.faceT)p.faceT.tick();}
  stepPolice(dt);for(const p of cops){p.rig.update(dt);}
  keepPeds(px,pz,24);
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t-=dt;if(f.vy!=null){f.y+=f.vy*dt;}if(f.kind==='bit'){f.x+=f.vx*dt;f.z+=f.vz*dt;f.vy-=12*dt;}if(f.t<=0)fx.splice(i,1);}
  if(player.faceT)player.faceT.tick();
  const sirenK=traffic.cars.reduce((m,c2)=>c2.siren?Math.max(m,1-Math.hypot(c2.x-px,c2.z-pz)/120):m,0);A.siren(Math.max(0,sirenK),performance.now()/1000);
  if(cam.shake>0)cam.shake-=dt;}
 function explode(c2){c2.burnt=true;SFX.boom();cam.shake=.8;fx.push({kind:'boom',x:c2.x,y:c2.y+1,z:c2.z,t:.6});for(let i=0;i<16;i++)fx.push({kind:'fire',x:c2.x+(Math.random()-.5)*3,y:c2.y+1,z:c2.z+(Math.random()-.5)*3,vy:3+Math.random()*3,t:.8});
  threats.push({x:c2.x,z:c2.z,r:40,k:1,t:1});const d=Math.hypot(player.x-c2.x,player.z-c2.z);if(d<6){if(ST.car===c2)wasted();else hurt((6-d)*14);}
  for(const p of peds.concat(cops)){const dd=Math.hypot(p.x-c2.x,p.z-c2.z);if(dd<6&&!p.dead){p.dead=true;p.deadT=0;P.knock(p,(p.x-c2.x)*2,(p.z-c2.z)*2,6);}}
  c2.vx=0;c2.vz=0;if(ST.car===c2&&ST.mode==='car')wasted();}

 // ---------------------------------------------------------------- camera
 function camera(dt){if(cam.over){const o=cam.over;cam.x=o[0];cam.y=o[1];cam.z=o[2];cam.tx=o[3];cam.ty=o[4];cam.tz=o[5];return;}if(W.phase!=='play'||!player)return;
  if(ST.mode==='car'&&ST.car){const c2=ST.car,sp=Math.abs(c2.vf);let want=c2.yaw;if(c2.vf<-2)want=c2.yaw;if(cam.userT<=0){let d=want-cam.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;cam.yaw+=d*Math.min(1,dt*3.2);cam.pitch+=(.2-cam.pitch)*Math.min(1,dt*2);}
   cam.dist+=((7+sp*.07)-cam.dist)*Math.min(1,dt*2);cam.fov+=((1.05+Math.min(.28,sp*.006))-cam.fov)*Math.min(1,dt*2);cam.tx=c2.x;cam.ty=c2.y+1.5;cam.tz=c2.z;}
  else{cam.dist+=(4.8-cam.dist)*Math.min(1,dt*3);cam.fov+=(1.05-cam.fov)*Math.min(1,dt*3);cam.tx+=(player.x-cam.tx)*Math.min(1,dt*14);cam.ty+=(player.y+1.55-cam.ty)*Math.min(1,dt*10);cam.tz+=(player.z-cam.tz)*Math.min(1,dt*14);}
  // pull in when a building is behind
  const dx=-Math.sin(cam.yaw)*Math.cos(cam.pitch),dy=Math.sin(cam.pitch),dz=-Math.cos(cam.yaw)*Math.cos(cam.pitch);let d=cam.dist;
  for(let k=.6;k<cam.dist;k+=.4){const x=cam.tx+dx*k,y=cam.ty+dy*k,z=cam.tz+dz*k;let hit=false;for(const b of city.index.near(x,z,.5))if(b.kind==='bldg'&&x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3&&y<b.top+.5){hit=true;break;}if(hit){d=Math.max(.8,k-.4);break;}}
  cam.cd=cam.cd==null?d:Math.min(d,cam.cd+(d-cam.cd)*Math.min(1,dt*3));if(d<cam.cd)cam.cd=d;
  cam.x=cam.tx+dx*cam.cd;cam.y=Math.max(.5,cam.ty+dy*cam.cd);cam.z=cam.tz+dz*cam.cd;
  if(W.inside){// keep the camera inside the shop: shorter boom, clamped to the walls and under the ceiling
   const r=IN.ROOMS[W.inside],m=.25,ex=r.outdoor?4:0;let k=Math.min(cam.cd,r.outdoor?4.5:3);cam.cd=k;for(;k>.4;k-=.1){const x=cam.tx+dx*k,y=cam.ty+dy*k,z=cam.tz+dz*k;if(x>r.x0+m-ex&&x<r.x0+r.W-m+ex&&z>r.z0+m-ex&&z<r.z0+r.D-m&&y<(r.outdoor?6:r.H-.2))break;}
   cam.cd=k;cam.x=cam.tx+dx*k;cam.y=Math.min(r.H-.2,Math.max(.4,cam.ty+dy*k));cam.z=cam.tz+dz*k;}}

 // ---------------------------------------------------------------- light: sun shadow map (static city), headlights
 const shadowState={key:'',sun:null,frames:0};
 // only the half of the map you can see from here (Cincinnati | the road north + Indy) is drawn
 function nearWorlds(x,z,m=1000){return worlds.filter(w=>x>w.box.x0-m&&x<w.box.x1+m&&z>w.box.z0-m&&z<w.box.z1+m);}
 function updateShadow(day,eye,tgt){if(!day.shadowK||!worlds.length)return;// the square covers what the camera looks at: from just behind it to ~300 m ahead
  let fx=tgt[0]-eye[0],fz=tgt[2]-eye[2];const fl=Math.hypot(fx,fz);if(fl<.01){fx=0;fz=0;}else{fx/=fl;fz/=fl;}const reach=Math.min(150,Math.max(60,eye[1]*1.5));
  const cx=Math.round((eye[0]+fx*reach)/24)*24,cz=Math.round((eye[2]+fz*reach)/24)*24,sun=day.sun;
  const turned=!shadowState.sun||(sun[0]*shadowState.sun[0]+sun[1]*shadowState.sun[1]+sun[2]*shadowState.sun[2])<.99997;
  const key=cx+','+cz;if(key===shadowState.key&&!turned)return;shadowState.key=key;shadowState.sun=sun;shadowState.frames++;
  const vp=LT.shadowView(cx,cz,sun);if(!R.shadowBegin(vp,LT.SH_SIZE))return;const I0=G.placeY(0,0,0,0);for(const wd of nearWorlds(cam.tx,cam.tz,500))for(const m of wd.casters)R.shadowDraw(m.m,I0);R.shadowEnd();}
 // the car you're in (or next to) throws two headlight beams; the two nearest other moving cars one each
 function headlights(day){if(day.lamps<=0)return [];const out=[],on=day.lamps;
  const beams=(c2,two)=>{const f=[Math.sin(c2.yaw),0,Math.cos(c2.yaw)],r=[Math.cos(c2.yaw),0,-Math.sin(c2.yaw)],L=c2.M.L/2;
   for(const sx of two?[-1,1]:[0])out.push({p:[c2.x+f[0]*(L+.3)+r[0]*sx*.6,(c2.y||0)+.75,c2.z+f[2]*(L+.3)+r[2]*sx*.6],c:[2.6*on,2.4*on,2*on],r:34,dir:nrm([f[0],-.12,f[2]]),cos:.86});};
  const mine=ST.mode==='car'&&ST.car?ST.car:null;if(mine&&!mine.burnt)beams(mine,true);
  const near=traffic.cars.filter(c2=>c2!==mine&&!c2.burnt).map(c2=>[Math.hypot(c2.x-cam.tx,c2.z-cam.tz),c2]).filter(a=>a[0]<70).sort((a,b)=>a[0]-b[0]).slice(0,2);
  for(const [,c2] of near)beams(c2,false);return out;}

 // ---------------------------------------------------------------- drawing
 let lastT=0;const tmpM=new Float32Array(16);
 function draw(t){const dt=Math.min(.05,t-lastT||.016);lastT=t;
  hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hud.width,hud.height);hx.setTransform(L.k,0,0,L.k,0,0);
  if(!world||!traffic){drawLoading();return;}
  camera(dt);const w=Math.round(L.w*L.k*(L.k>1.4?.8:1)),h=Math.round(L.h*L.k*(L.k>1.4?.8:1));
  const sh=cam.shake>0?cam.shake*.25:0;const eye=[cam.x+(Math.random()-.5)*sh,cam.y+(Math.random()-.5)*sh,cam.z+(Math.random()-.5)*sh],tgt=[cam.tx,cam.ty,cam.tz];
  const proj=G.perspective(cam.fov,w/h,.25,900),view=G.lookAt(eye,tgt);
  W.hour=(W.hour+dt*W.timeK*24/LT.DAY_SECS)%24;const day=LT.dayState(W.hour);W.day=day;
  let frame;if(W.inside&&IN.ROOMS[W.inside].outdoor)frame={sun:day.sun,skyTop:day.skyTop,skyHor:day.skyHor,sky:day.sky,ground:day.ground,sunCol:day.sunCol,fog:day.fog,fogNear:300,fogFar:900,clear:day.skyHor||day.fog,stars:day.stars,moon:day.moon};else if(W.inside)frame={sun:day.sun,skyTop:day.skyTop,skyHor:day.skyHor,sky:[.55,.6,.68],ground:[.3,.27,.24],sunCol:[1.2,1.1,.95],fog:[.15,.12,.1],fogNear:300,fogFar:600,clear:[.15,.12,.1]};
  else{updateShadow(day,eye,tgt);const NW=nearWorlds(cam.tx,cam.tz),lights=LT.pickLights(NW.length===1?NW[0].lampPos:NW.flatMap(w=>w.lampPos),cam.tx,cam.tz,day.lamps,headlights(day));
   frame={sun:day.sun,skyTop:day.skyTop,skyHor:day.skyHor,skyBot:day.skyBot,sunCol:day.sunCol,sunGlow:day.sunGlow,sky:day.sky,ground:day.ground,fog:day.fog,fogNear:130,fogFar:900,hfog:0,clear:day.fog,
    shadowK:day.shadowK,lights,stars:day.stars,moon:day.moon};frame.sunSky=day.sunSky;}
  if(!R.begin({w,h,view,proj,eye,...frame,sun:frame.sun}))return;
  const I=G.placeY(0,0,0,0);
  if(W.inside){const rm=meshOf(W.inside);for(const m of rm.meshes)if(m.m)R.draw(m.m,I,{tex:m.tex,cut:m.cut??.02,unlit:.35});for(const m of rm.glow)R.draw(m.m,I,{tex:m.tex,cut:m.cut??.02,unlit:m.unlit});
   // (faces are painted once their picture has loaded: keep asking, like the street people)
   if(W.inside==='slowride'&&carlos){carlos.rig.update(dt);if(carlos.faceT)carlos.faceT.tick();drawPerson(carlos,3);}
   for(const f of folks[W.inside]||[]){f.rig.update(dt);if(f.faceT)f.faceT.tick();drawPerson(f,3);}if(W.phase==='play'&&ST.mode==='foot')drawPerson(player,2);drawHUD(t);return;}
  for(const wd of nearWorlds(cam.tx,cam.tz)){
  for(const m of wd.meshes){const mk=masks[m.key];R.draw(m.m,I,{tex:m.tex,cut:.02,emis:mk&&day.glow>0?mk.tex:null,glow:day.glow,lit:day.lit,win:mk?mk.win:null,unlit:m.key==='sign'?day.night*.45:0});}
  if(wd.ao)R.draw(wd.ao,I,{tint:[0,0,0,1],unlit:1,blend:true,noDepthWrite:true});
  for(const b of wd.boards)R.draw(b.m,I,{tex:adTex[b.ad]||R.white,unlit:.55+day.night*.35});
  // turning things (wind turbines, the Ferris wheel) and the L trains going round the Loop
  if(wd.spin)for(const sp of wd.spin){if(Math.abs(sp.x-eye[0])+Math.abs(sp.z-eye[2])>1100)continue;R.draw(wd.spinM[sp.key],spinMat(sp.x,sp.y,sp.z,sp.yaw,sp.a0+t*sp.w),{});}
  if(wd.movers)for(const mv of wd.movers){if(Math.abs(mv.path[0][0]-eye[0])+Math.abs(mv.path[0][1]-eye[2])>1600)continue;for(let k=0;k<mv.cars;k++){const q=pathAt(mv,mv.off+t*mv.speed-k*mv.gap);R.draw(wd.movM[mv.key],G.placeY(q.x,mv.y,q.z,q.yaw),{});}}
  if(wd.lamps)R.draw(wd.lamps,I,{unlit:1,tint:day.lamps>0?[1+day.lamps*.5,.95+day.lamps*.3,.8+day.lamps*.1,1]:[.62,.62,.58,1]});
  // traffic lights
  const tt=traffic.t;for(const d of ['ns','ew']){const st=TR.light(d,tt);for(const k of ['r','y','g']){const m=wd.bulbMesh[d+k];if(!m)continue;const on=st===k,col=k==='r'?[1,.12,.08,1]:k==='y'?[1,.75,.1,1]:[.2,1,.35,1];R.draw(m,I,{unlit:1,tint:on?col:[.12,.12,.12,1]});}}}
  // cars
  const fx0=Math.sin(cam.yaw),fz0=Math.cos(cam.yaw);
  const vis=(x,z,r,far=420)=>{const dx=x-eye[0],dz=z-eye[2],d=Math.hypot(dx,dz);if(d<r+6)return true;if(d>far)return false;return (dx*fx0+dz*fz0)/d>-.25;};
  const shA=.32+.25*(day.shadowK||0);
  for(const c2 of allCars()){if(!vis(c2.x,c2.z,4,c2.parked?150:240))continue;drawCar(c2,t,day);
   if(flatQuad&&Math.hypot(c2.x-eye[0],c2.z-eye[2])<120)R.draw(flatQuad,boxM(c2.x,(c2.y||0)+.035,c2.z,c2.yaw,c2.M.Wd*.62,1,c2.M.L*.58),{tex:blob,tint:[0,0,0,shA],unlit:1,blend:true,noDepthWrite:true});}
  // people
  const peopleList=(player&&W.phase==='play'&&ST.mode==='foot'?[player]:[]).concat(peds,cops);
  for(const p of peopleList){if(!vis(p.x,p.z,2,110))continue;const d=Math.hypot(p.x-eye[0],p.z-eye[2]);drawPerson(p,d);
   if(flatQuad&&d<60&&!(p.ragdoll>0))R.draw(flatQuad,boxM(p.x,p.y+.03,p.z,0,.45,1,.45),{tex:blob,tint:[0,0,0,shA*.9],unlit:1,blend:true,noDepthWrite:true});}
  // pickups + markers + effects (blended)
  for(const pk of pickups){if(!vis(pk.x,pk.z,2))continue;const col=pk.kind==='cash'?[.3,1,.35,1]:pk.kind==='gun'?[1,.85,.3,1]:pk.kind==='health'?[1,.3,.3,1]:[1,.6,.2,1];
   R.draw(unitBox,boxM(pk.x,.9+Math.sin(t*3+pk.x)*.15,pk.z,t*2,.35,.35,.35),{tint:col,unlit:.7});}
  for(const m of (W.phase==='play'?jobMarkers():[])){if(!vis(m.x,m.z,3))continue;const pulse=1+Math.sin(t*4)*.05;R.draw(cylMesh,boxM(m.x,.2,m.z,0,2*pulse,3,2*pulse),{tint:[...m.col,.35],unlit:1,alpha:.35,noDepthWrite:true});
   R.draw(unitBox,boxM(m.x,4.2+Math.sin(t*3)*.3,m.z,t*1.5,.45,.45,.45),{tint:[...m.col,1],unlit:1});}
  for(const f of fx){if(f.kind==='tracer'){R.draw(unitBox,segM(f.x0,f.y0,f.z0,f.x1,f.y1,f.z1,.03),{tint:[1,.9,.5,.8],unlit:1,alpha:.8});}
   else if(f.kind==='flash')R.draw(unitBox,boxM(f.x,f.y,f.z,Math.random()*3,.18,.18,.18),{tint:[1,.85,.4,1],unlit:1});
   else if(f.kind==='bit')R.draw(unitBox,boxM(f.x,f.y,f.z,0,.06,.06,.06),{tint:[...f.col,1],unlit:.3});
   else if(f.kind==='smoke'){const k=1.4-f.t;R.draw(unitBox,boxM(f.x,f.y,f.z,f.t,.3+k*.5,.3+k*.5,.3+k*.5),{tint:[.3,.3,.3,.5*f.t],unlit:.4,alpha:.5*f.t,noDepthWrite:true});}
   else if(f.kind==='fire'){const k=f.t;R.draw(unitBox,boxM(f.x,f.y,f.z,f.t*5,.25+k*.3,.25+k*.3,.25+k*.3),{tint:[1,.5+k*.4,.1,.8],unlit:1,alpha:.8,noDepthWrite:true});}
   else if(f.kind==='boom'){const k=.6-f.t;R.draw(unitBox,boxM(f.x,f.y,f.z,0,1+k*12,1+k*10,1+k*12),{tint:[1,.7,.2,f.t],unlit:1,alpha:f.t,noDepthWrite:true});}}
  drawHUD(t);}
 // simple meshes for markers, pickups and effects
 const unitBox=(()=>{const g=WB.geo();WB.boxP(g,-1,-1,-1,1,1,1,[255,255,255,255]);return WB.bake(R,g);})();
 const cylMesh=(()=>{const g=WB.geo();WB.cyl(g,0,0,0,1,1,1,24,[255,255,255,255],{cap:false});return WB.bake(R,g);})();
 // a spinner's matrix: placed at x,y,z, faced by yaw, turned a round its own z axis
 function spinMat(x,y,z,yaw,a){const c=Math.cos(yaw),s=Math.sin(yaw),ca=Math.cos(a),sa=Math.sin(a),o=new Float32Array(16);o[0]=c*ca;o[1]=sa;o[2]=-s*ca;o[4]=-c*sa;o[5]=ca;o[6]=s*sa;o[8]=s;o[10]=c;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;}
 // a point d metres along a mover's closed path, and the heading there
 function pathAt(mv,d){d=((d%mv.len)+mv.len)%mv.len;let i=1;while(i<mv.cum.length-1&&mv.cum[i]<d)i++;const P=mv.path,a=P[i-1],b=P[i%P.length],k=(d-mv.cum[i-1])/((mv.cum[i]-mv.cum[i-1])||1);return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}
 function boxM(x,y,z,yaw,sx,sy,sz){const c0=Math.cos(yaw),s0=Math.sin(yaw),o=new Float32Array(16);o[0]=c0*sx;o[2]=-s0*sx;o[5]=sy;o[8]=s0*sz;o[10]=c0*sz;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;}
 function segM(x0,y0,z0,x1,y1,z1,r){const dx=x1-x0,dy=y1-y0,dz=z1-z0,l=Math.hypot(dx,dy,dz)||1,ax=[dx/l,dy/l,dz/l];let up=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0];
  const b=nrm([ax[1]*up[2]-ax[2]*up[1],ax[2]*up[0]-ax[0]*up[2],ax[0]*up[1]-ax[1]*up[0]]),cc=[b[1]*ax[2]-b[2]*ax[1],b[2]*ax[0]-b[0]*ax[2],b[0]*ax[1]-b[1]*ax[0]],o=new Float32Array(16);
  o.set([b[0]*r,b[1]*r,b[2]*r,0,cc[0]*r,cc[1]*r,cc[2]*r,0,ax[0]*l/2,ax[1]*l/2,ax[2]*l/2,0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,1]);return o;}
 function drawCar(c2,t,day){const Mm=c2.M,burnt=c2.burnt,base=K.carMatrix(c2,tmpM).slice();const fit=K.carModel(c2,carM.models);
  const paintTint=burnt?[.12,.11,.1,1]:[c2.paint[0]/255,c2.paint[1]/255,c2.paint[2]/255,1],trimTint=burnt?[.3,.3,.3,1]:[1,1,1,1];
  let topY=Mm.H;
  if(fit){const {mm,sx,sy,sz}=fit,M2=mulM(base,scaleM(sx,sy,sz));if(mm.paint)R.draw(mm.paint,M2,{tint:paintTint});if(mm.trim)R.draw(mm.trim,M2,{tint:trimTint});topY=mm.meta.H*sy;
   for(const w of mm.meta.wheels){const front=w[2]>0;R.draw(mm.wheel,K.wheelMatrix(c2,w[0]*sx,w[1]*sy,w[2]*sz,front?c2.steer:0,c2.spin,mm.meta.ww*sx,mm.meta.wr*sy),{tint:trimTint});}}
  else{const m=carM[c2.kind];if(!m)return;R.draw(m.paint,base,{tint:paintTint});R.draw(m.trim,base,{tint:trimTint});if(m.dec)R.draw(m.dec,base,{tex:world.atlasTex});
   for(const [lx,lz,front] of [[Mm.Wd/2-.1,Mm.wb/2,1],[-Mm.Wd/2+.1,Mm.wb/2,1],[Mm.Wd/2-.1,-Mm.wb/2,0],[-Mm.Wd/2+.1,-Mm.wb/2,0]])
    R.draw(carM.wheel,K.wheelMatrix(c2,lx,Mm.wr,lz,front?c2.steer:0,c2.spin,.24,Mm.wr),{tint:burnt?[.2,.2,.2,1]:[1,1,1,1]});}
  // lights: headlights + tail lights glow at night, brake lights when braking
  const nt=day?day.lamps:0;if(nt>0&&!burnt)for(const sx of [-1,1]){R.draw(unitBox,mulM(base,boxM(sx*Mm.Wd*.33,.7,Mm.L/2+.02,0,.16,.06,.02)),{tint:[1.3,1.25,1.05,1],unlit:1});
   if(!c2.brakeLit)R.draw(unitBox,mulM(base,boxM(sx*Mm.Wd*.36,.75,-Mm.L/2-.02,0,.13,.05,.02)),{tint:[.55,.04,.03,1],unlit:1});}
  if(c2.brakeLit&&!burnt)R.draw(unitBox,mulM(base,boxM(0,.72,-Mm.L/2-.03,0,Mm.Wd*.42,.05,.02)),{tint:[1,.1,.08,1],unlit:1});
  if(c2.kind==='cruiser'&&c2.siren){const on=(t*4|0)%2;R.draw(carM.lbL,mulM(base,boxM(0,topY+(fit?-.02:.1),-.1,0,1,1,1)),{tint:on?[1,.1,.1,1]:[.25,.05,.05,1],unlit:1});R.draw(carM.lbR,mulM(base,boxM(0,topY+(fit?-.02:.1),-.1,0,1,1,1)),{tint:on?[.1,.2,.4,1]:[.15,.35,1,1],unlit:1});}}
 function scaleM(x,y,z){const o=new Float32Array(16);o[0]=x;o[5]=y;o[10]=z;o[15]=1;return o;}
 function mulM(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s2=0;for(let k=0;k<4;k++)s2+=a[k*4+j]*b[i*4+k];o[i*4+j]=s2;}return o;}
 function drawPerson(p,d){const kit=p.kit,M2=G.placeY(p.x,p.y,p.z,p.yaw);const cop=p.cop;
  const texs={skin:kit.outfits[cop?1:p.outfit]||kit.outfits[0],hair:kit.hairs[p.hair]||kit.hairs[0]};
  R.drawChar(kit.ch,p.rig,M2,{texs,tint:cop?[.55,.62,1,1]:[1,1,1,1]});
  if(p.faceT&&d<70)R.drawProp(kit.face,p.rig,M2,{tex:p.faceT.tex});
  if(cop||(p===player&&ST.weapon===1)){const m=p.rig.jointMatrix('hand_r',tmpM);const gm=mulM(M2,m);R.draw(unitBox,mulM(gm,boxM(.0,.07,.05,0,.025,.1,.03)),{tint:[.12,.12,.13,1]});R.draw(unitBox,mulM(gm,boxM(0,.13,.0,0,.025,.03,.09)),{tint:[.15,.15,.16,1]});}
  if(cop)R.draw(unitBox,mulM(M2,mulM(p.rig.jointMatrix('Head',tmpM),boxM(0,.12,.02,0,.13,.05,.14))),{tint:[.08,.1,.25,1]});}

 // ---------------------------------------------------------------- HUD
 let radarCv=null;
 // the radar map is drawn in 400 m squares, each made the first time it comes near (the whole map is ~3.7 x 6.8 km)
 const RCH=400,RMK=.75,rChunks=new Map();
 function radarChunk(i,j){const key=i+','+j;let cv=rChunks.get(key);if(cv)return cv;cv=document.createElement('canvas');cv.width=cv.height=Math.ceil(RCH*RMK);const g=cv.getContext('2d'),ox=i*RCH,oz=j*RCH,k=RMK;
  const X=x=>(x-ox)*k,Z=z=>(z-oz)*k,R2=(x0,z0,x1,z1)=>{if(x1<ox||x0>ox+RCH||z1<oz||z0>oz+RCH)return;g.fillRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k);};
  g.fillStyle='#34452e';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#3b3f45';const C0=CITY.CINCY;R2(C0.x0,C0.z0,C0.x1,C0.z1);const I0=CITY.IND;R2(I0.IX0-22,I0.IZ0-22,I0.IX1+22,-4150);
  for(const sg of city.segs){const a=city.nodes[sg.a],b=city.nodes[sg.b],hw=sg.hwy?9:6.5;R2(Math.min(a.x,b.x)-hw,Math.min(a.z,b.z)-hw,Math.max(a.x,b.x)+hw,Math.max(a.z,b.z)+hw);}
  g.fillStyle='#2a5f8a';R2(-3000,CITY.RIVER.z0,3000,CITY.RIVER.z1);const poly=P=>{g.beginPath();P.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.closePath();g.fill();};for(const w of I0.WATER)poly(w.pts);
  for(const c2 of city.cells){if(c2.noSlab)continue;g.fillStyle=c2.lm==='park'?'#3d6b33':c2.lm==='ballpark'?'#4f7f3d':c2.town==='river'||c2.town==='burbs'||c2.town==='park'?'#4a6640':'#6d6f73';R2(c2.walk.x0,c2.walk.z0,c2.walk.x1,c2.walk.z1);}
  g.fillStyle='#8c8f94';for(const b of city.blds){if(b.y0)continue;if(b.rot)poly(I0.rectPts(b));else R2(b.x0,b.z0,b.x1,b.z1);}
  g.fillStyle='#3b3f45';R2(CITY.BRIDGE.x-6,CITY.BRIDGE.z0,CITY.BRIDGE.x+6,CITY.BRIDGE.z1);rChunks.set(key,cv);return cv;}
 function drawRadarMap(g,px,pz,reach){for(let i=Math.floor((px-reach)/RCH);i<=Math.floor((px+reach)/RCH);i++)for(let j=Math.floor((pz-reach)/RCH);j<=Math.floor((pz+reach)/RCH);j++)g.drawImage(radarChunk(i,j),(i*RCH-px)*RMK,(j*RCH-pz)*RMK);}
 function drawHUD(t){const g=hx,w=L.w,h=L.h,sm=Math.min(w,h);btnRects=[];
  if(W.phase==='pick'){drawPick(t);return;}if(W.phase!=='play')return;
  // radar
  const rr=Math.min(78,sm*.19),rx=10+rr,ry=10+rr+4;
  if(W.inside){const hd=roomOf(W.inside).hud;g.font='11px sans-serif';const hw=Math.max(190,g.measureText(hd[1]).width+22);g.fillStyle='#000a';roundRect(g,10,14,hw,46,10);g.fill();g.fillStyle=hd[2];g.font='bold 17px "Arial Black",sans-serif';g.textAlign='left';g.fillText(hd[0],20,36);g.fillStyle='#fff3d6';g.font='11px sans-serif';g.fillText(hd[1],20,52);}
  else{g.save();g.beginPath();g.arc(rx,ry,rr,0,7);g.fillStyle='#1b1d22';g.fill();g.clip();const k=RMK;
  g.translate(rx,ry);g.rotate(cam.yaw+Math.PI);const scale=1.25;g.scale(scale,scale);drawRadarMap(g,player.x,player.z,rr/1.25/k+60);
  const blip=(x,z,col,sz=4,sq)=>{let bx=(x-player.x)*k,bz=(z-player.z)*k;const l=Math.hypot(bx,bz),max=rr/scale-4;if(l>max){bx*=max/l;bz*=max/l;}g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=1;g.beginPath();if(sq)g.rect(bx-sz,bz-sz,sz*2,sz*2);else g.arc(bx,bz,sz,0,7);g.fill();g.stroke();};
  for(const m of jobMarkers())blip(m.x,m.z,m.kind.startsWith('rob')?'#4cff6a':'#ffd23a',m.kind==='mission'?5:4,true);
  {const seen=new Set();for(const e of IN.ENTRANCES){if(seen.has(e.room.split('-')[0]))continue;const d=entSpot(e.id);if(!d)continue;seen.add(e.room.split('-')[0]);blip(d.x,d.z,roomOf(e.room).hud[2],4.5);}}
  for(const c2 of traffic.cars)if(c2.cop)blip(c2.x,c2.z,(t*4|0)%2?'#ff3030':'#3070ff',3.5);for(const p of cops)if(!p.dead)blip(p.x,p.z,'#4060ff',2.5);
  g.restore();g.save();g.translate(rx,ry);// you (always up = camera forward)
  const pr=ST.mode==='car'?ST.car.yaw:player.yaw;g.rotate(-(pr-cam.yaw));g.fillStyle='#fff';g.beginPath();g.moveTo(0,-7);g.lineTo(5,6);g.lineTo(0,3);g.lineTo(-5,6);g.fill();g.restore();
  g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.arc(rx,ry,rr,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('N',rx+Math.sin(-cam.yaw-Math.PI)*(rr-8),ry-Math.cos(-cam.yaw-Math.PI)*(rr-8)+3);
   // the time of day under the radar
   const tm=LT.clock(W.hour);g.font='bold 12px sans-serif';g.lineWidth=3;g.strokeStyle='#000c';g.strokeText(tm,rx,ry+rr+15);g.fillStyle=W.day&&W.day.night>.5?'#b8c8ff':'#ffe6a8';g.fillText(tm,rx,ry+rr+15);}
  // money, health, stars, weapon (top right, under the pills)
  const top=Math.max(fb.top||44,44)+6,right=w-10;g.textAlign='right';g.font='bold 22px "Arial Narrow",Arial,sans-serif';g.lineWidth=4;g.strokeStyle='#000';g.fillStyle='#7ee07e';g.strokeText(fmt$(ST.money),right,top+18);g.fillText(fmt$(ST.money),right,top+18);
  g.fillStyle='#000a';g.fillRect(right-120,top+26,120,8);g.fillStyle=ST.hp>30?'#e84040':(t*4|0)%2?'#ff7070':'#801010';g.fillRect(right-119,top+27,118*Math.max(0,ST.hp)/100,6);
  for(let i=0;i<5;i++){const on=i<ST.wanted,flash=on&&ST.lostT>0&&(t*3|0)%2;star(g,right-10-i*22,top+50,8,on&&!flash?'#ffd23a':'#ffffff30');}
  // weapon chip (tap to switch)
  const wx=right-26,wy=top+82;if(ST.mode==='foot'){g.fillStyle='#000a';g.beginPath();g.arc(wx,wy,22,0,7);g.fill();g.strokeStyle='#fff6';g.lineWidth=2;g.stroke();g.font='22px sans-serif';g.textAlign='center';g.fillStyle='#fff';
  g.fillText(ST.weapon?'🔫':'👊',wx,wy+8);if(ST.weapon){g.font='bold 11px sans-serif';g.fillText(ST.ammo,wx,wy+34);}if(ST.hasGun)btnRects.push({id:'weapon',x:wx,y:wy,r:24});}
  // mission timer
  if(ST.timer>0){g.font='bold 26px sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#000';const tx=`${Math.floor(ST.timer/60)}:${String(Math.floor(ST.timer%60)).padStart(2,'0')}`;g.fillStyle=ST.timer<15?'#ff6040':'#fff';g.strokeText(tx,w/2,top+24);g.fillText(tx,w/2,top+24);}
  // message box (phone call: the caller's face)
  if(ST.msg){const short=h<500,bw=short?Math.min(560,w-2*rr-170):Math.min(w-20,560),bx=short?2*rr+24:(w-bw)/2,face=ST.msg.who;g.font='15px sans-serif';const lines=wrap(g,ST.msg.text,bw-(face?86:24));const bh=16+lines.length*19,by=short?10+bh:h-(ST.mode==='car'?190:175);
   g.fillStyle='#000c';roundRect(g,bx,by-bh,bw,bh,10);g.fill();if(face){const sp=require("src/headFacts.js").faceSprite(face,'normal',48,1);if(sp)g.drawImage(sp.cv,bx+38+sp.x,by-bh/2+sp.y);}
   g.fillStyle='#fff';g.textAlign='left';lines.forEach((l,i)=>g.fillText(l,bx+(face?78:12),by-bh+22+i*19));}
  if(ST.big){const a=Math.min(1,ST.big.t*2);g.globalAlpha=a;g.textAlign='center';let fs=54;g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;while(fs>14&&g.measureText(ST.big.text).width>w-24){fs-=2;g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;}g.lineWidth=7;g.strokeStyle='#000';g.strokeText(ST.big.text,w/2,h*.36);g.fillStyle=ST.big.col;g.fillText(ST.big.text,w/2,h*.36);g.globalAlpha=1;}
  if(ST.robbing){g.font='bold 18px sans-serif';g.textAlign='center';g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=4;const tx2=`ROBBING… ${Math.ceil(4-(ST.rob||0))}`;g.strokeText(tx2,w/2,h*.46);g.fillText(tx2,w/2,h*.46);}
  // controls
  const br=Math.max(30,Math.min(44,sm*.085)),bx0=w-br-16,by0=h-br-22;
  if(ST.mode==='foot'&&W.inside){button(g,'jump',bx0-br*2.3,by0+br*.35,br*.8,'JUMP','#3a7ad8');if(ST.nearCarlos)button(g,'buy',bx0,by0,br,'BUY $'+OUTFIT_COST,'#c98a1f');}
  else if(ST.mode==='foot'){button(g,'attack',bx0,by0,br,ST.weapon?'FIRE':'PUNCH','#d84a3a');button(g,'jump',bx0-br*2.3,by0+br*.35,br*.8,'JUMP','#3a7ad8');
   if(ST.near&&!ST.enter)button(g,'car',bx0-br*.3,by0-br*2.4,br*.85,'CAR','#e0a020');}
  else if(ST.mode==='car'){button(g,'gas',bx0,by0,br*1.05,'GAS','#2f9e44');button(g,'brake',bx0-br*2.35,by0+br*.25,br*.85,'BRAKE','#c03a2e');button(g,'drift',bx0-br*.2,by0-br*2.35,br*.8,'DRIFT','#8a5cd8');
   button(g,'car',w-br*.7-10,h*.45,br*.65,'EXIT','#e0a020');button(g,'horn',w-br*.7-10,h*.45-br*1.7,br*.55,'HORN','#555');
   // speedometer
   const kmh=Math.round(Math.abs(ST.car.vf)*2.237);g.textAlign='left';g.font='bold 24px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;g.strokeText(kmh+' mph',14,h-18);g.fillText(kmh+' mph',14,h-18);
   g.font='12px sans-serif';g.strokeText(ST.car.M.name,14,h-46);g.fillText(ST.car.M.name,14,h-46);}
  const st=touch.stick;if(st){g.globalAlpha=.5;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(st.x0,st.y0,sm*.11,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(st.x0+Math.max(-1,Math.min(1,(st.x-st.x0)/(sm*.11)))*sm*.11,st.y0+Math.max(-1,Math.min(1,(st.y-st.y0)/(sm*.11)))*sm*.11,sm*.045,0,7);g.fill();g.globalAlpha=1;}
  else if(ST.hint>0&&W.phase==='play'){g.globalAlpha=Math.min(1,ST.hint)*.6;g.fillStyle='#fff';g.font='13px sans-serif';g.textAlign='center';g.fillText(ST.mode==='car'?'stick = steer':'left thumb moves · drag right side to look',w*.25,h-24);g.globalAlpha=1;}
  // location name
  const where=placeName(player.x,player.z);if(where!==W.where){W.where=where;W.whereT=3;}if(W.whereT>0){W.whereT-=1/60;g.globalAlpha=Math.min(1,W.whereT);g.textAlign='left';g.font='italic bold 20px Georgia,serif';g.fillStyle='#ffe7a8';g.strokeStyle='#000';g.lineWidth=4;const wy2=ST.mode==='car'?h-76:h-50;g.strokeText(where,14,wy2);g.fillText(where,14,wy2);g.globalAlpha=1;}
  if(W.err){g.fillStyle='#f66';g.font='11px monospace';g.textAlign='left';g.fillText(W.err.slice(0,90),8,h-4);}}
 function placeName(x,z){if(W.inside)return roomOf(W.inside).name;{const n=CITY.IND.placeName(x,z);if(n)return n;}if(x>330&&z>600){if(x>900||z>800)return 'Riverpointe · Dayton, KY';if(x<360)return 'Licking River';if(x<400)return 'Newport, KY';if(x<840)return z<705?'Bellevue · Fairfield Ave':'Bellevue, KY';return 'Dayton, KY';}if(z>CITY.RIVER.z0&&z<CITY.RIVER.z1)return 'Roebling Bridge';if(z>=CITY.KY.z0)return 'Covington, KY';
  for(const c2 of city.cells){if(x>=c2.x0&&x<=c2.x1&&z>=c2.z0&&z<=c2.z1&&c2.lm){const l=CITY.LANDMARKS.find(q=>q.id===c2.lm);if(l&&l.id!=='home')return l.name;}}
  if(z<-168)return 'Over-the-Rhine';if(z>252)return 'The Banks';return 'Downtown';}
 function star(g,x,y,r,col){g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();g.stroke();}
 function button(g,id,x,y,r,label,col){const on=held(id);g.globalAlpha=on?.95:.72;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();
  g.fillStyle='#fff';g.font=`bold ${Math.round(r*.36)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y+1);g.textBaseline='alphabetic';g.globalAlpha=1;btnRects.push({id,x,y,r});}
 function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
 function wrap(g,text,w){const out=[];let line='';for(const word of String(text).split(' ')){const t2=line?line+' '+word:word;if(g.measureText(t2).width>w&&line){out.push(line);line=word;}else line=t2;}if(line)out.push(line);return out;}
 function drawLoading(){const g=hx,w=L.w,h=L.h;g.fillStyle='#101418';g.fillRect(0,0,w,h);g.textAlign='center';g.fillStyle='#ffd23a';g.font='900 34px "Arial Black",Impact,sans-serif';g.fillText('TEST GAME',w/2,h*.42);
  g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(loadMsg,w/2,h*.42+30);g.fillStyle='#fff3';g.fillRect(w*.2,h*.42+44,w*.6,6);g.fillStyle='#ffd23a';g.fillRect(w*.2,h*.42+44,w*.6*loadK,6);}
 function drawPick(t){const g=hx,w=L.w,h=L.h,sm=Math.min(w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0008');gr.addColorStop(.5,'#0002');gr.addColorStop(1,'#000c');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.textAlign='center';const ty=Math.max(fb.top||44,44)+Math.min(70,h*.11);let fs=64;g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;while(fs>20&&g.measureText('TEST GAME').width>w-40){fs-=2;g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;}g.lineWidth=8;g.strokeStyle='#000';g.strokeText('TEST GAME',w/2,ty);
  const tg=g.createLinearGradient(0,ty-fs,0,ty);tg.addColorStop(0,'#ffe58a');tg.addColorStop(1,'#e0861a');g.fillStyle=tg;g.fillText('TEST GAME',w/2,ty);
  g.font=`bold ${Math.round(fs*.26)}px sans-serif`;g.fillStyle='#fff';g.fillText('OPEN-WORLD CITY · WORK IN PROGRESS',w/2,ty+fs*.42);
  g.font=`italic ${Math.round(fs*.24)}px Georgia,serif`;g.fillStyle='#ffe7a8';g.fillText('Chapter 1: The Queen City',w/2,ty+fs*.78);
  // cards
  const sy=h-Math.max(92,h*.12),all=CHOICES.concat(LATER),n=all.length,room=(sy-30)-(ty+fs*.95)-(h<480?10:40);let cw=Math.min(118,(w-30)/n-8);if(cw*1.35>room)cw=Math.max(54,room/1.35);const ch=cw*1.35,y0=sy-30-ch-(h<480?6:Math.min(60,room-ch)),x0=(w-(n*(cw+8)-8))/2;
  all.forEach((p,i)=>{const x=x0+i*(cw+8),later=i>=CHOICES.length,on=!later&&i===pickI;g.fillStyle=on?'#ffd23aee':later?'#0007':'#000b';roundRect(g,x,y0,cw,ch,12);g.fill();g.strokeStyle=on?'#fff':'#fff4';g.lineWidth=on?3:1.5;g.stroke();
   const sp=require("src/headFacts.js").faceSprite(p.id,on?'win':'normal',cw*.5,1);g.globalAlpha=later?.45:1;g.save();roundRect(g,x+2,y0+2,cw-4,ch-4,10);g.clip();if(sp){const k2=Math.min(1,cw*.95/Math.max(sp.cv.width,1),ch*.75/Math.max(sp.cv.height,1));g.drawImage(sp.cv,x+cw/2+sp.x*k2,y0+ch*.42+sp.y*k2,sp.cv.width*k2,sp.cv.height*k2);}g.restore();g.globalAlpha=1;
   g.fillStyle=on?'#111':'#fff';g.font=`bold ${Math.round(cw*.14)}px sans-serif`;g.fillText(p.name.slice(0,12),x+cw/2,y0+ch-12);if(later){g.font=`${Math.round(cw*.1)}px sans-serif`;g.fillStyle='#ffe7a8';g.fillText('coming later',x+cw/2,y0+ch-30);}
   btnRects.push({id:later?'later:'+i:'pick:'+i,x:x+cw/2,y:y0+ch/2,w:cw,h:ch,r:0});});
  const ch0=CHOICES[pickI];if(ch0.own){const bx=w/2,by=y0-26;g.fillStyle='#000b';roundRect(g,bx-80,by-16,160,30,15);g.fill();g.fillStyle='#fff';g.font='bold 13px sans-serif';g.fillText(`BODY: ${ch0.body==='m'?'GUY':'GAL'} (tap)`,bx,by+4);btnRects.push({id:'body',x:bx,y:by,w:160,h:30,r:0});}
  const sw=Math.min(260,w*.6);g.fillStyle=(t*2|0)%2?'#2f9e44':'#36b34e';roundRect(g,w/2-sw/2,sy-24,sw,48,24);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.fillStyle='#fff';g.font='900 22px "Arial Black",Impact,sans-serif';g.fillText('START',w/2,sy+8);
  btnRects.push({id:'start',x:w/2,y:sy,w:sw,h:48,r:0});
  if(ST.msg){g.fillStyle='#000c';roundRect(g,w/2-170,y0-70,340,34,10);g.fill();g.fillStyle='#fff';g.font='13px sans-serif';g.fillText(ST.msg.text,w/2,y0-48);ST.msg.t-=1/60;if(ST.msg.t<=0)ST.msg=null;}}

 // ---------------------------------------------------------------- test hooks
 s.debug={get phase(){return W.phase;},get loaded(){return loadK;},pick:i=>{pickI=i;begin();},get st(){return ST;},get player(){return player;},get cam(){return cam;},
  get city(){return city;},get cars(){return allCars();},get peds(){return peds;},get cops(){return cops;},teleport:(x,z)=>{if(ST.car){ST.car.x=x;ST.car.z=z;}player.x=x;player.z=z;cam.tx=x;cam.tz=z;},
  enterNearest:()=>{const c2=nearCar();if(c2)enterCar(c2);return !!c2;},drive:(thr,steer,hb)=>{keys.clear();if(thr>0)keys.add('w');if(thr<0)keys.add('s');if(steer>0)keys.add('d');if(steer<0)keys.add('a');if(hb)keys.add(' ');},
  art:()=>W.art||[],hour:h=>{if(h!=null)W.hour=h;return W.hour;},timeScale:k=>{W.timeK=k;},get day(){return W.day;},get shadows(){return shadowState.frames;},masks:()=>Object.keys(masks),maskImg:k=>masks[k]?.canvas.toDataURL(),texImg:k=>{const s0=world.src[k];const cv=document.createElement("canvas");cv.width=256;cv.height=Math.round(256*s0.height/s0.width);cv.getContext("2d").drawImage(s0,0,0,cv.width,cv.height);return cv.toDataURL();},wanted:n=>{ST.wanted=n;},mission:id=>startMission(id),give:()=>{ST.hasGun=true;ST.ammo=99;ST.weapon=1;},attack,cash:n=>cash(n,''),err:()=>W.err,spawnCar:(kind,x,z,yaw)=>{const c2=K.makeCar(kind,x,z,yaw,K.PAINTS[Math.floor(Math.random()*K.PAINTS.length)]);c2.parked=true;traffic.parked.push(c2);return c2.id;},markers:()=>jobMarkers(),get time(){return W.time||0;},get inside(){return W.inside;},door:()=>srOutside(),homeDoor:()=>mdOutside(),enterHome:()=>enterRoom('momdad'),get folks(){return folks[W.inside]||homeFolks;},rooms:()=>Object.keys(IN.ROOMS),goRoom:(id,at)=>enterRoom(id,at),entrance:id=>entSpot(id),faceImg:id=>faceTex.get(id)?.cv?.toDataURL(),enterShop:()=>enterRoom(),leaveShop:()=>leaveRoom(),buy:()=>buyOutfit(),get carlos(){return carlos;},get ms(){return [W.ms,W.msMax];},camAt:(...a)=>{cam.over=a.length?a:null;},look:(yaw,pitch)=>{cam.yaw=yaw;if(pitch!=null)cam.pitch=pitch;cam.userT=5;}};
 await ready;
 // the session ends from Pause/Exit (cash banked as the score)
 soloProgress(s,ST.money,ST.doneM.size,`${fmt$(ST.money)} · ${ST.doneM.size} jobs`);
 await new Promise(()=>{});
}
Object.assign(exports,{midwest});
