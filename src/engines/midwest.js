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
const {vibrate,audioContext,carRadio,nowPlaying}=require("src/audio.js");
const {voice,noise}=require("src/engines/tarantinoKit.js");
const {seededRandom}=require("src/utils.js");
const {soloProgress}=require("src/solo.js");
const S=require("src/engines/trun/skel.js");
const G=require("src/engines/trun/render.js");
const CITY=require("src/engines/mw/city.js");
const WB=require("src/engines/mw/world.js");
const IN=require("src/engines/mw/interiors.js");const BZ=require("src/engines/mw/bizSigns.js");const BIZDB=require("src/data/cityBiz.js");
const SI=require("src/engines/mw/shopInterior.js");
const HI=require("src/engines/mw/houseInterior.js");
const RK=require("src/engines/mw/roomKit.js");
const K=require("src/engines/mw/cars.js"),CG=require("src/engines/mw/carGen.js");
const P=require("src/engines/mw/people.js");
const TR=require("src/engines/mw/traffic.js");
const PO=require("src/engines/mw/police.js");
const KI=require("src/engines/mw/kingsIsland.js");
const LT=require("src/engines/mw/light.js");
const PL=require("src/engines/mw/places.js");
const RT=require("src/engines/mw/route.js");
const AC=require("src/engines/mw/activities.js");const SSC=require("src/engines/mw/streetScenes.js");const ENCM=require("src/engines/mw/encounters.js");const CI=require("src/engines/mw/carInside.js");const TRV=require("src/engines/mw/travelRooms.js");const COUNTRY=require("src/engines/mw/country.js");
const RD=require("src/engines/mw/radio.js"),RLOGO=require("src/engines/mw/radioLogos.js");
const EG=require("src/engines/mw/eeGame.js");
const BH=require("src/engines/mw/brewHaHa.js");
const EEM=require("src/engines/mw/eastEnd.js");
const BT=require("src/engines/mw/boats.js");const SKM=require("src/engines/mw/ski.js");const FL=require("src/engines/mw/flight.js");const RB=require("src/engines/mw/riverboats.js");const AIRS=require("src/engines/mw/airports.js");
const LF=require("src/engines/mw/life.js");
const {store:appStore}=require("src/state.js");const {VERSION}=require("src/version.js");
const MV=require("src/engines/mw/mapView.js"),MI=require("src/engines/mw/mapIcons.js");
const LN=require("src/data/cityLines.js");

const nrm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l);};
const ROOM_TOO=new Set(['deco','garage','house','asphalt','walk','grass','plaza','roof','concrete']);// outside pictures a room or a car may use as well
const {makeLoadScreen}=require("src/engines/mw/loadScreen.js");
// the song of the loading screen and the menu: the owner's own file in assets/music/midwest/01-loading/ if there is one, else free recordings
function makeLoadSong(s){try{const RM=require("src/realMusic.js"),{songBook}=require("src/songFiles.js"),{songTune}=require("src/engines/act/songTune.js");return songTune(s,songBook('midwest',['01-loading']),'01-loading',()=>RM.realTune(s,'city-loading',{vol:.9})||{start(){},stop(){},level(){}},{vol:.9});}catch(e){console.warn('loading song',e);return null;}}
const START_HOUR=15.6;// a fresh city starts mid-afternoon; the clock then runs one game hour per real minute (mw/light.js)
const dpr=()=>Math.min(1.75,window.devicePixelRatio||1);
const STORE='sc-mw-v1';
// a car's trunk in the save: guns with their ammo, loot (pawnable), cash
function cleanTrunk(t){if(!t||typeof t!=='object')return null;const w={};if(t.w&&typeof t.w==='object')for(const k of ['bat','pistol','shotgun','smg'])if(k in t.w)w[k]=Math.max(0,Math.min(9999,t.w[k]|0));
 return {w,loot:Array.isArray(t.loot)?t.loot.filter(x=>typeof x==='string'&&/^[a-z]{2,16}$/.test(x)).slice(0,40):[],cash:Math.max(0,Math.min(1e7,t.cash|0))};}
function loadStore(){try{const o=JSON.parse(localStorage.getItem(STORE)||'{}');return {money:Math.max(0,o.money|0),done:Array.isArray(o.done)?o.done.filter(x=>typeof x==='string'):[],pk:Array.isArray(o.pk)?o.pk.filter(Number.isInteger):[],who:typeof o.who==='string'?o.who:'',body:o.body==='f'?'f':'m',
  outfit:Number.isInteger(o.outfit)?o.outfit:null,station:Number.isInteger(o.station)?o.station:1,own:Array.isArray(o.own)?o.own.filter(k=>['bat','pistol','shotgun','smg'].includes(k)):[],ammo:o.ammo&&typeof o.ammo==='object'?{pistol:Math.max(0,o.ammo.pistol|0),shotgun:Math.max(0,o.ammo.shotgun|0),smg:Math.max(0,o.ammo.smg|0)}:{},armor:Math.max(0,Math.min(100,o.armor|0)),
  // Dec 24 (GTA round 2): apartments you own, the car kept in each garage, where you last slept (start there), settings
  props:[...new Set(['childhome',...(Array.isArray(o.props)?o.props.filter(x=>typeof x==='string'):[])])],/* the childhood home is yours from the start */garage:o.garage&&typeof o.garage==='object'?Object.fromEntries(Object.entries(o.garage).filter(([k,v])=>typeof k==='string'&&v&&typeof v.kind==='string'&&Array.isArray(v.paint)).map(([k,v])=>[k,{kind:v.kind,paint:v.paint.slice(0,3).map(n=>Math.max(0,Math.min(255,n|0))),mods:cleanMods(v.mods),trunk:cleanTrunk(v.trunk)}])):{},
  save:(()=>{if(!(o.save&&isFinite(o.save.x)&&isFinite(o.save.z)))return null;const v={x:+o.save.x,z:+o.save.z,yaw:+o.save.yaw||0,hour:isFinite(o.save.hour)?+o.save.hour:null};
   /* map v2 (Dec 25): the Indy side + I-65 + Chicago moved to their real direction (indy.js SHIFT); the old straight I-74 is gone */
   if(o.mapv!==2){if(v.z<-4290){v.x+=CITY.IND.SHIFT[0];v.z+=CITY.IND.SHIFT[1];}else if(v.x<-480&&v.x>-720&&v.z<-1400)return null;}return v;})(),mapv:2,
  set:{traffic:clampSet(o.set&&o.set.traffic),people:clampSet(o.set&&o.set.people),gfx:o.set&&['low','med','high'].includes(o.set.gfx)?o.set.gfx:null,mph:!(o.set&&o.set.mph===false),film:!(o.set&&o.set.film===false),light:!!(o.set&&o.set.light),cam:o.set&&isFinite(o.set.cam)?+o.set.cam:0,weather:o.set&&WX_KINDS.includes(o.set.weather)?o.set.weather:'auto',mapHide:o.set&&o.set.mapHide&&typeof o.set.mapHide==='object'?Object.fromEntries(Object.keys(o.set.mapHide).filter(k=>/^[a-z]{2,16}$/.test(k)).map(k=>[k,1])):{},invert:!!(o.set&&o.set.invert)},rumors:Array.isArray(o.rumors)?o.rumors.filter(r=>r&&typeof r.text==='string'&&typeof r.who==='string').slice(-60).map(r=>({who:r.who.slice(0,40),face:typeof r.face==='string'?r.face:null,text:r.text.slice(0,240),at:+r.at||0})):[],
  lastCar:o.lastCar&&typeof o.lastCar.kind==='string'&&Array.isArray(o.lastCar.paint)?{kind:o.lastCar.kind,paint:o.lastCar.paint.slice(0,3).map(n=>Math.max(0,Math.min(255,n|0))),mods:cleanMods(o.lastCar.mods),trunk:cleanTrunk(o.lastCar.trunk)}:null,
  stats:{miles:0,fares:0,tickets:0,meals:0,nights:0,rides:0,...(o.stats&&typeof o.stats==='object'?Object.fromEntries(Object.entries(o.stats).filter(([k,v])=>/^[a-z]{2,16}$/.test(k)&&isFinite(v)).map(([k,v])=>[k,Math.max(0,+v)])):{})},
  // round 3: places discovered (the 100% list), unique stunt jumps done, best race times, help tips already shown
  // round 4: money in the bank, loot to pawn, outfits you own, gym skills, hair colour
  bank:isFinite(o.bank)?Math.max(0,Math.min(1e9,Math.floor(+o.bank))):0,loot:Array.isArray(o.loot)?o.loot.filter(k=>LF.LOOT.some(l=>l[0]===k)).slice(0,30):[],
  closet:[...new Set([...LF.BASE_OUTFITS,...(Array.isArray(o.closet)?o.closet.filter(n=>Number.isInteger(n)&&n>=0&&n<12):[])])],skills:{str:Math.max(0,Math.min(100,(o.skills&&o.skills.str)|0)),sta:Math.max(0,Math.min(100,(o.skills&&o.skills.sta)|0))},hair:Number.isInteger(o.hair)&&o.hair>=0&&o.hair<4?o.hair:null,
  seen:Array.isArray(o.seen)?o.seen.filter(x=>typeof x==='string').slice(0,600):[],stunts:Array.isArray(o.stunts)?o.stunts.filter(Number.isInteger):[],
  best:o.best&&typeof o.best==='object'?Object.fromEntries(Object.entries(o.best).filter(([k,v])=>/^[a-z0-9-]{1,24}$/.test(k)&&isFinite(v)&&v>0).map(([k,v])=>[k,+v])):{},
  hints:Array.isArray(o.hints)?o.hints.filter(x=>typeof x==='string').slice(0,80):[],
  medals:o.medals&&typeof o.medals==='object'?Object.fromEntries(Object.entries(o.medals).filter(([k,v])=>/^[a-z0-9-]{1,24}$/.test(k)&&[0,1,2].includes(v))):{}};}catch{return {money:0,done:[],pk:[],who:'',body:'m',outfit:null,own:[],ammo:{},armor:0,props:['childhome'],garage:{},save:null,set:{traffic:1,people:1,mph:true,cam:0,weather:'auto'},stats:{miles:0,fares:0,tickets:0,meals:0,nights:0,rides:0},seen:[],stunts:[],best:{},hints:[],medals:{}};}}
// a car's upgrades from the mod shop (engine, brakes, armor 0-3, turbo 0-1): kept with the garage's car and your last car
function cleanMods(m){if(!m||typeof m!=='object')return undefined;const o={};for(const k of ['engine','brakes','armor','turbo']){const v=m[k]|0;if(v>0)o[k]=Math.min(k==='turbo'?1:3,v);}return Object.keys(o).length?o:undefined;}
const WX_KINDS=['auto','clear','cloudy','rain','storm','fog'];
function clampSet(v){return isFinite(v)?Math.max(.4,Math.min(1.6,+v)):1;}
function saveStore(o){try{localStorage.setItem(STORE,JSON.stringify(o));}catch{}}
const fmt$=n=>'$'+String(Math.max(0,Math.floor(n))).padStart(8,'0');

async function midwest(s){
 const [c]=s.canvas(390,720,{fill:true});s.body.classList.add('drag-arena-body');const fb=fullBleed(s,{bg:'#101418'});
 const frame=c.parentElement;frame.style.position='relative';c.style.touchAction='none';
 const mk=()=>{const e=document.createElement('canvas');e.style.cssText='position:absolute;pointer-events:none;left:0;top:0';frame.appendChild(e);return e;};
 const glc=mk(),hud=mk(),hx=hud.getContext('2d');
 const store=loadStore(),light=!!store.set.light;// light = LIGHT GRAPHICS: half-size pictures, no countryside, softer edges (phone settings, or by itself after the graphics gave up)
 // the loading pictures and their song come first: everything after this keeps the phone busy (mw/loadScreen.js, data/cityLoading.js)
 const LS=makeLoadScreen(frame,{title:'TEST GAME'});s.cleanup(()=>LS.free());let song=makeLoadSong(s);song&&song.start();const songOff=()=>{if(song){song.stop();song=null;}};s.cleanup(songOff);
 let R=null,noGL='WebGL 2 is unavailable.';try{R=G.createRenderer(glc,{antialias:!light});}catch(e){console.error(e);noGL=String(e&&e.message||e).slice(0,160);}
 if(!R){LS.free();songOff();await s.pass(0,'The 3D graphics (WebGL 2) are switched off on this device right now. Close the app completely, open it again and try once more.','OK');s.finish([0,0],'Could not start: '+noGL);return;}
 s.cleanup(()=>R.destroy());
 const rand=seededRandom(s.seed+':mw');
 // ---------------------------------------------------------------- loading
 const {USER_PORTRAITS,assetBytes}=require("src/data/userPortraits.js");
 const {gunzip}=require("src/engines/doom/wad.js");
 const skm=async n=>{const u=USER_PORTRAITS['trun:'+n];if(!u)throw new Error('missing trun:'+n);return S.parseSKM(await gunzip(await assetBytes(u)));};
 const pic=n=>new Promise(res=>{const u=USER_PORTRAITS[n];if(!u)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u;});
 let loadMsg='Loading the city…',loadK=0;const W={doorCars:new Set(),phase:'load'};
 let acts=null,enc=null,inside=null,scenes=null,air=null,PM=null,river=null,eeg=null,boats=null,skiR=null,life=null,clips,kits={},city,world,worldN,worlds=[],carM,traffic,adTex={},shop=null,house=null,carlos=null,homeFolks=null,roomMesh={},folks={},cityArt={},masks={},blob=null,flatQuad=null;W.hour=START_HOUR;W.timeK=1;
 const ready=(async()=>{await Promise.race([LS.ready,new Promise(r=>setTimeout(r,2600))]);
  clips=S.makeClips(await skm('anims'));loadK=.15;
  kits.m=await P.loadBody(R,'citym',skm,pic);loadK=.35;kits.f=await P.loadBody(R,'cityf',skm,pic);loadK=.5;
  city=CITY.makeCity('cincy');
  const SMALL=require("src/data/cityTextures.js").small;// billboards: a dozen of the Price Is Right commercials, shrunk to 512 wide
  let ids=[];try{ids=require("src/data/tpirAds.js").ADS.map(a=>a[0]).filter(id=>USER_PORTRAITS['show:ad-'+id]);}catch{}
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}ids=ids.slice(0,12);
  await Promise.all(ids.map(async id=>{const sm=await SMALL('show:ad-'+id,512);if(sm){adTex[id]=R.texture(sm,{mips:true});sm.width=0;return;}const im=await pic('show:ad-'+id);if(!im)return;const cv=document.createElement('canvas');cv.width=512;cv.height=288;cv.getContext('2d').drawImage(im,0,0,512,288);adTex[id]=R.texture(cv,{mips:true});}));
  loadK=.7;loadMsg='Building downtown…';await new Promise(r=>setTimeout(r,20));
  const art=await require("src/data/cityTextures.js").loadCityArt(pic,8000,light);W.art=Object.keys(art);
  // the owner's real logos (Dec 21): Slow Ride Vintage's round logo (blade sign), Unlimited Savory Systems' monument sign face;
  // missing = the drawn signs
  for(const k of ['srlogo','ussign']){const lg=await pic('city:'+k);if(lg)art[k]=lg;}
  W.radioPics=await RLOGO.loadLogos(pic);// radio station logo pictures (missing = the drawn logos)
  {const ads=ids.filter(id=>adTex[id]);world=WB.buildWorld(R,CITY.cityPart(city,'c'),{ads,art,zone:'c'});loadK=.8;loadMsg='Building the road to Indianapolis…';await new Promise(r=>setTimeout(r,20));
   worldN=WB.buildWorld(R,CITY.cityPart(city,'n'),{ads,art,zone:'n',share:world});loadK=.82;loadMsg='Building I-65 to Gary…';await new Promise(r=>setTimeout(r,20));
   const worldH=WB.buildWorld(R,CITY.cityPart(city,'h'),{ads,art,zone:'h',share:world});loadK=.84;loadMsg='Building Chicago…';await new Promise(r=>setTimeout(r,20));
   const worldK=WB.buildWorld(R,CITY.cityPart(city,'k'),{ads,art,zone:'k',share:world});loadMsg='Building the countryside…';await new Promise(r=>setTimeout(r,20));
   let worldR=null;if(!light)try{worldR=WB.buildWorld(R,CITY.cityPart(city,'r'),{ads,art,zone:'r',share:world});worldR.box={x0:-12600,x1:9000,z0:-15700,z1:6000};}catch(e){console.warn('countryside',e);}
   {const HV=require("src/engines/mw/country.js").HALVES;world.box={...HV.c};/* Cincinnati + the East End along Kellogg */worldN.box={...HV.n};worldH.box={...HV.h};worldK.box={...HV.k};}/* the Indy side sits WNW of Cincinnati (indy.js SHIFT) */worlds=[world,worldN,worldH,worldK,worldR].filter(Boolean);brk.init(worlds);W.shops=worlds.flatMap(w=>w.shopDoors||[]);W.pois=worlds.flatMap(w=>w.poiDoors||[]);for(const q of W.pois)q.venue=PL.POIS.find(o=>o.id===q.id&&o.room)||null;
   kiR=KI.makeRides();for(const r of KI.RIDES)W.pois.push({id:'ride-'+r.id,kind:'ride',name:r.name,x:r.x,z:r.z,nx:0,nz:1,ride:r});}loadK=.85;
  try{masks=LT.windowMasks(R,world.src,require("src/data/cityTextures.js").SLOTS);}catch(e){console.warn('window masks',e);}
  // the outside walls' pictures are on the graphics chip now and their window masks are made: their canvases can go (the rooms' own stay)
  if(!globalThis.__mwKeepArt){for(const k of Object.keys(WB.TEX)){const cv=world.src[k];if(cv&&cv.getContext&&!ROOM_TOO.has(k)){cv.width=0;delete art[k];}}for(const k in masks){masks[k].canvas.width=0;}}
  {const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);blob=R.texture(cv,{mips:true});
   const q=WB.geo();WB.quad(q,[-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[0,1,0],[[0,1],[1,1],[1,0],[0,0]]);flatQuad=WB.bake(R,q);}
  shop=SI.buildShop(R,undefined,art);house=HI.buildHouse(R,undefined,art);roomMesh.slowride=shop;roomMesh.momdad=house;cityArt=art;carM=K.buildCarMeshes(R,world.atlas.at);PM=FL.buildPlaneMeshes(R);
  // car models made in code (mw/carGen.js, Dec 27: smooth bodies at real sizes), built one by one so the loading screen keeps moving;
  // a model not built yet draws as the old drawn box car
  try{carM.models={};const arts={};await Promise.all(K.CAR_ART.filter(n=>USER_PORTRAITS['city:car-'+n]).map(async n=>{const im=await pic('city:car-'+n);if(im)arts[n]=im;}));W.carArt=Object.keys(arts);
   for(const n of CG.NAMES){try{const lib=CG.makeModel(n,0),lo=CG.makeModel(n,1),lo2=CG.makeModel(n,2),mm=K.buildModelMeshes(R,lib,lo,lo2);Object.assign(carM.models,mm);if(arts[n])K.texModels(R,lib,mm,{[n]:arts[n]});}catch(e){console.warn('car model',n,e);}await new Promise(r=>setTimeout(r,0));}}catch(e){console.warn('car models',e);}traffic=TR.makeTraffic(city,rand);traffic.park();makeCops();loadK=1;
 })().catch(e=>{console.error(e);loadMsg='The city failed to load: '+e.message;W.failed=true;});

 // ---------------------------------------------------------------- the phone dropped the 3D graphics (too much memory, or the
 // app was in the background). Never a black screen (owner, Dec 28): say so and start over by itself, with LIGHT GRAPHICS when
 // it happened while loading or twice in ten minutes; when that isn't enough either, the message stays with the facts on it.
 R.onLost=()=>{const now=Date.now(),hid=document.hidden;let last=0;try{last=+localStorage.getItem('sc-mw-lost')||0;if(!hid)localStorage.setItem('sc-mw-lost',String(now));}catch{}
  const heavy=!hid&&(W.phase!=='play'||now-last<6e5);W.gone={t:now,step:W.phase==='load'?loadMsg:W.phase,again:!(heavy&&light),light:heavy||light};s.crumb?.('3D graphics lost: '+W.gone.step);
  if(heavy&&!light){store.set.light=true;}saveStore(store);if(W.gone.again)void ready.then(()=>goAgain(2200));};
 function goAgain(ms){setTimeout(()=>{if(!s.alive)return;if(document.hidden){const f=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',f);goAgain(400);}};document.addEventListener('visibilitychange',f);return;}s.relaunch?.();},ms);}
 function drawGone(){const g=hx,w=L.w,h=L.h,q=W.gone;g.fillStyle='#101418';g.fillRect(0,0,w,h);g.textAlign='center';g.fillStyle='#ffd23a';g.font='900 26px "Arial Black",Impact,sans-serif';g.fillText('GRAPHICS LOST',w/2,h*.4);
  const lines=q.again?['Your phone dropped the 3D graphics.',q.light?'Starting again with LIGHT GRAPHICS…':'Starting again…']:['Your phone dropped the 3D graphics again.','Close the app completely and open it again.','TAP TO TRY AGAIN'];g.fillStyle='#fff';g.font='15px sans-serif';lines.forEach((l,i)=>g.fillText(l,w/2,h*.4+32+i*24));
  const st=R.poolStats();g.fillStyle='#7f8a96';g.font='11px monospace';g.fillText(`${VERSION} · ${q.step} · ${Math.round(st.bytes/1e6)} MB · ${light?'light':'full'}`,w/2,h*.4+32+lines.length*24+14);}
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
  if(W.gone){if(!W.gone.again&&Date.now()-W.gone.t>1500)s.relaunch?.();return;}
  if(MAP.open){mapDown(e.pointerId,x,y);return;}
  if(W.phase==='pick'){pickTap(x,y);return;}if(W.phase!=='play')return;if(ST.range){rangeTap(x,y);return;}if(life&&life.active()){life.tap(x,y,L.w,L.h);return;}
  const b=btnRects.find(r=>r.w?(x>r.x-r.w/2&&x<r.x+r.w/2&&y>r.y-r.h/2&&y<r.y+r.h/2):Math.hypot(x-r.x,y-r.y)<r.r*1.08);if(b){touch.btn.set(e.pointerId,b.id);press(b.id,true);return;}
  if(!W.photo&&x<L.w*.46&&y>L.h*.3&&!touch.stick){touch.stick={id:e.pointerId,x0:x,y0:y,x,y};return;}
  if(!touch.look){touch.look={id:e.pointerId,x,y,t:performance.now(),moved:0};}});
 s.on(c,'pointermove',e=>{const [x,y]=pos(e);if(MAP.open){mapMove(e.pointerId,x,y);return;}const st=touch.stick;if(st&&st.id===e.pointerId){st.x=x;st.y=y;return;}
  const lk=touch.look;if(lk&&lk.id===e.pointerId){const dx=x-lk.x,dy=y-lk.y;lk.x=x;lk.y=y;lk.moved+=Math.abs(dx)+Math.abs(dy);cam.yaw-=dx*.0065;cam.pitch=Math.max(W.photo?-.6:-.1,Math.min(W.photo?1.35:.9,cam.pitch+dy*.004));cam.userT=2.2;}});
 const up=e=>{if(MAP.open){const [x,y]=pos(e);mapUp(e.pointerId,x,y);return;}if(life&&life.release)life.release();const st=touch.stick;if(st&&st.id===e.pointerId)touch.stick=null;const lk=touch.look;if(lk&&lk.id===e.pointerId){if(lk.moved<12&&performance.now()-lk.t<300&&W.phase==='play')tapWorld();touch.look=null;}
  const b=touch.btn.get(e.pointerId);if(b){touch.btn.delete(e.pointerId);press(b,false);}};
 s.on(c,'pointerup',up);s.on(c,'wheel',e=>{if(!MAP.open)return;e.preventDefault();const [x,y]=pos(e);mapZoom(e.deltaY<0?1.2:1/1.2,x,y);},{passive:false});s.on(c,'pointercancel',up);
 const held=id=>[...touch.btn.values()].includes(id);
 function stick(){let x=0,y=0;const st=touch.stick;if(st){const R0=Math.min(L.w,L.h)*.11;x=(st.x-st.x0)/R0;y=(st.y-st.y0)/R0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}}
  if(keys.has('a')||keys.has('arrowleft'))x=-1;if(keys.has('d')||keys.has('arrowright'))x=1;if(keys.has('w')||keys.has('arrowup'))y=-1;if(keys.has('s')||keys.has('arrowdown'))y=1;return [x,y];}

 // ---------------------------------------------------------------- audio
 const A=(()=>{const ac=audioContext();if(!ac)return {set(){},stop(){},siren(){},heli(){},rain(){}};const out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);
  const eng=ac.createOscillator(),eng2=ac.createOscillator(),lp=ac.createBiquadFilter(),eg=ac.createGain();eng.type='sawtooth';eng2.type='square';lp.type='lowpass';lp.frequency.value=500;eg.gain.value=0;
  eng.connect(lp);eng2.connect(lp);lp.connect(eg);eg.connect(out);eng.start();eng2.start();
  const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const sk=ac.createBufferSource();sk.buffer=nb;sk.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=3;const sg=ac.createGain();sg.gain.value=0;sk.connect(bp);bp.connect(sg);sg.connect(out);sk.start();
  const amb=ac.createBufferSource();amb.buffer=nb;amb.loop=true;const alp=ac.createBiquadFilter();alp.type='lowpass';alp.frequency.value=380;const ag=ac.createGain();ag.gain.value=.05;amb.connect(alp);alp.connect(ag);ag.connect(out);amb.start();
  const sir=ac.createOscillator(),sg2=ac.createGain();sir.type='square';sir.frequency.value=700;sg2.gain.value=0;const slp=ac.createBiquadFilter();slp.type='lowpass';slp.frequency.value=1800;sir.connect(slp);slp.connect(sg2);sg2.connect(out);sir.start();
  // the police helicopter: low noise chopped by the rotor (an 11 Hz square LFO on its gain); rain: high hiss
  const hel=ac.createBufferSource();hel.buffer=nb;hel.loop=true;const hlp=ac.createBiquadFilter();hlp.type='lowpass';hlp.frequency.value=260;const hg=ac.createGain();hg.gain.value=0;const hmod=ac.createGain();hmod.gain.value=0;
  const lfo=ac.createOscillator();lfo.type='square';lfo.frequency.value=11;const lfoG=ac.createGain();lfoG.gain.value=.5;lfo.connect(lfoG);lfoG.connect(hmod.gain);hel.connect(hlp);hlp.connect(hmod);hmod.connect(hg);hg.connect(out);hel.start();lfo.start();
  const rn=ac.createBufferSource();rn.buffer=nb;rn.loop=true;const rhp=ac.createBiquadFilter();rhp.type='highpass';rhp.frequency.value=1800;const rg=ac.createGain();rg.gain.value=0;rn.connect(rhp);rhp.connect(rg);rg.connect(out);rn.start();
  return {heli(k){hg.gain.setTargetAtTime(Math.max(0,Math.min(1,k))*.5,ac.currentTime,.3);},rain(k){rg.gain.setTargetAtTime(Math.max(0,Math.min(1,k))*.09,ac.currentTime,.6);},
   set(rpm,thr,skid,on){const t=ac.currentTime;eng.frequency.setTargetAtTime(38+rpm*95,t,.05);eng2.frequency.setTargetAtTime(19+rpm*47.5,t,.05);lp.frequency.setTargetAtTime(300+rpm*900+thr*600,t,.05);
    eg.gain.setTargetAtTime(on?.05+thr*.06:0,t,.08);sg.gain.setTargetAtTime(on?Math.min(.12,Math.max(0,skid-2.5)*.03):0,t,.05);},
   siren(k,t0){const t=ac.currentTime;sg2.gain.setTargetAtTime(k*.04,t,.2);sir.frequency.setTargetAtTime(t0%1.2<.6?720:960,t,.02);},
   stop(){try{for(const n of [eng,eng2,sk,amb,sir,hel,lfo,rn])n.stop();out.disconnect();}catch{}}};})();
 s.cleanup(()=>A.stop());
 const SFX={splash(){noise(.55,.32,{f0:1800,f1:300});noise(.25,.18,{f0:600,f1:120});},gun(k){if(k==='shotgun'){noise(.32,.3,{f0:2200,f1:120});voice(70,.25,.18,'sine',{slide:.4});}else if(k==='smg'){noise(.07,.12,{f0:3400,f1:500});voice(180,.06,.06,'square',{slide:.3});}else if(k==='npc'){noise(.16,.12,{f0:2600,f1:260});}else{noise(.18,.2,{f0:3000,f1:240});voice(140,.16,.14,'sine',{slide:.3});}},punch(bat){if(bat){noise(.09,.16,{f0:500,f1:140});voice(90,.1,.12,'sine',{slide:.5});}else{noise(.07,.12,{f0:900,f1:200});voice(120,.08,.1,'sine',{slide:.5});}},
  crash(k=1){noise(.35,.12*k,{f0:1400,f1:120});voice(70,.3,.12*k,'sine',{slide:.4});},honk(){voice(410,.25,.05,'square');voice(520,.25,.04,'square');},
  pick(){voice(880,.08,.05,'square');voice(1320,.12,.05,'square',{delay:.08});},pass(){[523,659,784,1047].forEach((f,i)=>voice(f,.25,.06,'triangle',{delay:i*.12}));},
  fail(){[300,220,160].forEach((f,i)=>voice(f,.3,.06,'sawtooth',{delay:i*.15}));},boom(){noise(1.1,.25,{f0:900,f1:60});voice(45,.9,.2,'sine',{slide:.5});},thunder(){noise(2.6,.32,{f0:420,f1:35});voice(38,2.2,.14,'sine',{slide:.3});},
  door(){noise(.08,.08,{f0:600,f1:200});voice(90,.06,.08,'square');},scream(){voice(900+Math.random()*300,.4,.025,'sawtooth',{slide:-.3});},cash(){[1200,1500,1800].forEach((f,i)=>voice(f,.08,.05,'square',{delay:i*.06}));},
  alarm(){voice(1400,.25,.03,'square');voice(1100,.25,.03,'square',{delay:.25});},
  radio(){noise(.12,.05,{f0:3000,f1:1500});voice(1250,.07,.03,'square',{delay:.12});},whoop(){voice(600,.35,.05,'square',{slide:1});voice(900,.25,.04,'square',{delay:.35,slide:-.5});},
  pop(){noise(.25,.3,{f0:1800,f1:200});voice(60,.2,.15,'sine',{slide:.4});},thunder(k=1){noise(2.2,.22*k,{f0:400,f1:40});voice(38,1.8,.14*k,'sine',{slide:.3});}};

 // ---- RECORDED SOUNDS (Dec 24, owner: "realistic and professional quality"): Freesound CC0 recordings in assets/music/mws-*
 // (credits in docs/CREDITS.md). Each effect plays a random take with a little pitch spread; the loops (engine, tyres, siren,
 // helicopter, rain, the city around you) follow the game. The synth sounds above stay as the fallback (still loading, missing).
 const SMP={},LOOPS={};let sfxOut=null;
 const soundOn=()=>!!(appStore.profile&&appStore.profile.settings.sound);
 (async()=>{const ac=audioContext();if(!ac)return;sfxOut=ac.createGain();sfxOut.gain.value=.9;sfxOut.connect(ac.destination);
  for(const k of Object.keys(USER_PORTRAITS)){if(!k.startsWith('music:mws-'))continue;try{const b=await assetBytes(USER_PORTRAITS[k]);const ab=b instanceof ArrayBuffer?b:b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
   const buf=await require("src/gameAudio.js").decode(ac,ab);const nm=k.slice(10).replace(/-\d+$/,'');(SMP[nm]=SMP[nm]||[]).push(buf);}catch(e){}}})();
 function smp(name,vol=1,rate=1){const L=SMP[name],ac=audioContext();if(!L||!L.length||!ac||!sfxOut)return false;if(!soundOn())return true;const sr=ac.createBufferSource();sr.buffer=L[Math.floor(Math.random()*L.length)];
  sr.playbackRate.value=rate*(.95+Math.random()*.1);const g=ac.createGain();g.gain.value=vol;sr.connect(g);g.connect(sfxOut);sr.start();return true;}
 function loop(name,vol,rate){const ac=audioContext();if(!ac||!sfxOut)return false;let L=LOOPS[name];if(!L){const B=SMP[name];if(!B)return false;if(!(vol>0))return true;
   const sr=ac.createBufferSource();sr.buffer=B[0];sr.loop=true;const g=ac.createGain();g.gain.value=0;sr.connect(g);g.connect(sfxOut);sr.start(0,Math.random()*B[0].duration);L=LOOPS[name]={sr,g};}
  const t=ac.currentTime;L.g.gain.setTargetAtTime(soundOn()?Math.max(0,vol):0,t,.12);if(rate)L.sr.playbackRate.setTargetAtTime(rate,t,.06);return true;}
 s.cleanup(()=>{for(const k in LOOPS)try{LOOPS[k].sr.stop();}catch{}});
 {const syn={...SFX};
  SFX.gun=k=>{if(!smp(k==='shotgun'?'shotgun':k==='smg'?'smg':'pistol',k==='npc'?.45:.75))syn.gun(k);};
  SFX.crash=(k=1)=>{if(!smp('crash',Math.min(1,.3+.35*k)))syn.crash(k);};
  SFX.honk=()=>{if(!smp('horn',.5))syn.honk();};
  SFX.door=()=>{if(!smp('door',.5))syn.door();};
  SFX.cash=()=>{if(!smp('cash',.45))syn.cash();};
  SFX.splash=()=>{if(!smp('splash',.6))syn.splash();};
  SFX.scream=()=>{if(!smp('scream',.3))syn.scream();};
  SFX.boom=()=>{if(!smp('explosion',.85))syn.boom();};
  SFX.pop=()=>{if(!smp('explosion',.55,1.35))syn.pop();};
  SFX.thunder=(k=1)=>{if(!smp('thunder',.7*k))syn.thunder(k);};
  SFX.punch=bat=>{if(!smp('punch',bat?.75:.55,bat?.8:1))syn.punch(bat);};
  SFX.coin=()=>{if(!smp('coin',.4))syn.pick();};
  SFX.bell=()=>{smp('bell',.45);};SFX.cheer=()=>{smp('cheer',.5);};SFX.bark=()=>{smp('bark',.4);};SFX.train=()=>{smp('train',.5);};SFX.reload=()=>{smp('reload',.4);};SFX.glass=()=>{smp('glass',.5);};}
 {const aset=A.set,asir=A.siren,aheli=A.heli,arain=A.rain;
  A.set=(rpm,thr,skid,on)=>{if(ST.car&&ST.car.M&&(ST.car.M.two==='bike'||ST.car.M.ski))on=false;/* pedal power: no engine */const moto=ST.car&&ST.car.M&&ST.car.M.moto,a=loop(moto?'motorbike':'engine-idle',on?Math.min(.5,.2+rpm*.2+thr*.1):0,(moto?.8:.86)+rpm*(moto?.95:.78));
   if(a){loop('engine-drive',on&&!moto?Math.min(.22,rpm*thr*.2):0,.72+rpm*.45);loop('skid',on&&skid>3?Math.min(.35,(skid-3)*.06):0);aset(rpm,thr,skid,false);}else aset(rpm,thr,skid,on);};
  A.siren=(k,t0)=>{if(loop('siren',Math.max(0,k)*.3))asir(0,t0);else asir(k,t0);};
  A.heli=k=>{if(loop('helicopter',Math.max(0,k)*.45))aheli(0);else aheli(k);};
  A.rain=k=>{if(loop('rain',Math.max(0,k)*.5))arain(0);else arain(k);};}
 // the world around you: busy streets in the cities, birds in parks and the country, crowds at the parks and markets, the pool, the bar
 function ambience(){if(!player)return;const px=player.x,pz=player.z,inside=W.inside,pl=placeName(px,pz)||'';
  const kiP=KI.inPark(px,pz),soak=KI.SC.inside(px,pz),urban=/Downtown|Cincinnati|Over-the-Rhine|Covington|Newport|Bellevue|Loop|Chicago|Indianapolis|Gary|West End|Mass Ave|River North/i.test(pl)&&!/Park|Lake Clearwater|Solana/i.test(pl);
  const bar=!!inside&&/taproom|bar|pub|concert/.test(inside),quiet=W.photo?0:1;
  loop('city',quiet*(!inside&&urban?.2:0));loop('birds',quiet*(!inside&&!urban&&!(W.day&&W.day.night>.6)?.22:0));{const cv=quiet*(!inside&&(kiP&&!soak||/Findlay|Fountain Square|Navy Pier|Monument Circle|Coney/i.test(pl))?.24:0);loop(SMP.crowd2?'crowd2':'crowd',cv);if(SMP.crowd2)loop('crowd',0);}
  loop('pool',quiet*(!inside&&(soak||/Sunlite/i.test(pl))?.3:0));loop('bar',quiet*(bar?.32:0));}

 // ---------------------------------------------------------------- layout + frame loop
 let L={w:390,h:720,k:1};
 function layout(){const r=c.getBoundingClientRect(),fr=frame.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height)),k=dpr();
  for(const e of [glc,hud]){e.style.left=(r.left-fr.left)+'px';e.style.top=(r.top-fr.top)+'px';e.style.width=w+'px';e.style.height=h+'px';}
  const pw=Math.round(w*k),ph=Math.round(h*k);if(hud.width!==pw||hud.height!==ph){hud.width=pw;hud.height=ph;}L={w,h,k,pw,ph};return L;}
 let last=0;function drawGoneFrame(){LS.free();songOff();hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hud.width,hud.height);hx.setTransform(L.k,0,0,L.k,0,0);if(W.gone)drawGone();}
 s.frame((dt,t)=>{const t0=performance.now();layout();if(R.lost){drawGoneFrame();return;}if(W.phase==='play')autoPerf(dt);dt=Math.min(dt,1/20);if(W.stop>0){W.stop-=dt;dt*=.08;}if(acts&&acts.slow<1)dt*=acts.slow;if(MAP.open||W.photo)dt=W.photo?dt*0:0;try{if(W.phase==='load'||W.phase==='pick')attract(dt,t);else step(dt,t);draw(t);}catch(e){console.error(e);W.err=String(e&&e.message||e);}last=t;const ms=performance.now()-t0;W.ms=W.ms==null?ms:W.ms*.95+ms*.05;W.msMax=Math.max((W.msMax||0)*.995,ms);});

 // ---------------------------------------------------------------- the world state
 const cam={x:0,y:30,z:40,tx:0,ty:0,tz:0,yaw:Math.PI,pitch:.3,dist:4.8,userT:0,fov:1.05,shake:0};
 const peds=[],cops=[],fx=[],pickups=[],threats=[];let player=null;W.shops=[];W.pois=[];
 const MAP={open:false,cx:0,cz:0,k:.3,state:'OH',drag:null,pts:new Map(),legend:false};// the big map (tap the radar)
 function bubble(p,text,secs=2.6){if(!p||!text)return;p.say={text,t:secs};}
 const ST={money:store.money,hp:100,wanted:0,heat:0,lostT:0,weapon:0,ammo:0,hasGun:false,mode:'foot',car:null,enter:null,attackCD:0,combo:0,msg:null,big:null,mission:null,missionStep:0,timer:0,deadT:0,
  busy:0,inCover:0,jumpV:0,air:false,station:store.station,doneM:new Set(store.done),robbedT:{},pk:new Set(store.pk),stats:{killed:0,crashes:0},target:null,hint:0,
  wpn:'fist',own:new Set(['fist',...store.own]),ammoOf:{pistol:0,shotgun:0,smg:0,...store.ammo},armor:store.armor,lock:null,comboN:0,comboT:0,comboQ:false,hitQ:[],lunge:null,roll:null,down:0,chatCD:0,drunk:0,wp:null,route:null,routeT:0,routeFor:null};
 const faceTex=new Map();let deal=null;
 function faceFor(id){if(!id)return null;let f=faceTex.get(id);if(!f){if(faceTex.size>=36){const all=[...faceTex.values()];return all[Math.floor(Math.random()*all.length)];}f=P.faceTexture(R,id);faceTex.set(id,f);}return f;}
 function say(text,secs=3.5,who=null){ST.msg={text,t:secs,who};}
 function big(text,col='#ffd23a',secs=3){ST.big={text,col,t:secs};}
 function cash(n,why){ST.money+=n;store.money=ST.money;saveStore(store);soloProgress(s,ST.money,ST.doneM.size,`${fmt$(ST.money)} · ${ST.doneM.size} jobs`);if(n>0){SFX.cash();if(why)say(`+$${n} ${why}`,2.2);}}
 const HOME={x:66,z:-302,yaw:Math.PI};// outside your building on Walnut

 // ---------------------------------------------------------------- the attract / pick screen: camera circles downtown
 let attractA=0;
 function attract(dt,t){attractA+=dt*.05;const r=260,cx=20,cz=60;cam.x=cx+Math.sin(attractA)*r;cam.z=cz+Math.cos(attractA)*r;cam.y=150;cam.tx=cx;cam.ty=45;cam.tz=cz;
  if(W.phase==='load'){LS.set(loadK,loadMsg);if(W.failed)LS.free();else if(loadK>=1){W.phase='pick';LS.done();}}
  if(traffic){traffic.step(dt,{obstacles:[]});traffic.maintain(cx,cz,26);for(const p of peds)P.stepPed(p,dt,envFor());keepPeds(cx,cz,30);}}
 function pickTap(x,y){for(const r of btnRects){if(Math.hypot(x-r.x,y-r.y)<r.r||(r.w&&x>r.x-r.w/2&&x<r.x+r.w/2&&y>r.y-r.h/2&&y<r.y+r.h/2)){
   if(r.id==='start'){begin();return;}if(r.id==='body'){const ch=CHOICES[pickI];ch.body=ch.body==='m'?'f':'m';store.body=ch.body;saveStore(store);SFX.pick();return;}
   if(r.id.startsWith('pick:')){pickI=+r.id.slice(5);SFX.pick();return;}if(r.id.startsWith('later:')){say('Loki, Mylo and KC are coming: they need dog bodies first.',2.5);return;}}}}
 s.on(window,'keydown',e=>{if(W.phase!=='pick')return;if(e.key==='Enter'||e.key===' ')begin();if(e.key==='ArrowRight')pickI=(pickI+1)%CHOICES.length;if(e.key==='ArrowLeft')pickI=(pickI+CHOICES.length-1)%CHOICES.length;});

 // ---------------------------------------------------------------- start
 function begin(){songOff();const ch=CHOICES[pickI];store.who=ch.id;saveStore(store);const kit=kits[ch.body]||kits.m;
  const sp0=store.save||HOME;if(store.save&&store.save.hour!=null)W.hour=store.save.hour;
  player=P.makePerson(kit,clips,{x:sp0.x,z:sp0.z,yaw:sp0.yaw,face:ch.id,outfit:0,hair:ch.body==='f'?0:0,role:'player',hp:100});player.faceT=faceFor(ch.id);if(store.outfit!=null)player.outfit=store.outfit|0;if(store.hair!=null)player.hair=store.hair;if(kit.want)kit.want(player.outfit);
  W.phase='play';W.who=ch;cam.yaw=player.yaw;cam.pitch=.28;
  for(const c2 of traffic.cars.slice())traffic.cars.splice(traffic.cars.indexOf(c2),1);peds.length=0;
  deal=require("src/engines/gameshow/guests.js").guestDeck(s.seed,[ch.id],'mw');
  placePickups();
  eeg=EG.makeEEGame({R,unitBox,boxM,ST,W,store,save:()=>saveStore(store),say,big,cash,SFX,cam,loop,rand,player:()=>player,sit:()=>P.play(player,'sit',{fade:.3}),endRide:()=>endRide(),fxText:t=>fxText(t),
   radio:{live(){radio.tune(0);radio.duck(1);},endLive(){if(ST.mode==='car'&&STATIONS[ST.station]&&STATIONS[ST.station][1])tune(ST.station,false);else radio.off();}}});
  acts=AC.makeActivities({ST,W,store,save:()=>saveStore(store),player:()=>player,say,big,cash,SFX,peds:()=>peds,spawnPed,makeHostile,bubble,sidewalkSpot,placeName,areas:PL.AREAS,
   pois:()=>W.pois.filter(q=>q.kind!=='safe'),PL,missionCount:()=>MISSION_IDS.length,propCount:()=>PL.POIS.filter(q=>q.kind==='apt').length,pkCount:()=>PK_SPOTS.length});
  scenes=SSC.makeScenes({W,ST,player:()=>player,peds:()=>peds,spawnPed,bubble,placeName,SFX,R,unitBox,boxM,heightAt:(x,z)=>CITY.heightAt(x,z),city,rand,hand:p=>{if(!p.rig)return null;const m=p.rig.jointMatrix('hand_r',tmpM);const g2=mulM(G.placeY(p.x,p.y,p.z,p.yaw),m);return [g2[12],g2[13],g2[14]];}});
  enc=ENCM.makeEncounters({W,ST,store,save:()=>saveStore(store),player:()=>player,peds:()=>peds,spawnPed,makeHostile,faceFor,bubble,say,big,SFX,passMission,failMission,scenes,rand,
   walkSpot:(x,z)=>walkSpotNear(x,z),roadSpot:(x,z)=>{const r=RT.nearestRoad(city,x,z);return r?[r.x,r.z]:[x,z];},
   poiAt:id=>{const q=W.pois.find(o=>o.id===id);return q?[q.x+(q.nx||0)*4,q.z+(q.nz||0)*4]:null;}});
  // the safehouses on the map: your place downtown, Home in Indy
  {const ih=entSpot('indyhome');W.pois=W.pois.filter(q=>q.kind!=='safe');W.pois.push({id:'cin-safe',kind:'safe',name:'Your place',x:HOME.x,z:HOME.z,nx:0,nz:-1});if(ih)W.pois.push({id:'ind-safe',kind:'safe',name:'Home',x:ih.x,z:ih.z,nx:ih.n[0],nz:ih.n[1]});}
  W.stateNow=PL.stateAt(sp0.x,sp0.z);cam.tx=sp0.x;cam.tz=sp0.z;
  // a police car outside every station, taxis waiting in each downtown (side jobs)
  const parkAt=(kind,x,z,nx,nz,paint)=>{let px=x,pz=z,ok=false;for(let k=0;k<30;k++){px+=nx*.5;pz+=nz*.5;if(CITY.surfaceAt(city,px,pz)==='road'){px+=nx*1.6;pz+=nz*1.6;ok=true;break;}}if(!ok)return;const c2=K.makeCar(kind,px,pz,Math.atan2(-nz,nx),paint||K.PAINTS[0]);c2.parked=true;c2.keep=true;traffic.parked.push(c2);};
  for(const q of W.pois)if(q.kind==='police')parkAt('cruiser',q.x,q.z,q.nx,q.nz,[245,245,245]);
  for(const [x,z,nx,nz] of [[30,-6,0,1],[-4142,-2090,0,1],[-7842,-10290,-1,0],[-6317,-8130,1,0]])parkAt('taxi',x,z,nx,nz,[242,194,29]);

  // bike share docks (Red Bike in Cincinnati + Covington, Pacers Bikeshare in Indy, Divvy in Chicago): $2 to unlock a bike; a few motorcycles parked round town
  const walkNear=(x,z,want='walk')=>{for(let r=0;r<26;r+=1)for(let a=0;a<8;a++){const px=x+Math.cos(a*Math.PI/4)*r,pz=z+Math.sin(a*Math.PI/4)*r;if(CITY.surfaceAt(city,px,pz)===want&&(([qx,qz])=>Math.hypot(qx-px,qz-pz)<.01)(P.pushOut(city,px,pz,.7)))return [px,pz];}return null;};
  W.docks=[];for(const [name,x,z,col] of BIKE_DOCKS){const p=walkNear(x,z);if(!p)continue;const d={name,x:p[0],z:p[1],col,bikes:[]};W.docks.push(d);
   for(let i=0;i<4;i++){const c2=K.makeCar('bike',p[0]+(i-1.5)*.8,p[1],Math.PI/2,col.map(v=>v*255|0));c2.parked=true;c2.keep=true;c2.dock=d;traffic.parked.push(c2);}}
  boats=BT.makeBoats({R,unitBox,boxM,traffic,ST,say,cash,big,SFX,player:()=>player});
  river=RB.makeRiver({R,glow,ST,say,cash,SFX,player:()=>player,atlasAt:k=>world.atlas.at[k],spawnPed,peds:()=>peds,traffic:()=>traffic,inside:()=>W.inside,rand});W.pois.push({id:'bbriverboats',kind:'cruise',name:'BB Riverboats · Newport Landing',x:RB.LAND.street[0],z:RB.LAND.street[1]+1,nx:0,nz:1});
  skiR=SKM.makeSki({K,traffic,ST,say,cash,big,SFX,store,player:()=>player,clip:n=>{if(player)P.play(player,n==='ski'?'crouch':n);}});W.pois.push({id:'perfectnorth',kind:'ski',name:'Perfect North Slopes',x:-1960,z:-1060,nx:0,nz:0});
  // the airports: a pin each, the planes at their gates and ramps (Lunken's Cessnas are the flight school's: rent one; the
  // rest you steal), the air traffic
  for(const ap of AIRS.LIST){if(ap.id==='luk')W.pois.push({id:'air-'+ap.id,kind:'air',name:ap.short,x:ap.door[0],z:ap.door[1],nx:0,nz:0});/* the big three have a terminal you walk into (places.js *-term) */
   for(const g of ap.gates){const [x,z,yaw,kind,liv,price]=g;const c=K.makeCar(kind,x,z,yaw,[255,255,255]);c.livery=liv;c.parked=true;c.keep=true;c.ap=ap.id;if(price)c.rent={price,marina:ap.short+' flight school'};else c.steal=kind==='bizjet'?1:2;traffic.parked.push(c);}}
  air=FL.makeAir({player:()=>player,PM,get R(){return R;},get unitBox(){return unitBox;},boxM,glow,say,onRunwayNow:(ap,r)=>{const q=ST.mode==='car'&&ST.car?ST.car:player;if(!q||(q.M&&q.M.plane&&q.air))return false;const h=AIRS.runwayAt(q.x,q.z,6);return !!h&&h.r===r;}});for(const m of BT.MARINAS)W.pois.push({id:'marina-'+m.id,kind:'marina',name:m.name,x:m.at[0],z:m.at[1],nx:0,nz:0});W.pois.push({id:'brewhaha',kind:'fest',name:'Brew Ha Ha · Sawyer Point',x:BH.GATE.x-6,z:BH.GATE.z,nx:-1,nz:0});
  life=LF.makeLife({ST,W,store,save:()=>saveStore(store),say,big,cash,SFX,player:()=>player,rand,roundRect,bubble,P,isF:()=>!!player&&player.kit===kits.f,top:()=>fb.top||44,size:()=>L,nearDancer,wear:wearOutfit});
  W.atms=[];for(const [name,x,z] of ATM_SPOTS){const p=walkNear(x,z);if(p)W.atms.push({name,x:p[0],z:p[1]});}
  for(const [x,z] of MOTO_SPOTS){const p=walkNear(x,z,'lot')||walkNear(x,z);if(!p)continue;const c2=K.makeCar('moto',p[0],p[1],rand()*6.28,K.PAINTS[Math.floor(rand()*K.PAINTS.length)]);c2.parked=true;c2.keep=true;traffic.parked.push(c2);}
  // a car waiting outside home
  const car=K.makeCar('muscle',HOME.x+9.2,HOME.z+8,0,[170,30,40]);car.parked=true;car.keep=true;traffic.parked.push(car);
  W.t0=0;ST.hint=10;
  setTimeout(()=>{if(!ST.doneM.has('welcome'))startMission('welcome');else say('Free roam. Yellow markers on the radar are jobs.',4);},900);}

 // pickups: the pistol at Fountain Square, cash bundles, hidden goetta packages, health
 const PK_SPOTS=[[-176,-128],[118,212],[-250,300],[252,-300],[35,560],[-30,700],[205,140],[-120,-300]];
 function placePickups(){pickups.length=0;pickups.push({kind:'gun',x:24,z:-14,r:1.2});pickups.push({kind:'health',x:-60,z:300,r:1.2});pickups.push({kind:'health',x:150,z:-200,r:1.2});
  for(const [kind,x,z] of [['armor',-252,300],['gun',-4222,-2130],['health',-4062,-2130],['armor',-6313,-8230],['gun',-6394,-7958],['health',-7622,-10180],['gun',-7662,-10410],['armor',-7782,-11230],['health',-6102,-4930]])pickups.push({kind,x,z,r:1.2});
  for(let i=0;i<10;i++){const c2=city.cells[Math.floor(rand()*city.cells.length)],w=c2.walk;if(c2.noSlab)continue;pickups.push({kind:'cash',x:w.x0+1.5+rand()*(w.x1-w.x0-3),z:w.z0+1.2,r:1.2,n:20+Math.floor(rand()*6)*10});}
  PK_SPOTS.forEach(([x,z],i)=>{if(!ST.pk.has(i))pickups.push({kind:'goetta',x,z,r:1.4,i});});}

 // ---------------------------------------------------------------- missions
 const MISSION_IDS=['welcome','chili','carlos1','carlos2','carlos3','lunken','roadie',...require("src/data/cityStrangers.js").CHAINS.flatMap(c=>c.parts.map((_,i)=>`enc:${c.id}:${i}`))];// every story mission (the 100% list counts them)
 const MARK={chili:[-122,-8],square:[24,-26],ballpark:[180,262],home:[HOME.x,HOME.z+3],ky:[72,640]};
 const ROBS=[{id:'kwik',name:'the UDF',x:-40,z:-160},{id:'pawn',name:'Queen City Pawn',x:170,z:-8.2},{id:'liquor',name:'Riverboat Liquor',x:-190,z:159.8}];
 // street ATMs (a $3 fee; deposits only at a bank teller)
 const ATM_SPOTS=[['ATM · Fountain Square',40,-90],['ATM · Findlay Market',-130,-700],['ATM · The Banks',40,300],['ATM · Covington',72,700],['ATM · Newport',380,650],['ATM · Bellevue',600,700],['ATM · Columbia-Tusculum',1500,330],
  ['ATM · Monument Circle',-4102,-2130],['ATM · Mass Ave',-4002,-2290],['ATM · Gary',-6342,-8090],['ATM · State St',-7832,-10350],['ATM · River North',-7962,-10830],['ATM · Kings Island',10,-1880]];
 const BIKE_DOCKS=[['Red Bike · Fountain Square',60,-12,[.86,.12,.16]],['Red Bike · Washington Park',-108,-500,[.86,.12,.16]],['Red Bike · Smale Park',140,300,[.86,.12,.16]],['Red Bike · Findlay Market',-80,-660,[.86,.12,.16]],
  ['Red Bike · Covington',72,620,[.86,.12,.16]],['Pacers Bikeshare · Monument Circle',-4182,-2130,[.95,.75,.1]],['Pacers Bikeshare · Mass Ave',-3962,-2250,[.95,.75,.1]],
  ['Divvy · Millennium Park',-7670,-10380,[.35,.75,.95]],['Divvy · Navy Pier',-7472,-10770,[.35,.75,.95]],['Divvy · Wrigleyville',-7792,-11520,[.35,.75,.95]]];
 const MOTO_SPOTS=[[520,700],[-60,-560],[-6402,-8150],[-7942,-10730],[-4042,-1990],[2600,320],[180,240],[-7742,-10030]];
 let giver=null;
 // the side missions: Carlos at Slow Ride Vintage (three jobs, one after the other; pink marker at the shop door) and strangers
 // around town (yellow). Steps: to = [x,z] or 'shop' (back to Slow Ride), any = several stops in any order, car = needs a car,
 // keepCar = lose it and the goods are gone, minHp = how much of the car must survive, timer = seconds from that step on.
 const shopSpot=()=>{const d=srOutside();return d?[d.x+d.n[0]*4.5,d.z+d.n[1]*4.5]:null;};
 const poiSpot=id=>{const q=W.pois.find(o=>o.id===id);return q?[q.x+(q.nx||0)*4,q.z+(q.nz||0)*4]:null;};
 const SIDE={
  carlos1:{who:['carlos-valle','Carlos'],at:shopSpot,title:'ESTATE SALE',intro:'Carlos: Estate sale in Columbia-Tusculum, a whole closet of 70s denim. The pickers will be there by noon. Go, go!',
   steps:[{to:[1640,250],r:14,car:true,timer:220,line:'Carlos: You beat the pickers! Load the boxes and bring them back to the shop. Easy on the car.'},{to:'shop',r:10,car:true,keepCar:true}],
   pay:500,done:'Carlos: Big E Levi\'s, single stitch... you just paid my rent, man. Come back tomorrow, I\'ll have more work.'},
  carlos2:{who:['carlos-valle','Carlos'],at:shopSpot,title:'PHOTO SHOOT',intro:'Carlos: A stylist at Findlay Market needs our jackets for a shoot. 1970s originals. Do NOT wreck the car.',
   steps:[{to:[-108,-668],r:12,car:true,keepCar:true,minHp:.5,timer:240}],pay:450,done:'Carlos: The stylist sent pictures. Slow Ride is going to be in a magazine!'},
  carlos3:{who:['carlos-valle','Carlos'],at:shopSpot,title:'THE PICKERS',intro:'Carlos: Three racks are up for grabs before the flea market: Covington, the Newport Levee and Findlay Market. Grab all three and get back here.',
   steps:[{any:[[72,640],[372,630],[-108,-668]],r:12,car:true,timer:360,line:'Got a rack!'},{to:'shop',r:10,car:true,keepTimer:true}],pay:900,done:'Carlos: All three racks! You\'re a real picker now. Anything on the wall, half price for you.'},
  lunken:{who:[null,'A pilot'],at:()=>MARK.ballpark,title:'PRIVATE FLIGHT',intro:'Pilot: I fly a charter out of Lunken in two and a half minutes and my ride never showed. Please, drive!',
   steps:[{to:[1950,330],r:14,car:true,timer:150}],pay:400,done:'Pilot: Wheels up on time. You ever need a flight, ask for Captain Dave.'},
  roadie:{who:[null,'The stage manager'],at:()=>poiSpot('otr-musichall'),title:'LOAD-IN',intro:'Stage manager: The opening band\'s amps are still here at Music Hall and doors open at Riverbend in four minutes!',
   steps:[{to:[4060,360],r:16,car:true,timer:250}],pay:650,done:'Stage manager: Plugged in with seconds to spare. Grab a lawn seat, you earned it.'}};
 const CARLOS_IDS=['carlos1','carlos2','carlos3'],STRANGER_IDS=['lunken','roadie'];
 function sideStart(id){const m=SIDE[id];giver={id:m.who[0],short:m.who[1]};ST.mission=id;ST.missionStep=0;ST.mGot=new Set();ST.mCar=ST.car;ST.timer=m.steps[0].timer||0;big(m.title,'#ffd23a',3);phone(m.intro);}
 function sideTarget(m){const s=SIDE[m].steps[ST.missionStep];if(!s)return null;if(s.any)return s.any.find((p,i)=>!ST.mGot.has(i))||null;return s.to==='shop'?shopSpot():s.to;}
 function sideStep(m,dt,near){const M=SIDE[m],s=M.steps[ST.missionStep];if(!s)return;
  if(ST.timer>0){ST.timer-=dt;if(ST.timer<=0)return failMission('Too late.');}
  if(s.keepCar&&ST.mCar&&ST.car!==ST.mCar)return failMission('You left the car with the goods in it!');
  if(s.minHp&&ST.mCar&&ST.mCar.health<s.minHp*(ST.mCar.hpMax||ST.mCar.M.hp))return failMission('The goods are ruined. Carlos is going to cry.');
  const pts=s.any?s.any.map((p,i)=>[p,i]).filter(([,i])=>!ST.mGot.has(i)):[[s.to==='shop'?shopSpot():s.to,-1]];
  for(const [p,i] of pts){if(!p||!near(p,ST.mode==='car'?s.r:Math.min(6,s.r)))continue;
   if(s.car&&ST.mode!=='car'){if(ST.hint<=0){say('You need a car for this.',2);ST.hint=3;}return;}
   if(i>=0){ST.mGot.add(i);SFX.cash();if(ST.mGot.size<s.any.length){phone(`${s.line} ${ST.mGot.size} of ${s.any.length}.`);return;}}
   ST.missionStep++;ST.mCar=ST.car;const nx=M.steps[ST.missionStep];if(!nx){ST.timer=0;passMission(m,M.pay,M.done);return;}
   ST.timer=nx.keepTimer?ST.timer:(nx.timer||0);if(s.line&&!s.any)phone(s.line);else if(s.any)phone('That\'s all of them. Back to Slow Ride!');return;}}

 function startMission(id){ST.mStart={id,x:player.x,z:player.z,car:ST.mode==='car'&&ST.car?ST.car.kind:null};ST.obj=null;if(SIDE[id])return sideStart(id);if(id.startsWith('enc:')){if(!enc||!enc.start(id)){ST.mStart=null;}return;}const g=deal&&deal();giver=g;ST.mission=id;ST.missionStep=0;ST.timer=0;
  if(id==='welcome'){big('WELCOME TO THE QUEEN CITY','#ffd23a',3);phone(`${g?g.short:'Your cousin'}: You made it! First thing in this town: wheels. Grab any car. There's one out front.`);}
  if(id==='chili'){big('THREE-WAY RUSH','#ffd23a',3);phone(`${g?g.short:'Frankie'}: The guys at the ballpark need chili. Pick it up at Empress Chili on Elm and get it there hot.`);}}
 function phone(text){say(text,6,giver?giver.id:null);SFX.pick();if(ST.mission)ST.obj=String(text).replace(/^[^:]{1,28}:\s*/,'');}
 function missionTarget(){const m=ST.mission;if(!m)return null;if(m.startsWith('enc:'))return enc?enc.target():null;if(SIDE[m])return sideTarget(m);if(m==='welcome'){if(ST.missionStep===0)return null;return MARK.square;}
  if(m==='chili')return ST.missionStep===0?MARK.chili:MARK.ballpark;return null;}
 function missionStep(dt){const m=ST.mission;if(!m)return;if(m.startsWith('enc:'))return enc&&enc.step(dt);const px=player.x,pz=player.z,near=(p,r=6)=>Math.hypot(px-p[0],pz-p[1])<r;if(SIDE[m])return sideStep(m,dt,near);
  if(m==='welcome'){if(ST.missionStep===0&&ST.mode==='car'){ST.missionStep=1;phone('Nice ride. Meet me at Fountain Square, Fifth and Vine. Follow the yellow blip.');}
   else if(ST.missionStep===1&&near(MARK.square,ST.mode==='car'?14:6)){ST.missionStep=2;passMission('welcome',250,'Here\'s some walking-around money. Call me when you want work: the chili place on Elm has a job.');}}
  if(m==='chili'){if(ST.missionStep===0&&near(MARK.chili,9)){if(ST.mode!=='car'){if(ST.hint<=0){say('Bring a car for the delivery.',2);ST.hint=3;}return;}ST.missionStep=1;ST.timer=80;phone('Three 3-ways, extra cheese. 80 seconds to the ballpark. Don\'t wreck the car!');ST.chiliCar=ST.car;}
   else if(ST.missionStep===1){ST.timer-=dt;if(ST.timer<=0)return failMission('The chili went cold.');if(ST.car!==ST.chiliCar)return failMission('You left the chili behind!');if(ST.chiliCar&&ST.chiliCar.health<=0)return failMission('The chili is all over the dashboard.');
    if(near(MARK.ballpark,12))passMission('chili',600,'Hot chili at the ballpark. The guys love you.');}}}
 function passMission(id,pay,line){ST.obj=null;ST.retry=null;W.autoSaveT=0;big('MISSION PASSED','#7dff5a',3.2);SFX.pass();cash(pay,'');ST.doneM.add(id);store.done=[...ST.doneM];saveStore(store);ST.mission=null;phone(line);ST.timer=0;}
 function failMission(why){if(enc&&String(ST.mission).startsWith('enc:'))enc.cancel();big('MISSION FAILED','#ff5040',3);SFX.fail();say(why+' Tap RETRY, or walk back into the yellow marker.',4);if(ST.mStart&&ST.mStart.id===ST.mission)ST.retry={...ST.mStart,t:9,title:(SIDE[ST.mission]?SIDE[ST.mission].title:String(ST.mission).startsWith('enc:')&&enc?enc.title():ST.mission==='chili'?'THREE-WAY RUSH':'')};ST.mission=null;ST.timer=0;ST.obj=null;}
 function retryMission(){const R0=ST.retry;if(!R0)return;ST.retry=null;if(ST.wanted>0&&police)police.clear&&police.clear();W.fade={t:1.6,max:1.6};setTimeout(()=>{if(W.inside)leaveRoom();if(ST.mode==='car')leaveCar();player.x=R0.x;player.z=R0.z;cam.tx=R0.x;cam.tz=R0.z;cam.cd=null;if(R0.car){const c2=K.makeCar(R0.car,R0.x+3,R0.z,0,K.PAINTS[1]);traffic.parked.push(c2);}startMission(R0.id);},700);}
 function jobMarkers(){const out=acts?acts.markers():[];if(acts&&acts.race)return out;if(ST.job&&ST.job.kind==='taxi'){const jt=jobTarget();if(jt)out.push({x:jt.x,z:jt.z,col:[1,.85,.15],kind:'mission'});}if(ST.mission){const t=missionTarget();if(t)out.push({x:t[0],z:t[1],col:[1,.85,.15],kind:'mission'});return out;}
  if(!ST.doneM.has('welcome'))out.push({x:MARK.square[0],z:MARK.square[1],col:[1,.85,.15],kind:'start:welcome'});
  else{out.push({x:MARK.chili[0],z:MARK.chili[1],col:[1,.85,.15],kind:'start:chili'});const nc=CARLOS_IDS.find(k=>!ST.doneM.has(k));if(nc){const p=SIDE[nc].at();if(p)out.push({x:p[0],z:p[1],col:[1,.45,.8],kind:'start:'+nc});}
   for(const k of STRANGER_IDS)if(!ST.doneM.has(k)){const p=SIDE[k].at();if(p)out.push({x:p[0],z:p[1],col:[1,.85,.15],kind:'start:'+k,icon:'stranger',name:SIDE[k].who[1]+' · '+SIDE[k].title});}
   if(enc)out.push(...enc.starts());}
  for(const r of ROBS)if(!(ST.robbedT[r.id]>0))out.push({x:r.x,z:r.z,col:[.3,1,.4],kind:'rob:'+r.id});return out;}

 // ---------------------------------------------------------------- people on the sidewalks
 // what people need from the world: threats to run from, the crosswalk signals, the bus
 const nodeKey=new Map();
 function envFor(){return W.pedEnv||(W.pedEnv={city,threats,scream:p=>{if(Math.random()<.3)SFX.scream();},crossAt,walkOk,busAt});}
 // at a ring corner: the crossing straight on (over the crosswalk to the next block), or null
 function crossAt(p,k){if(!nodeKey.size)for(const n of city.nodes)nodeKey.set(n.x+','+n.z,n);const r=p.ring,h=CITY.ROAD/2+CITY.WALK*.5;
  const [cx,cz]=P.ringPos(r,k),[bx,bz]=P.ringPos(r,k-p.ringDir*.5);let dx=cx-bx,dz=cz-bz;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  const ox=p.ringDir>0?dz:-dz,oz=p.ringDir>0?-dx:dx,node=nodeKey.get(Math.round(cx+dx*h+ox*h)+','+Math.round(cz+dz*h+oz*h));if(!node)return null;
  const tx=cx+dx*2*h,tz=cz+dz*2*h;if(CITY.surfaceAt(city,tx,tz)!=='walk')return null;const cell=(W.nearCells||city.cells).find(c=>tx>c.x0&&tx<c.x1&&tz>c.z0&&tz<c.z1);
  if(!cell||cell.edge||cell.noSlab||!cell.walk||cell.lm==='ballpark')return null;const ring=P.ringOf(cell);
  return {tx,tz,ring,ringT:P.nearestT(ring,tx,tz),node:node.id,dir:Math.abs(dx)>Math.abs(dz)?'ew':'ns',sig:traffic.signal.has(node.id),t:0,state:'wait'};}
 // WALK at a signal; elsewhere a gap in the traffic (no car coming within 24 m of the crosswalk)
 function walkOk(X,strict){if(X.sig)return traffic.walkAt(X.node,X.dir)==='walk';if(strict)return true;const n=city.nodes[X.node];
  for(const c2 of allCars()){if(c2.parked)continue;const sp=Math.hypot(c2.vx||0,c2.vz||0);if(sp<1)continue;if(Math.hypot(c2.x-n.x,c2.z-n.z)<24)return false;}return true;}
 function busAt(x,z){return traffic.cars.find(c2=>c2.kind==='bus'&&c2.ai&&c2.ai.dwell>0&&Math.hypot(c2.x-x,c2.z-z)<11)||null;}
 // the bus stop shelters near (x,z): where people wait (city.js marks the blocks, world.js builds them)
 function shelters(px,pz){const out=[];for(const s0 of city.segs){if(!s0.busStop)continue;const A=city.nodes[s0.a],B=city.nodes[s0.b];if(Math.min(Math.hypot(A.x-px,A.z-pz),Math.hypot(B.x-px,B.z-pz))>200)continue;
   for(const [P0,Q0] of [[A,B],[B,A]]){const L0=Math.hypot(Q0.x-P0.x,Q0.z-P0.z),ux=(Q0.x-P0.x)/L0,uz=(Q0.z-P0.z)/L0,rx=-uz,rz=ux,o=CITY.ROAD/2+1.5,x=P0.x+(Q0.x-P0.x)*s0.busStop+rx*o,z=P0.z+(Q0.z-P0.z)*s0.busStop+rz*o;
    if(Math.hypot(x-px,z-pz)<120&&CITY.surfaceAt(city,x,z)==='walk')out.push({x,z,ux,uz,rx,rz,key:s0.id+(P0===A?'a':'b')});}}return out;}
 // sights the tourists photograph: every landmark building (once per landmark), plus the parks' big features
 let SIGHTS=null;function sightAt(x,z){if(!SIGHTS){const seen=new Set();SIGHTS=[];for(const b of city.blds)if(b.lm&&!seen.has(b.lm)&&!/home|momdad|solana|lakeclear|riverpointe|uss|slowride/.test(b.lm)){seen.add(b.lm);SIGHTS.push([(b.x0+b.x1)/2,(b.z0+b.z1)/2]);}}
  let best=null,bd=90;for(const q of SIGHTS){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd&&d>14){bd=d;best=q;}}return best;}
 // patio tables outside restaurants and bars: diners sit, talk and eat (they go when you leave the block)
 function patios(px,pz){const night=W.day&&W.day.night>.85;for(const q of W.pois){if(q.kind!=='food'&&q.kind!=='bar')continue;const d=Math.hypot(q.x-px,q.z-pz);
   if(q.patio){if(d>125||q.patio.peds.every(p=>!peds.includes(p))){if(d>125)q.patio=null;}continue;}if(d>85||d<18||night)continue;
   const tx=-(q.nz||0),tz=q.nx||0,tabs=[];for(const s of [-1,1]){const x=q.x+(q.nx||0)*1.4+tx*s*2.6,z=q.z+(q.nz||0)*1.4+tz*s*2.6;if(CITY.surfaceAt(city,x,z)==='walk')tabs.push([x,z]);}
   q.patio={tabs,peds:[]};for(const [x,z] of tabs)for(const side of [-1,1]){if(rand()<.25)continue;const body=rand()<.5?'m':'f',g=deal?deal():null,sx=x+tx*side*.62,sz=z+tz*side*.62;
    const p=P.makePerson(kits[body],clips,{x:sx,z:sz,face:g?g.id:null,outfit:Math.floor(rand()*6),hair:Math.floor(rand()*4),ring:null});p.faceT=faceFor(p.face);p.name=g?g.short:'';p.temper=rand()*.6;
    p.y=CITY.heightAt(sx,sz)+.15+.2;p.role='diner';p.scen='dine';p.scenT=1e9;p.scenAnim=rand()<.6?'sitTalk':'sit';p.scenYaw=Math.atan2(x-sx,z-sz);p.yaw=p.scenYaw;peds.push(p);q.patio.peds.push(p);}}}
 function keepPeds(px,pz,n){for(let i=peds.length-1;i>=0;i--){const p=peds[i];if((p.role==='fare'||p.role==='event'&&acts&&acts.event)&&!p.dead)continue;if(p.gone||Math.hypot(p.x-px,p.z-pz)>130||(p.dead&&p.deadT>25)){peds.splice(i,1);}}
  W.cellT=(W.cellT||0)-1;if(W.cellT<=0||!W.nearCells||!W.cellAt||Math.hypot(W.cellAt[0]-px,W.cellAt[1]-pz)>45){W.cellT=60;W.cellAt=[px,pz];W.nearCells=city.cells.filter(c=>!c.edge&&!c.noSlab&&c.walk&&c.lm!=='ballpark'&&Math.hypot(c.cx-px,c.cz-pz)<170);W.shel=shelters(px,pz);}
  let near=W.nearCells.filter(c=>Math.hypot(c.cx-px,c.cz-pz)<120);let tries=0;
  if(EEM.inParks(px,pz))near=EEM.RINGS.filter(r=>Math.hypot((r.x0+r.x1)/2-px,(r.z0+r.z1)/2-pz)<220).map(r=>({park:r,cx:(r.x0+r.x1)/2,cz:(r.z0+r.z1)/2}));
  else if(KI.inPark(px,pz))near=KI.RINGS.filter(r=>Math.hypot((r.x0+r.x1)/2-px,(r.z0+r.z1)/2-pz)<200).map(r=>({park:r,cx:(r.x0+r.x1)/2,cz:(r.z0+r.z1)/2}));
  while(peds.length<n&&near.length&&tries++<6){const cell=near[Math.floor(rand()*near.length)];
   const ring=cell.park?{...cell.park,cell:null}:P.ringOf(cell),t=rand()*P.ringLen(ring),[x,z]=P.ringPos(ring,t),d=Math.hypot(x-px,z-pz);if(d<35&&player)continue;
   const mk=(x,z,t)=>{const body=rand()<.5?'m':'f',g=deal?deal():null;const p=P.makePerson(kits[body],clips,{x,z,face:g?g.id:null,outfit:Math.floor(rand()*6),hair:Math.floor(rand()*4),ring,ringT:t,ringDir:rand()<.5?1:-1});
    p.y=.15;p.faceT=faceFor(p.face);p.name=g?g.short:'';const r=rough(x,z);p.temper=rand()*(r?1.3:1);p.armed=rand()<(r?.3:.06);peds.push(p);return p;};
   const k=rand(),night=W.day&&W.day.night>.6;
   // waiting at a bus stop (up to two a shelter) until the bus pulls in, then they get on
   const sh=(W.shel||[]).find(q=>Math.hypot(q.x-px,q.z-pz)>30&&peds.filter(o=>o.stop===q.key).length<2&&rand()<.5);
   if(sh&&k<.25){const al=(rand()-.5)*2.4,p=mk(sh.x+sh.ux*al-sh.rx*.5,sh.z+sh.uz*al-sh.rz*.5,t);p.ring=null;p.stop=sh.key;p.scen='bus';p.scenT=600;p.scenYaw=Math.atan2(-sh.rx,-sh.rz);p.scenAnim=rand()<.4?'phone':rand()<.5?'foldArms':'idle';p.yaw=p.scenYaw;continue;}
   const p=mk(x,z,t);
   if(k<.08){p.scen='phone';p.scenAnim='phone';p.scenT=15+rand()*35;p.scenYaw=rand()*6.28;}
   else if(k<.17&&peds.length<n){// two friends stopped to talk
    const [fx,fz]=[x+Math.sin(t)*1.2,z+Math.cos(t)*1.2],q=mk(fx,fz,t+1.2),T=20+rand()*40;p.scen=q.scen='chat';p.scenT=q.scenT=T;p.scenYaw=Math.atan2(fx-x,fz-z);q.scenYaw=p.scenYaw+Math.PI;p.scenAnim='talk';q.scenAnim=rand()<.5?'talk':'foldArms';q.scenSpeed=.8+rand()*.4;}
   else if(k<.21){p.scen='loiter';p.scenAnim=rand()<.5?'foldArms':'idle';p.scenT=12+rand()*30;p.scenYaw=rand()*6.28;}
   else if(k<.24&&night){p.scen='dance';p.scenAnim='dance';p.scenT=10+rand()*20;p.scenYaw=rand()*6.28;}
   else if(k<.3)p.jog=true;
   else if(k<.38&&!night){const lm=sightAt(x,z);if(lm){p.scen='photo';p.scenAnim='phone';p.scenT=8+rand()*18;p.scenYaw=Math.atan2(lm[0]-x,lm[1]-z);p.tourist=true;}}
   else if(k<.5&&p.ring)p.commuteT=15+rand()*50;}
  patios(px,pz);}

 // the police live in mw/police.js: a crime goes to them (seen by a cop, an alarm, or a witness who calls it in)
 let police=null;let kiR=null;// the police (mw/police.js); Kings Island's rides (mw/kingsIsland.js)
 function makeCops(){police=PO.makePolice({city,traffic,cops,ST,kits,clips,peds:()=>peds,player:()=>player,streetPos,inside:()=>!!W.inside,envFor,say,bubble,cash,busted,hurt,
  shoot:shootAt,armed:()=>gunOut(),streetAt,SFX,fx,threats,stat:k=>{store.stats[k]=(store.stats[k]||0)+1;}});}
 function streetPos(){if(!W.inside)return player;if(W.door)return {x:W.door.x,z:W.door.z};const e=IN.ENTRANCES.find(q=>q.room===W.inside||W.inside.startsWith(q.room.split('-')[0])),d=e&&entSpot(e.id);return d?{x:d.x,z:d.z}:player;}
 function crime(stars,x,z,o){if(police)police.crime(stars,x??undefined,z??undefined,o||{});}
 // the street you're on (for the dispatcher): the nearest road segment's name
 function streetAt(x,z){const q=RT.nearestRoad(city,x,z);return q&&q.d<20&&q.seg.name?q.seg.name:'';}
 // the street you're on, shown bottom left when it changes (like the real game's street + district tag)
 function streetName(dt){W.stT=(W.stT||0)-dt;if(W.stT>0||W.inside||!player)return;W.stT=.5;const nm=streetAt(player.x,player.z);if(nm&&nm!==W.street){W.street=nm;W.streetT=3.2;}else if(!nm)W.street='';}
 // the one-time help tips (activities.js TIPS) for things that happen here
 function tipsStep(){if(!acts||W.inside||!player)return;W.tipT=(W.tipT||0)-1;if(W.tipT>0)return;W.tipT=30;
  if(ST.mode==='car'&&!(ST.car&&ST.car.M.boat))acts.tip('car');if(ST.wanted>0)acts.tip('wanted');if(gunOut())acts.tip('gun');if(W.day&&W.day.night>.6)acts.tip('night');if(W.wx&&W.wx.rain>.4)acts.tip('rain');if(KI.inPark(player.x,player.z))acts.tip('ki');
  if(ST.mode==='foot'&&W.pois.some(q=>q.venue&&Math.hypot(q.x-player.x,q.z-player.z)<12))acts.tip('shop');if(ST.mode==='car'&&ST.car&&ST.car.M.boat)acts.tip('boat');if(ST.nearAtm)acts.tip('atm');if(store.loot&&store.loot.length)acts.tip('loot');}
 // PHOTO MODE (the phone's camera): the world stops, the HUD goes, drag to frame, +/- zoom, SNAP saves a picture
 function snapPhoto(){try{const url=glc.toDataURL('image/png'),a=document.createElement('a');const d=new Date(),pad=n=>String(n).padStart(2,'0');
   a.href=url;a.download=`city-photo-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;document.body.appendChild(a);a.click();a.remove();W.photo.flash=.35;SFX.pick();store.stats.photos=(store.stats.photos||0)+1;saveStore(store);}catch(e){say('Could not save the picture.',2);}}
 function drawPhoto(g,w,h){const P2=W.photo;if(P2.flash>0){P2.flash-=1/60;g.fillStyle=`rgba(255,255,255,${P2.flash*2.5})`;g.fillRect(0,0,w,h);}
  const pb=(id,x,y,r,label,col)=>{g.fillStyle=col;g.globalAlpha=.8;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.fillStyle='#fff';g.font=`bold ${Math.round(r*.55)}px sans-serif`;g.textAlign='center';g.fillText(label,x,y+r*.2);btnRects.push({id,x,y,r});};
  pb('photo:snap',w/2,h-50,32,'SNAP','#d8261e');pb('photo:close',w-40,70,20,'✕','#333');pb('photo:in',w-40,h-110,20,'+','#333');pb('photo:out',w-40,h-60,20,'−','#333');
  g.font='12px sans-serif';g.fillStyle='#fffa';g.textAlign='center';g.fillText('drag to frame the shot',w/2,h-94);}
 // a shot at you from a cop (a person) or a point (the car window, the helicopter): misses more when you're in a car
 function shootAt(from,miss0){SFX.gun();const fy=from.rig?from.y+1.4:from.y;const miss=Math.random()<miss0+(ST.mode==='car'?.25:0);
  fx.push({kind:'tracer',x0:from.x,y0:fy,z0:from.z,x1:player.x+(miss?(Math.random()-.5)*3:0),y1:player.y+1.2,z1:player.z+(miss?(Math.random()-.5)*3:0),t:.08});
  if(!miss){if(ST.mode==='car'&&ST.car){ST.car.health-=25;hitFrom(from.x,from.z);}else hurt(9,false,from);}}
 function hurt(n,quiet,from){if(from&&from.x!=null)hitFrom(from.x,from.z);if(ST.armor>0){const a=Math.min(ST.armor,n*.75);ST.armor-=a;n-=a;if(ST.armor<=0)ST.armor=0;}ST.hp-=n;ST.hurtT=.5;cam.shake=Math.max(cam.shake,.25);vibrate(30);if(!quiet&&player&&player.anim!=='hitHead'&&ST.mode==='foot'&&!ST.air&&ST.down<=0)P.play(player,'stumble',{fade:.05,restart:true});if(ST.hp<=0)wasted();}
 // AUTOSAVE (QoL, Dec 24): every 3 minutes of calm (on foot or in a car, outside, no cops, no mission running) the game
 // keeps where you are, your money and your things, so a closed browser tab never loses much
 function autoSave(dt){W.autoSaveT=(W.autoSaveT||0)+dt;if(W.autoSaveT<180)return;if(ST.wanted>0||W.inside||ST.mission||W.ride||ST.range||ST.hp<=0||(ST.car&&ST.car.M.boat))return;
  W.autoSaveT=0;try{store.save={x:player.x,z:player.z,yaw:player.yaw||0,hour:W.hour};store.money=ST.money;saveW();saveStore(store);W.autoSaved=2.2;}catch(e){}}
 // a speech bubble pointing down at a screen point (the comic on stage)
 function bubbleAt(g,x,y,text,w){g.font='bold 13px sans-serif';const lines=wrap(g,text,Math.min(260,w*.42)),lw=Math.max(...lines.map(l=>g.measureText(l).width))+20,lh=lines.length*16+12;
  const bx=Math.max(8,Math.min(w-lw-8,x-lw/2)),by=Math.max(8,y-lh-12);g.fillStyle='#fffdf4';roundRect(g,bx,by,lw,lh,10);g.fill();g.beginPath();g.moveTo(Math.max(bx+10,Math.min(bx+lw-10,x-7)),by+lh);g.lineTo(Math.max(bx+10,Math.min(bx+lw-10,x-7))+14,by+lh);g.lineTo(x,by+lh+10);g.fill();
  g.fillStyle='#1a1a1a';g.textAlign='left';lines.forEach((l,i)=>g.fillText(l,bx+10,by+20+i*16));}
 // ---- BREW HA HA (mw/brewHaHa.js): the passport, the crowd, the comics on the main stage, open mic + cornhole
 function stampBeer(id){const i=BH.TENTS.findIndex(t=>t[0]===id);if(i<0)return;const was=store.stats.brewMask|0,now=was|(1<<i);if(now===was)return;store.stats.brewMask=now;
  const n=BH.TENTS.filter((t,k)=>now&(1<<k)).length;if(n>=BH.TENTS.length){big('BEER PASSPORT COMPLETE','#ffcf3a',3);cash(BH.PASS_PRIZE,'PASSPORT PRIZE');SFX.cheer&&SFX.cheer();say('Six tents, six stamps. The festival hands you a prize envelope and a souvenir glass.',3.4);}
  else say(`Beer passport: ${n} of ${BH.TENTS.length} stamped.`,2);saveStore(store);}
 function festStep(dt){const F=BH.FEST,px=player.x,pz=player.z,d=Math.max(F.x0-px,px-F.x1,F.z0-pz,pz-F.z1,0);W.festNear=d<160&&!W.inside;if(!W.festNear){if(W.fest)W.fest.peds=W.fest.peds.filter(p=>{if(peds.includes(p)){const i=peds.indexOf(p);peds.splice(i,1);}return false;});return;}
  const Fs=W.fest||(W.fest={peds:[],T:0,lastPunch:-1});Fs.T+=dt;if(Fs.peds.length&&!Fs.peds.some(p=>peds.includes(p)))Fs.peds=[];
  // the crowd: people facing the stage, round the picnic tables, in line at the tents (made once while you're near)
  if(!Fs.peds.length&&kits.m&&kits.f){const spots=[];const S=BH.STAGE;for(let i=0;i<46;i++){const x=S.front-9-rand()*38,z=S.z0-6+rand()*(S.z1-S.z0+12);spots.push([x,z,'stage']);}
   for(const [tx,tz] of BH.TABLES)if(rand()<.55)spots.push([tx+(rand()-.5)*2,tz+(rand()<.5?-1.2:1.2),'table']);for(const [, ,bx,bz] of BH.TENTS)for(let k=0;k<3;k++)spots.push([bx+(rand()-.5)*3,bz+5+k*1.1,'line']);
   for(let i=0;i<14;i++)spots.push([BH.LAUGH.x0+4+rand()*14,BH.LAUGH.z0+4+rand()*20,'tent']);
   for(const [x,z,kind] of spots){const body=rand()<.5?'m':'f',g=deal?deal():null;const p=P.makePerson(kits[body],clips,{x,z,face:g?g.id:null,outfit:Math.floor(rand()*12)%6,hair:Math.floor(rand()*4),ring:null});p.faceT=faceFor(p.face);p.name=g?g.short:'';p.temper=rand()*.4;
    p.y=CITY.heightAt(x,z)+.15;p.role='fest';p.scen='fest';p.scenT=1e9;p.festKind=kind;
    const tx=kind==='stage'?BH.STAGE.front:kind==='tent'?BH.LAUGH.x1:kind==='line'?x:x+(rand()-.5)*4,tz=kind==='stage'?(BH.STAGE.z0+BH.STAGE.z1)/2+(z-(BH.STAGE.z0+BH.STAGE.z1)/2)*.5:kind==='line'?z-6:z+(rand()-.5)*4;
    p.scenYaw=Math.atan2(tx-x,tz-z);p.yaw=p.scenYaw;p.scenAnim=kind==='table'?'talk':kind==='line'?(rand()<.5?'phone':'idle'):rand()<.3?'foldArms':'idle';peds.push(p);Fs.peds.push(p);}}
  // the comics: the crowd laughs on the punchline (cheer clip when you're close), people at the stage react
  const C=BH.comedyAt(Fs.T);Fs.cur=C;const near=Math.hypot(px-(BH.STAGE.x0+BH.STAGE.x1)/2,pz-(BH.STAGE.z0+BH.STAGE.z1)/2)<70;
  if(C.laugh>=1&&Fs.lastPunch!==(C.n*10+C.joke)){Fs.lastPunch=C.n*10+C.joke;if(near&&SFX.cheer)SFX.cheer();for(const p of Fs.peds)if(p.festKind==='stage'&&!p.dead&&rand()<.7){p.scenAnim=rand()<.5?'yes':'cheer';p.festBack=Fs.T+1.6;}}
  for(const p of Fs.peds)if(p.festBack&&Fs.T>p.festBack){p.scenAnim=rand()<.3?'foldArms':'idle';p.festBack=0;}
  // buttons: the open mic, a cornhole board
  ST.festBtn=null;if(ST.mode==='foot'&&ST.wanted<=0&&!W.ride){if(Math.hypot(px-BH.LAUGH.mic[0],pz-BH.LAUGH.mic[1])<4)ST.festBtn='openmic';else for(const c of BH.CORNHOLE)if(Math.hypot(px-c.a[0],pz-c.a[1])<3)ST.festBtn='cornhole';}}
 // stuck in a wall, a fence, a hole: back onto the nearest road (QoL, Dec 24)
 function unstick(){if(W.inside){leaveRoom();W.phone=null;return;}const r=RT.nearestRoad(city,player.x,player.z);if(!r)return;W.phone=null;W.fade={t:1,max:1};
  setTimeout(()=>{if(ST.mode==='car'&&ST.car){ST.car.x=r.x;ST.car.z=r.z;ST.car.vx=ST.car.vz=0;ST.car.air=false;}player.x=r.x;player.z=r.z;cam.tx=r.x;cam.tz=r.z;cam.cd=null;say('Back on the road.',1.8);},450);}
 // red marks at the edge of the screen toward whoever hit you (QoL, Dec 24)
 function hitFrom(x,z){(W.hitDirs||(W.hitDirs=[])).push({x,z,t:1.2});if(W.hitDirs.length>6)W.hitDirs.shift();}
 function wasted(){if(W.phase!=='play'||ST.deadT>0)return;if(acts)acts.cancel();ST.hp=0;ST.deadT=4;big('WASTED','#d8261e',4);SFX.fail();if(ST.mode==='car')leaveCar(true);P.play(player,'die',{fade:.1});player.dead=true;}
 function busted(){if(ST.deadT>0)return;if(acts)acts.cancel();ST.deadT=4;ST.busted=true;big('BUSTED','#3a8dff',4);SFX.fail();P.play(player,'foldArms',{fade:.2});}
 function respawn(){const fine=Math.min(ST.money,ST.busted?(ST.surrendered?75:150):100);ST.surrendered=false;ST.money-=fine;store.money=ST.money;saveStore(store);
  if(ST.busted){for(const k of ['pistol','shotgun','smg'])ST.own.delete(k);ST.ammoOf={pistol:0,shotgun:0,smg:0};ST.wpn=ST.own.has('bat')?'bat':'fist';ST.armor=0;syncW();saveW();}const wasBusted=ST.busted,dest=nearestPOI(wasBusted?'police':'hospital');ST.busted=false;ST.hp=100;ST.wanted=0;ST.heat=0;ST.cuff=0;ST.down=0;ST.lock=null;player.dead=false;
  if(W.inside){W.inside=null;W.door=null;}const sp=dest?{x:dest.x+dest.nx*1.6,z:dest.z+dest.nz*1.6,yaw:Math.atan2(dest.nx,dest.nz)}:HOME;player.x=sp.x;player.z=sp.z;player.yaw=sp.yaw;cam.yaw=sp.yaw;cam.tx=sp.x;cam.tz=sp.z;for(const p of peds)if(p.hostile)p.hostile=null;
  if(police)police.reset();
  if(ST.mission)failMission('You\'re out of action.');const lm=life?life.onRespawn(wasBusted):'';say((dest?`${dest.name}. -$${fine} ${wasBusted?'(bail and the lawyer)':'(hospital bill)'}`:`Back home. -$${fine}`)+lm,4.5);P.play(player,'idle',{fade:0});}

 // ---------------------------------------------------------------- cars: getting in and out
 const allCars=()=>traffic?traffic.cars.concat(traffic.parked):[];
 function nearCar(){let best=null,bd=4.2;for(const c2 of allCars()){if(c2.dead||c2.burnt)continue;const d=Math.hypot(c2.x-player.x,c2.z-player.z)-c2.M.L*.3;if(d<bd){bd=d;best=c2;}}return best;}
 // ---- the car radio: real recordings on nine live stations (mw/radio.js, src/data/cityRadio.js); R / the RADIO button flips
 const radio=RD.makeRadio({ac:audioContext(),urlOf:k=>USER_PORTRAITS['music:'+k]||null,musicOn:()=>!!(appStore.profile&&appStore.profile.settings.music)});
 const STATIONS=[['RADIO OFF',null],...RD.STATIONS.map(st=>[st.name,st.id,st.desc])];
 function tune(i,show=true){ST.station=(i+STATIONS.length)%STATIONS.length;store.station=ST.station;saveStore(store);const [name,id]=STATIONS[ST.station];const on=ST.mode==='car'&&id&&(id==='phone'||!(ST.car&&(ST.car.M.two==='bike'||ST.car.M.ski)))?radio.tune(ST.station-1):(radio.off(),false);/* MY PHONE plays on a bicycle or skis too (earbuds) */
  if(show)W.radioBan={text:name,t:2.6,on};}
 function radioNext(){if(ST.mode!=='car')return;tune(ST.station+1);SFX.pick();}
 s.cleanup(()=>{try{radio.off();carRadio(null);}catch{}});
 // ---- carjacking (Dec 24, owner: "people are in the car and you have to tear them out like the real game"): walk to the
 // driver's door, the car stops, you haul the driver out onto the road and get in. They run, fight you or pull a gun.
 const rough=(x,z)=>PL.shopListAt(x,z)==='gary';
 function ensureDriver(c2){const d=c2.driver;if(!d||d.made)return d;d.made=true;const g=deal&&deal();d.face=g?g.id:null;d.body=Math.random()<.58?'m':'f';d.outfit=Math.floor(Math.random()*6);d.hair=Math.floor(Math.random()*4);
  const r=rough(c2.x,c2.z);d.temper=Math.random()*(r?1.35:1);d.armed=Math.random()<(r?.28:.07);return d;}
 const occupied=c2=>!c2.dead&&!c2.burnt&&!c2.driverPlayer&&(c2.cop?c2.cop.crew>0:!!c2.driver&&(!!c2.ai||!!c2.loose||!!c2.npcBoat));
 function enterCar(c2){if(c2.npcBoat){say('That one\'s taken: rent your own at a marina (⚓ on the map).',2.4);return;}if(c2.rent&&!c2.paid&&boats&&!boats.rent(c2))return;if(c2.steal&&!c2.stolen&&!W.inside){c2.stolen=true;crime(c2.steal,null,null,{why:'a stolen '+c2.M.name});}if(c2.dock&&!c2.paid){if(ST.money<2){say('Bike share: $2 to unlock a bike.',2);return;}cash(-2,c2.dock.name.split(' · ')[0]);c2.paid=true;c2.dock=null;}const jack=occupied(c2);if(jack&&Math.hypot(c2.vx,c2.vz)>7.5){if(ST.hint<=0){say('Too fast: wait for it to slow down.',1.4);ST.hint=2;}return;}
  ST.enter={car:c2,t:0,jack};SFX.door();
  if(jack){ensureDriver(c2);c2.jacked=true;c2.ai=null;c2.loose=null;const i=traffic.cars.indexOf(c2);if(i>=0&&!c2.cop){traffic.cars.splice(i,1);traffic.parked.push(c2);}
   if(c2.driver&&Math.random()<.5)c2.say={text:LN.pick(['Hey! HEY!','What are you doing?!','No no no no!','Get away from my car!']),t:1.4};}
  else if(c2.parked&&rand()<.25){c2.alarm=6;SFX.alarm();}
  c2.parked=false;c2.keep=true;}
 // the driver comes out: thrown onto the road beside the door, then gets up and reacts
 function pullDriver(c2,o={}){const r0=K.rgt(c2),side=r0,x=c2.x+side[0]*1.9,z=c2.z+side[1]*1.9;
  if(c2.cop){const p=P.makePerson(kits.m,clips,{x,z,role:'cop',outfit:1,hair:1,hp:70});p.cop=true;p.gun=true;p.copCol=true;P.knock(p,side[0]*3,side[1]*3,2.2);p.hitT=1;cops.push(p);c2.cop.crew=0;c2.cop=null;c2.siren=false;c2.driver=null;bubble(p,'You\'re under arrest, pal!',2);crime(3,null,null,{direct:true,lethal:true,why:'assault on an officer'});return;}
  const d=ensureDriver(c2)||{};const p=P.makePerson(kits[d.body==='f'?'f':'m'],clips,{x,z,face:d.face,outfit:d.outfit|0,hair:d.hair|0,yaw:c2.yaw+Math.PI/2});p.y=.15;p.faceT=faceFor(d.face);p.temper=d.temper??Math.random();p.armed=!!d.armed;
  if(o.fight){P.knock(p,side[0]*1.2,side[1]*1.2,.6);p.down=.5;p.after=p.armed?'gun':'fight';}else{P.knock(p,side[0]*3.4,side[1]*3.4,2.4);p.down=2.2;p.after=p.armed&&p.temper>.55?'gun':p.temper>.62?'fight':'flee';}peds.push(p);c2.driver=null;if(d.p)d.p=null;
  SFX.punch();cam.shake=.12;crime(1,null,null,{why:'assault'});}
 function afterLanding(p,a){if(a==='gun'){makeHostile(p,'gun');bubble(p,LN.pick(LN.LINES.jackGun),2.2);}else if(a==='fight'){makeHostile(p,'fist');bubble(p,LN.pick(LN.LINES.jackFight),2.2);}
  else{p.fear=10;p.fleeFrom=[player.x,player.z];bubble(p,LN.pick(LN.LINES.jackFlee),2.4);if(p.ring==null){const cell=city.cells.find(c=>p.x>c.x0&&p.x<c.x1&&p.z>c.z0&&p.z<c.z1);if(cell&&!cell.noSlab&&!cell.edge)p.ring=P.ringOf(cell);}}}
 // the seat a driver (or you) sits in: the car's left front, scaled to the model
 const seatM=new Float32Array(16),seatO=new Float32Array(16);
 // THE DRIVER'S SEAT (Dec 26, owner: "not in the driver's seat at all", heads through roofs): from the model's own cabin
// (K.cabinOf: beltline, roof, windshield): hips 38 cm under the beltline but low enough that the head clears the roof,
// behind the windshield's top, on the left (+x = the car's left). The 'drive' pose puts the hips 56 cm up and 32 cm
// behind the feet, its head's top 84 cm over the hips. Cars without a model keep the old guess.
function seatOf(c2){if(c2._seat&&c2._seatK===c2.kind)return c2._seat;let r=null;const cm=K.carModel(c2,carM.models),cab=cm&&cm.mm.meta.cab;
 if(cab){const {sx,sy,sz}=cm,zw=cab.zw<cab.zt?cab.zt+.3:cab.zw,belt=cab.y0*sy,roof=cab.y1*sy,pelY=Math.min(belt-.38,roof-.9),pelZ=Math.min(cab.zt*sz-.22,zw*sz-.9);
  r=[((cab.x0+cab.x1)/2+.19*(cab.x1-cab.x0))*sx,pelY-.56,pelZ+.32];}
 else{const M=c2.M;r=[M.Wd*.2,.22*M.H/1.45,-M.L*.05];}
 if(cm){c2._seat=r;c2._seatK=c2.kind;}return r;}
function seatMatrix(c2){K.carMatrix(c2,seatM);const M=c2.M,o=seatO;o.fill(0);o[0]=o[5]=o[10]=o[15]=1;if(M.two||M.boat){o[12]=M.seatX||0;o[13]=M.seat[0];o[14]=M.seat[1];}else{const q=seatOf(c2);o[12]=q[0];o[13]=q[1];o[14]=q[2];}return mulM(seatM,o);}
 function driverPerson(c2){const d=ensureDriver(c2);if(!d)return null;if(!d.p){const cop=!!c2.cop||c2.kind==='cruiser';d.p=P.makePerson(cop?kits.m:kits[d.body==='f'?'f':'m'],clips,{x:c2.x,z:c2.z,face:cop?null:d.face,outfit:cop?1:d.outfit|0,hair:d.hair|0});d.p.cop=cop;d.p.faceT=cop?null:faceFor(d.face);P.play(d.p,'drive',{fade:0});d.p.rig.update(.01);}return d.p;}
 function drawSeated(p,c2,dist,dt){if(dist<35){p.rig.update(dt);if(p.faceT)p.faceT.tick();}const M2=seatMatrix(c2),kit=p.kit,cop=p.cop;
  R.drawChar(kit.ch,p.rig,M2,{texs:{skin:kit.outfits[cop?1:p.outfit]||kit.outfits[0],hair:kit.hairs[P.hairIndex(kit,p.faceT,p.hair)]||kit.hairs[0]},tint:cop?[.55,.62,1,1]:[1,1,1,1],skinRef:kit.skinRef,skinTo:cop?null:P.skinFor(kit,p.faceT),gtint:cop?null:(t=>t?{hair:t}:null)(P.hairTint(kit,p.faceT))});if(p.faceT&&dist<50)R.drawProp(kit.face,p.rig,M2,{tex:p.faceT.tex});}
 function nearCops(r){return cops.some(p=>!p.dead&&Math.hypot(p.x-player.x,p.z-player.z)<r)||traffic.cars.some(c2=>c2.cop&&Math.hypot(c2.x-player.x,c2.z-player.z)<r);}
 function leaveCar(dead){const c2=ST.car;if(!c2)return;const r0=K.rgt(c2),side=r0;/* the driver's side: K.rgt = the car's left */player.x=c2.x+side[0]*(c2.M.two?1.6:c2.M.Wd/2+.7);player.z=c2.z+side[1]*(c2.M.two?1.6:c2.M.Wd/2+.7);player.yaw=c2.yaw;
  if(c2.M.boat&&boats){const a=boats.ashore(c2,city);if(a){player.x=a.x;player.z=a.z;if(a.swim){SFX.splash&&SFX.splash();W.fade={t:1.4,max:1.4};say('You dive in and swim for the bank.',2.6);}}c2.vx*=.5;c2.vz*=.5;}
  [player.x,player.z]=P.pushOut(city,player.x,player.z,.4);
  c2.driverPlayer=false;c2.parked=!dead;ST.car=null;ST.mode='foot';SFX.door();radio.off();cam.yaw=c2.yaw;cam.dist=4.8;
  if(!c2.M.two&&!c2.M.boat&&!dead){c2.doorA=Math.max(c2.doorA||0,.55);c2.doorT=1;c2.doorClose=.8;W.doorCars.add(c2);W.lastDriven=c2;}}

 // ---------------------------------------------------------------- actions
 function press(id,down){if(W.phase!=='play')return;
  if(down&&id==='phone'){W.phone=W.phone?null:{screen:'home'};SFX.pick();return;}if(down&&id.startsWith('ph:')){if(id==='ph:bring')phoneTap('x');else phoneTap(id.slice(3));return;}
  if(down&&id.startsWith('photo:')){const P2=W.photo;if(!P2)return;if(id==='photo:snap')P2.snap=true;if(id==='photo:close'){W.photo=null;cam.dist=ST.mode==='car'?7:4.8;}if(id==='photo:in')P2.dist=Math.max(1.4,P2.dist/1.3);if(id==='photo:out')P2.dist=Math.min(40,P2.dist*1.3);return;}
  if(down&&id==='cam'){store.set.cam=((store.set.cam|0)+1)%4;saveStore(store);W.camBan={t:1.4};return;}
  if(down&&id.startsWith('tk:')){trunkTap(id.slice(3));return;}if(down&&id==='trunk'){const c2=trunkCar();if(c2)openTrunk(c2);return;}
  if(down&&ST.enter&&ST.enter.str&&(id==='rip'||id==='attack'||id==='car')){ST.enter.str.v+=.14;SFX.punch&&SFX.punch();return;}
  if(down){if(id==='jump')jump();if(id==='attack')attack();if(id==='car')carButton();if(id==='weapon')switchWeapon();if(id==='horn'){SFX.honk();honkAt();}if(id==='buy')buyOutfit();if(id==='atm'&&life&&ST.nearAtm)life.open('atm');if(id==='talk')talk();if(id==='map')openMap();if(id==='radio')radioNext();if(id==='job')toggleJob();if(id==='vticket')vigAct();if(id==='retry')retryMission();if((id==='openmic'||id==='cornhole')&&life){if(id==='cornhole'&&ST.money<10){say('Cornhole is $10 a game.',2);}else life.open(id);}if(id==='surrender'&&police)police.surrender();if(id==='sleep')sleep();if(id==='ride')startRide(rideNear());if(id==='skipride'&&W.ride){if(W.ride.kind==='tower'||W.ride.kind==='river'||W.ride.kind==='boats')W.ride.done=true;else endRide();}if(id==='clothes')changeClothes();if(id==='fridge')raidFridge();if(id==='buyapt')buyApt();if(id==='garage')storeCar();if(id==='getcar')takeCar();if(id.startsWith('buy:'))buyItem(id.slice(4));}}
 function keyPress(k){if(k==='r'&&ST.mode==='car'){radioNext();return;}if(k==='g'&&ST.mode==='car'){toggleJob();return;}if(k==='m'){if(MAP.open)closeMap();else openMap();return;}if(MAP.open){if(k==='escape')closeMap();return;}if(k==='t')talk();if(k==='f'||k==='enter')carButton();if(k===' '&&ST.mode==='foot')jump();if(k==='j')attack();if(k==='q')switchWeapon();if(k==='h'&&ST.mode==='car'){SFX.honk();honkAt();}}
 function tapWorld(){if(ST.mode==='foot')attack();}
 function honkAt(){threats.push({x:player.x,z:player.z,r:6,k:.2,t:.2});for(const p of peds)if(!p.dead&&!p.hostile&&Math.hypot(p.x-player.x,p.z-player.z)<9&&Math.random()<.35){bubble(p,LN.pick(LN.LINES.honked),1.6);}}
 // ---- the big map, waypoints and the GPS line (Dec 24)
 let mapLib=null,mapRects=[];
 function nearestPOI(kind,x=player.x,z=player.z){let best=null,bd=1e18;for(const q of W.pois){if(q.kind!==kind)continue;const d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;best=q;}}return best;}
 const mapTop=()=>Math.max(fb.top||44,44)+6;
 function openMap(){if(W.phase!=="play"||W.inside||ST.deadT>0)return;if(!mapLib)mapLib=MV.makeMap(CITY,city);MAP.open=true;MAP.sel=null;MAP.cx=player.x;MAP.cz=player.z;MAP.k=Math.max(.12,Math.min(.7,Math.min(L.w,L.h)/1100));MAP.state=PL.stateAt(player.x,player.z);MAP.pts.clear();touch.stick=null;touch.look=null;touch.btn.clear();SFX.pick();}
 function closeMap(){MAP.open=false;MAP.pts.clear();}
 function fitState(id){const st=PL.STATES.find(q=>q.id===id);if(!st)return;const b=st.box;MAP.state=id;MAP.cx=(b.x0+b.x1)/2;MAP.cz=(b.z0+b.z1)/2;const top=mapTop()+50;MAP.k=Math.min(L.w/(b.x1-b.x0),(L.h-top-70)/(b.z1-b.z0))*.94;MAP.cz-=(top-70)/2/MAP.k;}
 function mapZoom(f,px,py){const w=L.w,h=L.h,wx=MAP.cx+(px-w/2)/MAP.k,wz=MAP.cz+(py-h/2)/MAP.k;MAP.k=Math.max(.012,Math.min(4,MAP.k*f));MAP.cx=wx-(px-w/2)/MAP.k;MAP.cz=wz-(py-h/2)/MAP.k;}
 const mapToWorld=(px,py)=>[MAP.cx+(px-L.w/2)/MAP.k,MAP.cz+(py-L.h/2)/MAP.k],worldToMap=(x,z)=>[(x-MAP.cx)*MAP.k+L.w/2,(z-MAP.cz)*MAP.k+L.h/2];
 function mapDown(id,x,y){const b=mapRects.find(r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h);if(b){mapButton(b.id);return;}MAP.pts.set(id,{x,y,x0:x,y0:y,t:performance.now(),moved:false});}
 function mapMove(id,x,y){const q=MAP.pts.get(id);if(!q)return;if(MAP.pts.size>=2){const [a,b2]=[...MAP.pts.values()],d0=Math.hypot(a.x-b2.x,a.y-b2.y);q.x=x;q.y=y;const d1=Math.hypot(a.x-b2.x,a.y-b2.y);if(d0>4)mapZoom(d1/d0,(a.x+b2.x)/2,(a.y+b2.y)/2);a.moved=b2.moved=true;return;}
  MAP.cx-=(x-q.x)/MAP.k;MAP.cz-=(y-q.y)/MAP.k;q.x=x;q.y=y;if(Math.hypot(x-q.x0,y-q.y0)>9)q.moved=true;}
 function mapUp(id,x,y){const q=MAP.pts.get(id);MAP.pts.delete(id);if(!q||q.moved||performance.now()-q.t>600||MAP.pts.size)return;
  if(ST.wp){const [a,b]=worldToMap(ST.wp.x,ST.wp.z);if(Math.hypot(x-a,y-b)<24){clearWaypoint();return;}}
  for(const q2 of W.pois){const [a,b]=worldToMap(q2.x,q2.z);if(Math.hypot(x-a,y-b)<18){MAP.sel={name:q2.name,kind:q2.kind,x:q2.x+(q2.nx||0)*2.2,z:q2.z+(q2.nz||0)*2.2};return;}}
  for(const m of [...jobMarkers().filter(m=>m.icon==='stranger'),...(enc?enc.events():[])]){const [a,b]=worldToMap(m.x,m.z);if(Math.hypot(x-a,y-b)<16){MAP.sel={name:m.name,kind:m.icon||m.kind,desc:m.desc,x:m.x,z:m.z};return;}}
  if(MAP.k>.42)for(const l of lmPos){const [a,b]=worldToMap(l.x,l.z);if(Math.hypot(x-a,y-b)<14){const p=walkSpotNear(l.x,l.z);MAP.sel={name:l.name,kind:'landmark',x:p[0],z:p[1]};return;}}
  if(MAP.sel){MAP.sel=null;return;}const [wx,wz]=mapToWorld(x,y);setWaypoint(wx,wz);}
 // a sidewalk (or any open ground) near a landmark, for the cab to stop at
 function walkSpotNear(x,z){for(let r=0;r<90;r+=3)for(let a=0;a<12;a++){const px=x+Math.cos(a*Math.PI/6)*r,pz=z+Math.sin(a*Math.PI/6)*r,s=CITY.surfaceAt(city,px,pz);if((s==='walk'||s==='lot'||s==='park'||s==='plaza')&&((q)=>Math.hypot(q[0]-px,q[1]-pz)<.01)(P.pushOut(city,px,pz,.5)))return [px,pz];}return [x,z];}
 // one cab ride (the phone's taxi list and the map's GO THERE): fare by distance, the clock moves on, never while wanted
 function cabRide(d){if(ST.wanted>0){say('No cab will stop for somebody the cops are chasing.',2.4);return false;}if(W.ride||ST.range||(ST.car&&ST.car.M.boat)){say('Not from here.',1.8);return false;}
  const dist=Math.hypot(d.x-player.x,d.z-player.z),price=Math.round(8+dist/60);if(ST.money<price){say(`That ride is $${price}.`,2);return false;}
  if(W.inside)leaveRoom();if(ST.mode==='car')leaveCar();cash(-price,'');W.phone=null;if(MAP.open)closeMap();MAP.sel=null;W.fade={t:2.4,max:2.4};SFX.honk&&SFX.honk();
  setTimeout(()=>{player.x=d.x;player.z=d.z;cam.tx=d.x;cam.tz=d.z;cam.cd=null;W.cellAt=null;W.hour=(W.hour+dist/16/LT.DAY_SECS*24)%24;W.stateNow=PL.stateAt(d.x,d.z);say(`Cab ride to ${d.name}. -$${price}`,2.6);SFX.door();},1100);return true;}
 function setWaypoint(x,z,name){const r=RT.nearestRoad(city,x,z);ST.wp={x:r?r.x:x,z:r?r.z:z,name:name||PL.AREAS.reduce((b,a)=>{const d=Math.hypot(a[1]-x,a[2]-z);return d<b[1]?[a[0],d]:b;},['',1e9])[0]};ST.routeFor=null;ST.routeT=0;SFX.pick();}
 function clearWaypoint(){ST.wp=null;ST.routeFor=null;ST.route=null;SFX.pick();}
 function mapButton(id){if(id==='close')closeMap();else if(id.startsWith('st:'))fitState(id.slice(3));else if(id==='zin')mapZoom(1.6,L.w/2,L.h/2);else if(id==='zout')mapZoom(1/1.6,L.w/2,L.h/2);
  else if(id==='me'){MAP.cx=player.x;MAP.cz=player.z;MAP.state=PL.stateAt(player.x,player.z);}else if(id==='legend')MAP.legend=!MAP.legend;else if(id.startsWith('key:')){const k=id.slice(4),H=store.set.mapHide=store.set.mapHide||{};if(k==='all')store.set.mapHide={};else if(k==='none'){for(const kk of Object.keys(MI.KINDS))if(kk!=='mission'&&kk!=='event'&&kk!=='stranger')H[kk]=1;}else{if(H[k])delete H[k];else H[k]=1;}saveStore(store);SFX.pick();}else if(id==='clear')clearWaypoint();
  else if(id==='sel-go'&&MAP.sel)cabRide(MAP.sel);else if(id==='sel-route'&&MAP.sel){setWaypoint(MAP.sel.x,MAP.sel.z,MAP.sel.name);MAP.sel=null;}else if(id==='sel-x')MAP.sel=null;
  else if(id.startsWith('near:')){const q=nearestPOI(id.slice(5));if(q){setWaypoint(q.x,q.z,q.name);MAP.cx=q.x;MAP.cz=q.z;MAP.k=Math.max(MAP.k,.35);}}}
 // the GPS line: to your waypoint, else to the job you're on; re-planned when you stray off it
 function gpsTarget(){const at=acts&&acts.target();if(at&&(acts.race||!ST.wp))return {x:at.x,z:at.z,mission:true,moving:at.moving};if(ST.wp)return ST.wp;const m=ST.mission&&missionTarget();if(m)return {x:m[0],z:m[1],mission:true};const j=jobTarget();return j?{x:j.x,z:j.z,mission:true,moving:j.moving}:null;}
 function updateRoute(dt){if(W.inside){return;}const tg=gpsTarget();if(!tg){ST.route=null;ST.routeFor=null;ST.gps=null;ST.gpsNext=null;return;}const key=tg.moving?Math.round(tg.x/30)+','+Math.round(tg.z/30):tg.x.toFixed(0)+','+tg.z.toFixed(0);ST.routeT-=dt;
  // like a car GPS: the line starts where you are on it and shrinks as you drive; off it for most of a second (28 m in a
  // car, 16 on foot) = "Recalculating" from where you are, preferring the way you're heading
  const car=ST.mode==='car'&&ST.car,lim=car?28:16;
  const plan=why=>{const sp=car?Math.hypot(ST.car.vx,ST.car.vz):0,bias=car&&sp>3?[ST.car.vx/sp,ST.car.vz/sp,140]:null;ST.gps=RT.makeGps(RT.route(city,player.x,player.z,tg.x,tg.z,bias));ST.routeFor=key;ST.routeT=1;ST.offT=0;if(why&&ST.gps)ST.recalcT=1.6;};
  if(ST.routeFor!==key||!ST.gps)plan();
  else{RT.gpsFollow(ST.gps,player.x,player.z);if(ST.gps.off>lim){ST.offT=(ST.offT||0)+dt;if(ST.offT>.8&&ST.routeT<=0)plan(true);}else ST.offT=0;if(tg.moving&&ST.routeT<=0)plan();}
  if(ST.gps){RT.gpsFollow(ST.gps,player.x,player.z);ST.route=RT.gpsLine(ST.gps);ST.routeLeft=RT.gpsLeft(ST.gps)+ST.gps.off;ST.gpsNext=RT.gpsNext(ST.gps);}else{ST.route=null;ST.gpsNext=null;}
  if(ST.recalcT>0)ST.recalcT-=dt;
  if(ST.wp&&Math.hypot(player.x-ST.wp.x,player.z-ST.wp.z)<(ST.mode==='car'?24:8)){say('You have arrived'+(ST.wp.name?': '+ST.wp.name:'')+'.',2.4);SFX.pass();ST.wp=null;ST.route=null;ST.routeFor=null;ST.gps=null;ST.gpsNext=null;}}
 const fmtDist=m=>{if(store.set.mph===false){const km=m*4/1000;return km<.3?Math.round(m*4/10)*10+' m':km.toFixed(km<10?1:0)+' km';}const mi=m/1609*4;return mi<.1?Math.round(m*3.28*4/10)*10+' ft':mi.toFixed(mi<10?1:0)+' mi';};// the map is about a quarter of real size: show real-ish distances
 // ---- side jobs (Dec 24): TAXI (in a taxi: pick up fares, drive them where they're going) and VIGILANTE (in a police car:
 // run down the suspect's car). The JOB button starts/ends one; getting out ends it.
 const jobKind=c2=>c2&&(c2.kind==='taxi'?'taxi':c2.kind==='cruiser'?'vigilante':c2.kind==='ambulance'?'paramedic':null);
 function jobTarget(){const J=ST.job;if(!J)return null;if(J.kind==='pizza')return J.dest;if(J.kind==='paramedic')return J.stage==='pickup'&&J.pat?{x:J.pat.x,z:J.pat.z}:J.dest;if(J.kind==='taxi')return J.stage==='pickup'&&J.fare?{x:J.fare.x,z:J.fare.z}:J.dest;if(J.kind==='vigilante'&&J.car)return {x:J.car.x,z:J.car.z,moving:true};return null;}
 function toggleJob(){if(ST.job){endJob('Job over. '+(ST.job.n?ST.job.n+' done, '+fmt$(ST.job.total).replace(/^\$0+/,'$'):''));return;}const k=jobKind(ST.car);if(!k)return;
  ST.job={kind:k,n:0,total:0,level:1};big(k==='taxi'?'TAXI':k==='paramedic'?'PARAMEDIC':'VIGILANTE','#ffd23a',2);if(k==='taxi')newFare();else if(k==='paramedic')newPatient();else newSuspect();}
 function endJob(msg){const J=ST.job;if(!J)return;if(J.pat&&J.stage==='pickup'){J.pat.scenT=0;J.pat.role='ped';}if(J.fare&&J.stage==='pickup'){const i=peds.indexOf(J.fare);if(i>=0){J.fare.wait=0;J.fare.role='ped';}}if(J.car){J.car.suspect=false;}ST.job=null;ST.timer=0;if(msg)say(msg,2.6);}
 function sidewalkSpot(dmin,dmax){const near=city.cells.filter(c2=>!c2.edge&&!c2.noSlab&&!c2.lm&&c2.walk&&Math.hypot((c2.x0+c2.x1)/2-player.x,(c2.z0+c2.z1)/2-player.z)<dmax+60);for(let k=0;k<40&&near.length;k++){const c2=near[Math.floor(rand()*near.length)];const ring=P.ringOf(c2),[x,z]=P.ringPos(ring,rand()*P.ringLen(ring)),d=Math.hypot(x-player.x,z-player.z);
   if(d>dmin&&d<dmax&&!W.inside&&CITY.surfaceAt(city,x,z)==='walk')return [x,z,ring];}return null;}
 function newFare(){const J=ST.job,sp=sidewalkSpot(60,125);if(!sp){noFare();if(!J.warned){J.warned=true;say('No fares around here: drive into town.',2.5);}return;}J.warned=false;const g2=deal&&deal(),body=rand()<.5?'m':'f';
  const p=P.makePerson(kits[body],clips,{x:sp[0],z:sp[1],face:g2?g2.id:null,outfit:Math.floor(rand()*6),hair:Math.floor(rand()*4)});p.y=.15;p.faceT=faceFor(p.face);p.role='fare';p.wait=1e9;p.temper=.2;p.fareName=g2?g2.short:'The fare';peds.push(p);
  J.fare=p;J.stage='pickup';ST.timer=0;say('Fare waiting: follow the yellow line.',2.4);P.play(p,'yes',{fade:.1});}
 function spawnPed(x,z,o={}){const g2=deal&&deal(),body=o.body||(rand()<.5?'m':'f');const p=P.makePerson(kits[body],clips,{x,z,face:g2?g2.id:null,outfit:Math.floor(rand()*6),hair:Math.floor(rand()*4)});p.y=.15;p.faceT=faceFor(p.face);p.name=g2?g2.short:'';p.temper=.3;p.role='event';p.hp=p.hpMax=40;peds.push(p);return p;}
 function noFare(){const J=ST.job;J.stage='pickup';J.fare=null;J.retry=3;ST.timer=0;}
 function jobStep(dt){const J=ST.job;if(!J)return;if(J.kind==='pizza'){pizzaStep(dt);return;}if(J.kind==='paramedic'&&ST.mode==='car'&&ST.car&&ST.car.kind==='ambulance'){medicStep(dt);return;}if(ST.mode!=='car'||!ST.car||jobKind(ST.car)!==J.kind){endJob(J.kind==='taxi'&&J.stage==='ride'?'Your fare jumped out.':'Job over.');return;}const c2=ST.car,sp=Math.hypot(c2.vx,c2.vz);
  if(J.kind==='taxi'){if(J.stage==='pickup'){const p=J.fare;if(!p){J.retry=(J.retry||0)-dt;if(J.retry<=0){J.retry=3;newFare();}return;}if(p.dead||!peds.includes(p)){newFare();return;}if(p.wait<1e8){newFare();return;}p.yaw=Math.atan2(c2.x-p.x,c2.z-p.z);
    if(Math.hypot(p.x-c2.x,p.z-c2.z)<7&&sp<2.2){const i=peds.indexOf(p);if(i>=0)peds.splice(i,1);J.fareFace=p.face;J.fareName=p.fareName;
     const opts=[...W.pois.filter(q=>q.kind!=='safe'),...lmPosAll(),...W.shops.filter((q,k)=>k%4===0)].filter(q=>{const d=Math.hypot(q.x-c2.x,q.z-c2.z);return d>220&&d<950;});
     const d0=opts.length?opts[Math.floor(rand()*opts.length)]:{x:c2.x+300,z:c2.z,name:'downtown'};J.dest={x:d0.x,z:d0.z,name:d0.name};const dist=Math.hypot(d0.x-c2.x,d0.z-c2.z);J.dist=dist;ST.timer=Math.round(dist*1.7/10+25);J.stage='ride';
     say(`${J.fareName}: "Take me to ${d0.name}. Step on it!"`,3,J.fareFace);SFX.door();}}
   else{ST.timer-=dt;if(ST.timer<=0){say(`${J.fareName}: "Forget it, I'll walk!"`,2.6,J.fareFace);noFare();return;}
    if(Math.hypot(J.dest.x-c2.x,J.dest.z-c2.z)<14&&sp<3){J.n++;const pay=Math.round(15+J.dist*.06+ST.timer*1.5);J.total+=pay;cash(pay,'fare');if(J.n%5===0){cash(200,'5 fares in a row!');big('5 IN A ROW! +$200','#7dff5a',2);}
     say(`${J.fareName}: "Keep the change."`,2,J.fareFace);noFare();J.retry=1.5;}}}
  else if(J.kind==='vigilante')vigStep(J,c2,dt);}
 // ---- VIGILANTE PULLOVERS (Dec 26, owner: "a full pullover mechanic. Where they pull over and you give them a ticket. Other
 // times they take off and you need to chase them. They eventually give up or you have to take them out (depends on the
 // criminal)"). Dispatch names a car and why. Get behind it (inside 35 m, in its mirror) and your lights come on; then the
 // driver decides by who they are: most traffic stops pull over to the curb (stop close behind, WRITE TICKET), a warrant or
 // a stolen car may run (chase it: stay close and they give up after a while = ARREST), an armed suspect never gives up
 // (ram the car until it's disabled; the driver bails, maybe shooting). Every ticket, arrest or takedown counts.
 const VIG_KINDS=[
  {id:'speed',why:'doing 70 in a 35',comply:.88,giveUp:[14,24],act:'ticket',pay:60,lv:1},
  {id:'light',why:'ran a red light',comply:.85,giveUp:[14,24],act:'ticket',pay:60,lv:1},
  {id:'phone',why:'texting while driving',comply:.9,giveUp:[12,20],act:'ticket',pay:50,lv:1},
  {id:'plates',why:'expired plates',comply:.75,giveUp:[16,28],act:'ticket',pay:70,lv:1},
  {id:'dui',why:'swerving all over the road',comply:.55,giveUp:[18,32],act:'arrest',pay:140,lv:2,bail:.15},
  {id:'warrant',why:'an outstanding warrant',comply:.45,giveUp:[24,40],act:'arrest',pay:160,lv:2,bail:.3},
  {id:'stolen',why:'driving a stolen car',comply:.2,giveUp:[35,55],act:'arrest',pay:220,lv:3,bail:.4},
  {id:'armed',why:'an armed robbery',comply:0,giveUp:null,act:'takedown',pay:350,lv:4,armed:1}];
 const VIG_PULL=['Pulls over to the curb.','Hazards on, pulling over.','Slows down and pulls over.'],VIG_RUN=['Floors it!','The suspect is running!','Not stopping!'],VIG_GIVE=['The suspect gives up and pulls over.','Out of road. The suspect stops.','Hands out the window. The suspect gives up.'];
 const VIG_TALK={ticket:['"Was I going that fast, officer?"','"Come on, I was almost home."','"Can\'t you just give me a warning?"','"My cousin\'s a cop, you know."'],arrest:['"I want my lawyer."','"This is a mistake, man."','"Fine. Fine."']};
 function pickOne(a){return a[Math.floor(rand()*a.length)];}
 function vigStep(J,c2,dt){const v=J.car;if(!v||v.dead||!allCars().includes(v)){vigDone(J,null);return;}
  const dx=v.x-c2.x,dz=v.z-c2.z,d=Math.hypot(dx,dz),[fx,fz]=K.fwd(v),behind=(dx*fx+dz*fz)/(d||1)/* +1 = the suspect is straight ahead of you along its own heading = you're in its mirror */,sp=Math.hypot(c2.vx,c2.vz),vs=Math.hypot(v.vx,v.vz),P0=J.prof;J.t+=dt;
  if(J.phase==='find'||J.phase==='tail'){ST.timer-=dt;if(ST.timer<=0){say('Dispatch: we lost track of that one.',2.2);vigDone(J,null);return;}
   if(v.ai)v.ai.want=Math.max(v.ai.want,P0.id==='speed'?20:14);
   if(d<35&&behind>.55){J.phase='tail';J.tail=(J.tail||0)+dt;c2.siren=true;if(J.tail>1.2){
     if(rand()<P0.comply){J.phase='stopping';if(v.ai){v.ai.arrived=true;v.ai.want=0;}say('Suspect: '+pickOne(VIG_PULL),2.2);}
     else{J.phase='flee';J.chaseT=0;J.far=0;J.giveAt=P0.giveUp?P0.giveUp[0]+rand()*(P0.giveUp[1]-P0.giveUp[0]):Infinity;v.flee=true;if(v.ai){v.ai.arrived=false;v.ai.want=30;}big('SUSPECT FLEEING','#ff5050',1.8);say(pickOne(VIG_RUN)+(P0.giveUp?' Stay on them until they give up.':' Armed. Run them off the road.'),2.8);SFX.whoop&&SFX.whoop();}}}
   else J.tail=Math.max(0,(J.tail||0)-dt*.5);
   if(J.phase==='find'&&d<70)J.hint=J.hint||(say('Get behind it to light it up.',2),1);}
  else if(J.phase==='stopping'){if(v.ai){v.ai.arrived=true;v.ai.want=0;}if(vs<.6){J.phase='stopped';J.stopT=0;say(P0.act==='ticket'?'Pull up behind and WRITE TICKET.':'Pull up behind it and ARREST.',2.4);}}
  else if(J.phase==='stopped'){J.stopT+=dt;if(v.ai){v.ai.arrived=true;v.ai.want=0;}
   // a warrant or a stolen car may bail on foot when you roll up
   if(P0.bail&&!J.bailRolled&&d<16){J.bailRolled=true;if(rand()<P0.bail){vigBail(J,v,c2,false);return;}}
   if(J.stopT>60&&d>60){say('The suspect drove off.',2);vigDone(J,null);}}
  else if(J.phase==='flee'){J.chaseT+=dt;v.flee=true;if(v.ai){v.ai.arrived=false;v.ai.want=30+J.level*1.5;}
   if(d>230){J.far+=dt;if(J.far>9){say('The suspect got away.',2.4);v.flee=false;if(v.ai)v.ai.want=14;vigDone(J,null);return;}}else J.far=Math.max(0,J.far-dt);
   if(d<90&&J.chaseT>J.giveAt){J.phase='stopping';v.flee=false;if(v.ai){v.ai.arrived=true;v.ai.want=0;}say(pickOne(VIG_GIVE),2.6);J.surrender=true;}
   if(v.health<v.M.hp*.5){v.flee=false;vigBail(J,v,c2,true);return;}}
  else if(J.phase==='foot'){const p=J.ped;if(!p||!peds.includes(p)){vigDone(J,null);return;}const pd=Math.hypot(p.x-player.x,p.z-player.z);
   if(p.dead||p.hp<=p.hp0*.45||p.hitT>0&&p.ragdoll>0||p.cuffed){vigDone(J,'down');return;}if(pd>110){say('The suspect got away on foot.',2.4);vigDone(J,null);}}}
 function vigBail(J,v,c2,wrecked){const was=v.driver;J.phase='foot';v.suspect=false;v.flee=false;if(!was){vigDone(J,'down');return;}
  const side=K.rgt(v);if(v.ai){v.ai=null;v.parked=true;}v.loose=null;v.driver=null;
  const p=P.makePerson(kits[was.body==='f'?'f':'m'],clips,{x:v.x-side[0]*1.8,z:v.z-side[1]*1.8,face:was.face,outfit:was.outfit|0,hair:was.hair|0});p.y=.15;p.faceT=faceFor(was.face);p.temper=1;p.hp0=p.hp;peds.push(p);J.ped=p;
  if(J.prof.armed||wrecked&&rand()<.35){p.armed=true;makeHostile(p,'gun');bubble(p,'You\'ll never take me alive!',2.2);say('The suspect bails out armed! Take them down.',2.6);}
  else{p.fear=10;p.fleeFrom=[c2.x,c2.z];bubble(p,'I\'m outta here!',1.8);say('The suspect bails on foot! Knock them down.',2.6);}}
 // the stop is done: how = 'ticket' | 'arrest' | 'down' | null (got away / lost)
 function vigDone(J,how){const v=J.car;if(v){v.suspect=false;v.flee=false;v.keep=false;if(v.ai){v.ai.arrived=false;v.ai.want=14;}}if(ST.car)ST.car.siren=false;
  if(how){J.n++;const pay=Math.round(J.prof.pay*(1+.25*(J.level-1))*(how==='ticket'?1:1.2));J.total+=pay;cash(pay,how==='ticket'?'ticket written':how==='arrest'?'arrest':'suspect down');
   big(how==='ticket'?'TICKET WRITTEN':how==='arrest'?'SUSPECT ARRESTED':'SUSPECT DOWN','#7dff5a',2);store.stats.vigilante=(store.stats.vigilante||0)+1;saveStore(store);
   if(J.n%5===0){J.level++;cash(150,'level '+J.level);}}
  J.car=null;J.phase='find';setTimeout(()=>{if(ST.job===J)newSuspect();},how?2500:1500);}
 // WRITE TICKET / ARREST: stopped close behind the pulled-over car
 function vigNear(){const J=ST.job;if(!J||J.kind!=='vigilante'||J.phase!=='stopped'||!J.car||!ST.car)return false;const v=J.car,c2=ST.car;return Math.hypot(v.x-c2.x,v.z-c2.z)<16&&Math.hypot(c2.vx,c2.vz)<2.5;}
 function vigAct(){const J=ST.job;if(!vigNear())return;const v=J.car,act=J.surrender||J.prof.act==='arrest'?'arrest':J.prof.act==='takedown'?'arrest':'ticket';
  say((act==='ticket'?`Officer: "License and registration. You were ${J.prof.why}."`:'Officer: "Step out of the car. You\'re under arrest."')+' Driver: '+pickOne(VIG_TALK[act]),3.4);
  if(act==='arrest'&&v.driver){v.driver=null;if(v.ai){v.ai=null;v.parked=true;}}vigDone(J,act);}
 // ---- PIZZA DELIVERY (a pizza counter's DELIVERY SHIFT): five pies, one address at a time on the clock, tips by how fast
 function startPizza(v){if(ST.job){say('Finish the job you\'re on first.',2);return;}if(ST.wanted>0){say('Not with the cops after you.',2);return;}
  ST.job={kind:'pizza',n:0,total:0,level:1,base:{x:W.door?W.door.x:player.x,z:W.door?W.door.z:player.z,name:v?v.name:'the pizzeria'},left:5,grace:25};SFX.pick();
  if(W.inside)leaveRoom();big('PIZZA DELIVERY','#ffd23a',2.4);say(`Five pies from ${v?v.name:'the shop'}. Grab any car, a bike or your feet and get them there hot.`,3.6);nextPizza();}
 function nextPizza(){const J=ST.job,b=J.base;const opts=[...W.shops,...W.pois.filter(q=>q.kind!=='safe'),...lmPosAll()].filter(q=>{const d=Math.hypot(q.x-b.x,q.z-b.z);return d>140&&d<620;});
  const d0=opts.length?opts[Math.floor(rand()*opts.length)]:{x:b.x+200,z:b.z,name:'downtown'};J.dest={x:d0.x,z:d0.z,name:d0.name};const dist=Math.hypot(d0.x-player.x,d0.z-player.z);ST.timer=Math.round(dist*2/10+28);J.t0=ST.timer;say(`Next: ${d0.name}.`,2.2);}
 function pizzaStep(dt){const J=ST.job;if(ST.mode!=='car'){J.grace-=dt;if(J.grace<=0&&!J.walk){J.walk=true;say('On foot? Run, then!',1.6);}}ST.timer-=dt;
  if(ST.timer<=0){endJob('The pizza is cold. The shift is over.');return;}
  const sp=ST.mode==='car'&&ST.car?Math.hypot(ST.car.vx,ST.car.vz):0;if(Math.hypot(J.dest.x-player.x,J.dest.z-player.z)<(ST.mode==='car'?14:4)&&sp<3){J.n++;const tip=Math.round(10+ST.timer/J.t0*25);J.total+=tip+15;cash(tip+15,'pizza + tip');J.left--;
   if(J.left<=0){cash(100,'shift bonus');big('SHIFT DONE','#7dff5a',2.6);store.stats.pizzas=(store.stats.pizzas||0)+J.n;saveStore(store);ST.job=null;ST.timer=0;return;}nextPizza();}}
 // ---- PARAMEDIC (in an ambulance, the JOB button): a hurt person on the sidewalk, load them, the nearest hospital
 function newPatient(){const J=ST.job,sp=sidewalkSpot(60,130);if(!sp){J.retry=3;J.pat=null;J.stage='pickup';say('Dispatch: no calls around here.',2);return;}const p=spawnPed(sp[0],sp[1],{});p.ring=null;p.scen='ev';p.scenT=1e9;p.scenAnim='sit';p.role='patient';
  bubble(p,['My leg... help!','I fell off a scooter!','I think I broke something.','Is that an ambulance?'][Math.floor(rand()*4)],3);J.pat=p;J.stage='pickup';ST.timer=Math.round(60+J.level*-3);if(ST.timer<35)ST.timer=35;say('Dispatch: injured person, follow the blip.',2.4);}
 function medicStep(dt){const J=ST.job,c2=ST.car,sp=Math.hypot(c2.vx,c2.vz);if(!J.pat&&J.stage==='pickup'){J.retry=(J.retry||0)-dt;if(J.retry<=0)newPatient();return;}ST.timer-=dt;
  if(ST.timer<=0){say('The patient didn\'t make it in time.',2.4);if(J.pat){J.pat.scenT=0;J.pat.role='ped';}J.pat=null;J.stage='pickup';J.retry=2;return;}
  if(J.stage==='pickup'){const p=J.pat;if(!peds.includes(p)||p.dead){J.pat=null;J.retry=1;return;}if(Math.hypot(p.x-c2.x,p.z-c2.z)<7&&sp<2){const i=peds.indexOf(p);if(i>=0)peds.splice(i,1);
    let best=null,bd=1e9;for(const q of W.pois)if(q.kind==='hospital'){const d=Math.hypot(q.x-c2.x,q.z-c2.z);if(d<bd){bd=d;best=q;}}if(!best){endJob('No hospital in reach.');return;}
    J.dest={x:best.x+best.nx*3,z:best.z+best.nz*3,name:best.name};J.stage='ride';ST.timer=Math.round(bd*1.8/10+25);c2.siren=true;say(`Patient loaded. ${best.name}, fast!`,2.4);SFX.door();}}
  else if(Math.hypot(J.dest.x-c2.x,J.dest.z-c2.z)<14&&sp<3){J.n++;const pay=50+J.level*25;J.total+=pay;cash(pay,'patient delivered');J.level++;c2.health=Math.min(c2.hpMax||c2.M.hp,c2.health+20);if(J.n%5===0){cash(250,'5 patients!');big('5 PATIENTS! +$250','#7dff5a',2);}J.stage='pickup';J.pat=null;J.retry=2;c2.siren=false;}}
 function newSuspect(){const J=ST.job;const cands=traffic.cars.filter(v=>v.ai&&!v.cop&&v.driver&&!v.suspect&&(()=>{const d=Math.hypot(v.x-player.x,v.z-player.z);return d>60&&d<260;})());
  if(!cands.length){J.car=null;ST.timer=0;say('Dispatch: no suspects nearby. Drive around.',2.4);setTimeout(()=>{if(ST.job===J&&!J.car)newSuspect();},4000);return;}
  const v=cands[Math.floor(rand()*cands.length)],pool=VIG_KINDS.filter(k=>k.lv<=J.level+(rand()<.25?1:0)),pr=pool[Math.floor(rand()*pool.length)];
  v.suspect=true;v.keep=true;J.car=v;J.prof=pr;J.phase='find';J.t=0;J.tail=0;J.hint=0;J.surrender=false;J.bailRolled=false;J.ped=null;ST.timer=120;
  say(`Dispatch: ${v.M.name.toLowerCase()}, ${pr.why}. ${pr.armed?'Armed and dangerous.':'Pull it over.'}`,3.2);}
 function lmPosAll(){if(!lmPos.length)for(const c2 of city.cells)if(c2.lm){const l=CITY.LANDMARKS.find(q=>q.id===c2.lm);if(l&&!lmPos.some(q=>q.name===l.name))lmPos.push({name:l.name,x:(c2.x0+c2.x1)/2,z:(c2.z0+c2.z1)/2});}return lmPos;}
 // ---- paint & body: drive in, $100, new colour, fixed, the cops lose you
 function applyMods(c2,m){if(!m)return;c2.mods={...m};c2.hpMax=c2.M.hp*(1+.35*(m.armor|0));c2.health=c2.hpMax;}
 // ---- paint & body + MOD SHOP: drive in slow and the counter opens (respray loses the cops; engine / brakes / armor / turbo stay with the car)
 function sprayShops(dt){ST.modShop=null;if(ST.mode!=='car'||!ST.car)return;const c2=ST.car;
  for(const q of W.pois){if(q.kind!=='spray')continue;if(Math.hypot(c2.x-(q.x+q.nx*2.5),c2.z-(q.z+q.nz*2.5))>6)continue;if(Math.hypot(c2.vx,c2.vz)>3)return;
   if(ST.modHi!==q){ST.modHi=q;say(c2.burnt?q.name+': that thing is toast.':q.name+': respray, or something faster?',2.4);}if(!c2.burnt&&!c2.cop)ST.modShop=q;return;}ST.modHi=null;}
 const MOD_PRICE={engine:[600,1200,2400],brakes:[300,700,1400],armor:[500,1000,2000],turbo:[2500]};
 function modItems(){const c2=ST.car,m=c2.mods||{},out=[['respray','RESPRAY + FIX',100]];
  for(const k of ['engine','brakes','armor','turbo']){const n=m[k]|0,P2=MOD_PRICE[k];if(n<P2.length)out.push(['mod-'+k,k==='turbo'?'TURBO':`${k.toUpperCase()} ${n+1}`,P2[n]]);}return out;}
 function buyMod(k,price){const c2=ST.car;if(k==='respray'){cash(-price,'');c2.health=c2.hpMax||c2.M.hp;c2.fireT=0;c2.dead=false;let np;do{np=K.PAINTS[Math.floor(Math.random()*K.PAINTS.length)];}while(np===c2.paint&&K.PAINTS.length>1);c2.paint=np;
   const had=ST.wanted>0;if(police)police.clear();c2.popped=false;W.fade={t:1.6,max:1.6};SFX.pass();big('RESPRAYED','#b14be8',2.2);say(had?'New paint, new plates. The cops lost you.':'Good as new.',2.6);}
  else{const key=k.slice(4);c2.mods=c2.mods||{};c2.mods[key]=(c2.mods[key]|0)+1;if(key==='armor'){c2.hpMax=c2.M.hp*(1+.35*c2.mods.armor);c2.health=c2.hpMax;}cash(-price,'');SFX.pass();
   big({engine:'ENGINE UPGRADED',brakes:'BRAKES UPGRADED',armor:'ARMOR PLATING',turbo:'TURBO FITTED'}[key],'#ffd23a',2.2);store.stats.mods=(store.stats.mods||0)+1;}
  if(!c2.cop&&!['bus','firetruck','ambulance','semi','swat'].includes(c2.kind)){store.lastCar={kind:c2.kind,paint:c2.paint.slice(0,3),mods:cleanMods(c2.mods),trunk:cleanTrunk(c2.trunk)};}saveStore(store);}
 // ---- street life (Dec 24): people greet or mouth off as you pass, complain when you bump them, talk when you stop;
 // a car on the sidewalk gets yelled at; drivers you're standing in front of honk
 function talk(){const p=ST.talkTo;if(!p||p.dead||p.hostile)return;p.wait=3.6;p.talkT=3.6;p.speed=0;p.yaw=Math.atan2(player.x-p.x,player.z-p.z);player.yaw=Math.atan2(p.x-player.x,p.z-player.z);P.play(player,'talk',{fade:.15});ST.busy=1.2;
  const line=(p.temper??.5)>.8?LN.pick(LN.LINES.insult):LN.pick(LN.talkAt(p.x,p.z));bubble(p,line,3.6);P.play(p,(p.temper??.5)>.8?'no':'talk',{fade:.15});p.talkCD=8;}
 function streetLife(dt){if(ST.mode==='foot'&&!W.inside&&ST.deadT<=0){const ps=Math.hypot(player.vx||0,player.vz||0);let best=null,bd=2.3;
   for(const p of peds){if(p.dead||p.ragdoll>0||p.down>0)continue;p.talkCD=(p.talkCD||0)-dt;p.bumpCD=(p.bumpCD||0)-dt;const d=Math.hypot(p.x-player.x,p.z-player.z);if(d>14)continue;
    if(gunOut()&&d<13&&!p.hostile&&!(p.fear>0)&&!p.cop){p.fear=6;p.fleeFrom=[player.x,player.z];if(Math.random()<.4)bubble(p,LN.pick(LN.LINES.gunSeen),1.6);continue;}
    if(p.hostile||p.fear>0)continue;
    if(d<.8&&ps>1.6&&p.bumpCD<=0){p.bumpCD=4;bubble(p,LN.pick(LN.LINES.bump),1.8);P.play(p,'stumble',{fade:.05,restart:true});p.hitT=.4;const k=1.2/(d||1);p.x+=(p.x-player.x)*k*.25;p.z+=(p.z-player.z)*k*.25;
     if((p.temper??0)>.92&&Math.random()<.5){makeHostile(p,p.armed?'gun':'fist');bubble(p,LN.pick(LN.LINES.shoved),2);}continue;}
    if(d<3.4&&ps>.6&&p.talkCD<=0&&ST.chatCD<=0&&Math.random()<dt*.9){p.talkCD=14;ST.chatCD=2.5;bubble(p,(p.temper??.5)>.72?LN.pick(LN.LINES.insult):LN.pick(LN.LINES.greet),2.2);}
    if(d<bd&&!gunOut()){let da=Math.atan2(p.x-player.x,p.z-player.z)-player.yaw;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;if(Math.abs(da)<1.3){bd=d;best=p;}}}
   ST.talkTo=best;}else ST.talkTo=null;
  if(ST.mode==='car'&&ST.car){const c2=ST.car;if(Math.abs(c2.vf)>5&&CITY.surfaceAt(city,c2.x,c2.z)==='walk'&&ST.chatCD<=0){const p=peds.find(q=>!q.dead&&!q.hostile&&Math.hypot(q.x-c2.x,q.z-c2.z)<12);if(p){bubble(p,LN.pick(LN.LINES.carNear),1.8);ST.chatCD=3;}}}
  // drivers stuck behind you lean on the horn
  if(ST.mode==='foot'&&!W.inside)for(const c2 of traffic.cars){if(!c2.ai||c2.cop)continue;const dx=player.x-c2.x,dz=player.z-c2.z,d=Math.hypot(dx,dz);if(d>9)continue;const f=K.fwd(c2);if(dx*f[0]+dz*f[1]<1.5||Math.abs(dx*f[1]-dz*f[0])>2.2||Math.hypot(c2.vx,c2.vz)>.6){c2.honkT=0;continue;}
   c2.honkT=(c2.honkT||0)+dt;if(c2.honkT>1.6&&!c2.honked){c2.honked=true;SFX.honk();c2.say={text:LN.pick(['Move it!','Get outta the road!','Come ON!','I\'m walkin\' here! ...wait.']),t:1.8};}if(c2.honkT>6){c2.honkT=0;c2.honked=false;}}}
 // TRUNKS (Dec 26, owner: "Trunks to use as a storage system like gta 6"): walk to the back of a car that's yours (the last one
 // you drove, the mechanic's, the garage's) and open it: guns (with their ammo), loot and cash go in and out. It stays with
 // that car: saved with it (store.lastCar / the garage), so the mechanic brings it back full.
 function trunkCar(){if(ST.mode!=='foot'||W.inside||ST.enter||!inside)return null;let best=null,bd=1.7;for(const c2 of [W.lastDriven,W.myCar,...traffic.parked.filter(c=>c.mine)]){if(!c2||c2.gone||c2.burnt||c2.M.two||c2.M.boat||c2.M.plane||occupied(c2)||!c2._cab)continue;
   const t=inside.trunkSpot(c2,null,seatOf(c2)),[fx,fz]=K.fwd(c2),r0=K.rgt(c2),x=c2.x+r0[0]*t[0]+fx*t[1],z=c2.z+r0[1]*t[0]+fz*t[1],d=Math.hypot(x-player.x,z-player.z);if(d<bd){bd=d;best=c2;}}return best;}
 function openTrunk(c2){c2.trunk=c2.trunk||{w:{},loot:[],cash:0};c2.trunkT=1;W.doorCars.add(c2);W.trunk={car:c2};SFX.door();P.play(player,'interact',{speed:1.6});player.yaw=c2.yaw;}
 function closeTrunk(){const T=W.trunk;if(!T)return;T.car.trunkT=0;W.trunk=null;SFX.door();saveTrunk(T.car);}
 function saveTrunk(c2){if(store.lastCar&&(c2===W.lastDriven||c2===W.myCar)&&store.lastCar.kind===c2.kind){store.lastCar.trunk=cleanTrunk(c2.trunk);}saveW();saveStore(store);}
 function trunkTap(id){const T=W.trunk;if(!T)return;const tr=T.car.trunk;SFX.pick();
  if(id==='close'){closeTrunk();return;}
  if(id.startsWith('pw:')){const k=id.slice(3);if(!ST.own.has(k)||k==='fist')return;tr.w[k]=(tr.w[k]|0)+(ST.ammoOf[k]|0);ST.own.delete(k);ST.ammoOf[k]=0;if(ST.wpn===k)ST.wpn=bestWpn();syncW();}
  else if(id.startsWith('tw:')){const k=id.slice(3);if(!(k in tr.w))return;ST.own.add(k);ST.ammoOf[k]=(ST.ammoOf[k]|0)+(tr.w[k]|0);delete tr.w[k];syncW();}
  else if(id.startsWith('pl:')){const i=+id.slice(3),L=store.loot||[];if(L[i]==null)return;tr.loot.push(L.splice(i,1)[0]);}
  else if(id.startsWith('tl:')){const i=+id.slice(3);if(tr.loot[i]==null)return;(store.loot=store.loot||[]).push(tr.loot.splice(i,1)[0]);}
  else if(id==='pc'){const n=Math.min(ST.money,ST.money>=1000?500:100);if(n<=0)return;cash(-n,'');tr.cash+=n;}
  else if(id==='tc'){if(tr.cash<=0)return;cash(tr.cash,'from the trunk');tr.cash=0;}
  saveTrunk(T.car);}
 function drawTrunk(g,w,h){const T=W.trunk;if(!T)return;const tr=T.car.trunk,pw=Math.min(560,w-20),ph=Math.min(330,h-60),px=(w-pw)/2,py=h-ph-12;btnRects.length=0;
  g.fillStyle='#0b1018ee';roundRect(g,px,py,pw,ph,16);g.fill();g.strokeStyle='#8a6a3a';g.lineWidth=2;g.stroke();g.textAlign='left';g.font='bold 16px sans-serif';g.fillStyle='#ffd23a';g.fillText(`TRUNK · ${T.car.M.name}`,px+16,py+26);
  const B=(id,x,y,bw,bh,label,col,sub)=>{g.fillStyle=col;roundRect(g,x,y,bw,bh,9);g.fill();g.fillStyle='#fff';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(label,x+bw/2,y+(sub?bh/2-1:bh/2+4));if(sub){g.font='10px sans-serif';g.fillStyle='#cfd8e3';g.fillText(sub,x+bw/2,y+bh/2+12);}btnRects.push({id:'tk:'+id,x:x+bw/2,y:y+bh/2,w:bw,h:bh,r:0});};
  B('close',px+pw-82,py+8,70,28,'CLOSE','#5a2a2a');
  const cw=(pw-44)/2,lx=px+14,rx=px+30+cw,y0=py+46;g.font='bold 12px sans-serif';g.textAlign='left';g.fillStyle='#9fd0ff';g.fillText('ON YOU  (tap to put in)',lx,y0);g.fillText('IN THE TRUNK  (tap to take)',rx,y0);
  const LOOTN=k=>(LF.LOOT.find(l=>l[0]===k)||[k,k])[1];const rh=Math.min(34,(ph-110)/6);
  const mine=[...['bat','pistol','shotgun','smg'].filter(k=>ST.own.has(k)).map(k=>['pw:'+k,`${WPN[k].icon} ${WPN[k].name}`,WPN[k].melee?'':`${ST.ammoOf[k]|0} rounds`]),...(store.loot||[]).map((k,i)=>['pl:'+i,LOOTN(k),'loot'])];
  const theirs=[...Object.keys(tr.w).map(k=>['tw:'+k,`${WPN[k].icon} ${WPN[k].name}`,WPN[k].melee?'':`${tr.w[k]|0} rounds`]),...tr.loot.map((k,i)=>['tl:'+i,LOOTN(k),'loot'])];
  const maxR=Math.floor((ph-110)/(rh+5));mine.slice(0,maxR).forEach(([id,l,sub],i)=>B(id,lx,y0+8+i*(rh+5),cw,rh,l,'#2a3a4f',sub));theirs.slice(0,maxR).forEach(([id,l,sub],i)=>B(id,rx,y0+8+i*(rh+5),cw,rh,l,'#3f3220',sub));
  if(!mine.length){g.font='12px sans-serif';g.fillStyle='#8aa';g.textAlign='left';g.fillText('Nothing to put in.',lx+4,y0+26);}if(!theirs.length){g.font='12px sans-serif';g.fillStyle='#8aa';g.textAlign='left';g.fillText('Empty.',rx+4,y0+26);}
  const usd=n=>'$'+Math.floor(n).toLocaleString('en-US');B('pc',lx,py+ph-46,cw,36,ST.money>=1000?'PUT IN $500':'PUT IN $100','#24402e',`you carry ${usd(ST.money)}`);B('tc',rx,py+ph-46,cw,36,tr.cash?`TAKE ${usd(tr.cash)}`:'NO CASH',tr.cash?'#24402e':'#333',tr.cash?'cash in the trunk':'no cash in here');}
 function carButton(){if(ST.deadT>0)return;if(ST.mode==='car'){if(Math.abs(ST.car.vf)<(ST.car.M.boat?14:9))leaveCar();return;}if(ST.enter)return;const c2=nearCar();if(c2)enterCar(c2);}
 // ---- weapons (Dec 24): fists, a bat, pistol, shotgun, SMG. Guns aim for you (lock-on); fists/bat chain jab-cross-hook
 const WPN={fist:{name:'FISTS',icon:'👊',melee:true,dmg:14,range:1.9,cd:.4},bat:{name:'BAT',icon:'🏏',melee:true,dmg:26,range:2.3,cd:.6,price:50},
  pistol:{name:'PISTOL',icon:'🔫',dmg:34,cd:.32,range:42,acc:.86,box:48,price:120,ammoPrice:40},shotgun:{name:'SHOTGUN',icon:'💥',dmg:22,pellets:6,cd:.95,range:20,acc:.9,box:16,price:350,ammoPrice:60},
  smg:{name:'SMG',icon:'⚡',dmg:14,cd:.09,range:34,acc:.68,auto:true,box:120,price:600,ammoPrice:80}};
 const ORDER=['fist','bat','pistol','shotgun','smg'];
 const gunOut=()=>!WPN[ST.wpn].melee;
 function syncW(){ST.hasGun=['pistol','shotgun','smg'].some(k=>ST.own.has(k));ST.weapon=gunOut()?1:0;ST.ammo=gunOut()?ST.ammoOf[ST.wpn]|0:0;}
 function saveW(){store.own=[...ST.own].filter(k=>k!=='fist');store.ammo={...ST.ammoOf};store.armor=ST.armor|0;saveStore(store);}
 function giveWpn(id,ammo=0,equip=true){ST.own.add(id);if(ammo)ST.ammoOf[id]=(ST.ammoOf[id]|0)+ammo;if(equip)ST.wpn=id;syncW();saveW();}
 function bestWpn(){const L=ORDER.filter(k=>ST.own.has(k)&&(WPN[k].melee||ST.ammoOf[k]>0));return L.includes('bat')&&!L.some(k=>!WPN[k].melee)?'bat':L.filter(k=>!WPN[k].melee).pop()||(L.includes('bat')?'bat':'fist');}
 function switchWeapon(){const L=ORDER.filter(k=>ST.own.has(k)&&(WPN[k].melee||ST.ammoOf[k]>0));if(L.length<2)return;ST.wpn=L[(L.indexOf(ST.wpn)+1)%L.length];syncW();SFX.pick();ST.wpnShow=1.6;ST.lock=null;}
 // jump, or (in a fight, pushing the stick) a dodge roll you can't be hit during
 function jump(){if(ST.mode!=='foot'||ST.air||ST.deadT>0||ST.down>0)return;const [sx,sy]=stick();
  if(fighting()&&Math.hypot(sx,sy)>.3&&!W.inside){const fwd=[Math.sin(cam.yaw),Math.cos(cam.yaw)],right=[-fwd[1],fwd[0]],dx=fwd[0]*-sy+right[0]*sx,dz=fwd[1]*-sy+right[1]*sx,l=Math.hypot(dx,dz)||1;
   ST.roll={t:.55,vx:dx/l*5.6,vz:dz/l*5.6};player.yaw=Math.atan2(dx,dz);P.play(player,'roll',{fade:.05,restart:true,speed:1.7});ST.busy=.5;noise(.18,.05,{f0:500,f1:150});return;}
  ST.air=true;ST.jumpV=5.4;P.play(player,'jumpStart',{fade:.05,restart:true,speed:1.6});}
 const fighting=()=>peds.some(p=>p.hostile&&!p.dead&&Math.hypot(p.x-player.x,p.z-player.z)<9)||cops.some(p=>!p.dead&&Math.hypot(p.x-player.x,p.z-player.z)<6)||(ST.lock&&!ST.lock.dead&&Math.hypot(ST.lock.x-player.x,ST.lock.z-player.z)<5);
 // the target you're fighting: keep the same one while it's up and near, else the best one in front of you
 function pickLock(range){const c0=ST.lock;if(c0&&!c0.dead&&!c0.gone&&Math.hypot(c0.x-player.x,c0.z-player.z)<range*1.3)return c0;ST.lock=autoTarget(range);return ST.lock;}
 function attack(){if(ST.mode!=='foot'||ST.deadT>0||ST.down>0||ST.roll)return;if(W.inside){if(!gunOut())return;ST.aimT=.6;return;}
  if(ST.busy>0||ST.attackCD>0){if(!gunOut())ST.comboQ=true;return;}
  const w=WPN[ST.wpn];if(!w.melee){if((ST.ammoOf[ST.wpn]|0)<=0){say('Out of ammo.',1.2);ST.wpn=bestWpn();syncW();return;}fireGun(w);return;}melee(w);}
 function melee(w){const tgt=pickLock(w.range+1.8);ST.comboN=ST.comboT>0?(ST.comboN+1)%3:0;ST.comboT=.8;const fin=ST.comboN===2;
  const clip=ST.wpn==='bat'?(fin?'hook':ST.comboN?'cross':'jab'):['jab','cross','hook'][ST.comboN];
  P.play(player,clip,{fade:.05,restart:true,speed:fin?1.25:1.6});ST.busy=fin?.5:.34;ST.attackCD=fin?w.cd*1.35:w.cd;
  if(tgt){player.yaw=Math.atan2(tgt.x-player.x,tgt.z-player.z);const d=Math.hypot(tgt.x-player.x,tgt.z-player.z);if(d>1.0&&d<w.range+1.8){const k=(d-.9)/.15;ST.lunge={t:.15,vx:(tgt.x-player.x)/d*k,vz:(tgt.z-player.z)/d*k};}}
  ST.hitQ.push({t:fin?.27:.17,dmg:w.dmg*(fin?1.6:1),heavy:fin||ST.wpn==='bat'&&Math.random()<.35,range:w.range,bat:ST.wpn==='bat'});voice(150+ST.comboN*40,.05,.025,'sine');}
 function landHit(h){const t2=autoTarget(h.range+.3);if(!t2){voice(200,.05,.03,'sine');return;}
  if(t2.hostile&&t2.hostile.kind==='fist'&&!t2.atk&&!h.heavy&&!(t2.down>0)&&Math.random()<.38){noise(.06,.08,{f0:400,f1:150});P.play(t2,'guard',{fade:.04,restart:true});t2.cd=Math.min(t2.cd,.25);bubble(t2,LN.pick(['Ha!','Nope.','Too slow!','Is that it?']),1);return;}
  SFX.punch(h.bat);
  damage(t2,h.dmg*(life?life.strK():1),Math.sin(player.yaw)*(h.heavy?4.5:2),Math.cos(player.yaw)*(h.heavy?4.5:2),h.heavy);W.stop=h.heavy?.09:.045;cam.shake=Math.max(cam.shake,h.heavy?.24:.1);vibrate(h.heavy?30:12);
  if(!t2.dead)reactTo(t2);crime(t2.cop?2:1,null,null,{direct:t2.cop,lethal:t2.cop,victim:t2,why:t2.cop?'assault on an officer':'assault'});}
 function fireGun(w){const tgt=pickLock(w.range);ST.attackCD=w.cd;ST.ammoOf[ST.wpn]--;syncW();SFX.gun(ST.wpn);P.play(player,'gunShoot',{fade:.05,restart:true,speed:w.auto?3.2:1.5});ST.busy=w.auto?.12:.3;
  if(tgt)player.yaw=Math.atan2(tgt.x-player.x,tgt.z-player.z);const [hx,hy,hz]=handPos();let hitAny=null;
  for(let i=0;i<(w.pellets||1);i++){const yaw=player.yaw+(Math.random()-.5)*(w.pellets?.22:(1-w.acc)*.12);let ex=hx+Math.sin(yaw)*w.range,ey=hy,ez=hz+Math.cos(yaw)*w.range;
   const d=tgt?Math.hypot(tgt.x-player.x,tgt.z-player.z):1e9;if(tgt&&d<w.range&&Math.random()<w.acc*(w.pellets?.6+.4*(1-d/w.range):1)*(tgt.roll?.4:1)){hitAny=tgt;ex=tgt.x+(Math.random()-.5)*.3;ey=tgt.y+1.2+Math.random()*.4;ez=tgt.z+(Math.random()-.5)*.3;
    damage(tgt,w.dmg,Math.sin(yaw)*3,Math.cos(yaw)*3,!!w.pellets&&d<7);}
   else for(const c2 of allCars()){const dx=c2.x-hx,dz=c2.z-hz,t3=dx*Math.sin(yaw)+dz*Math.cos(yaw);if(t3<0||t3>w.range)continue;if(Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<1.3){c2.health-=w.dmg*1.6;if(c2.ai&&Math.random()<.4)traffic.loosen(c2);ex=hx+Math.sin(yaw)*t3;ez=hz+Math.cos(yaw)*t3;fx.push({kind:'bit',x:ex,y:hy,z:ez,vx:(Math.random()-.5)*2,vy:2,vz:(Math.random()-.5)*2,t:.3,col:[1,.85,.4]});break;}}
   fx.push({kind:'tracer',x0:hx,y0:hy,z0:hz,x1:ex,y1:ey,z1:ez,t:.06});}
  fx.push({kind:'flash',x:hx+Math.sin(player.yaw)*.3,y:hy,z:hz+Math.cos(player.yaw)*.3,t:.05});cam.shake=Math.max(cam.shake,w.pellets?.18:.05);
  threats.push({x:player.x,z:player.z,r:45,k:1,t:.5});crime(tgt&&tgt.cop?2:1,null,null,{loud:true,lethal:true,direct:!!(tgt&&tgt.cop),victim:tgt,why:'shots fired'});if(hitAny&&!hitAny.dead)reactTo(hitAny);
  if(!ST.ammoOf[ST.wpn]){say(WPN[ST.wpn].name+': out of ammo.',1.5);ST.wpn=bestWpn();syncW();}}
 function autoTarget(range){let best=null,bs=1e9;const fy=player.yaw;for(const p of peds.concat(cops)){if(p.dead||p.gone)continue;const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);if(d>range)continue;
   let da=Math.atan2(dx,dz)-fy;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const wide=range<4?1.25:.75;if(Math.abs(da)>wide&&!(p.hostile&&d<3))continue;const sc=d+Math.abs(da)*6-(p.cop?3:0)-(p.hostile?4:0);if(sc<bs){bs=sc;best=p;}}return best;}
 function damage(p,n,kx,kz,heavy){p.hp-=n;if(!p.hostile){p.fear=8;p.fleeFrom=[player.x,player.z];}fx.push(...blood(p.x,p.y+1.3,p.z,heavy?9:5));
  if(p.hp<=0&&!p.dead){p.dead=true;p.deadT=0;p.hostile=null;p.say=null;P.knock(p,kx,kz,1.5);P.play(p,'die',{fade:.05});ST.stats.killed++;crime(p.cop?3:2,null,null,{direct:p.cop,lethal:true,victim:p,why:p.cop?'officer down':'a homicide'});if(police)police.onDeath(p);if(ST.lock===p)ST.lock=null;if(Math.random()<.5)pickups.push({kind:'cash',x:p.x,z:p.z,r:1.2,n:10+Math.floor(Math.random()*4)*10});
   if(p.hostile0&&p.armed&&Math.random()<.6)pickups.push({kind:'gun',x:p.x+.6,z:p.z,r:1.2,drop:true});}
  else if(heavy){P.knock(p,kx,kz,2.2);p.down=2.3;p.atk=null;if(Math.random()<.5)bubble(p,LN.pick(LN.LINES.hurt),1.4);}
  else{if(!p.hostile||Math.random()<.55){P.play(p,'hitHead',{fade:.05,restart:true});p.hitT=.32;p.atk=null;}if(Math.random()<.25)bubble(p,LN.pick(LN.LINES.hurt),1.2);}}
 // hit someone: most run, the short-fused fight back (fists, or a gun if they carry one)
 function reactTo(p){if(p.cop||p.hostile||p.dead)return;const t=p.temper??Math.random();if(t>.58){makeHostile(p,p.armed?'gun':'fist');bubble(p,LN.pick(p.armed?LN.LINES.jackGun:LN.LINES.fight),2.2);}
  else{p.fear=9;p.fleeFrom=[player.x,player.z];if(Math.random()<.5)bubble(p,LN.pick(LN.LINES.flee),1.8);}}
 function makeHostile(p,kind){p.hostile={kind,t:0};p.hostile0=true;p.fear=0;p.cd=.5+Math.random()*.6;p.hp=Math.max(p.hp,kind==='gun'?50:70);p.hpMax=Math.max(p.hpMax||40,p.hp);p.ring=null;}
 // a person fighting you: brawlers close in, guard, throw jabs and the odd hook (dodge-roll it); gunmen keep their distance
 function stepFighter(p,dt){const h=p.hostile;h.t+=dt;p.cd-=dt;const tx=player.x,tz=player.z,d=Math.hypot(tx-p.x,tz-p.z);
  if(ST.deadT>0||d>75||h.t>70||W.inside){p.hostile=null;p.fear=4;p.fleeFrom=[tx,tz];return;}
  if(p.hitT>0){p.hitT-=dt;return;}
  if(p.atk){p.atk.t-=dt;if(p.atk.t<=0&&!p.atk.done){p.atk.done=true;const dd=Math.hypot(player.x-p.x,player.z-p.z);let da=Math.atan2(player.x-p.x,player.z-p.z)-p.yaw;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
    if(ST.mode==='foot'&&dd<1.65&&Math.abs(da)<1.1&&!ST.roll&&ST.deadT<=0&&ST.down<=0){SFX.punch();hurt(p.atk.heavy?14:8,true);cam.shake=.22;vibrate(25);if(p.atk.heavy)knockPlayer(Math.sin(p.yaw)*3.2,Math.cos(p.yaw)*3.2);else P.play(player,'hitHead',{fade:.05,restart:true});}else voice(180,.04,.02,'sine');}
   if(p.atk.t<-.32)p.atk=null;return;}
  P.turnTo(p,Math.atan2(tx-p.x,tz-p.z),dt*9);
  if(h.kind==='gun'){const want=ST.mode==='car'?13:9;if(d>want+5){p.speed=5.2;P.play(p,'run');P.move(p,dt,envFor());}else if(d<4.5){p.yaw+=Math.PI;p.speed=3.2;P.play(p,'run');P.move(p,dt,envFor());p.yaw-=Math.PI;}
   else{p.speed=0;P.play(p,'gunIdle');if(p.cd<=0){p.cd=.85+Math.random()*.9;npcShoot(p);}}p.y=.15+CITY.heightAt(p.x,p.z);return;}
  if(ST.mode==='car'){const c2=ST.car,sp=Math.abs(c2.vf);if(sp<1.5&&d<2.6){yankOut(p);return;}p.speed=d>4?5.8:3;P.play(p,'run');P.move(p,dt,envFor());p.y=.15+CITY.heightAt(p.x,p.z);return;}
  if(d>1.3){p.speed=d>3.5?5.4:2.4;P.play(p,d>3.5?'run':'walk');P.move(p,dt,envFor());if(Math.random()<dt*.12)bubble(p,LN.pick(LN.LINES.fight),1.8);}
  else{p.speed=0;if(p.anim!=='guard'&&p.anim!=='hitHead')P.play(p,'guard');if(p.cd<=0&&ST.down<=0){p.cd=.6+Math.random()*.7;const heavy=Math.random()<.22;p.atk={t:heavy?.4:.25,heavy};P.play(p,heavy?'hook':Math.random()<.5?'jab':'cross',{fade:.05,restart:true,speed:heavy?1.15:1.5});}}
  p.y=.15+CITY.heightAt(p.x,p.z);}
 function npcShoot(p){SFX.gun('npc');const inCar=ST.mode==='car',miss=Math.random()<(inCar?.6:.62)+(ST.roll?.3:0)+(Math.hypot(player.vx||0,player.vz||0)>4?.15:0);
  fx.push({kind:'tracer',x0:p.x,y0:p.y+1.4,z0:p.z,x1:player.x+(miss?(Math.random()-.5)*3:0),y1:player.y+1.2,z1:player.z+(miss?(Math.random()-.5)*3:0),t:.07});threats.push({x:p.x,z:p.z,r:30,k:1,t:.4});
  if(!miss){if(inCar&&ST.car)ST.car.health-=22;else hurt(8);}}
 // knocked flat: slide back, get up
 function throwOff(c2,v){const vx=c2.vx,vz=c2.vz;SFX.crash(Math.min(1.3,v/10));cam.shake=.5;vibrate(70);leaveCar();knockPlayer(vx*.35,vz*.35);hurt(Math.min(40,v*2));say(c2.M.two==='bike'?'Over the handlebars!':'You came off the bike!',2);}
 function knockPlayer(kx,kz){if(ST.mode!=='foot'||ST.down>0)return;ST.down=1.7;ST.getUp=false;ST.knockV=[kx,kz];ST.busy=0;ST.air=false;P.play(player,'hit',{fade:.04,restart:true});}
 // an angry brawler pulls YOU out of a stopped car and drives off in it
 function yankOut(p){const c2=ST.car;if(!c2)return;leaveCar();knockPlayer(K.rgt(c2)[0]*2.5,K.rgt(c2)[1]*2.5);bubble(p,'Get outta MY car!',2);
  const i=peds.indexOf(p);if(i>=0)peds.splice(i,1);c2.driver={made:true,face:p.face,outfit:p.outfit,hair:p.hair,body:p.kit===kits.f?'f':'m',temper:1};c2.parked=false;c2.keep=false;
  const j=traffic.parked.indexOf(c2);if(j>=0)traffic.parked.splice(j,1);if(!traffic.cars.includes(c2))traffic.cars.push(c2);const n=traffic.nearestEdge(c2.x,c2.z,c2.yaw);if(n)c2.ai={e:n.e.id,s:n.s,turn:null,ts:0,v:0,want:16,wait:0};else c2.loose={t:3,ai:{want:14}};say('They took your car!',2.5);}
 function blood(x,y,z,n){const o=[];for(let i=0;i<n;i++)o.push({kind:'bit',x,y,z,vx:(Math.random()-.5)*3,vy:Math.random()*3,vz:(Math.random()-.5)*3,t:.5+Math.random()*.4,col:[.6,.05,.04]});return o;}
 const handM=new Float32Array(16);
 function handPos(){if(!player)return [0,0,0];const m=player.rig.jointMatrix('hand_r',handM),pm=G.placeY(player.x,player.y,player.z,player.yaw);const x=m[12],y=m[13],z=m[14];return [pm[0]*x+pm[4]*y+pm[8]*z+pm[12],pm[1]*x+pm[5]*y+pm[9]*z+pm[13],pm[2]*x+pm[6]*y+pm[10]*z+pm[14]];}

 // ---------------------------------------------------------------- one frame of play
 function step(dt,t){if(!player)return;W.dtLast=dt;if(ST.range)rangeStep(dt);if(life)life.step(dt);if(ST.liveIn&&W.inside!==ST.liveIn){ST.liveIn=null;if(ST.mode!=='car')radio.off();}
  if(W.inside==='convention'&&ST.conv&&(ST.convT-=dt)<=0){ST.convT=2.2+rand()*2.4;const fs=(folks.convention||[]).filter(f=>f.who!=='clerk');if(fs.length)bubble(fs[Math.floor(rand()*fs.length)],ST.conv[3][Math.floor(rand()*ST.conv[3].length)],2.8);}
 W.time=(W.time||0)+dt;ST.hint-=dt;ST.attackCD-=dt;ST.busy-=dt;ST.comboT-=dt;ST.chatCD-=dt;ST.hurtT=(ST.hurtT||0)-dt;if(ST.drunk>0)ST.drunk-=dt;if(ST.wpnShow>0)ST.wpnShow-=dt;if(ST.aimT>0)ST.aimT-=dt;
  for(let i=ST.hitQ.length-1;i>=0;i--){const h=ST.hitQ[i];h.t-=dt;if(h.t<=0){ST.hitQ.splice(i,1);if(ST.mode==='foot'&&ST.deadT<=0&&ST.down<=0)landHit(h);}}
  if(ST.comboQ&&ST.busy<=0&&ST.attackCD<=0){ST.comboQ=false;attack();}
  if(ST.mode==='foot'&&gunOut()&&WPN[ST.wpn].auto&&(held('attack')||keys.has('j'))&&ST.attackCD<=0)attack();
  if(ST.lock&&(ST.lock.dead||ST.lock.gone||Math.hypot(ST.lock.x-player.x,ST.lock.z-player.z)>(gunOut()?45:8)))ST.lock=null;if(ST.msg){ST.msg.t-=dt;if(ST.msg.t<=0)ST.msg=null;}if(ST.big){ST.big.t-=dt;if(ST.big.t<=0)ST.big=null;}
  for(const k in ST.robbedT)ST.robbedT[k]-=dt;cam.userT-=dt;
  for(let i=threats.length-1;i>=0;i--){threats[i].t-=dt;if(threats[i].t<=0)threats.splice(i,1);}
  if(ST.deadT>0){ST.deadT-=dt;player.rig.update(dt);if(ST.deadT<=0)respawn();stepWorld(dt);return;}
  if(W.ride){stepRide(dt);stepWorld(dt);return;}
  const [sx,sy]=stick();
  if(inside&&W.doorCars.size)for(const c of W.doorCars){if(c.doorClose>0){c.doorClose-=dt;if(c.doorClose<=0)c.doorT=0;}inside.step(c,dt);if(!c.doorA&&!c.doorT&&!c.trunkA&&!c.trunkT)W.doorCars.delete(c);}
  if(ST.enter){const E=ST.enter;E.t+=dt;const c2=E.car,r0=K.rgt(c2),[f0x,f0z]=K.fwd(c2),sq=c2.M.two||c2.M.boat?[0,0,0]:seatOf(c2),side=r0,/* K.rgt is the car's LEFT (model +x) */dx=c2.x+side[0]*(c2.M.two?1.25:c2.M.Wd/2+.55)+f0x*sq[2]*.6,dz=c2.z+side[1]*(c2.M.two?1.25:c2.M.Wd/2+.55)+f0z*sq[2]*.6;/* the driver's door: the car's LEFT, beside the seat */
   if(E.jack&&!c2.cop){const k=Math.max(0,1-dt*3.5);c2.vx*=k;c2.vz*=k;c2.x+=c2.vx*dt;c2.z+=c2.vz*dt;c2.brakeLit=true;}
   player.x+=(dx-player.x)*Math.min(1,dt*9);player.z+=(dz-player.z)*Math.min(1,dt*9);P.turnTo(player,Math.atan2(c2.x-player.x,c2.z-player.z),dt*10);
   // THE DOOR + THE STRUGGLE (Dec 26, owner: "the doors need to open and you enter... Sometimes they struggle and you have to
   // tap to rip them out"): reach for the handle, the door swings open, a driver may hold on (tap fast: RIP THEM OUT, or
   // they shove the door into you and come out swinging), then you climb in and the door shuts behind you
   const hasDoor=!c2.M.two&&!c2.M.boat;if(hasDoor&&E.t>.2&&!c2.doorT){c2.doorT=1;W.doorCars.add(c2);SFX.door();}
   if(E.jack&&!E.pulled){if(E.t<.55){P.play(player,'interact',{speed:2.2});}
    else{if(!E.str&&!E.noStr){const d=ensureDriver(c2)||{};const pf=c2.cop||!hasDoor?0:.22+(d.temper??.4)*.5;if(rand()<pf){E.str={v:.12,left:4.2};say('They\'re holding on to the wheel! TAP TAP TAP to rip them out!',2.6);c2.say={text:LN.pick(['Get OFF me!','No! NO!','Help! HELP!','Let go of me!']),t:2};}else E.noStr=true;}
     if(player.anim!=='push')P.play(player,'push',{fade:.08,restart:true,speed:2.4});
     if(E.str){E.str.left-=dt;E.str.v=Math.max(0,E.str.v-dt*.3);cam.shake=Math.max(cam.shake||0,.03);
      if(E.str.v>=1){E.pulled=true;E.pt=E.t;pullDriver(c2);say('RIPPED OUT!',1.4);}
      else if(E.str.left<=0){ST.enter=null;c2.doorClose=.15;pullDriver(c2,{fight:true});knockPlayer(side[0]*4,side[1]*4);say('They shoved the door into you. Here they come!',2.4);player.rig.update(dt);stepWorld(dt);return;}}
     else{E.pulled=true;E.pt=E.t;pullDriver(c2);}}}
   const t0=E.jack?(E.pulled?E.pt+.35:99):(hasDoor?.5:.2),T=t0+(hasDoor?.55:.25);
   if(!E.jack&&E.t<t0)P.play(player,'interact',{speed:2});
   if(E.t>=t0&&hasDoor){const k=Math.min(1,(E.t-t0)/(T-t0)),sm=seatMatrix(c2);player.x=dx+(sm[12]-dx)*k*.75;player.z=dz+(sm[14]-dz)*k*.75;if(player.anim!=='sitDown')P.play(player,'sitDown',{fade:.1,restart:true,speed:1.8});}
   if(E.t>T){if(hasDoor)c2.doorClose=.35;if(life&&!c2.M.boat&&!c2.M.two&&!c2.mine&&!c2.looted){c2.looted=true;if(rand()<(E.jack?.3:.18))setTimeout(()=>life.gainLoot('In the glovebox'),700);}ST.mode='car';ST.car=c2;c2.driverPlayer=true;c2.brakeLit=false;if(!c2.cop&&!['bus','firetruck','ambulance','semi','swat'].includes(c2.kind)){store.lastCar={kind:c2.kind,paint:c2.paint.slice(0,3),mods:cleanMods(c2.mods),trunk:cleanTrunk(c2.trunk)};saveStore(store);}ST.enter=null;c2.vx*=.2;c2.vz*=.2;cam.dist=7;W.carName={text:c2.M.name,t:2.6};tune(ST.station??store.station,true);if(c2.kind==='cruiser'&&!c2.copOwned){c2.copOwned=true;crime(E.jack?Math.max(2,ST.wanted):1,null,null,{direct:true,why:'a stolen police car'});}}player.rig.update(dt);stepWorld(dt);return;}
  if(ST.mode==='foot')stepFoot(dt,sx,sy);else stepDrive(dt,sx,sy);
  // wading in Soak City's pools: the waves lift you, a splash going in
  if(ST.mode==='foot'&&!ST.air&&!W.inside){const S=KI.SC,inW=S.inside(player.x,player.z)&&player.y<0;if(inW&&player.x>S.WAVE.x0&&player.x<S.WAVE.x1)player.y+=S.waveAt(player.z,W.time);if(inW&&!ST.wet)SFX.splash();ST.wet=inW;}
  ST.nearAtm=null;if(ST.mode==='foot'&&!W.inside&&W.atms)for(const a of W.atms)if(Math.abs(a.x-player.x)<1.8&&Math.abs(a.z-player.z)<1.8){ST.nearAtm=a;break;}
  stepWorld(dt);crashFx(dt);brk.step(dt);autoSave(dt);festStep(dt);missionStep(dt);doors(dt);streetLife(dt);jobStep(dt);updateRoute(dt);sprayShops(dt);kiGate();vendorNear();if(acts)acts.step(dt);if(scenes)scenes.step(dt);if(enc)enc.stepPed(dt);if(eeg)eeg.step(dt);if(boats)boats.step(dt);if(skiR)skiR.step(dt);if(air)air.step(dt,W.time||0);if(river)river.step(dt,W.time||0);tipsStep();streetName(dt);radio.tick();ambience();
  if(!W.inside){const stN=PL.stateAt(player.x,player.z);if(W.stateNow&&stN!==W.stateNow){const st=PL.STATES.find(q=>q.id===stN);W.stateBan={text:st.name,col:st.col,t:3.2};}W.stateNow=stN;}
  // markers: start jobs / robberies
  for(const m of jobMarkers()){if(Math.hypot(m.x-player.x,m.z-player.z)>(ST.mode==='car'?7:2.6))continue;
   if(m.kind.startsWith('start:')&&!ST.mission){const id=m.kind.slice(6);if(id==='chili'&&ST.mode==='car'||id!=='chili'||true)startMission(id);}
   if(m.kind.startsWith('rob:')&&ST.mode==='foot'){const r=ROBS.find(q=>'rob:'+q.id===m.kind);if(!ST.weapon){if(ST.hint<=0){say(`Rob ${r.name}: you need a gun out (find one at Fountain Square).`,3);ST.hint=4;}}
    else{ST.rob=(ST.rob||0)+dt;if(ST.rob>.1&&!ST.robbing){ST.robbing=r;SFX.alarm();say(`"Take it, take it!" Hold still while they empty the register…`,3);}if(ST.rob>4){ST.rob=0;ST.robbing=null;ST.robbedT[r.id]=120;cash(250+Math.floor(rand()*5)*50,`from ${r.name}`);crime(2,null,null,{direct:true,why:'an armed robbery'});threats.push({x:r.x,z:r.z,r:30,k:1,t:2});}}}}
  if(ST.robbing&&Math.hypot(ST.robbing.x-player.x,ST.robbing.z-player.z)>3){ST.robbing=null;ST.rob=0;say('You ran off before they finished.',2);}
  // pickups
  for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];if(Math.hypot(p.x-player.x,p.z-player.z)>(ST.mode==='car'?2.6:p.r))continue;
   if(p.kind==='gun'){const first=!ST.own.has('pistol');giveWpn('pistol',p.drop?18:48);say(first?'PISTOL. Tap FIRE (or J) to shoot: it locks on for you. Tap the weapon to switch.':'+'+(p.drop?18:48)+' pistol ammo',first?3.5:1.6);SFX.pick();pickups.splice(i,1);if(!p.drop)setTimeout(()=>pickups.push({kind:'gun',x:p.x,z:p.z,r:p.r}),60000);}
   else if(p.kind==='armor'){if(ST.armor<100){ST.armor=100;saveW();SFX.pick();say('Body armor',1.5);pickups.splice(i,1);setTimeout(()=>pickups.push(p),90000);}}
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
 // a shop room dressed as the place you walked into (mw/bizSigns.js skinRoom; W.skin = its POI id / 'shop:<NAME>'): same
 // furniture where it blocks you, its own sign, colours, menu board and staff clothes. Built when you first walk in, the
 // last few kept.
 const skinned={},skinMesh=[];
 function menuFor(skin){if(skin.startsWith('shop:')){const t=Object.values(PL.SHOP_LISTS).flat().find(q=>q[0]===skin.slice(5));return t?ITEMS[PL.ROOM_TYPES[t[1]]]||[]:[];}const p=PL.POIS.find(q=>q.id===skin);return p&&p.menu&&PL.MENUS[p.menu]||[];}
 function roomOf(id,skin=(id===W.inside?W.skin:null)){const b=IN.ROOMS[id];if(!b||!skin)return b;const k=id+'#'+skin;return skinned[k]||(skinned[k]=BZ.skinRoom(b,skin,menuFor(skin)));}
 function meshOf(id){const sk=id===W.inside&&W.skin?W.skin:null,k=sk?id+'#'+sk:id;if(!roomMesh[k]){roomMesh[k]=RK.buildRoom(R,roomOf(id,sk),cityArt);
   if(sk){skinMesh.push(k);while(skinMesh.length>4){const old=skinMesh.shift();if(old===k)continue;const om=roomMesh[old];if(om)for(const q of [...om.meshes,...om.glow])if(q.m&&q.m.bufs)R.freeMesh(q.m);delete roomMesh[old];}}}return roomMesh[k];}
 const skinFor=key=>BIZDB.BIZ[key]||key.startsWith('shop:')?key:null;
 function doors(dt){ST.doorCD=(ST.doorCD||0)-dt;if(ST.mode!=='foot'||ST.enter||ST.down>0||ST.deadT>0||ST.doorCD>0)return;
  if(!W.inside){if(ST.noEnter){const q0=ST.noEnterDoor;if(IN.ENTRANCES.every(e=>{const d=entSpot(e.id);return !d||Math.hypot(player.x-d.x,player.z-d.z)>2.2;})&&(!q0||Math.hypot(player.x-q0.x,player.z-q0.z)>2.2)){ST.noEnter=false;ST.noEnterDoor=null;}else return;}
   // a shop door: walk into it (moving at the wall) to go in
   for(const q of W.shops){if(Math.abs(q.x-player.x)>1.6||Math.abs(q.z-player.z)>1.6)continue;const into=-((player.vx||0)*q.nx+(player.vz||0)*q.nz);if(into<.7)continue;if(ST.wanted>0){if(ST.hint<=0){say(q.name+': lose the cops first.',2.2);ST.hint=3;}return;}enterShop(q);return;}
   // the famous restaurants, hotels and apartments (places.js): walk in; an apartment you don't own shows FOR SALE
   ST.forSale=null;ST.garageAt=null;
   for(const q of W.pois){const v=q.venue;if(!v)continue;const d=Math.hypot(q.x-player.x,q.z-player.z);if(v.kind==='apt'&&d<6&&owns(v.id))ST.garageAt=q;if(d>2.4)continue;
    if(v.kind==='apt'&&!owns(v.id)){ST.forSale=v;continue;}if(d>1.6)continue;const into=-((player.vx||0)*q.nx+(player.vz||0)*q.nz);if(into<.7)continue;
    if(ST.wanted>0){if(ST.hint<=0){say(q.name+': lose the cops first.',2.2);ST.hint=3;}return;}enterVenue(q);return;}
   for(const e of IN.ENTRANCES){const d=entSpot(e.id);if(!d||Math.hypot(player.x-d.x,player.z-d.z)>=1.6)continue;
    if(ST.wanted>0){if(ST.hint<=0){say(roomOf(e.room).hud[0]+': lose the cops before you go in.',2.5);ST.hint=3;}return;}enterRoom(e.room,e.at,e.face);return;}return;}
  // a door, the stairs, the garage inside a house (Dec 24, owner: "garage and stairs are so close it just warps you"):
  // one only takes you once you've stepped away from every door box since you arrived (or stood still a second), so
  // coming up the stairs next to the garage door never drops you straight into the garage
  const r=roomOf(W.inside);if(!ST.linkArm){const nearL=IN.linkNear(r,player.x,player.z,.45);if(!nearL)ST.linkArm=true;else if((player.speed||0)<.2){ST.linkStill=(ST.linkStill||0)+dt;if(ST.linkStill>1)ST.linkArm=true;}}
  const L=ST.linkArm?IN.linkAt(r,player.x,player.z):null;
  if(L){if(L.to==='out'){leaveRoom(L.exit);return;}enterRoom(L.to,L.at,L.face,true);if(L.say)say(L.say,1.6);return;}
  // a bed, a closet, a fridge in this room (hotel room, motel, your apartment)
  {const near=k=>r[k]&&(()=>{const [x,z]=IN.toWorld(r,...r[k]);return Math.hypot(player.x-x,player.z-z)<1.9;})();ST.nearBed=near('bed');ST.nearCloset=near('closet');ST.nearFridge=near('fridge');}
  shopStep(dt);
  if(W.inside==='slowride'&&carlos){const n=Math.hypot(player.x-carlos.x,player.z-carlos.z);ST.nearCarlos=n<2.6;if(ST.nearCarlos&&!ST.carlosHi){ST.carlosHi=true;say('Carlos: '+CARLOS_LINES[Math.floor(rand()*CARLOS_LINES.length)],4);P.play(carlos,'talk');}if(!ST.nearCarlos&&ST.carlosHi&&n>4){ST.carlosHi=false;P.play(carlos,'idle');}}
  for(const f of folks[W.inside]||[]){const n=Math.hypot(player.x-f.x,player.z-f.z),L2=f.who==='partner'?HOME_LINES.map(t=>(store.who==='amber'?'Sean: ':'Amber: ')+t):FOLKS_LINES[f.who]||r.lines&&r.lines[f.who];if(n<2.4&&!f.hi){f.hi=true;if(L2)say(L2[Math.floor(rand()*L2.length)],4);if(!f.anim0){P.play(f,'talk');f.yaw=Math.atan2(player.x-f.x,player.z-f.z);}}
   if(n>4&&f.hi){f.hi=false;P.play(f,'idle');}}}
 // ---- WEATHER (Dec 24): clear, cloudy, rain, storm (lightning + thunder), fog; changes every few game hours on its own
 // (or pick one in the phone's settings). Rain: grey sky, shorter view, slick roads (less grip), fewer people out, the hiss.
 const WX={clear:{k:0,rain:0,fog:0},cloudy:{k:.45,rain:0,fog:.15},rain:{k:.8,rain:.75,fog:.4},storm:{k:1,rain:1,fog:.5},fog:{k:.7,rain:0,fog:1}};
 function stepWeather(dt){const w=W.wx||(W.wx={kind:'clear',k:0,rain:0,fog:0,next:240,flash:0,thunder:0});const set=store.set.weather;
  if(set&&set!=='auto')w.kind=set;else{w.next-=dt;if(w.next<=0){const r=rand();w.kind=r<.42?'clear':r<.66?'cloudy':r<.84?'rain':r<.92?'storm':'fog';w.next=240+rand()*420;}}
  const T=WX[w.kind]||WX.clear,e=Math.min(1,dt/12);w.k+=(T.k-w.k)*e;w.rain+=(T.rain-w.rain)*e;w.fog+=(T.fog-w.fog)*e;
  if(w.kind==='storm'&&w.k>.7&&!W.inside&&rand()<dt*.07){w.flash=.22;w.thunder=.6+rand()*1.8;}if(w.flash>0)w.flash-=dt;
  if(w.thunder>0){w.thunder-=dt;if(w.thunder<=0)SFX.thunder();}}
 function applyWeather(frame,day){const w=W.wx;if(!w||w.k<.01)return;const k=w.k,b=(1-day.night*.82)*(w.flash>0?2.2:1),grey=[.5*b,.53*b,.57*b],mix=(a,t)=>a&&a.map((v,i)=>v+(grey[i]-v)*t);
  frame.fog=mix(frame.fog,k*.85);frame.clear=frame.fog;frame.skyTop=mix(frame.skyTop,k*.9);frame.skyHor=mix(frame.skyHor,k*.8);if(frame.skyBot)frame.skyBot=mix(frame.skyBot,k*.7);frame.sky=mix(frame.sky,k*.5);
  frame.sunCol=frame.sunCol.map(v=>v*(1-.55*k));if(frame.sunGlow!=null)frame.sunGlow=typeof frame.sunGlow==='number'?frame.sunGlow*(1-k):frame.sunGlow;frame.shadowK=(frame.shadowK||0)*(1-.85*k);
  frame.fogFar=900-560*w.fog-240*w.rain;frame.fogNear=Math.max(20,130-100*Math.max(w.fog,w.rain));if(frame.stars)frame.stars*=1-k;}
 function drawRain(g,w,h,t){const W2=W.wx;if(!W2||W.inside||W2.rain<.04)return;const n=Math.round(140*W2.rain),L=h*.05;g.save();g.strokeStyle='rgba(200,215,235,.35)';g.lineWidth=1.2;g.beginPath();
  for(let i=0;i<n;i++){const x=((i*97.31+t*(380+i%7*20))%(w+60))-30,y=((i*53.7+t*(900+i%5*60))%(h+L))-L;g.moveTo(x,y);g.lineTo(x-L*.18,y+L);}g.stroke();
  if(W2.kind==='storm'||W2.rain>.6){g.fillStyle=`rgba(20,26,36,${.12*W2.rain})`;g.fillRect(0,0,w,h);}if(W2.flash>0){g.fillStyle=`rgba(235,240,255,${W2.flash*1.6})`;g.fillRect(0,0,w,h);}g.restore();}
 // ---- THE PHONE: map, a cab anywhere (fast travel), the mechanic (your last car brought to you), stats, settings, save
 const PHONE_APPS=[['map','🗺','MAP'],['taxi','🚕','CAB'],['wallet','💳','WALLET'],['races','🏁','RACES'],['mech','🔧','MECHANIC'],['stats','📊','STATS'],['pct','💯','100%'],['camera','📷','CAMERA'],['stories','📖','STORIES'],['set','⚙','SETTINGS'],['save','💾','SAVE']];
 function cabSpots(){const out=[{name:'Your place (downtown)',x:HOME.x,z:HOME.z}];const ih=entSpot('indyhome');if(ih)out.push({name:'Home (Indianapolis)',x:ih.x+ih.n[0]*3,z:ih.z+ih.n[1]*3});
  for(const q of W.pois)if(q.venue&&q.venue.kind==='apt'&&owns(q.venue.id))out.push({name:q.name,x:q.x+q.nx*1.5,z:q.z+q.nz*1.5});
  out.push({name:'Fountain Square',x:MARK.square[0],z:MARK.square[1]},{name:'Kings Island',x:0,z:KI.GZ+12},{name:'Downtown Indianapolis',x:-4142,z:-2100},{name:'Chicago · the Loop',x:-7842,z:-10290});
  if(ST.wp)out.push({name:'Your waypoint',x:ST.wp.x,z:ST.wp.z});
  return out.map(d=>({...d,price:Math.round(8+Math.hypot(d.x-player.x,d.z-player.z)/60)}));}
 function phoneTap(id){const P2=W.phone;if(!P2)return;SFX.pick();
  if(id==='close'){W.phone=null;return;}if(id==='back'){P2.screen='home';return;}
  if(P2.screen==='home'){if(id==='map'){W.phone=null;openMap();return;}if(id==='camera'){if(ST.mode==='car'&&Math.hypot(ST.car.vx,ST.car.vz)>2){say('Stop the car first.',1.8);return;}W.phone=null;W.photo={dist:Math.max(3,cam.dist),flash:0};cam.userT=1e9;return;}if(id==='save'){if(ST.wanted>0||W.inside||ST.mode!=='foot'){say('Save on foot, outside, with no cops after you.',2.4);return;}store.save={x:player.x,z:player.z,yaw:player.yaw,hour:W.hour};store.money=ST.money;saveStore(store);saveW();big('GAME SAVED','#2fbf5a',1.8);W.phone=null;return;}
   P2.screen=id;return;}
  if(P2.screen==='taxi'){const d=cabSpots()[+id];if(!d)return;cabRide(d);return;}
  if(P2.screen==='wallet'){const kinds=id==='atm'?['bank']:id==='pawn'?['pawn','guns']:id==='gym'?['gym']:id==='clothes'?['clothes']:null;if(kinds){let best=null,bd=1e9;for(const q of W.pois)if(kinds.includes(q.kind)){const d=Math.hypot(q.x-player.x,q.z-player.z);if(d<bd){bd=d;best=q;}}
    if(id==='atm'&&W.atms)for(const a of W.atms){const d=Math.hypot(a.x-player.x,a.z-player.z);if(d<bd){bd=d;best={x:a.x,z:a.z,name:a.name};}}if(best){setWaypoint(best.x,best.z,best.name);W.phone=null;say(`Route set: ${best.name} · ${fmtDist(bd)}`,2.2);}}return;}
  if(P2.screen==='stories'){if(id==='near'&&enc){const L2=enc.starts();let best=null,bd=1e9;for(const q of L2){const d=Math.hypot(q.x-player.x,q.z-player.z);if(d<bd){bd=d;best=q;}}
    if(best){setWaypoint(best.x,best.z,best.name);W.phone=null;say(`Route set: ${best.name} · ${fmtDist(bd)}`,2.4);}else say('Nobody is waiting right now. Some strangers only come out at certain hours.',3);}return;}
  if(P2.screen==='races'){const r=acts.races[+id];if(r){setWaypoint(r.start[0],r.start[1],r.name);W.phone=null;say(`Route set: ${r.name}. Stop at the start ${r.boat?'in a boat':'in a car'}.`,2.6);}return;}
  if(P2.screen==='mech'){const lc=store.lastCar;if(!lc){say('Drive a car first: the mechanic brings back the last one you drove.',2.6);return;}if(ST.money<50){say('The mechanic wants $50.',2);return;}if(ST.mode!=='foot'||W.inside){say('Call from the street, on foot.',2);return;}
   // the nearest street (within 60 m): parked at the curb on your side, nose the way that side's traffic goes
   const q=RT.nearestRoad(city,player.x,player.z);if(!q||q.d>60||q.seg.hwy){say('No street around here for a delivery.',2);return;}
   const A=city.nodes[q.seg.a],B=city.nodes[q.seg.b],L=Math.hypot(B.x-A.x,B.z-A.z)||1,ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,side=Math.sign((player.x-q.x)*-uz+(player.z-q.z)*ux)||1,off=CITY.ROAD/2-1.3;
   const x=q.x+(-uz)*off*side,z=q.z+ux*off*side,fy=side>0?Math.atan2(-ux,-uz):Math.atan2(ux,uz);
   const c2=K.makeCar(lc.kind,x,z,fy,lc.paint);applyMods(c2,lc.mods);c2.trunk=cleanTrunk(lc.trunk);c2.parked=true;c2.keep=true;c2.mine=true;traffic.parked.push(c2);W.myCar=c2;cash(-50,'');W.phone=null;say(`Your ${c2.M.name} is parked on the street right here. -$50`,2.8);SFX.door();return;}
  if(P2.screen==='set'||P2.screen==='set2'){const [k,v]=id.split('=');if(id==='unstuck'){unstick();return;}if(id==='more'){P2.screen='set2';return;}if(k==='traffic'||k==='people')store.set[k]=+v;else if(k==='film'||k==='mph'||k==='light')store.set[k]=v==='1';else if(k==='weather'){store.set.weather=v;if(v!=='auto'&&W.wx)W.wx.kind=v;}saveStore(store);return;}}
 function drawPhone(g,w,h){const P2=W.phone;if(!P2)return;const pw=Math.min(300,w-24),ph=Math.min(480,h-90),px=(w-pw)/2,py=h-ph-14;
  g.fillStyle='#000c';g.fillRect(0,0,w,h);g.fillStyle='#0d0f14';roundRect(g,px-6,py-6,pw+12,ph+12,26);g.fill();g.fillStyle='#1b2533';roundRect(g,px,py,pw,ph,20);g.fill();
  g.textAlign='center';g.fillStyle='#fff';g.font='bold 13px sans-serif';g.fillText(LT.clock(W.hour)+'  ·  '+(W.wx?W.wx.kind.toUpperCase():'CLEAR'),px+pw/2,py+22);
  const btn=(id,x,y,bw,bh,label,col,sub)=>{g.fillStyle=col||'#2a3a4f';roundRect(g,x,y,bw,bh,12);g.fill();g.fillStyle='#fff';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText(label,x+bw/2,y+(sub?bh/2-2:bh/2+5));if(sub){g.font='11px sans-serif';g.fillStyle='#b8c8dc';g.fillText(sub,x+bw/2,y+bh/2+13);}btnRects.push({id:'ph:'+id,x:x+bw/2,y:y+bh/2,w:bw,h:bh,r:0});};
  btn('close',px+pw-44,py+8,36,26,'✕','#5a2a2a');if(P2.screen!=='home')btn('back',px+8,py+8,36,26,'‹','#2a3a4f');
  const x0=px+14,cw=pw-28;let y=py+44;
  if(P2.screen==='home'){const tw=(cw-12)/2,th=Math.min(80,(ph-70)/Math.ceil(PHONE_APPS.length/2)-12);PHONE_APPS.forEach(([id,ic,lb],i)=>{const tx=x0+(i%2)*(tw+12),ty=y+Math.floor(i/2)*(th+12);g.fillStyle='#2a3a4f';roundRect(g,tx,ty,tw,th,16);g.fill();g.font=`${Math.round(th*.38)}px sans-serif`;g.fillStyle='#fff';g.fillText(ic,tx+tw/2,ty+th*.52);g.font='bold 12px sans-serif';g.fillText(lb,tx+tw/2,ty+th-10);btnRects.push({id:'ph:'+id,x:tx+tw/2,y:ty+th/2,w:tw,h:th,r:0});});return;}
  const title={taxi:'CALL A CAB',mech:'MECHANIC',stats:'STATS',set:'SETTINGS',set2:'MORE SETTINGS',pct:'100% CHECKLIST',wallet:'WALLET',races:'RACES',stories:'STORIES'}[P2.screen];g.font='bold 16px sans-serif';g.fillStyle='#ffd23a';g.fillText(title,px+pw/2,y+4);y+=18;
  if(P2.screen==='taxi'){const L2=cabSpots(),rh=Math.min(44,(ph-90)/L2.length-6);L2.forEach((d,i)=>btn(String(i),x0,y+i*(rh+6),cw,rh,d.name,ST.money>=d.price?'#24402e':'#402424',`$${d.price} · ${fmtDist(Math.hypot(d.x-player.x,d.z-player.z))}`));return;}
  if(P2.screen==='wallet'){const lv=(store.loot||[]).reduce((a,k)=>a+((LF.LOOT.find(l=>l[0]===k)||[0,0,0])[2]),0),sk=store.skills||{},lines=[['Cash',fmt$(ST.money)],['Bank',fmt$(store.bank||0)],['Loot to pawn',`${(store.loot||[]).length} · ~${fmt$(Math.round(lv*.7))}`],['Strength',`${sk.str|0} / 100`],['Stamina',`${sk.sta|0} / 100`],['Outfits',`${(store.closet||[]).length} / 12`],['Gym',store.props.includes('gym')?'member':'day passes'],['Properties',store.props.filter(p=>p!=='gym').length]];
   g.font='14px sans-serif';lines.forEach(([a,b],i)=>{const yy=y+20+i*25;g.textAlign='left';g.fillStyle='#b8c8dc';g.fillText(a,x0+4,yy);g.textAlign='right';g.fillStyle='#fff';g.fillText(String(b),x0+cw-4,yy);});g.textAlign='center';
   const by2=y+28+lines.length*25,bw2=(cw-8)/2;btn('atm',x0,by2,bw2,40,'NEAREST ATM','#24402e');btn('pawn',x0+bw2+8,by2,bw2,40,'NEAREST PAWN','#40382a');btn('gym',x0,by2+46,bw2,40,'NEAREST GYM','#2a402a');btn('clothes',x0+bw2+8,by2+46,bw2,40,'CLOTHES','#402a3a');return;}
  if(P2.screen==='races'){const RC=acts.races,rh=Math.min(46,(ph-90)/RC.length-6);RC.forEach((r,i)=>{const b=store.best[r.id];btn(String(i),x0,y+i*(rh+6),cw,rh,`${r.boat?'⚓ ':''}${r.name}`,r.boat?'#24364a':'#2a3a2a',`${r.city} · ${fmtDist(Math.hypot(r.start[0]-player.x,r.start[1]-player.z))}${b?' · best '+acts.fmtT(b):''}`);});return;}
  // STORIES (Dec 26): the strangers you've met (part n of m) and every rumor they told you: seeds for the main story
  if(P2.screen==='stories'&&enc){const S3=enc.stories();g.font='12px sans-serif';g.fillStyle='#b8c8dc';g.fillText(`Strangers: ${S3.doneN} of ${S3.total} parts done`,px+pw/2,y+18);btn('near',x0,y+28,cw,36,'FIND A STRANGER ( ? )','#4a3d10','route to the nearest one waiting');
   let yy=y+80;g.textAlign='left';for(const m of S3.met){if(yy>py+ph-20)break;g.font='bold 12px sans-serif';g.fillStyle='#ffd23a';g.fillText(m.name,x0+4,yy);g.textAlign='right';g.fillStyle=m.done>=m.of?'#7dff5a':'#fff';g.fillText(m.done>=m.of?'story done':`part ${m.done+1} of ${m.of}`,x0+cw-4,yy);g.textAlign='left';yy+=18;}
   if(S3.rumors.length){yy+=6;g.font='bold 12px sans-serif';g.fillStyle='#9fd0ff';g.fillText('WHAT PEOPLE ARE SAYING',x0+4,yy);yy+=16;g.font='11px sans-serif';
    for(const r of S3.rumors){const L3=wrap(g,`${r.who}: ${r.text}`,cw-10);if(yy+L3.length*14>py+ph-8)break;g.fillStyle='#dfe8f2';L3.forEach(l=>{g.fillText(l,x0+6,yy);yy+=14;});yy+=6;}}
   else if(!S3.met.length){g.font='12px sans-serif';g.fillStyle='#dfe8f2';wrap(g,'Look for the yellow ? on the map: people around town with a story. Help them and they tell you things.',cw-10).forEach(l=>{g.fillText(l,x0+6,yy);yy+=16;});}
   g.textAlign='center';return;}
  if(P2.screen==='mech'){const lc=store.lastCar;g.font='13px sans-serif';g.fillStyle='#dfe8f2';g.fillText(lc?`Your last car: ${(K.MODELS[lc.kind]||{}).name||lc.kind}`:'No car on file yet.',px+pw/2,y+24);btn('bring',x0,y+44,cw,52,'BRING IT TO ME','#24402e','$50 · parked on the nearest street');return;}
  if(P2.screen==='stats'){const S2=store.stats,lines=[['Cash',fmt$(ST.money)],['Miles driven',S2.miles.toFixed(1)],['Cab fares done',S2.fares],['Traffic tickets',S2.tickets],['Meals out',S2.meals],['Nights slept',S2.nights],['Rides at Kings Island',S2.rides],['Properties',store.props.length],['Missions done',ST.doneM.size]];
   g.font='14px sans-serif';lines.forEach(([a,b],i)=>{const yy=y+22+i*28;g.textAlign='left';g.fillStyle='#b8c8dc';g.fillText(a,x0+4,yy);g.textAlign='right';g.fillStyle='#fff';g.fillText(String(b),x0+cw-4,yy);});g.textAlign='center';return;}
  if(P2.screen==='pct'){const C2=acts.checklist();g.font='bold 30px sans-serif';g.fillStyle='#7dff5a';g.fillText(C2.pct.toFixed(1)+'%',px+pw/2,y+34);g.font='13px sans-serif';const RC=acts.races,rh=Math.max(17,Math.min(27,(ph-130)/(C2.rows.length+RC.length*.6)));
   C2.rows.forEach(([a,b,n],i)=>{const yy=y+60+i*rh;g.textAlign='left';g.fillStyle='#b8c8dc';g.fillText(a,x0+4,yy);g.textAlign='right';g.fillStyle=b>=n?'#7dff5a':'#fff';g.fillText(`${Math.min(b,n)} / ${n}`,x0+cw-4,yy);});
   g.textAlign='left';g.font='11px sans-serif';g.fillStyle='#8aa';RC.forEach((r,i)=>{const yy=y+60+C2.rows.length*rh+6+i*rh*.6;if(yy>py+ph-8)return;const b=store.best[r.id];g.fillText(`${r.name}: ${b?acts.fmtT(b):'—'}${store.medals[r.id]!=null?' · '+['gold','silver','bronze'][store.medals[r.id]]:''}`,x0+4,yy);});g.textAlign='center';return;}
  if(P2.screen==='set'){const row=(lab,key,opts,yy)=>{g.textAlign='left';g.font='bold 13px sans-serif';g.fillStyle='#dfe8f2';g.fillText(lab,x0+2,yy);const bw=(cw-(opts.length-1)*6)/opts.length;
    opts.forEach(([lb,v],i)=>{const on=String(store.set[key])===String(v);btn(key+'='+v,x0+i*(bw+6),yy+8,bw,34,lb,on?'#2f6a9e':'#2a3a4f');});};
   row('TRAFFIC','traffic',[['LOW',.6],['NORMAL',1],['HIGH',1.4]],y+24);row('PEOPLE','people',[['LOW',.6],['NORMAL',1],['HIGH',1.4]],y+96);
   row('WEATHER','weather',[['AUTO','auto'],['SUN','clear'],['RAIN','rain'],['STORM','storm'],['FOG','fog']],y+168);
    {const r2=(lb,key,yy)=>{g.fillStyle='#9fb3c8';g.font='bold 12px sans-serif';g.textAlign='left';g.fillText(lb,x0,yy);const bw=(cw-6)/2;[['ON','1',true],['OFF','0',false]].forEach(([t,v,b],i)=>{const on=(store.set[key]!==false)===b;btn(key+'='+v,x0+i*(bw+6),yy+8,bw,30,t,on?'#2f6a9e':'#2a3a4f');});};btn('more',x0+cw-86,y-30,86,24,'MORE ›','#2a3a4f');}return;}
  if(P2.screen==='set2'){const r2=(lb,key,yy)=>{g.fillStyle='#dfe8f2';g.font='bold 13px sans-serif';g.textAlign='left';g.fillText(lb,x0+2,yy);const bw=(cw-6)/2;[['ON','1',true],['OFF','0',false]].forEach(([t2,v,b],i)=>{const on=(store.set[key]!==false)===b;btn(key+'='+v,x0+i*(bw+6),yy+8,bw,32,t2,on?'#2f6a9e':'#2a3a4f');});};
   r2('FILM LOOK (tone mapping, glints, wet streets)','film',y+20);r2('SPEED IN MPH (off = km/h)','mph',y+76);r2('LIGHT GRAPHICS (from the next start)','light',y+132);btn('unstuck',x0,y+188,cw,34,'STUCK? PUT ME ON THE NEAREST ROAD','#6a3a24');return;}}
 // ---- KINGS ISLAND: the day pass at the turnstiles, boarding a ride, the ride itself (mw/kingsIsland.js)
 function kiGate(){if(ST.mode!=='foot'||W.inside||!player){W.kiZ=null;return;}const z=player.z,x=player.x,wz=W.kiZ;W.kiZ=z;if(wz==null||Math.abs(x)>15)return;
  if(wz>KI.GZ-.1&&z<=KI.GZ-.1&&!ST.kiTicket){if(ST.money>=70){cash(-70,'');ST.kiTicket=true;SFX.cash();big('KINGS ISLAND','#ffd23a',2.6);say('Day pass: every ride included. Walk up to a station and hop on.',4);}
   else{player.z=KI.GZ+1.4;W.kiZ=player.z;say('A Kings Island day pass is $70.',2.4);}}}
 function rideNear(){return kiRideNear()||(eeg?eeg.rideNear():null);}
 function kiRideNear(){if(ST.mode!=='foot'||W.inside||!player||!kiR||!KI.insideFence(player.x,player.z))return null;let best=null,bd=3.2;for(const r of KI.RIDES){const d=Math.hypot(r.x-player.x,r.z-player.z);if(d<bd){bd=d;best=r;}}return best;}
 function startRide(r){if(!r)return;if(r.at&&eeg){eeg.startRide(r);return;}if(!ST.kiTicket){say('Get a day pass at the front gate first.',2.2);return;}if(ST.wanted>0){say('Lose the cops first.',2);return;}
  W.rideFrom={x:player.x,z:player.z,yaw:player.yaw};ST.lock=null;ST.mode='ride';SFX.door();
  if(r.kind==='coaster'){const tr=kiR.trains.find(q=>q.c.id===r.id);tr.s=0;tr.dwell=2.2;tr.v=0;W.ride={kind:'coaster',r,tr,lap:tr.laps,t:0,peak:0,said:{}};say(`${r.name}: keep your hands inside the car.`,2.4);}
  else if(r.kind==='tower'){W.ride={kind:'tower',r,y:2,t:0,a:Math.PI*.5};say('The elevator to the top: 96 m up.',2.4);}
  else if(r.kind==='slide'){const sl=KI.SC.SLIDES.find(q=>q.id===r.id);W.ride={kind:'slide',r,sl,s:0,v:0,t:0,peak:0,said:{}};W.rideFrom={x:sl.exit[0],z:sl.exit[1],yaw:sl.exit[2]};say(`${r.name}: up the tower, into the raft… hang on.`,2.4);}
  else if(r.kind==='river'){W.ride={kind:'river',r,s:0,t:0};say('Splash River: grab a tube and float. EXIT whenever you like.',2.8);}
  else{kiR.drop.phase='load';kiR.drop.t=2;kiR.drop.y=2;W.ride={kind:'drop',r,t:0};say('Drop Tower: up 315 feet, then straight down.',2.6);}}
 function endRide(){const R0=W.ride;W.ride=null;ST.mode='foot';cam.over=null;cam.up=null;W.windK=0;const f=R0.exit||W.rideFrom||R0.r;player.x=f.x;player.z=f.z;player.y=.15;player.yaw=f.yaw||0;cam.yaw=player.yaw;cam.tx=player.x;cam.tz=player.z;cam.cd=null;
  store.stats.rides++;saveStore(store);if(R0.kind==='coaster')say(`${R0.r.name}: top speed ${Math.round(R0.peak*2.237)} mph. Again?`,3);}
 function stepRide(dt){if(eeg&&eeg.stepRide(dt))return;const Rd=W.ride;Rd.t+=dt;player.rig.update(dt);
  if(Rd.kind==='coaster'){const tr=Rd.tr,c=tr.c;Rd.peak=Math.max(Rd.peak,tr.v);W.windK=Math.min(1,tr.v/30);
   const F=KI.frameAt(c.T,tr.s%c.T.L);Rd.h=F.y;Rd.v=tr.v;
   if(tr.lift&&Rd.t%0.3<dt)SFX.pick();// the chain dog clicking up the lift
   if(tr.v>18&&!Rd.said.drop){Rd.said.drop=true;SFX.scream();fxText(['WHOOOO!','AAAAAH!','HANDS UP!'][Math.floor(rand()*3)]);}
   if(tr.splash>.8&&!Rd.said.splash){Rd.said.splash=true;fxText('SPLASH!');}
   if(tr.laps>Rd.lap)endRide();return;}
  // Soak City: a raft down a slide (the speeds come from the slide's own drop), a tube round the lazy river
  if(Rd.kind==='slide'){const sl=Rd.sl,T=sl.T;if(Rd.t<1.2){Rd.v=0;Rd.h=T.Y[0];return;}const i=Math.min(T.N,Math.floor(Rd.s/T.ds));Rd.v=sl.V[i];Rd.peak=Math.max(Rd.peak,Rd.v);Rd.s+=Rd.v*dt;Rd.h=KI.SC.frame(T,Rd.s).y;W.windK=Math.min(1,Rd.v/16);
   if(Rd.v>9&&!Rd.said.fast){Rd.said.fast=true;SFX.scream();fxText(['WHOOOO!','WHEEE!','AAAAH!'][Math.floor(rand()*3)]);}
   if(sl.id==='monsoon'&&KI.SC.frame(T,Rd.s).x<KI.SC.FUNNEL.x1-2&&!Rd.said.funnel){Rd.said.funnel=true;fxText('THE FUNNEL!');}
   if(Rd.s>=T.L-.5){Rd.s=T.L-.5;Rd.v=0;if(!Rd.said.splash){Rd.said.splash=true;fxText('SPLASH!');SFX.splash();Rd.end=Rd.t+1.3;}if(Rd.t>Rd.end)endRide();}return;}
  if(Rd.kind==='river'){const S=KI.SC,T=S.RIVER_T;if(Rd.done){endRide();return;}Rd.s=(Rd.s+S.RIVER.v*dt)%T.L;const F=S.frame(T,Rd.s);Rd.F=F;Rd.v=S.RIVER.v;
   player.x=F.x;player.z=F.z;player.y=S.WATER_Y-.3+Math.sin(Rd.t*1.7)*.04;player.yaw=Math.atan2(F.fx,F.fz);P.play(player,'sit',{fade:.3});
   const out=((F.x-S.RIVER.cx)*F.rx+(F.z-S.RIVER.cz)*F.rz)>0?1:-1;Rd.exit={x:F.x+F.rx*out*(S.RIVER.w/2+1.4),z:F.z+F.rz*out*(S.RIVER.w/2+1.4),yaw:player.yaw};return;}
  if(Rd.kind==='tower'){if(Rd.done){Rd.y-=6*dt;if(Rd.y<=2)endRide();return;}if(Rd.y<84)Rd.y+=4.5*dt;else Rd.a+=dt*.18;if(Rd.t>40)Rd.done=true;return;}
  if(Rd.kind==='drop'){const d=kiR.drop;Rd.v=d.v;Rd.h=d.y;W.windK=d.phase==='fall'?Math.min(1,d.v/25):0;if(d.phase==='fall'&&!Rd.said){Rd.said=true;SFX.scream();fxText('AAAAAAH!');}if(Rd.done)endRide();}}
 function fxText(t){W.rideText={text:t,t:1.6};}
 // the camera on a ride: the front seat of the train (or the cage of the drop tower / the Eiffel Tower's deck)
 function rideCam(dt){if(eeg&&eeg.rideCam(dt))return;const Rd=W.ride;cam.fov+=(1.2-cam.fov)*Math.min(1,dt*3);
  // the front seat: your eyes (over the seat on a sit-down train, hanging under the rail on the Banshee), looking down the
  // track; the view rolls with the track through banked turns, loops and rolls (cam.up), the near plane comes in close
  if(Rd.kind==='coaster'){const tr=Rd.tr,c=tr.c,F=KI.frameAt(c.T,tr.s%c.T.L),G=KI.frameAt(c.T,(tr.s+8)%c.T.L),o=c.invert?-.95:1.32,og=c.invert?-.95:1.0;
   cam.x=F.x+F.ux*o+F.fx*.35;cam.y=F.y+F.uy*o+F.fy*.35;cam.z=F.z+F.uz*o+F.fz*.35;cam.tx=G.x+G.ux*og;cam.ty=G.y+G.uy*og;cam.tz=G.z+G.uz*og;
   const up=[F.ux,F.uy,F.uz];cam.up=cam.up?cam.up.map((v,k)=>v+(up[k]-v)*Math.min(1,dt*10)):up;return;}
  if(Rd.kind==='slide'){const T=Rd.sl.T,F=KI.SC.frame(T,Rd.s),G=KI.SC.frame(T,Rd.s+7);cam.x=F.x+F.ux*1.3-F.fx*.5;cam.y=F.y+F.uy*1.3;cam.z=F.z+F.uz*1.3-F.fz*.5;cam.tx=G.x+G.ux*.5;cam.ty=G.y+G.uy*.5;cam.tz=G.z+G.uz*.5;return;}
  if(Rd.kind==='river'){const F=Rd.F||KI.SC.frame(KI.SC.RIVER_T,Rd.s),bx=F.x-F.fx*4.6,bz=F.z-F.fz*4.6,k=Math.min(1,dt*2.5);cam.x+=(bx-cam.x)*k;cam.z+=(bz-cam.z)*k;cam.y+=(2.3-cam.y)*k;cam.tx=F.x+F.fx*3;cam.ty=.5;cam.tz=F.z+F.fz*3;return;}
  if(Rd.kind==='tower'){const T=KI.TOWER,a=Rd.a,dx=Math.cos(a),dz=-Math.sin(a);cam.x=T.x+dx*3.2;cam.y=Rd.y+1.6;cam.z=T.z+dz*3.2;cam.tx=cam.x+dx*20;cam.ty=cam.y-5;cam.tz=cam.z+dz*20;return;}
  {const D=KI.DROP,d=kiR.drop,ax=160,az=70,l=Math.hypot(ax,az),dx=ax/l,dz=az/l;cam.x=D.x+dx*3.2;cam.y=d.y+1.3;cam.z=D.z+dz*3.2;const down=d.phase==='fall'||d.phase==='brake'?.9:.3;cam.tx=cam.x+dx*10;cam.ty=cam.y-10*down;cam.tz=cam.z+dz*10;}}
 function enterVenue(q){const v=q.venue;if(v.cover&&!ST.paidCover?.[q.id]){if(ST.money<v.cover){say(`Bouncer: Cover is $${v.cover}. Come back with cash.`,2.4);ST.doorCD=2;return;}cash(-v.cover,'');(ST.paidCover||(ST.paidCover={}))[q.id]=true;say(`Cover charge -$${v.cover}`,1.6);}W.door=q;if(v.kind==='conv'){ST.conv=PL.CONVENTIONS[Math.floor(rand()*PL.CONVENTIONS.length)];IN.setConvention(ST.conv);const om=roomMesh.convention;if(om){for(const q of [...om.meshes,...om.glow])if(q.m&&q.m.bufs)R.freeMesh(q.m);delete roomMesh.convention;}ST.convT=1.8;setTimeout(()=>say('This weekend: '+ST.conv[0],3),900);}if(!q.clerk){const g2=deal&&deal();q.clerk=g2?g2.id:null;const g3=deal&&deal();q.regular=g3?g3.id:null;}q.skin=skinFor(q.id);delete folks[v.room];enterRoom(v.room,null,null,false,q);
  const hello={food:['Welcome in! What can I get you?','Hi! Order at the counter.','Grab a seat, hon.'],hotel:['Welcome! Checking in?','Good evening. Do you have a reservation?'],apt:['Home sweet home.'],
   show:['The box office is straight ahead.','Tonight\'s concert starts soon.'],station:['Tickets at the window.','The Cardinal is boarding soon.'],bank:['Next in line, please.','Welcome. How can we help you today?'],pawn:['Whatcha got for me?','Everything\'s negotiable.'],
   casino:['Good luck tonight!','The tables are hot.'],club:['DJ\'s on till close.','Bar\'s to the left.'],cabaret:['Two drink minimum. Keep your hands to yourself.','Be cool and tip the dancers.'],gym:['Day pass or membership?','Leg day? Every day is leg day.'],clothes:['Let me know if you need a size.','Fitting rooms are in the back.'],air:['Check-in is to the left. Security\'s straight ahead.','Welcome! Have your ID ready.'],bus:['Tickets at the window. Buses leave on the hour, more or less.','Next window, please.'],grocery:['Carts are by the door.','Welcome! Deli\'s in the back.'],dispensary:['ID, please. 21 and over. ...Okay, you\'re good. Welcome in!','First time? Our budtender can help you out.']}[v.kind];if(hello)say(q.name+': '+hello[Math.floor(rand()*hello.length)],2.6);
  if(v.kind==='club'||v.kind==='cabaret'){const bi=RD.STATIONS.findIndex(st=>v.kind==='club'?/WAREHOUSE/.test(st.name):/LATE NIGHT/.test(st.name));if(bi>=0&&radio.tune(bi))ST.liveIn=W.inside;}}
 const owns=id=>store.props.includes(id);
 function buyApt(){const v=ST.forSale;if(!v)return;if(ST.money<v.price){say(`${v.name}: $${v.price.toLocaleString()} to buy. Come back with the cash.`,2.6);return;}
  cash(-v.price,'');store.props.push(v.id);saveStore(store);SFX.pass();big('PROPERTY BOUGHT','#2fbf5a',2.4);say(`${v.name} is yours. Sleep there to save, change clothes, raid the fridge; the garage keeps a car.`,4.5);ST.forSale=null;}
 // the garage: drive up to an apartment you own and park a car in it; on foot, take it back out
 function storeCar(){const q=ST.garageAt;if(!q||ST.mode!=='car'||!ST.car)return;const c2=ST.car;if(c2.cop||c2.burnt){say('The garage won\'t take that one.',2);return;}
  store.garage[q.id]={kind:c2.kind,paint:c2.paint.slice(0,3),mods:cleanMods(c2.mods),trunk:cleanTrunk(c2.trunk)};saveStore(store);leaveCar(true);const i=traffic.cars.indexOf(c2);if(i>=0)traffic.cars.splice(i,1);const j=traffic.parked.indexOf(c2);if(j>=0)traffic.parked.splice(j,1);c2.gone=true;
  SFX.door();say(`Stored in the ${q.name} garage.`,2.2);}
 function takeCar(){const q=ST.garageAt;const g0=q&&store.garage[q.id];if(!g0)return;let px=q.x,pz=q.z;for(let k=0;k<30;k++){px+=q.nx*.5;pz+=q.nz*.5;if(CITY.surfaceAt(city,px,pz)==='road'){px+=q.nx*1.6;pz+=q.nz*1.6;break;}}
  const c2=K.makeCar(g0.kind,px,pz,Math.atan2(-q.nz,q.nx),g0.paint);applyMods(c2,g0.mods);c2.trunk=cleanTrunk(g0.trunk);c2.parked=true;c2.keep=true;c2.mine=true;traffic.parked.push(c2);delete store.garage[q.id];saveStore(store);W.myCar=c2;SFX.door();say('Your car is out front.',2);}
 // sleeping: a hotel room you've paid for, the motel ($45 at the bed), your own apartment (free); morning comes, the game saves
 function sleep(){const r=roomOf(W.inside),q=W.door;if(!r||!r.bed||!q)return;const v=q.venue;
  if(W.inside==='motel-room'&&ST.paidNight!==q.id){if(ST.money<45){say('Night clerk: "It\'s $45 a night, pay up front."',2);return;}cash(-45,'');ST.paidNight=q.id;}
  if(W.inside==='hotel-room'&&ST.paidNight!==q.id){say('Pay for the room at the front desk first.',2);return;}
  W.fade={t:2.6,max:2.6};ST.hp=100;ST.drunk=0;const h=W.hour;W.hour=(h>=18||h<6)?8:(h+6)%24;ST.paidNight=null;store.stats.nights++;
  store.save={x:q.x+q.nx*1.2,z:q.z+q.nz*1.2,yaw:Math.atan2(q.nx,q.nz),hour:W.hour};store.money=ST.money;saveStore(store);saveW();
  const intr=life?life.onSleep():'';setTimeout(()=>{big('GAME SAVED','#2fbf5a',2);say(`${LT.clock(W.hour)}. Rested at ${v?v.name:q.name}.${intr}`,3.2);},1300);}
 // ---- the trains (Amtrak's Cardinal: Cincinnati's Union Terminal, Indianapolis and Chicago Union Stations), Music Hall's
 // concerts, the Museum Center: a ticket = a fade, the clock moves on, you come out somewhere else / better off
 // ---- planes + buses (round 8): a ticket = a fade, the clock moves on, you walk out of the other terminal / station.
 // No guns through the airport (TSA): leave them in your trunk. Greyhound: slower, cheaper, nobody checks.
 const armedNow=()=>['pistol','shotgun','smg','bat'].some(k=>ST.own.has(k));
 function travelTo(id,price,hours,line,arrive){const q=W.pois.find(p=>p.id===id);if(!q){say('That route isn\'t running today.',2);return;}if(ST.wanted>0){say('Not while the police are looking for you.',2.4);return;}
  cash(-price,'');SFX.cash();W.fade={t:3.6,max:3.6};SFX.door();say(line,2.4);ST.busy=2;const was=W.inside;
  setTimeout(()=>{if(W.inside!==was)return;W.hour=(W.hour+hours)%24;W.door=q;leaveRoom();big(arrive,'#9ad0ff',2.4);say(`${hours} hours later: ${q.name}.`,3.2);saveStore(store);},1700);}
 function flyTo(ap,price){if(armedNow()){say('TSA: "You can\'t fly with weapons. Leave them in your trunk and come back."',3.4);return;}const v=W.door&&W.door.venue,from=v&&v.ap;const row=(TRV.FLIGHTS[from]||[]).find(f=>f[0]===ap);
  store.stats.flights=(store.stats.flights||0)+1;travelTo(ap+'-term',price,row?row[2]:1.4,'Now boarding. Seat belts on, phones on airplane mode…',{cvg:'CINCINNATI / NKY',ind:'INDIANAPOLIS',gyy:'GARY / CHICAGO'}[ap]||'ARRIVED');}
 function busTo(city,price){const v=W.door&&W.door.venue,row=(TRV.BUSES[v&&v.city]||[]).find(f=>f[0]===city);store.stats.buses=(store.stats.buses||0)+1;
  travelTo(city+'-bus',price,row?row[2]:3,'The Greyhound pulls out. Somebody behind you is eating a tuna sandwich…',{cin:'CINCINNATI',ind:'INDIANAPOLIS',chi:'CHICAGO',gary:'GARY'}[city]||'ARRIVED');}
 // package drop-off: send the whole loot bag to a buyer (better than the pawn shop's 70%)
 function shipLoot(){const L=store.loot||[];if(!L.length){say('Shipping clerk: "Nothing to ship? Then step aside, please."',2.4);return;}const v=L.reduce((a,k)=>a+((LF.LOOT.find(l=>l[0]===k)||[0,0,0])[2]),0),pay=Math.round(v*.8);
  store.loot=[];cash(pay,'from a buyer');saveStore(store);say(`Shipped ${L.length} item${L.length>1?'s':''} to a buyer. +$${pay}`,3);}
 function trainTo(d,price){if(ST.wanted>0){say('Ticket agent: "Not while the police are looking for you."',2.4);return;}
  const id={cin:'ut',ind:'ind-union',chi:'chi-union'}[d],q=W.pois.find(p=>p.id===id);if(!q){say("That train isn't running today.",2);return;}
  const from=W.door&&W.door.id==='ut'?'cin':W.door&&W.door.id==='ind-union'?'ind':'chi',h={cin:{ind:2.5,chi:5},ind:{cin:2.5,chi:3},chi:{cin:5,ind:3}}[from][d]||3;
  cash(-price,'');SFX.cash();store.stats.trains=(store.stats.trains||0)+1;saveStore(store);W.fade={t:3.4,max:3.4};SFX.door();say('All aboard the Cardinal…',2);ST.busy=1.8;
  setTimeout(()=>{if(W.inside!=='station')return;W.hour=(W.hour+h)%24;W.door=q;leaveRoom();big({cin:'CINCINNATI',ind:'INDIANAPOLIS',chi:'CHICAGO'}[d],'#9ad0ff',2.4);say(`${h} hours later the train pulls into ${q.name}.`,3.2);},1600);}
 function showNight(m){W.fade={t:3,max:3};ST.busy=1.6;setTimeout(()=>{W.hour=(W.hour+2.5)%24;ST.hp=Math.min(100,ST.hp+40);ST.drunk=0;store.stats.shows=(store.stats.shows||0)+1;saveStore(store);big('BRAVO!','#f2dfb6',2.2);
   say(m[0]==='cso'?"The Cincinnati Symphony plays Beethoven's Fifth to a full house. A standing ovation. +40 health":'The Pops fill Music Hall to the rafters. The crowd claps along. +40 health',4.2);},1400);}
 function museumVisit(){W.fade={t:2.8,max:2.8};ST.busy=1.4;setTimeout(()=>{W.hour=(W.hour+1.5)%24;store.stats.museum=(store.stats.museum||0)+1;saveStore(store);
   say('An hour and a half in the Museum Center: the old riverfront streets, the Ice Age cave, the model trains. Worth every penny.',4.2);},1300);}
 // a street stand / market stall you're standing at (places.js VENDORS): its menu shows, the seller says hi once
 function vendorNear(){let v=null;if(ST.mode==='foot'&&!W.inside&&!W.ride&&ST.deadT<=0)for(const q of PL.VENDORS){if(Math.abs(q[2]-player.x)<2.4&&Math.abs(q[3]-player.z)<2.4&&Math.hypot(q[2]-player.x,q[3]-player.z)<2.3){v=q;break;}}
  if(v&&v!==ST.vendorHi){ST.vendorHi=v;say(v[1]+': '+['What can I get you?','Fresh today!','Cash only, friend.','You hungry?'][Math.floor(rand()*4)],2.2);}if(!v&&ST.vendorHi&&Math.hypot(ST.vendorHi[2]-player.x,ST.vendorHi[3]-player.z)>5)ST.vendorHi=null;ST.vendor=v;}
 function changeClothes(){if(life){life.open('wardrobe');return;}const i=OUTFITS.indexOf(player.outfit);player.outfit=OUTFITS[(i+1)%OUTFITS.length];store.outfit=player.outfit;saveStore(store);SFX.door();say('A change of clothes.',1.6);}
 function wearOutfit(i){if(player.kit.want)player.kit.want(i);player.outfit=i;store.outfit=i;saveStore(store);SFX.door();}
 function nearDancer(){let best=null,bd=6;for(const f of folks[W.inside]||[]){if(!/^dancer/.test(f.who))continue;const d=Math.hypot(f.x-player.x,f.z-player.z);if(d<bd){bd=d;best=f;}}return best;}
 function raidFridge(){if((ST.fridgeT||0)>W.time){say('Nothing left but mustard.',1.6);return;}ST.fridgeT=W.time+120;ST.hp=Math.min(100,ST.hp+35);SFX.pick();say('Leftover Skyline. +35',1.8);}
 // what the counter sells here: a famous restaurant's own menu, the hotel's room, else the shop type's list
 // a room's generic counters ('checkin', 'gatedesk', 'bus') sell what THIS airport / station sells
 function menuKey(k){const v=W.door&&W.door.venue;if(!v)return k;if(k==='checkin')return 'checkin-'+v.ap;if(k==='gatedesk')return 'gate-'+v.ap;if(k==='bus')return 'bus-'+v.city;return k;}
 function itemsHere(){if(!W.inside&&ST.eeMenu&&ST.mode==='foot')return ST.eeMenu.items;if(ST.mode==='car'&&ST.car&&ST.modShop)return modItems();if(!W.inside&&ST.vendor)return PL.MENUS[ST.vendor[4]].map(([k,l,p])=>[k,l,p]);if(W.inside&&ST.station&&PL.MENUS[menuKey(ST.station.key)])return PL.MENUS[menuKey(ST.station.key)].map(([k,l,p])=>[k,l,p]);const v=W.door&&W.door.venue;if(v&&v.menu&&PL.MENUS[menuKey(v.menu)])return PL.MENUS[menuKey(v.menu)].map(([k,l,p])=>[k,l,p]);if(v&&v.kind==='hotel'&&W.inside==='hotel-lobby')return [['room','ROOM FOR THE NIGHT',v.price]];return ITEMS[W.inside]||[];}
 function enterShop(q){const id=PL.ROOM_TYPES[q.type];if(!id)return;W.door=q;q.skin=skinFor('shop:'+q.name);if(!q.clerk){const g2=deal&&deal();q.clerk=g2?g2.id:null;const g3=deal&&deal();q.regular=g3?g3.id:null;}delete folks[id];enterRoom(id,null,null,false,q);}
 function enterRoom(id='slowride',at,face,within,shopDoor){if(ST.mode!=='foot')return;ST.enter=null;W.skin=!within&&shopDoor&&shopDoor.skin||null;W.inside=id;const r=roomOf(id);meshOf(id);const [x,z]=IN.toWorld(r,...(at||r.spawn));const yaw=IN.yawOf(r,face||r.face||[0,1]);
  player.x=x;player.z=z;player.y=.15;player.yaw=yaw;cam.yaw=yaw;cam.pitch=.22;cam.tx=x;cam.tz=z;cam.cd=null;ST.doorCD=.9;ST.linkArm=false;ST.linkStill=0;
  if(id==='slowride'&&!carlos){const [cx,cz]=IN.toWorld(SR,...SR.carlos);carlos=P.makePerson(kits.m,clips,{x:cx,z:cz,yaw:Math.PI,face:'carlos-valle',outfit:3,hair:1,role:'shop'});carlos.faceT=faceFor('carlos-valle');carlos.y=.15;P.play(carlos,'idle');}
  // at Home, whoever you didn't pick is there (Sean or Amber)
  const people=id==='indyhome'?{partner:[store.who==='amber'?'sean':'amber',5.6,7.4,{kit:store.who==='amber'?'m':'f',outfit:2,hair:store.who==='amber'?1:2,yaw:Math.PI}]}:r.people;
  if(people&&!folks[id]){folks[id]=Object.entries(people).map(([who,[face0,lx,lz,o={}]])=>{const face=r.generic&&shopDoor?(who==='clerk'?shopDoor.clerk:who==='regular'?shopDoor.regular:(face0||((deal&&deal())||{}).id||null)):face0;const [px,pz]=IN.toWorld(r,lx,lz);const f=P.makePerson(o.kit==='f'?kits.f:kits.m,clips,{x:px,z:pz,yaw:o.yaw??0,face,outfit:o.outfit??2,hair:o.hair??1,role:'home'});
    f.faceT=faceFor(face);f.y=o.y??.15;f.who=who;P.play(f,o.anim||'idle');if(o.anim)f.anim0=o.anim;const kk=o.kit==='f'?kits.f:kits.m;if(kk.want)kk.want(o.outfit);return f;});if(id==='momdad')homeFolks=folks[id];}
  SFX.pick();if(!within)big(r.generic&&shopDoor?shopDoor.name:r.hud[0],r.hud[2],2);
  if(r.generic&&folks[id]){const ck=folks[id].find(f=>f.who==='clerk');const L2={'shop-mart':LN.LINES.clerk,'shop-diner':LN.LINES.waiter,'shop-bar':LN.LINES.bartender,beerhall:LN.LINES.bartender,jazzclub:LN.LINES.bartender,deli:LN.LINES.waiter,'shop-pawn':LN.LINES.gunclerk,'shop-clothes':LN.LINES.tailor}[id];if(ck&&L2)setTimeout(()=>bubble(ck,LN.pick(L2),3),500);}}
 function leaveRoom(exit){if(W.door){const q=W.door;W.door=null;W.inside=null;ST.rob=0;ST.robbing=null;player.x=q.x+q.nx*.5;player.z=q.z+q.nz*.5;player.yaw=Math.atan2(q.nx,q.nz);cam.yaw=player.yaw;cam.cd=null;cam.tx=player.x;cam.tz=player.z;ST.doorCD=1.2;ST.noEnter=true;ST.noEnterDoor=q;return;}
  const d=entSpot(exit||IN.ENTRANCES.find(e=>e.room===W.inside)?.id);W.inside=null;if(!d)return;player.x=d.x+d.n[0]*.6;player.z=d.z+d.n[1]*.6;player.yaw=d.yaw;cam.yaw=d.yaw;cam.cd=null;cam.tx=player.x;cam.tz=player.z;ST.doorCD=1.2;ST.noEnter=true;ST.carlosHi=false;ST.nearCarlos=false;for(const k in folks)for(const f of folks[k])f.hi=false;}
 // ---- inside a shop: stand at the counter to buy; hold a gun on the clerk to rob the place (once every few minutes)
 const ITEMS={'shop-mart':[['snack','SNACK',5],['soda','SODA',3],['lotto','LOTTO',10]],'shop-diner':[['meal','MEAL',10],['pie','PIE',6],['coffee','COFFEE',3]],'shop-bar':[['beer','BEER',8],['shot','SHOT',12],['water','WATER',2]],
  'shop-pawn':[['range','SHOOTING RANGE · 30 SEC',15],['sell','SELL LOOT',0],['pistol','PISTOL',120],['shotgun','SHOTGUN',350],['smg','SMG',600],['ammo','AMMO',40],['armor','ARMOR',200],['bat','BAT',50]],'shop-clothes':[['shop','BROWSE THE RACKS',0],['hair','HAIRCUT · NEW COLOUR',40]]};
 function shopStep(dt){const r=roomOf(W.inside);if(!r||!r.generic){ST.nearClerk=false;ST.station=null;return;}
  // the TSA checkpoint: armed, you don't get past the scanners (they send you back to the front)
  if(r.secure&&armedNow()){const [lx,lz]=IN.toLocal(r,player.x,player.z);if(lz>r.secure-.6&&lz<r.secure+1.5){const [wx,wz]=IN.toWorld(r,lx,r.secure-1.2);player.x=wx;player.z=wz;if(ST.hint<=0){say('TSA: "Sir. Ma\'am. Whoever you are: no weapons past this point. Trunk. Now."',3.2);ST.hint=4;}}}const ck=(folks[W.inside]||[]).find(f=>f.who==='clerk');if(!ck)return;
  const [cx,cz]=IN.toWorld(r,...r.clerkAt),d=Math.hypot(player.x-cx,player.z-cz);ST.nearClerk=d<2.2&&!gunOut();ST.station=null;
  if(r.stations&&!gunOut())for(const s2 of r.stations){const [sx2,sz2]=IN.toWorld(r,s2[0],s2[1]);if(Math.hypot(player.x-sx2,player.z-sz2)<1.7){ST.station={key:s2[2],label:s2[3]};ST.nearClerk=true;break;}}
  const dc=Math.hypot(player.x-ck.x,player.z-ck.z);let da=Math.atan2(ck.x-player.x,ck.z-player.z)-player.yaw;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  const aiming=gunOut()&&(held('attack')||keys.has('j')||ST.aimT>0);
  if(aiming&&dc<6.5){player.yaw=Math.atan2(ck.x-player.x,ck.z-player.z);P.play(player,'gunAim',{fade:.1});ST.busy=.1;const q=W.door;
   if(q.robbedT>W.time){if(!ST.robbing){ST.robbing={done:true};bubble(ck,'I already gave you everything!',2.4);}return;}
   if(W.inside==='shop-pawn'){if(!ST.robbing){ST.robbing={pawn:true};bubble(ck,'In MY shop? Bad idea, pal.',2);crime(3,null,null,{direct:true,lethal:true,why:'an armed robbery'});setTimeout(()=>{if(W.inside==='shop-pawn'&&ST.deadT<=0){SFX.gun('shotgun');hurt(30);fx.push(...blood(player.x,player.y+1.2,player.z,8));}},900);}return;}
   if(!ST.robbing){ST.robbing={t:0};ST.rob=0;SFX.alarm();bubble(ck,LN.pick(LN.LINES.robbed),3.2);P.play(ck,'no',{fade:.1});}
   ST.rob=(ST.rob||0)+dt;if(ST.rob>3.2&&!ST.robbing.done){ST.robbing.done=true;const take=W.inside==='shop-mart'?200+Math.floor(rand()*7)*50:120+Math.floor(rand()*6)*40;q.robbedT=W.time+180;cash(take,'from the register');crime(2,null,null,{direct:true,why:'an armed robbery'});if(life&&rand()<.45)setTimeout(()=>life.gainLoot('From under the counter'),900);big('ROBBED '+q.name,'#4cff6a',2.2);P.play(ck,'idle');}}
  else if(ST.robbing&&!ST.robbing.done){ST.robbing=null;ST.rob=0;P.play(ck,'idle');}}
 // ---- the shooting range (every gun shop has lanes out back): paper targets pop up down five lanes for 30 s; tap the red ones
 // (head or the X ring = 10, body = 6), never the blue hostage cards (-25). Medals pay: bronze $60, silver $150, gold $300.
 const RANGE={len:30,medals:[[300,'GOLD','#f2c21d',300],[200,'SILVER','#d8dde4',150],[110,'BRONZE','#d08a4a',60]]};
 function startRange(){ST.range={t:-2.4,score:0,hits:0,shots:0,tg:[],spawn:0,fl:[]};say('Eyes and ears on. Red targets only, never the blue ones.',3);}
 function rangeStep(dt){const r=ST.range;if(W.inside!=='shop-pawn'||ST.deadT>0){ST.range=null;return;}ST.busy=.3;r.t+=dt;for(const f of r.fl)f.t-=dt;r.fl=r.fl.filter(f=>f.t>0);if(r.t<0)return;
  if(r.t>=RANGE.len){endRange();return;}const k=r.t/RANGE.len;r.spawn-=dt;
  if(r.spawn<=0){r.spawn=(1-.5*k)*(.5+rand()*.5);const used=new Set(r.tg.filter(g=>!g.down).map(g=>g.lane)),free=[0,1,2,3,4].filter(i=>!used.has(i));
   if(free.length){const lane=free[Math.floor(rand()*free.length)];r.tg.push({lane,d:rand(),t0:r.t,life:2.3-1.1*k+rand()*.4,blue:rand()<.17,holes:[],down:0});}}
  for(const g of r.tg)if(!g.down&&r.t-g.t0>g.life)g.down=r.t;r.tg=r.tg.filter(g=>!g.down||r.t-g.down<.25);}
 function endRange(){const r=ST.range;ST.range=null;if(!r)return;const acc=r.shots?Math.round(100*r.hits/r.shots):0,best=Math.max(store.stats.rangebest||0,r.score);store.stats.rangebest=best;
  const m=RANGE.medals.find(q=>r.score>=q[0]);if(m){cash(m[3],m[1]+' MEDAL');big(m[1]+' MEDAL · '+r.score,m[2],2.6);}else big('NO MEDAL · '+r.score,'#ffffff',2.2);
  say(`${r.score} points · ${r.hits} hits · ${acc}% accuracy · best ${best}. Bronze 110, silver 200, gold 300.`,4.5);saveStore(store);}
 function rangeLay(w,h,g){const vy=h*.34,near=h*.9,s=1-.62*g.d,foot=vy+(near-vy)*s,th=h*.44*s,cx=w/2+(g.lane-2)*w*.18*s;return {s,foot,th,cx,top:foot-th};}
 function rangeHit(g,L,x,y){const {th,cx,top}=L,hx=cx,hy=top+th*.14;if(Math.hypot(x-hx,y-hy)<th*.11)return 10;
  if(Math.abs(x-cx)<th*.22&&y>top+th*.27&&y<top+th*.82)return Math.hypot(x-cx,y-(top+th*.5))<th*.075?10:6;return null;}
 function rangeTap(x,y){const r=ST.range,w=L.w,h=L.h;if(x<120&&y>48&&y<100){endRange();return;}if(r.t<0)return;SFX.gun('pistol');r.shots++;r.fl.push({x,y,t:.07});
  const live=r.tg.filter(g=>!g.down&&r.t-g.t0>.1).sort((a,b)=>a.d-b.d);for(const g of live){const Lg=rangeLay(w,h,g),p=rangeHit(g,Lg,x,y);if(p===null)continue;
   g.holes.push([(x-Lg.cx)/Lg.th,(y-Lg.top)/Lg.th]);if(g.blue){r.score=Math.max(0,r.score-25);g.down=r.t;r.fl.push({x,y,t:.6,txt:'-25 HOSTAGE!',col:'#5aa8ff'});return;}
   r.score+=p;r.hits++;g.down=r.t+.12;r.fl.push({x,y,t:.6,txt:p===10?'+10':'+6',col:p===10?'#ffd23a':'#ffffff'});return;}}
 function drawRange(g,w,h){const r=ST.range,vy=h*.34;g.fillStyle='#16130f';g.fillRect(0,0,w,h);
  g.fillStyle='#3a2a1c';g.fillRect(0,vy-h*.16,w,h*.16);// the backstop
  for(let i=0;i<7;i++){g.fillStyle=i%2?'#24201b':'#2c2620';g.fillRect(0,i*vy/9.5,w,vy/19);}// the baffles overhead
  g.fillStyle='#5b5a56';g.beginPath();g.moveTo(-w*.3,h*.9);g.lineTo(w*1.3,h*.9);g.lineTo(w*.78,vy);g.lineTo(w*.22,vy);g.closePath();g.fill();
  g.strokeStyle='#d8d4c8';g.lineWidth=2;for(let i=0;i<6;i++){const a=(i-2.5)*.18;g.beginPath();g.moveTo(w/2+a*w*.38,vy);g.lineTo(w/2+a*w*1.0,h*.9);g.stroke();}
  for(const tg of [...r.tg].sort((a,b)=>b.d-a.d)){const Lg=rangeLay(w,h,tg),a=r.t-tg.t0,f=tg.down?Math.max(0,1-(r.t-tg.down)/.25):Math.min(1,a/.12),{th,cx,top,foot}=Lg;if(f<=0)continue;
   g.save();g.translate(cx,0);g.scale(f,1);g.translate(-cx,0);g.fillStyle='#6a5a44';g.fillRect(cx-th*.02,top+th*.86,th*.04,foot-top-th*.86);
   g.fillStyle=tg.blue?'#dfe8f4':'#efe6cf';g.fillRect(cx-th*.27,top,th*.54,th*.88);
   g.fillStyle=tg.blue?'#2f6fe8':'#2a2a2a';g.beginPath();g.arc(cx,top+th*.14,th*.11,0,7);g.fill();g.fillRect(cx-th*.22,top+th*.27,th*.44,th*.55);
   if(tg.blue){g.fillRect(cx-th*.26,top+th*.02,th*.06,th*.26);g.fillRect(cx+th*.2,top+th*.02,th*.06,th*.26);g.fillStyle='#fff';g.font=`bold ${Math.max(8,th*.07)|0}px sans-serif`;g.textAlign='center';g.fillText("DON'T SHOOT",cx,top+th*.6);}
   else{g.strokeStyle='#e8263a';g.lineWidth=Math.max(1,th*.012);for(const rr of [.075,.15])g.beginPath(),g.arc(cx,top+th*.5,th*rr,0,7),g.stroke();g.beginPath();g.arc(cx,top+th*.14,th*.06,0,7);g.stroke();}
   g.fillStyle='#000';for(const [u,v] of tg.holes){g.beginPath();g.arc(cx+u*th,top+v*th,Math.max(1.5,th*.012),0,7);g.fill();}g.restore();}
  g.fillStyle='#2a2622';g.fillRect(0,h*.9,w,h*.1);g.fillStyle='#4a423a';g.fillRect(0,h*.9,w,h*.012);// the booth ledge
  for(const f of r.fl){if(f.txt){g.font=`bold ${Math.round(h*.04)}px sans-serif`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(f.txt,f.x,f.y-30*(1-f.t/.6));g.fillStyle=f.col;g.fillText(f.txt,f.x,f.y-30*(1-f.t/.6));}
   else{g.fillStyle='rgba(255,220,120,.85)';g.beginPath();g.arc(f.x,f.y,h*.03,0,7);g.fill();}}
  const left=Math.max(0,Math.ceil(RANGE.len-Math.max(0,r.t)));g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';g.font=`bold ${Math.round(h*.045)}px sans-serif`;
  const head=`${r.score} PTS   0:${String(left).padStart(2,'0')}`;g.strokeText(head,w/2,h*.07+20);g.fillStyle='#ffd23a';g.fillText(head,w/2,h*.07+20);
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(12,52,100,42);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.fillText('STOP',62,80);
  if(r.t<0){const n=Math.ceil(-r.t/.8);g.font=`bold ${Math.round(h*.18)}px sans-serif`;g.strokeText(n>0?String(Math.min(3,n)):'GO',w/2,h*.55);g.fillStyle='#fff';g.fillText(n>0?String(Math.min(3,n)):'GO',w/2,h*.55);}}
 // ---- bars: a game of 8-ball against the regular for $20, the band at the blues bars, the convention floor
 function poolGame(){const ck=(folks[W.inside]||[]).find(f=>f.who==='regular');ST.busy=3;W.fade={t:.6,max:.6};say('You rack them up. Twenty bucks a game.',2.2);const p=.55-Math.min(.3,ST.drunk*.006);
  setTimeout(()=>{if(!W.inside)return;if(rand()<p){cash(25,'won at 8-ball');big('8-BALL, CORNER POCKET','#4cff6a',2.2);if(ck)bubble(ck,'Hustler. Rack em again.',2.6);}
   else{cash(-20,'lost at 8-ball');big('SCRATCHED ON THE 8','#ff5a5a',2.2);if(ck)bubble(ck,'Pay up, champ.',2.6);}store.stats.pool=(store.stats.pool||0)+1;saveStore(store);},2600);}
 function liveSet(){W.fade={t:2.4,max:2.4};ST.busy=1.6;const bi=RD.STATIONS.findIndex(st=>/MAXWELL|JAZZ/.test(st.name));if(bi>=0&&radio.tune(bi))ST.liveIn=W.inside;
  setTimeout(()=>{W.hour=(W.hour+2)%24;ST.hp=Math.min(100,ST.hp+25);store.stats.shows=(store.stats.shows||0)+1;saveStore(store);big('THE BAND IS COOKING','#f2c21d',2.2);},1400);}
 function convBuy(k){const c=ST.conv||PL.CONVENTIONS[0];store.stats.convos=(store.stats.convos||0)+1;if(k==='merch'){say(`You bought ${c[4]}. Worth it.`,2.6);saveStore(store);return;}
  W.fade={t:2.4,max:2.4};ST.busy=2;setTimeout(()=>{W.hour=(W.hour+1.5)%24;if(rand()<.3){cash(c[5],'raffle prize');big('YOU WON THE RAFFLE!','#4cff6a',2.4);}
   else say(`You walked the whole floor and came home with ${c[4]}.`,3.4);saveStore(store);},1400);}
 // eat in (Dec 27): a meal bought inside takes you to a free seat (a stool at the counter, a booth, a bench at a long
 // table), you sit and eat a few seconds, then you're up again. Seats come from the room's own furniture.
 const SEAT_K=new Set(['stool','plainBench']),TABLE_K=new Set(['bar','dinerCounter','counter','steelTable','table','longTable','patioTable','glassCase']);
 function seatsOf(r){if(r._seats)return r._seats;const T=r.items.filter(it=>TABLE_K.has(it[0])),out=[];
  for(const it of r.items){if(!SEAT_K.has(it[0]))continue;const cx=(it[1]+it[3])/2,cz=(it[2]+it[4])/2;let best=null,bd=4;
   for(const t of T){const qx=Math.max(t[1],Math.min(t[3],cx)),qz=Math.max(t[2],Math.min(t[4],cz)),d=Math.hypot(qx-cx,qz-cz);if(d<bd){bd=d;best=[qx,qz];}}
   out.push([cx,cz,best?best[0]-cx:(r.W/2-cx),best?best[1]-cz:(r.D/2-cz)]);}
  // chairs round the small tables: a spot beside each side that no furniture blocks
  const solid=r.items.filter(it=>it[5]),free=(x,z)=>x>.4&&z>.6&&x<r.W-.4&&z<r.D-.4&&!solid.some(it=>x>it[1]-.25&&x<it[3]+.25&&z>it[2]-.25&&z<it[4]+.25);
  for(const t of r.items){if(t[0]!=='table'&&t[0]!=='patioTable')continue;const cx=(t[1]+t[3])/2,cz=(t[2]+t[4])/2;
   for(const [x,z] of [[cx,t[2]-.5],[cx,t[4]+.5],[t[1]-.5,cz],[t[3]+.5,cz]])if(free(x,z))out.push([x,z,cx-x,cz-z]);}
  return r._seats=out;}
 function sitToEat(what){const r=roomOf(W.inside);if(!r||!r.items||ST.mode!=='foot'||ST.deadT>0)return;const S=seatsOf(r);if(!S.length)return;
  const fk=folks[W.inside]||[];let best=null,bd=1e9;for(const st of S){const [x,z]=IN.toWorld(r,st[0],st[1]);if(fk.some(f=>Math.hypot(f.x-x,f.z-z)<.7))continue;const d=Math.hypot(player.x-x,player.z-z);if(d<bd){bd=d;best=[x,z,st];}}
  if(!best)return;const [x,z,st]=best,[fx,fz]=IN.toWorld(r,st[0]+st[2],st[1]+st[3]);player.x=x;player.z=z;player.yaw=Math.atan2(fx-x,fz-z);cam.yaw=player.yaw;cam.tx=x;cam.tz=z;cam.cd=null;
  P.play(player,'sit',{fade:.2});ST.busy=3.4;ST.eating=3.4;say(`You grab a seat. ${what[0]+what.slice(1).toLowerCase()} hits the spot.`,2.6);setTimeout(()=>{if(ST.eating){ST.eating=0;P.play(player,'idle',{fade:.25});}},3400);}
 function buyItem(k){const it=itemsHere().find(q=>q[0]===k);if(!it)return;const [,label,price]=it;if(ST.money<price){say(`${label} is $${price}. Come back with cash.`,2);return;}if(!W.inside&&ST.eeMenu&&ST.mode==='foot'){ST.eeMenu.buy(k,price);return;}if(ST.mode==='car'&&ST.modShop){buyMod(k,price);return;}
  const heal=n=>{ST.hp=Math.min(100,ST.hp+n);};let ok=true,msg=label;
  const v=W.door&&W.door.venue;
  if(v&&v.kind==='hotel'&&k==='room'){cash(-price,'');ST.paidNight=W.door.id;SFX.cash();say(`Room ${300+Math.floor(rand()*900)}. Elevators are to the right. -$${price}`,3);enterRoom('hotel-room');say('Ding. Your floor.',1.4);return;}
  const mk=!W.inside&&ST.vendor?ST.vendor[4]:W.inside&&ST.station&&PL.MENUS[menuKey(ST.station.key)]?menuKey(ST.station.key):v&&v.menu&&menuKey(v.menu);
  if(mk){const m=PL.MENUS[mk].find(q=>q[0]===k);if(m){if(m[4]==='life'){if(life)life.act(k,v,price);return;}if(m[4]==='train'){trainTo(k.slice(6),price);return;}if(m[4]==='fly'){flyTo(k.slice(4),price);return;}if(m[4]==='bus'){busTo(k.slice(4),price);return;}if(m[4]==='ship'){shipLoot();return;}if(m[4]==='job'){startPizza(v);return;}
    cash(-price,'');SFX.cash();if(k==='pool'){poolGame();return;}if(m[4]==='live'){liveSet();return;}if(mk==='conv'&&k!=='snack'){convBuy(k);return;}if(m[4]==='show'){showNight(m);return;}if(m[4]==='museum'){museumVisit();return;}
    heal(m[3]);if(m[4]==='drunk')ST.drunk+=12;if(m[4]==='high'){ST.drunk+=7;setTimeout(()=>say(LN.pick(['Whoa. The colours.','Everything is fine. Everything is great.','You suddenly REALLY want a 3-way.','Was the radio always this good?']),3),2500);}store.stats.meals++;if(mk==='bhbeer'&&ST.vendor)stampBeer(ST.vendor[0]);if(W.inside)W.fade={t:1.2,max:1.2};P.play(player,'interact',{speed:1.2});if(W.inside&&m[3]>=20&&m[4]!=='drunk'&&m[4]!=='high')setTimeout(()=>sitToEat(m[1]),650);
    say(`${m[1]}${m[3]>=40?' — that hits the spot':''}.${m[3]?' +'+m[3]+' health':''}  -$${price}`,2.4);saveStore(store);return;}}
  if(k==='snack')heal(20);else if(k==='soda')heal(10);else if(k==='meal')heal(45);else if(k==='pie')heal(25);else if(k==='coffee'){heal(12);ST.drunk=Math.max(0,ST.drunk-10);}else if(k==='water'){heal(5);ST.drunk=Math.max(0,ST.drunk-15);}
  else if(k==='beer'){heal(12);ST.drunk+=14;msg='Cheers!';}else if(k==='shot'){heal(8);ST.drunk+=24;msg='Woo!';}
  else if(k==='range'){cash(-price,'');SFX.cash();startRange();return;}
  else if((k==='shop'||k==='hair'||k==='sell')&&life){life.act(k,v||{name:W.door&&W.door.name},price);return;}
  else if(k==='lotto'){const win=rand()<.07;cash(-price,'');if(win){cash(500,'LOTTO WINNER!');big('WINNER! $500','#4cff6a',2.5);}else say('Not a winner. Try again!',1.8);return;}
  else if(['pistol','shotgun','smg'].includes(k)){giveWpn(k,WPN[k].box);msg=ST.own.has(k)?WPN[k].name+' + ammo':WPN[k].name;}
  else if(k==='ammo'){const gs=['pistol','shotgun','smg'].filter(g=>ST.own.has(g));if(!gs.length){say('Buy a gun first.',1.8);return;}for(const g of gs)ST.ammoOf[g]+=WPN[g].box;syncW();saveW();msg='Ammo for '+gs.map(g=>WPN[g].name.toLowerCase()).join(', ');}
  else if(k==='armor'){if(ST.armor>=100){say('You\'re already wearing it.',1.6);return;}ST.armor=100;saveW();}
  else if(k==='bat'){if(ST.own.has('bat')){say('You already have one.',1.6);return;}giveWpn('bat');}
  else if(k==='look'){const i=OUTFITS.indexOf(player.outfit);player.outfit=OUTFITS[(i+1)%OUTFITS.length];store.outfit=player.outfit;saveStore(store);msg='Looking sharp.';}
  else ok=false;if(!ok)return;cash(-price,'');SFX.cash();say(`${msg}  -$${price}`,1.8);}
 // the counter's (or a street stand's) menu: a row of buttons with the price; red = can't afford it
 function menuButtons(g,w,h,title){const list=itemsHere();if(!list.length)return;const bw=Math.min(150,(w-24)/Math.min(3,list.length)-8),rows=Math.ceil(list.length/3),y0=h-150-rows*50;g.textAlign='center';
  if(title){g.font='bold 14px sans-serif';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(title,w/2,y0-10);g.fillStyle='#ffcf6a';g.fillText(title,w/2,y0-10);}g.font='bold 12px sans-serif';
  list.forEach(([k,label,price],i)=>{const col=i%3,row=Math.floor(i/3),n=Math.min(3,list.length-row*3),x=w/2-(n*(bw+8)-8)/2+col*(bw+8),y=y0+row*50;const can=ST.money>=price;
   g.fillStyle=can?'#1d2a1fdd':'#2a1d1ddd';roundRect(g,x,y,bw,42,10);g.fill();g.strokeStyle=can?'#7ee07e':'#a05050';g.lineWidth=2;g.stroke();g.fillStyle='#fff';
   let fs=12;while(fs>8&&g.measureText(label).width>bw-8){fs--;g.font=`bold ${fs}px sans-serif`;}g.fillText(label,x+bw/2,y+18);g.font='bold 12px sans-serif';g.fillStyle=can?'#7ee07e':'#e08080';g.fillText('$'+price,x+bw/2,y+35);
   btnRects.push({id:'buy:'+k,x:x+bw/2,y:y+21,w:bw,h:42,r:0});});}
 function buyOutfit(){if(!ST.nearCarlos)return;if(life){life.open('shop',{stock:[9,11,3,2,10],name:'Slow Ride Vintage'});say('Carlos: Take a look. All vintage, all one of a kind.',2.5);return;}if(ST.money<OUTFIT_COST){say("Carlos: Come back when you've got $"+OUTFIT_COST+'.',2.5);return;}
  const i=OUTFITS.indexOf(player.outfit);player.outfit=OUTFITS[(i+1)%OUTFITS.length];store.outfit=player.outfit;cash(-OUTFIT_COST,'');saveStore(store);SFX.pick();say('Carlos: Looking sharp. Very 1978.',2.5);}
 function stepFoot(dt,sx,sy){const p=player;
  if(ST.down>0){ST.down-=dt;const kv=ST.knockV;if(kv&&ST.down>1.3){let nx=p.x+kv[0]*dt,nz=p.z+kv[1]*dt;[nx,nz]=P.pushOut(city,nx,nz,W.inside?.28:.35);p.x=nx;p.z=nz;}
   if(ST.down<.95&&!ST.getUp){ST.getUp=true;P.play(p,'getUp',{fade:.1,restart:true,speed:1.5});}p.speed=0;p.y=CITY.heightAt(p.x,p.z)+P.curbAt(city,p.x,p.z);p.rig.update(dt);if(ST.down<=0){ST.getUp=false;P.play(p,'idle');}return;}
  const dash=ST.roll||ST.lunge;if(dash){dash.t-=dt;let nx=p.x+dash.vx*dt,nz=p.z+dash.vz*dt;[nx,nz]=P.pushOut(city,nx,nz,W.inside?.28:.35);p.vx=(nx-p.x)/dt;p.vz=(nz-p.z)/dt;p.x=nx;p.z=nz;if(dash.t<=0){ST.roll=null;ST.lunge=null;}
   p.y=CITY.heightAt(p.x,p.z)+P.curbAt(city,p.x,p.z);p.rig.update(dt);return;}
  if(ST.drunk>0){const k=Math.min(1,ST.drunk/10)*.45;sx+=Math.sin(W.time*1.7)*k;sy+=Math.cos(W.time*1.3)*k*.6;}
  if(ST.lock&&ST.busy<=0&&!gunOut()&&Math.hypot(ST.lock.x-p.x,ST.lock.z-p.z)<3.5&&Math.hypot(sx,sy)<.12)P.turnTo(p,Math.atan2(ST.lock.x-p.x,ST.lock.z-p.z),dt*6);
  const mag=Math.hypot(sx,sy),run=mag>.62||keys.has('shift');
  const fwd=[Math.sin(cam.yaw),Math.cos(cam.yaw)],right=[-fwd[1],fwd[0]];// screen right = camera's right
  if(mag>.12&&ST.busy<=0){const dx=fwd[0]*-sy+right[0]*sx,dz=fwd[1]*-sy+right[1]*sx;P.turnTo(p,Math.atan2(dx,dz),dt*10);p.speed=(run?6.2*(life?life.staK():1):2.1*Math.min(1,mag/.6+.2))*(p.y<-.4?.45:p.y<-.05?.7:1);}
  else p.speed=ST.busy>0?0:Math.max(0,p.speed-dt*20);
  if(ST.air){ST.jumpV-=16*dt;p.y+=ST.jumpV*dt;const g=river&&river.deck?river.deck.y:CITY.heightAt(p.x,p.z)+P.curbAt(city,p.x,p.z);if(p.y<=g&&ST.jumpV<0){p.y=g;ST.air=false;P.play(p,'jumpLand',{fade:.05,speed:2});ST.busy=.12;}else if(ST.jumpV<1)P.play(p,'jumpAir',{fade:.1});}
  const vx=Math.sin(p.yaw)*p.speed,vz=Math.cos(p.yaw)*p.speed;let nx=p.x+vx*dt,nz=p.z+vz*dt;if(river&&river.deck)[nx,nz]=river.clamp(nx,nz);else{[nx,nz]=P.pushOut(city,nx,nz,W.inside?.28:.35);if(!W.inside)[nx,nz]=brk.foot(nx,nz,.32);}
  // cars are solid; a moving car knocks you down
  for(const c2 of allCars()){if(Math.abs(c2.x-nx)>5||Math.abs(c2.z-nz)>5)continue;const h=K.vsCircle(c2,nx,nz,.4);if(!h)continue;const sp=Math.hypot(c2.vx,c2.vz);
   if(sp>5&&!c2.driverPlayer){hurt(sp*1.6);P.knock(p,c2.vx*.8,c2.vz*.8,3);ST.air=true;ST.jumpV=3;}nx-=h.nx*h.d;nz-=h.nz*h.d;}
  p.vx=(nx-p.x)/dt;p.vz=(nz-p.z)/dt;p.x=nx;p.z=nz;if(!ST.air)p.y=river&&river.deck?river.deck.y:CITY.heightAt(p.x,p.z)+P.curbAt(city,p.x,p.z);
  if(!ST.air&&ST.busy<=0){if(p.speed>4)P.play(p,'run',{speed:1});else if(p.speed>.3)P.play(p,'walk',{speed:p.speed/1.5});else P.play(p,gunOut()?'gunIdle':fighting()?'guard':'idle');}
  p.rig.update(dt);
  // camera drifts back behind you while you walk
  if(cam.userT<=0&&p.speed>1){let d=p.yaw-cam.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;cam.yaw+=d*Math.min(1,dt*1.2);}
  ST.near=nearCar();ST.trunkNear=trunkCar();}

 function inRiver(x,z){for(const b of city.index.near(x,z,1))if(b.kind==='river'&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return true;return false;}
 function stepDrive(dt,sx,sy){const c2=ST.car,plane=!!c2.M.plane;let thr=0;if(held('gas')||keys.has('w')||(!plane&&keys.has('arrowup')))thr=1;if(held('brake')||keys.has('s')||(!plane&&keys.has('arrowdown')))thr=-1;
  // a plane: the stick's up/down is the elevator like a real yoke (owner, Dec 26): pull DOWN = nose up / climb, push UP = dive;
  // the arrow keys the same (down = climb); Settings can invert it
  let pitchIn=0;if(plane){pitchIn=(keys.has('arrowdown')?1:0)-(keys.has('arrowup')?1:0);const s0=touch.stick;if(s0){const R1=Math.min(L.w,L.h)*.2,yy=Math.max(-1,Math.min(1,(s0.y-s0.y0)/R1)),a=Math.abs(yy);pitchIn=a<.08?0:Math.sign(yy)*Math.pow((a-.08)/.92,1.3);}if(store.set.invert)pitchIn=-pitchIn;}
  if(!touch.stick&&!keys.size&&!thr){}else if(!plane&&touch.stick&&!held('gas')&&!held('brake')){thr=Math.max(-1,Math.min(1,-sy*1.3));if(Math.abs(thr)<.2)thr=0;}
  const hb=held('drift')||keys.has(' ');
  // ANALOG STEERING (Dec 24, owner: "motorcycles (and maybe cars too) only turn 100% of the way. They should be gradual:
  // turn more and it turns harder, less and it turns less"). The thumb's sideways travel over a wider range than the
  // walking stick (a fifth of the screen's short side), sideways only (pushing up for gas doesn't eat the steering),
  // a small dead zone and a curve that's gentle near the middle and full at the edge (how console games map an analog
  // stick), eased so the wheel moves like a hand turns it. Keys ramp in over a third of a second instead of snapping.
  let raw=0;const st0=touch.stick;
  if(st0){const R1=Math.min(L.w,L.h)*.2,x=Math.max(-1,Math.min(1,(st0.x-st0.x0)/R1)),a=Math.abs(x);raw=a<.06?0:Math.sign(x)*Math.pow((a-.06)/.94,1.55);}
  const kb=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
  if(ST.steerIn==null)ST.steerIn=0;
  if(st0)ST.steerIn+=(raw-ST.steerIn)*Math.min(1,dt*(Math.abs(raw)<Math.abs(ST.steerIn)?24:14));
  else{const rate=kb?(kb*ST.steerIn<0?9:3.2):16;ST.steerIn+=Math.max(-rate*dt,Math.min(rate*dt,kb-ST.steerIn));}
  let steer=ST.steerIn;ST.steerShow=steer;
  // shredded tires (a spike strip): weak, wobbly, sparks off the rims
  if(c2.popped){thr*=.6;steer+=Math.sin(W.time*9)*.12;const sp=Math.hypot(c2.vx,c2.vz);if(sp>13){c2.vx*=.985;c2.vz*=.985;}if(sp>4&&Math.random()<dt*16){const r=K.rgt(c2),sd=Math.random()<.5?1:-1;fx.push({kind:'bit',x:c2.x+r[0]*sd,y:c2.y+.2,z:c2.z+r[1]*sd,vx:-c2.vx*.2+(Math.random()-.5)*2,vz:-c2.vz*.2+(Math.random()-.5)*2,vy:1.5,col:[1,.8,.3],t:.4});}}
  const sub=3;let hard=0;for(let i=0;i<sub;i++){K.stepCar(c2,dt/sub,{thr:c2.health>0?thr:0,steer,hb,pitch:pitchIn});hard=Math.max(hard,K.collideWorld(c2,city));if(!W.inside)brk.car(c2);}
  if((c2.M.two||c2.M.ski)&&hard>8&&c2.driverPlayer){throwOff(c2,hard);return;}
  if(plane&&planeAfter(c2,dt,thr))return;
  if(hard>3&&!c2.M.ski){c2.health-=hard*7;cam.shake=Math.min(.6,hard*.04);SFX.crash(Math.min(1.4,hard/12));vibrate(Math.min(80,hard*4));ST.stats.crashes++;}
  // coming down from a jump: a thump, damage when it's hard; into a river = the car sinks and you swim for the bank
  if(c2.landed>0){const v=c2.landed;c2.landed=0;if(v>4){cam.shake=Math.min(.7,v*.05);SFX.crash(Math.min(1.2,v/14));vibrate(Math.min(90,v*5));}if(v>9)c2.health-=(v-9)*9;}
  if(c2.M.boat){/* boats float: the shore bump is the crash above */}
  else if(!c2.air&&inRiver(c2.x,c2.z)){SFX.splash();big('SPLASH!','#7ab8ff',2);c2.dead=true;c2.health=0;c2.sunk=true;leaveCar(true);const [bx,bz]=P.pushOut(city,player.x,player.z,.6);player.x=bx;player.z=bz;say('Your car is at the bottom of the river.',3);const i=traffic.cars.indexOf(c2);if(i>=0)traffic.cars.splice(i,1);const j=traffic.parked.indexOf(c2);if(j>=0)traffic.parked.splice(j,1);return;}
  if(c2.M.ski&&!ST.skiTold){ST.skiTold=true;say(c2.M.ski==='tube'?'Snow tube: ride the carpet up (stop on its line at the bottom), then let go down a lane. EXIT to get off.':'On skis: the stick turns, BRAKE = snowplough, DRIFT = hockey stop, GAS = skate on the flat. Stop on a lift\'s blue line to ride up; jump the park\'s kickers and spin for cash; the SLALOM starts at the top of the Front Side.',7);}
  player.x=c2.x;player.z=c2.z;player.y=c2.y+.25;player.yaw=c2.yaw;P.play(player,c2.M.ski?(c2.lift||c2.M.ski==='tube'?'sit':'crouch'):'drive');player.rig.update(dt);
  if(plane)A.set(.12+(c2.rpm||0)*(c2.M.plane==='cessna'?.55:.8),c2.throttle||0,0,true);else A.set(Math.min(1.3,Math.abs(c2.vf)/c2.M.top*1.6+.08),Math.abs(thr),c2.skid,true);
  // running people over
  for(const p of peds.concat(cops)){if(p.dead&&p.ragdoll<=0)continue;if(Math.abs(p.x-c2.x)>4||Math.abs(p.z-c2.z)>4)continue;const sp=Math.hypot(c2.vx,c2.vz);if(sp<3.5)continue;
   const h=K.vsCircle(c2,p.x,p.z,.45);if(!h)continue;if(p.ragdoll>0)continue;P.knock(p,c2.vx*1.05,c2.vz*1.05,2+sp*.12);p.hp-=sp*5;SFX.crash(.5);fx.push(...blood(p.x,p.y+1,p.z,5));
   if(p.hp<=0&&!p.dead){p.dead=true;p.deadT=0;ST.stats.killed++;crime(p.cop?3:2,null,null,{direct:p.cop,lethal:true,victim:p,why:'a hit-and-run'});if(police)police.onDeath(p);}else crime(1,null,null,{victim:p,why:'a hit-and-run'});c2.vx*=.94;c2.vz*=.94;}
  // on the sidewalk at speed: people run
  if(CITY.surfaceAt(city,c2.x,c2.z)==='walk'&&Math.abs(c2.vf)>6)threats.push({x:c2.x+c2.vx*.6,z:c2.z+c2.vz*.6,r:14,k:.5,t:.3});
  if(police&&!c2.M.boat&&!c2.M.ski&&!plane)police.driving(c2,dt);}
 // after a plane's step: a crash (buildings, the ground, another plane), the touchdown's grade, the first-time how-to
 function planeAfter(c2,dt,thr){
  if(!ST.planeTold){ST.planeTold=true;say(c2.M.plane==='cessna'?'Cessna 172: hold THRUST+ for full power, at 50 kt pull the stick DOWN to lift off (push it up to dive). Stick left/right banks you into a turn. Land slow and level (under 600 ft/min down).':`${c2.M.name}: hold THRUST+ to spool up, at ${Math.round(FL.PERF[c2.M.plane].vr*1.944)} kt stick DOWN to rotate (up dives). Bank to turn; BRAKES on the ground. Mind the stall.`,8);}
  if(air&&c2.air){const n=air.nearest(c2.x,c2.y,c2.z);if(n&&n[1]<(n[0].kind==='cessna'?7:18)+(c2.M.plane==='cessna'?4:14)*.6){c2.crashed=true;c2.health=0;air.flights.splice(air.flights.indexOf(n[0]),1);fx.push({kind:'boom',x:n[0].x,y:n[0].y,z:n[0].z,t:.8});}}
  if(c2.crashed&&!c2.burnt){c2.health=0;c2.dead=true;for(let i=0;i<30;i++)fx.push({kind:'fire',x:c2.x+(Math.random()-.5)*c2.M.L*.5,y:c2.y+1+Math.random()*3,z:c2.z+(Math.random()-.5)*c2.M.L*.5,vy:4+Math.random()*5,t:1.2});big('CRASHED','#ff5a3a',2.4);explode(c2);ST.stats.crashes++;return true;}
  if(c2.touch&&!c2.touch.said){c2.touch.said=true;const q=c2.touch.q,fpm=Math.round(c2.touch.vy*196.85);if(q==='butter'){big('BUTTER!','#7dff7a',1.6);say(`Greased it: ${fpm} ft/min.`,2);if(!ST.stats.landings)ST.stats.landings=0;ST.stats.landings++;cash(25,'a perfect landing');}else if(q==='good'){say(`Nice landing: ${fpm} ft/min.`,2);ST.stats.landings=(ST.stats.landings||0)+1;}else if(q==='hard'){cam.shake=.5;SFX.crash(.8);say(`Hard landing: ${fpm} ft/min. That'll need a look.`,2.4);}}
  if(c2.air)c2.touch=null;
  return false;}

 // how busy the streets are: the phone's Settings choice (store.set.traffic / .people, 0.5..1.5) x an automatic factor
 // that thins things out when the frame rate drops (and fills back in when it recovers)
 function dens(k){const v=store.set&&store.set[k]!=null?store.set[k]:1;return v*(W.autoK??1);}
 function autoPerf(dt){W.fpsAcc=(W.fpsAcc||0)+dt;W.fpsN=(W.fpsN||0)+1;if(W.fpsAcc<2)return;const iv=W.fpsAcc/W.fpsN;W.fpsAcc=0;W.fpsN=0;W.fps=1/iv;
  if(iv>1/36)W.autoK=Math.max(.5,(W.autoK??1)-.08);else if(iv<1/52)W.autoK=Math.min(1,(W.autoK??1)+.04);}
 function stepWorld(dt){
  if(ST.mode!=='car')A.set(0,0,0,false);
  const px=player.x,pz=player.z;
  const obstacles=[{x:px,z:pz,r:ST.mode==='car'?2.2:.6}];for(const p of peds)if(!p.dead&&CITY.surfaceAt(city,p.x,p.z)==='road')obstacles.push({x:p.x,z:p.z,r:.6});
  traffic.step(dt,{obstacles});traffic.density=dens('traffic');traffic.maintain(px,pz,30);
  // loose cars + every car vs every other near you
  const near=allCars().filter(c2=>Math.abs(c2.x-px)<70&&Math.abs(c2.z-pz)<70);
  for(const c2 of near){if(c2.loose)traffic.stepLoose(c2,dt);else if(!c2.ai&&!c2.npcBoat&&!c2.driverPlayer&&!c2.cop&&(Math.abs(c2.vx)+Math.abs(c2.vz)>.05)){K.stepCar(c2,dt,{thr:0,steer:0,hb:true});K.collideWorld(c2,city);}
   if(c2.health<=0&&!c2.dead){c2.dead=true;c2.fireT=5;if(police)police.onFire(c2);}if(c2.fireT>0){c2.fireT-=dt;if(Math.random()<dt*20)fx.push({kind:'fire',x:c2.x+(Math.random()-.5),y:c2.y+1,z:c2.z+(Math.random()-.5),vy:2,t:.6});if(c2.fireT<=0)explode(c2);}
   else if(c2.health<c2.M.hp*.35&&Math.random()<dt*8)fx.push({kind:'smoke',x:c2.x+Math.sin(c2.yaw)*c2.M.L*.4,y:c2.y+1,z:c2.z+Math.cos(c2.yaw)*c2.M.L*.4,vy:1.4,t:1.4});
   if(c2.alarm>0){c2.alarm-=dt;if(Math.random()<dt*2)SFX.alarm();}if(c2.say){c2.say.t-=dt;if(c2.say.t<=0)c2.say=null;}}
  for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){const a=near[i],b=near[j];if(a===b||Math.abs(a.x-b.x)>7||Math.abs(a.z-b.z)>7||Math.abs((a.y||0)-(b.y||0))>1.3)continue;const h=K.vsCar(a,b);if(!h)continue;
   if(a.ai&&!b.driverPlayer&&b.ai){continue;}// two traffic cars don't bump each other (they keep their distance)
   const imp=K.resolveCars(a,b,h);if(imp>2){for(const q of [a,b]){q.health-=imp*6;if(q.ai)traffic.loosen(q);}if(a.driverPlayer||b.driverPlayer){const mine=a.driverPlayer?a:b;if(mine.M.two&&imp>7){throwOff(mine,imp);continue;}SFX.crash(Math.min(1.4,imp/10));cam.shake=Math.min(.5,imp*.04);const other=a.driverPlayer?b:a;if(other.cop)crime(2,null,null,{direct:true,why:'ramming a police car'});else if(imp>6&&(other.ai||other.loose)&&police)police.offence('crash');}}}
  for(const p of peds){if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
   if(p.down>0&&!p.dead){if(p.ragdoll>0)P.stepPed(p,dt,envFor());else{p.down-=dt;if(p.down<1.05&&!p.gotUp){p.gotUp=true;P.play(p,'getUp',{fade:.1,restart:true,speed:1.4});}if(p.down<=0){p.gotUp=false;p.hitT=0;if(p.after){const a=p.after;p.after=null;afterLanding(p,a);}else if(!p.hostile)P.play(p,'idle');}}}
   else if(p.ride&&river&&river.ridePed(p,dt)){}/* riding a riverboat (mw/riverboats.js) */else if(p.hostile&&!p.dead&&!(p.ragdoll>0))stepFighter(p,dt);else if(!p.dead||p.ragdoll>0)P.stepPed(p,dt,envFor());
   if(p.commuteT!=null&&!p.scen&&!p.fear&&!p.dead){p.commuteT-=dt;if(p.commuteT<=0&&p.ring){const r=p.ring;p.scen='enter';p.scenAnim='interact';p.scenT=1.1;p.scenYaw=Math.atan2((r.x0+r.x1)/2-p.x,(r.z0+r.z1)/2-p.z);p.commuteT=null;p.inside=true;}}
   if(p.inside&&p.scen!=='enter')p.gone=true;/* through the door */
   if(p.talkT>0)p.talkT-=dt;p.rig.update(dt);if(p.faceT)p.faceT.tick();}
  for(const p of cops)if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
  for(const p of cops)if(p.dead||p.ragdoll>0)P.stepPed(p,dt,envFor());
  if(police)police.step(dt);for(const p of cops){p.rig.update(dt);}
  keepPeds(px,pz,Math.round((KI.insideFence(px,pz)?44:34)*dens('people')*(1-.4*(W.wx?W.wx.rain:0))));
  if(kiR&&px>-900&&px<700&&pz<-1400&&pz>-3000){for(const tr of kiR.trains)kiR.stepTrain(tr,dt,W.ride&&W.ride.tr===tr);const dn=kiR.stepDrop(dt);if(dn==='done'&&W.ride&&W.ride.kind==='drop')W.ride.done=true;}
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t-=dt;if(f.vy!=null){f.y+=f.vy*dt;}if(f.kind==='bit'){f.x+=f.vx*dt;f.z+=f.vz*dt;f.vy-=12*dt;}
   if(f.kind==='part'){const g0=CITY.heightAt(f.x,f.z)+.04;f.x+=f.vx*dt;f.z+=f.vz*dt;if(f.y>g0){f.vy-=14*dt;f.rot+=f.spin*dt;}else{f.y=g0;if(f.vy<-2){f.vy*=-.3;f.vx*=.6;f.vz*=.6;f.spin*=.5;}else{f.vy=0;f.vx*=Math.max(0,1-dt*5);f.vz*=Math.max(0,1-dt*5);f.spin=0;f.rot=Math.round(f.rot/Math.PI)*Math.PI;}}}
   if(f.t<=0)fx.splice(i,1);}
  if(player.faceT)player.faceT.tick();
  const sirenK=traffic.cars.reduce((m,c2)=>c2.siren?Math.max(m,1-Math.hypot(c2.x-px,c2.z-pz)/120):m,0);A.siren(Math.max(0,sirenK),performance.now()/1000);
  {const H=police&&police.S.heli;A.heli(H&&!W.inside?1-Math.hypot(H.x-px,H.z-pz)/260:0);}
  stepWeather(dt);{const rn=W.wx?W.wx.rain||0:0;W.wetK=Math.max(0,Math.min(1,(W.wetK||0)+(rn>.05?dt*.12*rn:-dt*.01)));}A.rain(Math.max(W.windK||0,W.inside?0:(W.wx?W.wx.rain:0)));
  if(ST.mode==='car'&&ST.car){ST.car.gripK=1-.32*(W.wx?W.wx.rain:0);store.stats.miles+=Math.abs(ST.car.vf||0)*dt/1609;}
  if(cam.shake>0)cam.shake-=dt;}
 function explode(c2){c2.burnt=true;SFX.boom();cam.shake=.8;fx.push({kind:'boom',x:c2.x,y:c2.y+1,z:c2.z,t:.6});for(let i=0;i<16;i++)fx.push({kind:'fire',x:c2.x+(Math.random()-.5)*3,y:c2.y+1,z:c2.z+(Math.random()-.5)*3,vy:3+Math.random()*3,t:.8});
  threats.push({x:c2.x,z:c2.z,r:40,k:1,t:1});const d=Math.hypot(player.x-c2.x,player.z-c2.z);if(d<6){if(ST.car===c2)wasted();else hurt((6-d)*14);}
  for(const p of peds.concat(cops)){const dd=Math.hypot(p.x-c2.x,p.z-c2.z);if(dd<6&&!p.dead){p.dead=true;p.deadT=0;P.knock(p,(p.x-c2.x)*2,(p.z-c2.z)*2,6);}}
  c2.vx=0;c2.vz=0;if(ST.car===c2&&ST.mode==='car')wasted();}

 // ---------------------------------------------------------------- camera
 // a plane: chase from behind and a little above, the boom grows with the plane, the view follows the climb; drag to look round
 function planeCam(dt){const c2=ST.car,L=c2.M.L,d=L*1.2+(c2.M.plane==='cessna'?9:16),gam=c2.gam||0;
  if(cam.userT<=0){let dy=c2.yaw-cam.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;cam.yaw+=dy*Math.min(1,dt*2.4);cam.pitch+=((.17-gam*.55)-cam.pitch)*Math.min(1,dt*2.2);}
  const cp=Math.cos(cam.pitch),fwd=[Math.sin(c2.yaw),Math.cos(c2.yaw)],ah=L*.25;cam.tx=c2.x+fwd[0]*ah;cam.ty=c2.y+c2.M.H*.5+Math.sin(gam)*ah;cam.tz=c2.z+fwd[1]*ah;
  cam.x=cam.tx-Math.sin(cam.yaw)*cp*d;cam.y=cam.ty+Math.sin(cam.pitch)*d;cam.z=cam.tz-Math.cos(cam.yaw)*cp*d;const gh=CITY.heightAt(cam.x,cam.z)+1.4;if(cam.y<gh)cam.y=gh;
  cam.fov+=((1.02+Math.min(.22,Math.abs(c2.as||0)*.0018))-cam.fov)*Math.min(1,dt*2);}
 // car camera modes (the CAM button): 1 = closer chase, 2 = hood, 3 = cinematic (fixed spots along the road, cut every few seconds)
 function carCam(dt){const m=store.set.cam|0,c2=ST.car;if(m===0)return false;const [fx,fz]=K.fwd(c2);
  if(m===2){const L=c2.M.L;cam.x=c2.x+fx*L*.32;cam.y=c2.y+c2.M.H*.92+.2;cam.z=c2.z+fz*L*.32;cam.tx=c2.x+fx*30;cam.ty=c2.y+c2.M.H*.6;cam.tz=c2.z+fz*30;return true;}
  if(m===3){const sp=Math.hypot(c2.vx,c2.vz),C2=W.cine;if(!C2||Math.hypot(C2.x-c2.x,C2.z-c2.z)>55||W.time-C2.t>7){const ah=12+sp*1.4,side=Math.random()<.5?1:-1,[rx,rz]=K.rgt(c2);W.cine={x:c2.x+fx*ah+rx*side*(6+Math.random()*5),y:.8+Math.random()*3.5,z:c2.z+fz*ah+rz*side*(6+Math.random()*5),t:W.time};}
   const q=W.cine;cam.x=q.x;cam.y=q.y;cam.z=q.z;cam.tx=c2.x;cam.ty=c2.y+.9;cam.tz=c2.z;return true;}
  cam.dist+=(4.6+Math.abs(c2.vf)*.04-cam.dist)*Math.min(1,dt*2);return false;}
 function camera(dt){if(cam.over&&W.phase==='play'){const o=cam.over;cam.x=o[0];cam.y=o[1];cam.z=o[2];cam.tx=o[3];cam.ty=o[4];cam.tz=o[5];return;}/* debug.camAt */if(W.ride){rideCam(dt);return;}if(W.photo){cam.dist+=(W.photo.dist-cam.dist)*Math.min(1,dt*6);}
  else if(ST.mode==='car'&&ST.car&&ST.car.M.plane&&W.phase==='play'){planeCam(dt);return;}
  else if(ST.mode==='car'&&ST.car&&carCam(dt))return;
  if(acts&&acts.stunt&&ST.car&&ST.car.air&&ST.mode==='car'){const c2=ST.car,r=acts.stunt.r,side=1;const sx=c2.x+r.rx*12*side-r.fx*4,sz=c2.z+r.rz*12*side-r.fz*4,k=Math.min(1,dt*4);cam.x+=(sx-cam.x)*k;cam.y+=(c2.y+3-cam.y)*k;cam.z+=(sz-cam.z)*k;cam.tx=c2.x;cam.ty=c2.y+.8;cam.tz=c2.z;return;}if(cam.over){const o=cam.over;cam.x=o[0];cam.y=o[1];cam.z=o[2];cam.tx=o[3];cam.ty=o[4];cam.tz=o[5];return;}if(W.phase!=='play'||!player)return;
  if(ST.mode==='car'&&ST.car){const c2=ST.car,sp=Math.abs(c2.vf);let want=c2.yaw;if(c2.vf<-2)want=c2.yaw;if(cam.userT<=0){let d=want-cam.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;cam.yaw+=d*Math.min(1,dt*3.2);cam.pitch+=(.2-cam.pitch)*Math.min(1,dt*2);}
   /* big vehicles (owner, Dec 26: the camera sat inside the bus): the boom grows with the length, the target with the height */
   const big=c2.M.L>6.2?1:0,d0=Math.max(7,c2.M.L*.55+5.2),ty0=Math.max(1.5,(c2.M.H||1.5)*.95);if(big)cam.pitch+=(.27-cam.pitch)*Math.min(1,dt*2);
   if((store.set.cam|0)!==1)cam.dist+=((d0+sp*.07)-cam.dist)*Math.min(1,dt*2);cam.fov+=((1.05+Math.min(.28,sp*.006))-cam.fov)*Math.min(1,dt*2);cam.tx=c2.x;cam.ty=c2.y+ty0;cam.tz=c2.z;}
  else{cam.dist+=(4.8-cam.dist)*Math.min(1,dt*3);cam.fov+=(1.05-cam.fov)*Math.min(1,dt*3);cam.tx+=(player.x-cam.tx)*Math.min(1,dt*14);cam.ty+=(player.y+1.55-cam.ty)*Math.min(1,dt*10);cam.tz+=(player.z-cam.tz)*Math.min(1,dt*14);}
  // pull in when a building is behind
  const dx=-Math.sin(cam.yaw)*Math.cos(cam.pitch),dy=Math.sin(cam.pitch),dz=-Math.cos(cam.yaw)*Math.cos(cam.pitch);let d=cam.dist;
  for(let k=.6;k<cam.dist;k+=.4){const x=cam.tx+dx*k,y=cam.ty+dy*k,z=cam.tz+dz*k;let hit=false;for(const b of city.index.near(x,z,.5))if(b.kind==='bldg'&&x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3&&y<b.top+.5){hit=true;break;}if(!hit&&river&&river.deck&&river.solidAt(x,y,z))hit=true;/* the riverboat's cabins and decks */if(hit){d=Math.max(.8,k-.4);break;}}
  cam.cd=cam.cd==null?d:Math.min(d,cam.cd+(d-cam.cd)*Math.min(1,dt*3));if(d<cam.cd)cam.cd=d;
  cam.x=cam.tx+dx*cam.cd;cam.y=Math.max(.5,cam.ty+dy*cam.cd);cam.z=cam.tz+dz*cam.cd;
  if(ST.drunk>0){const k=Math.min(1,ST.drunk/15),tt=W.time||0;cam.x+=Math.sin(tt*1.1)*.35*k;cam.y+=Math.sin(tt*1.7)*.15*k;cam.tx+=Math.sin(tt*.9)*.3*k;}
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
  const vp=LT.shadowView(cx,cz,sun);if(!R.shadowBegin(vp,LT.SH_SIZE))return;const I0=G.placeY(0,0,0,0);for(const wd of nearWorlds(cam.tx,cam.tz,500))for(const m of wd.casters){const b=m.box;if(b&&(b.x1<cx-260||b.x0>cx+260||b.z1<cz-260||b.z0>cz+260))continue;R.shadowDraw(m.m,I0);}R.shadowEnd();}
 // the car you're in (or next to) throws two headlight beams; the two nearest other moving cars one each
 function headlights(day){if(day.lamps<=0)return [];const out=[],on=day.lamps;
  const beams=(c2,two)=>{const f=[Math.sin(c2.yaw),0,Math.cos(c2.yaw)],r=[Math.cos(c2.yaw),0,-Math.sin(c2.yaw)],L=c2.M.L/2;
   for(const sx of two?[-1,1]:[0])out.push({p:[c2.x+f[0]*(L+.3)+r[0]*sx*.6,(c2.y||0)+.75,c2.z+f[2]*(L+.3)+r[2]*sx*.6],c:[2.6*on,2.4*on,2*on],r:34,dir:nrm([f[0],-.12,f[2]]),cos:.86});};
  const mine=ST.mode==='car'&&ST.car?ST.car:null;if(mine&&!mine.burnt)beams(mine,true);
  const near=traffic.cars.filter(c2=>c2!==mine&&!c2.burnt).map(c2=>[Math.hypot(c2.x-cam.tx,c2.z-cam.tz),c2]).filter(a=>a[0]<70).sort((a,b)=>a[0]-b[0]).slice(0,2);
  for(const [,c2] of near)beams(c2,false);
  // the helicopter's searchlight on you (or on where they last saw you)
  const H=police&&police.S.heli;if(H&&!H.leaving){const L0=police.S.searching&&police.S.lastSeen?police.S.lastSeen:player;out.unshift({p:[H.x,H.y-1.2,H.z],c:[6*on,6*on,5.4*on],r:95,dir:nrm([L0.x-H.x,-(H.y-1.2),L0.z-H.z]),cos:.975});}
  return out;}

 // ---------------------------------------------------------------- drawing
 let lastT=0;const tmpM=new Float32Array(16);
 function draw(t){const dt=Math.min(.05,t-lastT||.016);lastT=t;
  hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hud.width,hud.height);hx.setTransform(L.k,0,0,L.k,0,0);
  if(!world||!traffic||W.failed){drawLoading();return;}
  camera(dt);const w=Math.round(L.w*L.k*(L.k>1.4?.8:1)),h=Math.round(L.h*L.k*(L.k>1.4?.8:1));
  const sh=cam.shake>0?cam.shake*.25:0;const eye=[cam.x+(Math.random()-.5)*sh,cam.y+(Math.random()-.5)*sh,cam.z+(Math.random()-.5)*sh],tgt=[cam.tx,cam.ty,cam.tz];
  // up in a plane you see much further: the far plane + the fog follow the height above the ground (on its wheels 1.4 km)
  const fly=ST.mode==='car'&&ST.car&&ST.car.M.plane&&!W.inside?Math.max(0,ST.car.y-CITY.heightAt(ST.car.x,ST.car.z)):-1,farD=fly>=0?Math.min(5400,1400+fly*5):900;W.farM=farD;
  const proj=G.perspective(cam.fov,w/h,W.ride?.07:fly>=0?.6:.25,farD),view=G.lookAt(eye,tgt,W.ride&&cam.up?cam.up:[0,1,0]);W.vp=mulM(proj,view);
  W.hour=(W.hour+dt*W.timeK*24/LT.DAY_SECS)%24;const day=LT.dayState(W.hour);W.day=day;
  let frame;if(W.inside&&IN.ROOMS[W.inside].outdoor)frame={sun:day.sun,skyTop:day.skyTop,skyHor:day.skyHor,sky:day.sky,ground:day.ground,sunCol:day.sunCol,fog:day.fog,fogNear:300,fogFar:900,clear:day.skyHor||day.fog,stars:day.stars,moon:day.moon};else if(W.inside)frame={sun:day.sun,skyTop:day.skyTop,skyHor:day.skyHor,sky:[.55,.6,.68],ground:[.3,.27,.24],sunCol:[1.2,1.1,.95],fog:[.15,.12,.1],fogNear:300,fogFar:600,clear:[.15,.12,.1]};
  else{updateShadow(day,eye,tgt);const NW=nearWorlds(cam.tx,cam.tz),lights=LT.pickLights(NW.length===1?NW[0].lampPos:NW.flatMap(w=>w.lampPos),cam.tx,cam.tz,day.lamps,headlights(day));
   frame={sun:day.sun,skyTop:day.skyTop,skyHor:day.skyHor,skyBot:day.skyBot,sunCol:day.sunCol,sunGlow:day.sunGlow,sky:day.sky,ground:day.ground,fog:day.fog,fogNear:130,fogFar:900,hfog:0,clear:day.fog,
    shadowK:day.shadowK,lights,stars:day.stars,moon:day.moon};frame.sunSky=day.sunSky;applyWeather(frame,day);}
  // the film look (Dec 24): filmic tone mapping + a light grade, sun glints, wet streets in the rain (Settings: FILM LOOK)
  if(frame&&store.set.film!==false){frame.tone=1;frame.expo=day.night>.5?.95:.74;frame.spec=W.inside?.12:.28;frame.wet=W.inside?0:Math.min(1,(W.wetK||0));}
  if(frame&&!W.inside){frame.cloud=.45+.55*((W.wx&&W.wx.k)||0);frame.cloudT=W.time||0;}
  if(frame&&fly>=0&&!W.inside){const k=farD/900;frame.fogFar=Math.min(farD*.97,(frame.fogFar||900)*k);frame.fogNear=Math.max(frame.fogNear||130,(frame.fogNear||130)*k*1.6);}
  if(!R.begin({w,h,view,proj,eye,...frame,sun:frame.sun}))return;
  const I=G.placeY(0,0,0,0);
  if(W.inside){const rm=meshOf(W.inside);for(const m of rm.meshes)if(m.m)R.draw(m.m,I,{tex:m.tex,cut:m.cut??.02,unlit:.35});for(const m of rm.glow)R.draw(m.m,I,{tex:m.tex,cut:m.cut??.02,unlit:m.unlit});
   // (faces are painted once their picture has loaded: keep asking, like the street people)
   if(W.inside==='slowride'&&carlos){carlos.rig.update(dt);if(carlos.faceT)carlos.faceT.tick();drawPerson(carlos,3);}
   for(const f of folks[W.inside]||[]){f.rig.update(dt);if(f.faceT)f.faceT.tick();drawPerson(f,3);}if(W.phase==='play'&&ST.mode==='foot')drawPerson(player,2);drawHUD(t);return;}
  for(const wd of nearWorlds(cam.tx,cam.tz,Math.max(1000,W.farM||0))){
  for(const m of wd.meshes){if(m.box&&!inView(m.box,W.vp))continue;if(m.box&&(m.key==='sign'||m.key==='rsign'||m.key==='biz'||m.key==='bizd')){const b=m.box,dx=Math.max(b.x0-eye[0],0,eye[0]-b.x1),dz=Math.max(b.z0-eye[2],0,eye[2]-b.z1);if(dx*dx+dz*dz>380*380)continue;}const mk=masks[m.key];R.draw(m.m,I,{tex:m.tex,cut:.02,emis:mk&&day.glow>0?mk.tex:null,glow:day.glow,lit:day.lit,win:mk?mk.win:null,unlit:m.key==='sign'?day.night*.45:m.key==='biz'?day.night*.9:m.key==='bizd'?day.night*.15:0,back:m.back});}
  if(wd.ao)for(const a of wd.ao)if(inView(a.box,W.vp))R.draw(a.m,I,{tint:[0,0,0,1],unlit:1,blend:true,noDepthWrite:true});
  for(const b of wd.boards)R.draw(b.m,I,{tex:adTex[b.ad]||R.white,unlit:.55+day.night*.35});
  // turning things (wind turbines, the Ferris wheel) and the L trains going round the Loop
  if(wd.spin)for(const sp of wd.spin){if(Math.abs(sp.x-eye[0])+Math.abs(sp.z-eye[2])>1100)continue;R.draw(wd.spinM[sp.key],spinMat(sp.x,sp.y,sp.z,sp.yaw,sp.a0+t*sp.w),{});}
  if(wd.movers)for(const mv of wd.movers){if(Math.abs(mv.path[0][0]-eye[0])+Math.abs(mv.path[0][1]-eye[2])>1600)continue;for(let k=0;k<mv.cars;k++){const q=pathAt(mv,mv.off+t*mv.speed-k*mv.gap);if(mv.ground&&Math.abs(q.x-eye[0])+Math.abs(q.z-eye[2])>520)continue;R.draw(wd.movM[mv.key],G.placeY(q.x,mv.ground?mv.y+CITY.heightAt(q.x,q.z):mv.y,q.z,q.yaw),{});}}
  if(wd.lamps)R.draw(wd.lamps,I,{unlit:1,tint:day.lamps>0?[1+day.lamps*.5,.95+day.lamps*.3,.8+day.lamps*.1,1]:[.62,.62,.58,1]});
  // traffic lights
  const tt=traffic.t;for(let g=0;g<4;g++)for(const d of ['ns','ew']){const st=TR.light(d,tt+TR.GRP_OFF*g);for(const k of ['r','y','g']){const m=wd.bulbMesh[g+d+k];if(!m)continue;const on=st===k,col=k==='r'?[1,.12,.08,1]:k==='y'?[1,.75,.1,1]:[.2,1,.35,1];R.draw(m,I,{unlit:1,tint:on?col:[.12,.12,.12,1]});}}}
  // cars
  const fx0=Math.sin(cam.yaw),fz0=Math.cos(cam.yaw);
  const vis=(x,z,r,far=420)=>{const dx=x-eye[0],dz=z-eye[2],d=Math.hypot(dx,dz);if(d<r+6)return true;if(d>far)return false;return (dx*fx0+dz*fz0)/d>-.25;};
  const shA=.32+.25*(day.shadowK||0);
  if(!W.inside)brk.draw(vis,day&&day.lamps>.3);
  const glassList=[];
  for(const c2 of allCars()){if(!vis(c2.x,c2.z,c2.M.plane?c2.M.L*.7:4,c2.M.plane?1600:c2.parked?150:240))continue;drawCar(c2,t,day,glassList);
   {const dd=Math.hypot(c2.x-eye[0],c2.z-eye[2]);if(dd<60){if(c2.driverPlayer&&player&&ST.mode==='car'){if(!c2.M.plane)drawSeated(player,c2,dd,0);if(c2.lift&&!c2.lift.carpet){for(const wd of nearWorlds(c2.x,c2.z,50))if(wd.movM&&wd.movM.chair){R.draw(wd.movM.chair,G.placeY(c2.x,c2.y+2.85,c2.z,0),{});break;}}}else if((occupied(c2)||c2.jacked&&c2.driver&&!c2.driverPlayer)&&!(ST.enter&&ST.enter.car===c2&&ST.enter.pulled)){const dp=driverPerson(c2);if(dp)drawSeated(dp,c2,dd,dt);}/* still in the seat while you open the door (Dec 26: they vanished until pulled out) */}else if(c2.driver&&c2.driver.p&&dd>110)c2.driver.p=null;}
   if(flatQuad&&Math.hypot(c2.x-eye[0],c2.z-eye[2])<120)R.draw(flatQuad,boxM(c2.x,(c2.y||0)+.035,c2.z,c2.yaw,c2.M.Wd*.62,1,c2.M.L*.58),{tex:blob,tint:[0,0,0,shA],unlit:1,blend:true,noDepthWrite:true});}
  // people
  const peopleList=(player&&W.phase==='play'&&(ST.mode==='foot'||W.ride&&W.ride.kind==='river')?[player]:[]).concat(peds,cops);
  for(const p of peopleList){if(!vis(p.x,p.z,2,110))continue;const d=Math.hypot(p.x-eye[0],p.z-eye[2]);drawPerson(p,d);
   if(flatQuad&&d<60&&!(p.ragdoll>0)&&!(p===player&&ST.mode==='ride'))R.draw(flatQuad,boxM(p.x,p.y+.03,p.z,0,.45,1,.45),{tex:blob,tint:[0,0,0,shA*.9],unlit:1,blend:true,noDepthWrite:true});}
  // the police helicopter (and its searchlight beam at night) and the roadblocks' spike strips
  if(kiR&&eye[0]>-900&&eye[0]<700&&eye[2]<-1300&&eye[2]>-3000)drawKI(day);
  W.drawT=t;if(eeg&&eye[0]>3000)eeg.draw(day,t,eye);
  for(const q of W.pois){if(!q.patio||Math.abs(q.x-eye[0])>110||Math.abs(q.z-eye[2])>110)continue;for(const [x,z] of q.patio.tabs){const y=CITY.heightAt(x,z)+.15;R.draw(unitBox,boxM(x,y+.36,z,0,.05,.36,.05),{tint:[.3,.3,.32,1]});R.draw(unitBox,boxM(x,y+.74,z,0,.42,.025,.42),{tint:[.9,.9,.88,1]});
    R.draw(unitBox,boxM(x,y+1.2,z,0,.025,1.2,.025),{tint:[.5,.5,.5,1]});R.draw(unitBox,boxM(x,y+2.35,z,0,1.2,.05,1.2),{tint:q.kind==='bar'?[.15,.35,.2,1]:[.75,.2,.18,1]});for(const s of [-1,1])R.draw(unitBox,boxM(x+(-(q.nz||0))*s*.62,y+.23,z+(q.nx||0)*s*.62,0,.2,.23,.2),{tint:[.25,.22,.2,1]});}}
  for(const p of peds)if(p.tourist&&p.scen==='photo'&&((W.time||0)*1.1+p.t*.37)%3.2<.07&&Math.abs(p.x-eye[0])<60&&Math.abs(p.z-eye[2])<60)R.draw(unitBox,boxM(p.x+Math.sin(p.yaw)*.35,(p.y||0)+1.55,p.z+Math.cos(p.yaw)*.35,0,.09,.09,.09),{tint:[3,3,3,1],unlit:1});
  if(scenes)scenes.draw(eye);
  if(air)air.draw(eye,t,day);
  if(river)river.draw(eye,t,day,world.atlasTex);
  if(boats)boats.draw(eye,t,allCars().filter(c3=>c3.M.boat&&Math.abs(c3.x-eye[0])<200&&Math.abs(c3.z-eye[2])<200));
  for(const a of W.atms||[]){if(Math.abs(a.x-eye[0])>80||Math.abs(a.z-eye[2])>80)continue;const y=CITY.heightAt(a.x,a.z)+.15;R.draw(unitBox,boxM(a.x,y+.8,a.z,0,.32,.8,.26),{tint:[.16,.3,.52,1]});R.draw(unitBox,boxM(a.x,y+1.22,a.z,0,.24,.16,.27),{tint:[.5,.9,1.2,1],unlit:1});R.draw(unitBox,boxM(a.x,y+1.75,a.z,0,.34,.12,.28),{tint:[.2,.8,.45,1],unlit:.6});}
  for(const d of W.docks||[]){if(Math.abs(d.x-eye[0])>90||Math.abs(d.z-eye[2])>90)continue;const y=CITY.heightAt(d.x,d.z);R.draw(unitBox,boxM(d.x,y+.06,d.z-.45,0,1.75,.06,.12),{tint:[.25,.25,.27,1]});
   for(let i=0;i<5;i++)R.draw(unitBox,boxM(d.x+(i-2)*.8,y+.45,d.z-.45,0,.04,.4,.04),{tint:[.6,.6,.62,1]});R.draw(unitBox,boxM(d.x+2.1,y+.9,d.z-.45,0,.22,.9,.18),{tint:[...d.col,1]});}
  if(police){const H=police.S.heli;if(H&&Math.hypot(H.x-eye[0],H.z-eye[2])<600)drawHeli(H,t,day);
   for(const b of police.S.blocks){if(!vis(b.sx,b.sz,8))continue;const yaw=Math.atan2(b.ux,b.uz);R.draw(unitBox,boxM(b.sx,.06,b.sz,yaw,b.half,.04,.32),{tint:[.15,.15,.16,1]});
    for(let q=-b.half+.3;q<b.half;q+=.55)R.draw(unitBox,boxM(b.sx+b.uz*q,.14,b.sz-b.ux*q,yaw+.78,.06,.08,.06),{tint:[.7,.72,.75,1]});}}
  // the car windows last (see-through, so you can see who's driving)
  for(const [m,M2,dn] of glassList)R.draw(m,M2,{tint:[.32,.38,.44,.5],alpha:.5,noDepthWrite:true,dents:dn,gloss:1});
  // pickups + markers + effects (blended)
  for(const pk of pickups){if(!vis(pk.x,pk.z,2))continue;const col=pk.kind==='cash'?[.3,1,.35,1]:pk.kind==='gun'?[1,.85,.3,1]:pk.kind==='health'?[1,.3,.3,1]:pk.kind==='armor'?[.3,.6,1,1]:[1,.6,.2,1];
   R.draw(unitBox,boxM(pk.x,.9+Math.sin(t*3+pk.x)*.15,pk.z,t*2,.35,.35,.35),{tint:col,unlit:.7});}
  if(W.phase==='play'&&!W.inside){for(const q of W.pois){if(q.kind!=='spray'||Math.abs(q.x-eye[0])+Math.abs(q.z-eye[2])>90)continue;const mx=q.x+q.nx*2.5,mz=q.z+q.nz*2.5,pu=1+Math.sin(t*3)*.04;R.draw(cylMesh,boxM(mx,.06,mz,0,3.2*pu,.12,3.2*pu),{tint:[.7,.3,1,.35],unlit:1,alpha:.35,noDepthWrite:true});}
   for(const q of W.shops){if(Math.abs(q.x-player.x)>16||Math.abs(q.z-player.z)>16)continue;const col=PL.POI_STYLE[q.type==='diner'?'food':q.type==='pawn'?'guns':q.type==='mart'?'shop':q.type]?.col||'#ffd23a',n=parseInt(col.slice(1),16);R.draw(unitBox,boxM(q.x-q.nx*.95,1.15,q.z-q.nz*.95,Math.atan2(q.nx,q.nz),.55,1.15,.03),{tint:[(n>>16)/255,((n>>8)&255)/255,(n&255)/255,.22],unlit:1,alpha:.22,noDepthWrite:true});}}
  for(const m of (W.phase==='play'?jobMarkers():[])){if(!vis(m.x,m.z,3))continue;const pulse=1+Math.sin(t*4)*.05;const mr=m.kind==='cp'?(m.big?7:4.5):2,mh=m.kind==='cp'?9:m.flag?5:3;R.draw(cylMesh,boxM(m.x,.2,m.z,0,mr*pulse,mh,mr*pulse),{tint:[...m.col,m.flag?.22:.35],unlit:1,alpha:.35,noDepthWrite:true});
   R.draw(unitBox,boxM(m.x,4.2+Math.sin(t*3)*.3,m.z,t*1.5,.45,.45,.45),{tint:[...m.col,1],unlit:1});}
  for(const f of fx){if(f.kind==='tracer'){R.draw(unitBox,segM(f.x0,f.y0,f.z0,f.x1,f.y1,f.z1,.03),{tint:[1,.9,.5,.8],unlit:1,alpha:.8});}
   else if(f.kind==='flash')R.draw(unitBox,boxM(f.x,f.y,f.z,Math.random()*3,.18,.18,.18),{tint:[1,.85,.4,1],unlit:1});
   else if(f.kind==='bit')R.draw(unitBox,boxM(f.x,f.y,f.z,0,.06,.06,.06),{tint:[...f.col,1],unlit:.3});
   else if(f.kind==='part'){const c0=Math.cos(f.yaw),s0=Math.sin(f.yaw),M0=new Float32Array([c0,0,-s0,0,0,1,0,0,s0,0,c0,0,f.x,f.y,f.z,1]),cr=Math.cos(f.rot),sr=Math.sin(f.rot),Mr=new Float32Array([1,0,0,0,0,cr,sr,0,0,-sr,cr,0,0,0,0,1]);R.draw(unitBox,mulM(mulM(M0,Mr),boxM(0,0,0,0,f.sz[0],f.sz[1],f.sz[2])),{tint:[...f.col,1]});}
   else if(f.kind==='smoke'){const k=1.4-f.t,sv=f.dark?.12:.3;R.draw(unitBox,boxM(f.x,f.y,f.z,f.t,.3+k*.5,.3+k*.5,.3+k*.5),{tint:[sv,sv,sv,.5*f.t],unlit:.4,alpha:.5*f.t,noDepthWrite:true});}
   else if(f.kind==='fire'){const k=f.t;R.draw(unitBox,boxM(f.x,f.y,f.z,f.t*5,.25+k*.3,.25+k*.3,.25+k*.3),{tint:[1,.5+k*.4,.1,.8],unlit:1,alpha:.8,noDepthWrite:true});}
   else if(f.kind==='boom'){const k=.6-f.t;R.draw(unitBox,boxM(f.x,f.y,f.z,0,1+k*12,1+k*10,1+k*12),{tint:[1,.7,.2,f.t],unlit:1,alpha:f.t,noDepthWrite:true});}}
  if(W.festNear&&day&&day.lamps>.05){const n=day.lamps;for(let i=0;i<BH.BULBS.length;i++){const b=BH.BULBS[i],y=CITY.heightAt(b[0],b[2])+b[1];R.draw(unitBox,boxM(b[0],y,b[2],0,.07,.07,.07),{tint:[1.3,1.1,.7,1],unlit:1});if(i%3===0)glows.push([b[0],y,b[2],.32*n,[1,.8,.45]]);}}
  drawGlows(eye,day);
  if(W.photo&&W.photo.snap){W.photo.snap=false;snapPhoto();}
  drawHUD(t);}
 // ---- light halos (Dec 24): the cheap stand-in for bloom. Every lit lamp, head light and tail light gets a soft additive
 // sprite facing the camera, so lights read as bright at night the way a camera sees them.
 const glows=[];
 function glow(M,x,y,z,s,c){if(glows.length>160)return;glows.push([M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14],s,c]);}
 function drawGlows(eye,day){const nt=day?day.lamps:0;if(nt>.05&&!W.inside){let n=0;const cx=cam.tx,cz=cam.tz;
   for(const wd of nearWorlds(cx,cz,200))for(const l of wd.lampPos){if(l[1]<-999)continue;const dx=l[0]-cx,dz=l[2]-cz;if(dx*dx+dz*dz>150*150)continue;if(++n>90)break;glows.push([l[0],l[1]+.05,l[2],1.7*nt,[1,.82,.55]]);}}
  if(!glows.length)return;
  for(const [x,y,z,s,c] of glows){const tx=eye[0]-x,ty=eye[1]-y,tz=eye[2]-z,d=Math.hypot(tx,ty,tz)||1;const f=[tx/d,ty/d,tz/d];
   // grows a little with distance so far lights still read, fades out very close
   const sz=s*(.6+Math.min(2.2,d/40)),a=Math.min(1,d/3)*.55;let r=[f[2],0,-f[0]];const rl=Math.hypot(r[0],r[2])||1;r=[r[0]/rl,0,r[2]/rl];const u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];
   const M=new Float32Array([r[0]*sz,r[1]*sz,r[2]*sz,0, f[0],f[1],f[2],0, -u[0]*sz,-u[1]*sz,-u[2]*sz,0, x+f[0]*.35,y+f[1]*.35,z+f[2]*.35,1]);
   R.draw(flatQuad,M,{tex:blob,tint:[c[0],c[1],c[2],a],unlit:1,add:true,cut:0,shadow:0});}
  glows.length=0;}
 // Kings Island's trains (cars along the track, riders' heads, lap bars) and the drop tower's ring of seats
 function frameM(x,y,z,F,hx,hy,hz){const o=new Float32Array(16);o[0]=-F.rx*hx;o[1]=-F.ry*hx;o[2]=-F.rz*hx;o[4]=F.ux*hy;o[5]=F.uy*hy;o[6]=F.uz*hy;o[8]=F.fx*hz;o[9]=F.fy*hz;o[10]=F.fz*hz;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;}
 function drawKI(day){const lit=day&&day.night>.5;
  for(const tr of kiR.trains){const c=tr.c,riding=W.ride&&W.ride.tr===tr;for(let k=0;k<c.cars;k++){const P0=kiR.carPose(tr,k),F=P0.F,inv=c.invert?-1:1;
    if(riding&&k===0&&c.invert){// in the Banshee's front seat: just the shoulder bars either side of you (the car is above and behind)
     for(const sr of [-.46,.46]){const bx=P0.x-F.rx*sr+F.fx*.5-F.ux*.12,by=P0.y-F.ry*sr+F.fy*.5-F.uy*.12,bz=P0.z-F.rz*sr+F.fz*.5-F.uz*.12;R.draw(unitBox,frameM(bx,by,bz,F,.03,.16,.04),{tint:[.12,.12,.14,1]});}continue;}
    R.draw(unitBox,frameM(P0.x,P0.y,P0.z,F,.78,.32,1.15),{tint:[...c.train.slice(0,3).map(v=>v/255),1]});
    if(!(riding&&k===0))R.draw(unitBox,frameM(P0.x+F.fx*.75+F.ux*.3*inv,P0.y+F.fy*.75+F.uy*.3*inv,P0.z+F.fz*.75+F.uz*.3*inv,F,.74,.22,.12),{tint:[.15,.15,.17,1]});
    if(riding&&k===0)continue;// you're sitting in the front seat
    for(const sr of [-.38,.38]){if(((k*7+tr.laps*3+(sr>0?1:0))%5)===0)continue;const hx=P0.x-F.rx*sr+F.ux*.75*inv,hy=P0.y+F.uy*.75*inv,hz=P0.z-F.rz*sr+F.uz*.75*inv;R.draw(unitBox,frameM(hx,hy,hz,F,.17,.2,.17),{tint:[.85,.68,.55,1]});}}}
  const d=kiR.drop,D=KI.DROP;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,x=D.x+Math.cos(a)*3.1,z=D.z+Math.sin(a)*3.1;R.draw(unitBox,boxM(x,d.y,z,-a+Math.PI/2,.55,.6,.35),{tint:[.92,.45,.15,1]});
   if(i%3)R.draw(unitBox,boxM(x+Math.cos(a)*.2,d.y+.8,z+Math.sin(a)*.2,0,.17,.2,.17),{tint:[.85,.68,.55,1]});}
  // Soak City: the wave crests rolling up Tidal Wave Bay, swimmers bobbing, tubes floating the river, rafts on the slides
  {const S=KI.SC,Wv=S.WAVE,t=W.time||0,wx=(Wv.x0+Wv.x1)/2,hw=(Wv.x1-Wv.x0)/2-.2;for(const c of S.crests(t))R.draw(unitBox,boxM(wx,S.WATER_Y+.06*c.k,c.z,0,hw,.11*c.k+.02,.9),{tint:[.82,.95,1,1]});
   for(let k=0;k<18;k++){const x=Wv.x0+3+((k*37)%56),z=Wv.z1-4-((k*53)%80),y=S.WATER_Y+S.waveAt(z,t);R.draw(unitBox,boxM(x,y+.05,z,k,.45,.08,.45),{tint:[[.9,.3,.2,1],[.2,.5,.9,1],[.95,.8,.2,1],[.3,.8,.4,1]][k%4]});R.draw(unitBox,boxM(x,y+.3,z,0,.15,.17,.15),{tint:[.85,.68,.55,1]});}
   const RT=S.RIVER_T;for(let k=0;k<12;k++){const F=S.frame(RT,(t*S.RIVER.v+k*RT.L/12)%RT.L);R.draw(unitBox,boxM(F.x,S.WATER_Y+.08,F.z,k,.55,.12,.55),{tint:k%2?[.15,.15,.17,1]:[.9,.4,.15,1]});R.draw(unitBox,boxM(F.x,S.WATER_Y+.45,F.z,0,.18,.22,.18),{tint:[.85,.68,.55,1]});}
   if(W.ride&&W.ride.kind==='river'){const F=W.ride.F;if(F)R.draw(unitBox,boxM(F.x,S.WATER_Y+.06,F.z,0,.62,.13,.62),{tint:[.95,.75,.1,1]});}
   for(const sl of S.SLIDES){const T=sl.T,mine=W.ride&&W.ride.sl===sl,ss=[];if(mine)ss.push(W.ride.s);const cyc=T.L/7+5,ph=((t+(sl.id==='monsoon'?4:0))%cyc)/(T.L/7);if(ph<1&&!mine)ss.push(ph*T.L);
    for(const s0 of ss){const F=S.frame(T,s0);R.draw(unitBox,frameM(F.x+F.ux*.25,F.y+F.uy*.25,F.z+F.uz*.25,F,.95,.16,.95),{tint:[...sl.raft.map(v=>v/255),1]});
     for(const [a,b] of [[-.45,.45],[.45,-.45],[.45,.45]]){if(mine&&b>0)continue;R.draw(unitBox,frameM(F.x+F.rx*a+F.fx*b+F.ux*.65,F.y+F.uy*.65+F.fy*b,F.z+F.rz*a+F.fz*b+F.uz*.65,F,.16,.2,.16),{tint:[.85,.68,.55,1]});}}}}
  if(lit){R.draw(unitBox,boxM(KI.TOWER.x,96.4,KI.TOWER.z,0,.5,.5,.5),{tint:[1,.3,.2,1],unlit:true});R.draw(unitBox,boxM(D.x,96.5,D.z,0,.6,.6,.6),{tint:[1,.3,.2,1],unlit:true});}}
 function drawHeli(H,t,day){const M0=G.placeY(H.x,H.y,H.z,H.yaw),part=(x,y,z,yaw,sx,sy,sz,col,o={})=>R.draw(unitBox,mulM(M0,boxM(x,y,z,yaw,sx,sy,sz)),{tint:col,...o});
  part(0,0,0,0,.95,.85,2,[.93,.93,.95,1]);part(0,-.25,0,0,.97,.14,1.85,[.1,.18,.55,1]);part(0,.12,1.75,0,.82,.6,.55,[.12,.16,.24,1]);
  part(0,.3,-3.3,0,.18,.2,1.7,[.93,.93,.95,1]);part(0,.85,-4.75,0,.06,.6,.4,[.1,.18,.55,1]);part(.12,.85,-4.85,0,.02,.75,.1,[.3,.3,.3,.6],{alpha:.6});
  for(const sd of [-1,1])part(sd*.85,-1.15,0,0,.06,.06,1.7,[.25,.25,.27,1]);part(0,1.05,0,0,.1,.22,.1,[.25,.25,.27,1]);
  const a=t*28;for(const k of [0,Math.PI/2])part(0,1.3,0,a+k,.13,.03,5.6,[.2,.2,.22,1]);
  if(day.lamps>0&&!H.leaving){const L0=police.S.searching&&police.S.lastSeen?police.S.lastSeen:player;R.draw(unitBox,segM(H.x,H.y-1.2,H.z,L0.x,.2,L0.z,1.1),{tint:[1,1,.85,.07*day.lamps],alpha:.07*day.lamps,unlit:1,noDepthWrite:true});}
  if((t*2|0)%2)part(0,-.9,-.6,0,.12,.08,.12,[1.5,.1,.1,1],{unlit:1});}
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
 // ---- BREAKABLE STREET FURNITURE (Dec 24, owner: "add collision and destruction... benches and light poles and stuff
 // should be able to be destroyed"). Streetlamps, hydrants and trash cans (world.js breaks) are baked 40 m chunk by
 // chunk (cheap to draw); a car that hits one knocks it over: it tips and slides as a loose piece, its chunk is baked
 // again without it, a lamp goes dark, a hydrant shoots a jet of water. A slow car just stops against a pole. They are
 // all back once you've been away for a while (like the real game).
 const brk={chunks:new Map(),loose:[],jets:[],
  key:(x,z)=>Math.floor(x/40)+','+Math.floor(z/40),
  init(ws){for(const w of ws)for(const b of w.breaks||[]){b.w=w;b.st=0;const k=brk.key(b.x,b.z);let c=brk.chunks.get(k);if(!c)brk.chunks.set(k,c={items:[],cx:(Math.floor(b.x/40)+.5)*40,cz:(Math.floor(b.z/40)+.5)*40,dirty:true,m:null});c.items.push(b);}},
  near(x,z){const out=[];const cx=Math.floor(x/40),cz=Math.floor(z/40);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=brk.chunks.get((cx+a)+','+(cz+b));if(c)for(const it of c.items)if(!it.st)out.push(it);}return out;},
  rad:k=>k==='lamp'?.16:k==='hydrant'?.24:.34,
  knock(it,c2){it.st=1;it.t=0;const c=brk.chunks.get(brk.key(it.x,it.z));if(c)c.dirty=true;const sp=Math.hypot(c2.vx,c2.vz)||1;
   brk.loose.push({it,x:it.x,y:it.y+.15,z:it.z,vx:c2.vx*.55,vz:c2.vz*.55,dir:Math.atan2(c2.vx,c2.vz),tilt:0,tv:sp*.25,t:0});
   const slow=it.k==='lamp'?.72:it.k==='hydrant'?.82:.95;c2.vx*=slow;c2.vz*=slow;if(it.k!=='trash')K.dent(c2,it.x-c2.x,it.z-c2.z,sp*(it.k==='lamp'?.6:.4));
   if(it.k==='lamp'){it.w.lampPos[it.li].y0=it.w.lampPos[it.li][1];it.w.lampPos[it.li][1]=-9999;for(let k=0;k<10;k++)fx.push({kind:'bit',x:it.x,y:it.y+5,z:it.z,vx:(Math.random()-.5)*4,vz:(Math.random()-.5)*4,vy:Math.random()*2,col:[1,.85,.4],t:.6});SFX.crash&&SFX.crash(.5);}
   else if(it.k==='hydrant'){brk.jets.push({x:it.x,y:it.y,z:it.z,t:14});SFX.crash&&SFX.crash(.35);}else SFX.crash&&SFX.crash(.2);
   ST.stats&&(ST.stats.smashed=(ST.stats.smashed||0)+1);},
  // the player's car against the furniture (called each step)
  car(c2){if(!c2||c2.M.boat)return;for(const it of brk.near(c2.x,c2.z)){if(Math.abs(it.x-c2.x)>4||Math.abs(it.z-c2.z)>4)continue;const h=K.vsCircle(c2,it.x,it.z,brk.rad(it.k));if(!h)continue;
    const sp=Math.hypot(c2.vx,c2.vz);if(sp>(it.k==='lamp'?6:2.5))brk.knock(it,c2);else K.resolveStatic(c2,h);}},
  // walking into a pole or a bin
  foot(x,z,r){for(const it of brk.near(x,z)){const dx=x-it.x,dz=z-it.z,d=Math.hypot(dx,dz),rr=brk.rad(it.k)+r;if(d<rr&&d>1e-4){x=it.x+dx/d*rr;z=it.z+dz/d*rr;}}return [x,z];},
  step(dt){for(let i=brk.loose.length-1;i>=0;i--){const L=brk.loose[i];L.t+=dt;if(L.tilt<Math.PI/2){L.tv+=(2+9*Math.sin(L.tilt))*dt;L.tilt=Math.min(Math.PI/2,L.tilt+L.tv*dt);}
    L.x+=L.vx*dt;L.z+=L.vz*dt;const f=Math.max(0,1-dt*(L.tilt>=Math.PI/2?4:1.2));L.vx*=f;L.vz*=f;
    // back after a while once you're away
    if(L.t>75&&Math.hypot(player.x-L.x,player.z-L.z)>170){const it=L.it;it.st=0;const c=brk.chunks.get(brk.key(it.x,it.z));if(c)c.dirty=true;if(it.k==='lamp'&&it.w.lampPos[it.li].y0!=null)it.w.lampPos[it.li][1]=it.w.lampPos[it.li].y0;brk.loose.splice(i,1);}}
   for(let i=brk.jets.length-1;i>=0;i--){const J=brk.jets[i];J.t-=dt;if(J.t<=0){brk.jets.splice(i,1);continue;}if(Math.hypot(player.x-J.x,player.z-J.z)<70)for(let k=0;k<Math.ceil(dt*45);k++)fx.push({kind:'bit',x:J.x+(Math.random()-.5)*.2,y:J.y+.6,z:J.z+(Math.random()-.5)*.2,vx:(Math.random()-.5)*1.6,vz:(Math.random()-.5)*1.6,vy:7+Math.random()*4,col:[.7,.85,1],t:1.4});}},
  draw(vis,lit){for(const c of brk.chunks.values()){if(!vis(c.cx,c.cz,30,170))continue;if(c.dirty){if(c.m){if(c.m.m)R.freeMesh(c.m.m);if(c.m.head)R.freeMesh(c.m.head);}c.m=WB.bakeBreakables(R,c.items.filter(it=>!it.st));c.dirty=false;}
    if(c.m.m)R.draw(c.m.m,IDM);if(c.m.head)R.draw(c.m.head,IDM,lit?{tint:[1.4,1.3,1.05,1],unlit:1}:{tint:[.85,.85,.82,1]});}
   for(const L of brk.loose){if(!vis(L.x,L.z,6,170))continue;const it=L.it,c0=Math.cos(L.dir),s0=Math.sin(L.dir),ct=Math.cos(L.tilt),st=Math.sin(L.tilt);
    // tipped over along the direction it was hit: rotate about the horizontal axis square to that direction
    const M0=new Float32Array([c0,0,-s0,0, s0*0,ct,st,0, s0,-st*1,ct*1,0, L.x,L.y,L.z,1]);
    const Mt=new Float32Array([1,0,0,0, 0,ct,st,0, 0,-st,ct,0, 0,0,0,1]),Mr=new Float32Array([c0,0,-s0,0,0,1,0,0,s0,0,c0,0,L.x,L.y,L.z,1]),B=mulM(Mr,Mt);void M0;
    if(it.k==='lamp'){R.draw(unitBox,mulM(B,boxM(0,2.7,0,0,.1,2.7,.1)),{tint:[.18,.18,.18,1]});R.draw(unitBox,mulM(B,boxM(it.ax*Math.sign(-s0||1)*0,5.3,0,0,.8,.05,.05)),{tint:[.18,.18,.18,1]});}
    else if(it.k==='hydrant')R.draw(unitBox,mulM(B,boxM(0,.4,0,0,.19,.4,.19)),{tint:[.78,.16,.12,1]});else R.draw(unitBox,mulM(B,boxM(0,.45,0,0,.3,.45,.3)),{tint:[.16,.27,.2,1]});}}};
 const IDM=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 // a car's dents as the shader wants them: centres + push vectors in the model's own units
 function dentU(c2,fit){const D=c2.dents;if(!D||!D.length)return null;const sx=fit?fit.sx:1,sy=fit?fit.sy:1,sz=fit?fit.sz:1,key=c2.dentV+'|'+sx.toFixed(3);if(c2._du&&c2._du.key===key)return c2._du;
  const c=new Float32Array(24),p=new Float32Array(24),sa=(sx+sy+sz)/3;D.forEach((q,i)=>{c.set([q[0]/sx,q[1]/sy,q[2]/sz,q[3]/sa],i*4);p.set([-q[5]*q[4]/sx,-q[4]*.25/sy,-q[6]*q[4]/sz,0],i*4);});
  return c2._du={key,n:D.length,c,p};}
 // crash bits and damage smoke for cars near you
 function crashFx(dt){for(const c2 of allCars()){if(Math.abs(c2.x-player.x)>90||Math.abs(c2.z-player.z)>90)continue;const h=c2.lastHit;
   if(h&&!h.done){h.done=true;const n=Math.min(16,Math.round(h.sev*.9)),[fx2,fz2]=[Math.sin(c2.yaw),Math.cos(c2.yaw)],wx=c2.x+(h.lz*fx2+h.lx*fz2)*c2.M.L*.45,wz=c2.z+(h.lz*fz2-h.lx*fx2)*c2.M.L*.45;
    for(let k=0;k<n;k++){const glass=k%3===0;fx.push({kind:'bit',x:wx,y:(c2.y||0)+.6+Math.random()*.4,z:wz,vx:(Math.random()-.5)*5+c2.vx*.3,vz:(Math.random()-.5)*5+c2.vz*.3,vy:1.5+Math.random()*3,col:glass?[.75,.85,.9]:[c2.paint[0]/255,c2.paint[1]/255,c2.paint[2]/255],t:.9+Math.random()*.6});}}
   const dm=c2.dmg||0,lost=c2.partsLost||0,steps=[140,220,300,380];if(lost<steps.length&&dm>steps[lost]&&h){c2.partsLost=lost+1;const pc=c2.burnt?[.1,.1,.1]:[c2.paint[0]/255,c2.paint[1]/255,c2.paint[2]/255],kinds=[h.lz>0?'bumper':'rbumper','hood','door','door'],k3=kinds[lost],yw=c2.yaw;
    const sz=k3==='hood'?[c2.M.Wd*.42,.03,c2.M.L*.16]:k3==='door'?[.05,.45,.55]:[c2.M.Wd*.48,.12,.08],off=k3==='rbumper'?-c2.M.L*.5:k3==='door'?0:c2.M.L*.42,side=k3==='door'?(lost%2?1:-1)*c2.M.Wd*.5:0;
    fx.push({kind:'part',x:c2.x+Math.sin(yw)*off+Math.cos(yw)*side,y:(c2.y||0)+.9,z:c2.z+Math.cos(yw)*off-Math.sin(yw)*side,vx:c2.vx*.6+(Math.random()-.5)*4,vz:c2.vz*.6+(Math.random()-.5)*4,vy:3+Math.random()*2,rot:0,spin:(Math.random()-.5)*12,yaw:yw,sz,col:pc,t:30});c2.missing=(c2.missing||[]).concat(k3);}
   if(dm>110&&!c2.burnt&&Math.random()<dt*(dm>240?14:5))fx.push({kind:'smoke',x:c2.x+Math.sin(c2.yaw)*c2.M.L*.38,y:(c2.y||0)+1,z:c2.z+Math.cos(c2.yaw)*c2.M.L*.38,vy:1.2,t:1.6,dark:dm>240});}}
 // the plane's instruments: airspeed (knots) and altitude (feet) tapes on the left, the climb, the throttle, a heading
 // strip at the top; STALL / PULL UP / TOO LOW warnings
 function planeHUD(g,w,h){const c2=ST.car,P=FL.PERF[c2.M.plane],kt=Math.round((c2.as||0)*1.944),agl=c2.air?(c2.agl??0):0,ft=Math.round(agl*3.28),fpm=Math.round((c2.vy||0)*196.85),thr=Math.round((c2.throttle||0)*100);
  const x0=14,y0=Math.max(h*.38,(W.radarB||0)+34);g.textAlign='left';g.font='bold 13px sans-serif';g.lineWidth=4;g.strokeStyle='#000';
  const row=(lab,val,y,col)=>{g.fillStyle='#0009';roundRect(g,x0-6,y-17,132,24,8);g.fill();g.fillStyle='#9fd0ff';g.fillText(lab,x0,y);g.fillStyle=col||'#fff';g.textAlign='right';g.fillText(val,x0+120,y);g.textAlign='left';};
  row('SPEED',kt+' kt',y0,kt<P.vs*1.944*1.08&&c2.air?'#ff6a5a':'#fff');row('ALT',ft+' ft',y0+28);row('CLIMB',(fpm>0?'+':'')+fpm+' fpm',y0+56,fpm<-1200&&agl<150?'#ff6a5a':'#fff');row('THROTTLE',thr+'%',y0+84,'#7dff7a');
  g.fillStyle='#0009';roundRect(g,x0-6,y0+96,132,10,5);g.fill();g.fillStyle='#46d36a';roundRect(g,x0-4,y0+98,128*(c2.throttle||0),6,3);g.fill();
  // the heading strip
  const hdg=((180-c2.yaw*180/Math.PI)%360+360)%360,cx=w/2,ty=78;g.fillStyle='#0008';roundRect(g,cx-110,ty-16,220,24,8);g.fill();g.save();g.beginPath();g.rect(cx-106,ty-16,212,24);g.clip();g.font='bold 12px sans-serif';g.textAlign='center';
  for(let d=-60;d<=60;d+=10){const v=(Math.round(hdg/10)*10+d+360)%360,x=cx+(v-hdg+(v-hdg>180?-360:v-hdg<-180?360:0))*1.75;const nm=v===0?'N':v===90?'E':v===180?'S':v===270?'W':String(v/10|0);g.fillStyle=v%90===0?'#ffd23a':'#fff';g.fillText(nm,x,ty);}
  g.restore();g.fillStyle='#ffd23a';g.beginPath();g.moveTo(cx,ty+10);g.lineTo(cx-5,ty+16);g.lineTo(cx+5,ty+16);g.fill();
  // warnings
  const warn=c2.stall?'STALL':c2.air&&agl<90&&(c2.vy||0)<-7?'PULL UP':c2.edgeWarn>0?'TURN BACK':'';if(c2.edgeWarn>0)c2.edgeWarn-=1/60;
  if(warn&&((W.time||0)*3|0)%2===0){g.textAlign='center';g.font='900 30px "Arial Black",Impact,sans-serif';g.lineWidth=6;g.strokeText(warn,w/2,h*.3);g.fillStyle='#ff4a3a';g.fillText(warn,w/2,h*.3);}
  if(!c2.air&&!c2.tookOff&&(c2.as||0)<3&&(c2.throttle||0)<.05){g.textAlign='center';g.font='bold 14px sans-serif';const tx='THRUST+ for power · pull the stick DOWN at '+Math.round(P.vr*1.944)+' kt to lift off';const tw=g.measureText(tx).width+24;g.fillStyle='#000a';roundRect(g,w/2-tw/2,h*.18-17,tw,24,12);g.fill();g.fillStyle='#ffd23a';g.fillText(tx,w/2,h*.18);}}
 function drawCar(c2,t,day,glassList){if(c2.M.plane){FL.drawPlane({R,unitBox,boxM,glow},PM,c2.kind,K.carMatrix(c2,tmpM).slice(),{livery:c2.livery,t:t+(c2.id%9)*.37,night:day?day.lamps:0,spin:c2.spin,rpm:c2.rpm,burnt:c2.burnt,landing:c2.driverPlayer,lightsOn:!!c2.driverPlayer||c2.air});return;}const Mm=c2.M,GLOSS=c2.cop||c2.kind==='taxi'?.6:.8,burnt=c2.burnt,base=K.carMatrix(c2,tmpM).slice();const fit=K.carModel(c2,carM.models);
  const paintTint=burnt?[.12,.11,.1,1]:[c2.paint[0]/255,c2.paint[1]/255,c2.paint[2]/255,1],trimTint=burnt?[.3,.3,.3,1]:[1,1,1,1];
  let topY=Mm.H;
  const dents=dentU(c2,fit);
  if(fit){const {mm,sx,sy,sz}=fit,M2=mulM(base,scaleM(sx,sy,sz)),gen=mm.meta.lampF,dd=Math.hypot(c2.x-cam.x,c2.z-cam.z),far=gen&&mm.lo&&dd>32&&c2!==ST.car,P=far?(dd>85&&mm.lo2||mm.lo):mm,ga=gen?1:0;
   // made in code (mw/carGen.js): vertex alpha = how glossy each part is (paint, chrome, plastic, rubber); far away the simpler mesh
   if(mm.paintT&&!burnt)R.draw(mm.paintT,M2,{tex:mm.tex,tint:paintTint,dents,gloss:burnt?0:GLOSS});else if(P.paint)R.draw(P.paint,M2,{tex:!far&&!burnt?mm.detail:null,tint:paintTint,dents,gloss:burnt?0:GLOSS,ga});if(mm.trimT&&!burnt)R.draw(mm.trimT,M2,{tex:mm.tex,tint:trimTint,dents,gloss:burnt?0:.25});else if(P.trim)R.draw(P.trim,M2,{tex:!far&&!burnt&&mm.meta.livery?mm.detail:null,tint:trimTint,dents,gloss:gen&&!burnt?1:0,ga});
   if(!far&&gen){const nt0=day?day.lamps:0,lit=!burnt&&(nt0>0||c2.driverPlayer&&nt0>0);
    if(P.head)R.draw(P.head,M2,lit&&!(c2.headBroken>=2)?{tint:[1.5,1.45,1.25,1],unlit:1,dents}:{tint:burnt?[.2,.2,.2,1]:[1,1,1,1],gloss:1,ga,dents});
    if(P.tail)R.draw(P.tail,M2,!burnt&&c2.brakeLit?{tint:[2.4,.25,.2,1],unlit:1,dents}:!burnt&&nt0>0?{tint:[1.3,.14,.12,1],unlit:1,dents}:{tint:burnt?[.2,.2,.2,1]:[1,1,1,1],gloss:1,ga,dents});}
   if(P.glass){if(burnt)R.draw(P.glass,M2,{tint:[.08,.08,.08,1],dents});else if(glassList)glassList.push([P.glass,M2,dents]);}topY=mm.meta.H*sy;
   // the inside (seats, dash, wheel: mw/carInside.js) for cars near you, the driver's door and the trunk lid when open
   if(!burnt&&!Mm.two&&!Mm.boat&&mm.meta.cab){if(!inside)inside=CI.makeInside({R,unitBox,mulM,boxM,art:k=>cityArt[k]||null});const sp=seatOf(c2);if(c2===ST.car||player&&Math.hypot(c2.x-player.x,c2.z-player.z)<16)inside.draw(c2,base,fit,sp);if(c2.doorA)inside.door(c2,base,fit,sp,c2.doorA,paintTint);if(c2.trunkA)inside.trunk(c2,base,fit,sp,c2.trunkA,paintTint);}
   for(const w of mm.meta.wheels){const front=w[2]>0;R.draw(P.wheel,K.wheelMatrix(c2,w[0]*sx,w[1]*sy,w[2]*sz,front?c2.steer:0,c2.spin,mm.meta.ww*sx,mm.meta.wr*sy),{tint:trimTint,gloss:gen&&!burnt?1:0,ga});}}
  else{const m=carM[c2.kind];if(!m)return;R.draw(m.paint,base,{tint:paintTint,dents,gloss:burnt||Mm.ski?0:GLOSS});R.draw(m.trim,base,{tint:trimTint,dents});if(m.dec)R.draw(m.dec,base,{tex:world.atlasTex});
   for(const [lx,lz,front] of Mm.boat?[]:Mm.two?[[0,Mm.wb/2,1],[0,-Mm.wb/2,0]]:[[Mm.Wd/2-.1,Mm.wb/2,1],[-Mm.Wd/2+.1,Mm.wb/2,1],[Mm.Wd/2-.1,-Mm.wb/2,0],[-Mm.Wd/2+.1,-Mm.wb/2,0]])
    R.draw(carM.wheel,K.wheelMatrix(c2,lx,Mm.wr,lz,front?c2.steer:0,c2.spin,Mm.ww||.24,Mm.wr),{tint:burnt?[.2,.2,.2,1]:[1,1,1,1]});}
  // lights: headlights + tail lights glow at night, brake lights when braking
  const LM=fit&&fit.mm.meta.lampF?fit.mm.meta:null,lF=LM?[LM.lampF[0]*fit.sx,LM.lampF[1]*fit.sy,LM.lampF[2]*fit.sz]:null,lR=LM?[LM.lampR[0]*fit.sx,LM.lampR[1]*fit.sy,LM.lampR[2]*fit.sz]:null;
  const nt=day?day.lamps:0;if(nt>0&&!burnt)for(const sx of [-1,1]){const hb=(c2.headBroken||0)>=(sx>0?1:2),tb=(c2.tailBroken||0)>=(sx>0?1:2);
   if(!hb){if(LM)glow(base,sx*lF[0],lF[1],lF[2]+.3,.9*nt,[1,.92,.75]);else{R.draw(unitBox,mulM(base,boxM(sx*Mm.Wd*.33,.7,Mm.L/2+.02,0,.16,.06,.02)),{tint:[1.3,1.25,1.05,1],unlit:1});glow(base,sx*Mm.Wd*.33,.7,Mm.L/2+.3,.9*nt,[1,.92,.75]);}}
   if(!c2.brakeLit&&!tb){if(LM)glow(base,sx*lR[0],lR[1],lR[2]-.25,.45*nt,[1,.12,.08]);else{R.draw(unitBox,mulM(base,boxM(sx*Mm.Wd*.36,.75,-Mm.L/2-.02,0,.13,.05,.02)),{tint:[.55,.04,.03,1],unlit:1});glow(base,sx*Mm.Wd*.36,.75,-Mm.L/2-.25,.45*nt,[1,.12,.08]);}}}
  if(c2.brakeLit&&!burnt){if(LM){for(const sx of [-1,1])glow(base,sx*lR[0],lR[1],lR[2]-.3,.55,[1,.1,.06]);}else{R.draw(unitBox,mulM(base,boxM(0,.72,-Mm.L/2-.03,0,Mm.Wd*.42,.05,.02)),{tint:[1,.1,.08,1],unlit:1});glow(base,0,.72,-Mm.L/2-.3,.8,[1,.1,.06]);}}
  // turn signals: amber corners on that side, front and back (the model's +X is the car's left)
  if(c2.blink&&!burnt&&(t*3.2|0)%2){const sx=c2.blink==='l'?1:-1;for(const fz of [1,-1])R.draw(unitBox,mulM(base,boxM(sx*Mm.Wd*.44,.72,fz*(Mm.L/2+.03),0,.1,.06,.03)),{tint:[1.4,.75,.1,1],unlit:1});}
  // ambulance / fire truck / SWAT: a light bar flashing red and white (red and blue for the SWAT truck)
  if(c2.siren&&(c2.kind==='ambulance'||c2.kind==='firetruck'||c2.kind==='swat')&&!burnt){const on=(t*5|0)%2,y=topY+.08,z=c2.kind==='firetruck'?Mm.L*.3:Mm.L*.25,b=c2.kind==='swat'?[.15,.3,1.4,1]:[1.4,1.4,1.3,1];
   R.draw(unitBox,mulM(base,boxM(Mm.Wd*.25,y,z,0,Mm.Wd*.22,.08,.12)),{tint:on?[1.5,.08,.06,1]:[.3,.04,.03,1],unlit:1});R.draw(unitBox,mulM(base,boxM(-Mm.Wd*.25,y,z,0,Mm.Wd*.22,.08,.12)),{tint:on?[.2,.2,.2,1]:b,unlit:1});}
  if(c2.kind==='cruiser'&&c2.siren){const on=(t*4|0)%2,bar=fit&&fit.mm.meta.bar,by=bar?bar[0]*fit.sy:topY+(fit?-.02:.1),bz=bar?bar[1]*fit.sz:-.1;R.draw(carM.lbL,mulM(base,boxM(0,by,bz,0,1,1,1)),{tint:on?[1,.1,.1,1]:[.25,.05,.05,1],unlit:1});R.draw(carM.lbR,mulM(base,boxM(0,by,bz,0,1,1,1)),{tint:on?[.1,.2,.4,1]:[.15,.35,1,1],unlit:1});}}
 // a world point -> HUD pixels (null behind the camera)
 function project(x,y,z){const m=W.vp;if(!m)return null;const cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<.2)return null;return [(cx/cw*.5+.5)*L.w,(1-(cy/cw*.5+.5))*L.h,cw];}
 function scaleM(x,y,z){const o=new Float32Array(16);o[0]=x;o[5]=y;o[10]=z;o[15]=1;return o;}
 /* inView (Dec 25): a world piece's box against the camera (W.vp): skipped when all 8 corners are past one side */
function inView(b,m){if(!b||!m)return true;let o0=0,o1=0,o2=0,o3=0,o4=0,o5=0;
 for(let i=0;i<8;i++){const x=i&1?b.x1:b.x0,y=i&2?b.y1+.5:b.y0-.5,z=i&4?b.z1:b.z0;
  const cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cz=m[2]*x+m[6]*y+m[10]*z+m[14],cw=m[3]*x+m[7]*y+m[11]*z+m[15];
  if(cx<-cw)o0++;if(cx>cw)o1++;if(cy<-cw)o2++;if(cy>cw)o3++;if(cz<-cw)o4++;if(cz>cw)o5++;}
 return !(o0===8||o1===8||o2===8||o3===8||o4===8||o5===8);}
function mulM(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s2=0;for(let k=0;k<4;k++)s2+=a[k*4+j]*b[i*4+k];o[i*4+j]=s2;}return o;}
 function drawPerson(p,d){const kit=p.kit,M2=G.placeY(p.x,p.y,p.z,p.yaw);const cop=p.cop;
  const texs={skin:kit.outfits[cop?1:p.outfit]||kit.outfits[0],hair:kit.hairs[P.hairIndex(kit,p.faceT,p.hair)]||kit.hairs[0]};
  const sk=cop?null:P.skinFor(kit,p.faceT),ht=cop?null:P.hairTint(kit,p.faceT);R.drawChar(kit.ch,p.rig,M2,{texs,tint:cop?[.55,.62,1,1]:p.tint||[1,1,1,1],skinRef:kit.skinRef,skinTo:sk,gtint:ht?{hair:p.tint?ht.map((v,i)=>v*p.tint[i]):ht}:null});
  if(p.faceT&&d<70)R.drawProp(kit.face,p.rig,M2,{tex:p.faceT.tex});
  if(cop||(p===player&&gunOut())||(p.hostile&&p.hostile.kind==='gun')){const m=p.rig.jointMatrix('hand_r',tmpM);const gm=mulM(M2,m);R.draw(unitBox,mulM(gm,boxM(.0,.07,.05,0,.025,.1,.03)),{tint:[.12,.12,.13,1]});R.draw(unitBox,mulM(gm,boxM(0,.13,.0,0,.025,.03,.09)),{tint:[.15,.15,.16,1]});}
  if(cop)R.draw(unitBox,mulM(M2,mulM(p.rig.jointMatrix('Head',tmpM),boxM(0,.12,.02,0,.13,.05,.14))),{tint:[.08,.1,.25,1]});}

 // ---------------------------------------------------------------- HUD
 let radarCv=null;
 // the radar map is drawn in 400 m squares, each made the first time it comes near (the whole map is ~3.7 x 6.8 km)
 const RCH=400,RMK=.75,rChunks=new Map();
 function radarChunk(i,j){const key=i+','+j;let cv=rChunks.get(key);if(cv)return cv;cv=document.createElement('canvas');cv.width=cv.height=Math.ceil(RCH*RMK);const g=cv.getContext('2d'),ox=i*RCH,oz=j*RCH,k=RMK;
  const X=x=>(x-ox)*k,Z=z=>(z-oz)*k,R2=(x0,z0,x1,z1)=>{if(x1<ox||x0>ox+RCH||z1<oz||z0>oz+RCH)return;g.fillRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k);};
  g.fillStyle='#34452e';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#3b3f45';const C0=CITY.CINCY;R2(C0.x0,C0.z0,C0.x1,C0.z1);const I0=CITY.IND;R2(I0.IX0-22,I0.IZ0-22,I0.IX1+22,-1680);
  for(const sg of city.segs){const a=city.nodes[sg.a],b=city.nodes[sg.b],hw=sg.hwy?9:6.5;if(sg.dir==='d'){g.strokeStyle=g.fillStyle;g.lineWidth=2*hw*k;g.lineCap='round';g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(b.x),Z(b.z));g.stroke();continue;}R2(Math.min(a.x,b.x)-hw,Math.min(a.z,b.z)-hw,Math.max(a.x,b.x)+hw,Math.max(a.z,b.z)+hw);}
  g.fillStyle='#2a5f8a';R2(-3000,CITY.RIVER.z0,3000,CITY.RIVER.z1);const poly=P=>{g.beginPath();P.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.closePath();g.fill();};for(const w of I0.WATER)poly(w.pts);
  for(const c2 of city.cells){if(c2.noSlab)continue;g.fillStyle=c2.lm==='park'?'#3d6b33':c2.lm==='ballpark'?'#4f7f3d':c2.town==='river'||c2.town==='burbs'||c2.town==='park'?'#4a6640':'#6d6f73';R2(c2.walk.x0,c2.walk.z0,c2.walk.x1,c2.walk.z1);}
  g.fillStyle='#8c8f94';for(const b of city.blds){if(b.y0)continue;if(b.rot)poly(I0.rectPts(b));else R2(b.x0,b.z0,b.x1,b.z1);}
  g.fillStyle='#3b3f45';R2(CITY.BRIDGE.x-6,CITY.BRIDGE.z0,CITY.BRIDGE.x+6,CITY.BRIDGE.z1);rChunks.set(key,cv);return cv;}
 function drawRadarMap(g,px,pz,reach){for(let i=Math.floor((px-reach)/RCH);i<=Math.floor((px+reach)/RCH);i++)for(let j=Math.floor((pz-reach)/RCH);j<=Math.floor((pz+reach)/RCH);j++)g.drawImage(radarChunk(i,j),(i*RCH-px)*RMK,(j*RCH-pz)*RMK);}
 function drawHUD(t){const g=hx,w=L.w,h=L.h,sm=Math.min(w,h);btnRects=[];
  if(W.phase==='pick'){drawPick(t);return;}if(W.phase!=='play')return;if(MAP.open){drawMapScreen(t);return;}if(W.photo){drawPhoto(g,w,h);return;}if(ST.range){drawRange(g,w,h);return;}if(life&&life.active()){life.draw(g,w,h,W.dtLast||1/60);return;}
  // radar
  const rr=Math.min(78,sm*.19),rx=10+rr,ry=10+rr+4;W.radarB=ry+rr;
  if(W.inside){const r0=roomOf(W.inside),hd=r0.generic&&W.door?[W.door.name,r0.hud[1],r0.hud[2]]:r0.hud;g.font='11px sans-serif';const hw=Math.max(190,g.measureText(hd[1]).width+22);g.fillStyle='#000a';roundRect(g,10,14,hw,46,10);g.fill();g.fillStyle=hd[2];g.font='bold 17px "Arial Black",sans-serif';g.textAlign='left';g.fillText(hd[0],20,36);g.fillStyle='#fff3d6';g.font='11px sans-serif';g.fillText(hd[1],20,52);}
  else{g.save();g.beginPath();g.arc(rx,ry,rr,0,7);g.fillStyle='#1b1d22';g.fill();g.clip();const k=RMK;
  g.translate(rx,ry);g.rotate(cam.yaw+Math.PI);/* the radar pulls back as you speed up, and while wanted (QoL, Dec 24) */const spd=ST.mode==='car'&&ST.car?Math.abs(ST.car.vf||0):0,want=1.25/(1+Math.min(1.3,spd/26))*(ST.wanted>0?.8:1);W.radK=(W.radK||1.25)+(want-(W.radK||1.25))*Math.min(1,(W.dtLast||1/60)*1.6);const scale=W.radK;g.scale(scale,scale);drawRadarMap(g,player.x,player.z,rr/scale/k+60);
  const blip=(x,z,col,sz=4,sq)=>{let bx=(x-player.x)*k,bz=(z-player.z)*k;const l=Math.hypot(bx,bz),max=rr/scale-4;if(l>max){bx*=max/l;bz*=max/l;}g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=1;g.beginPath();if(sq)g.rect(bx-sz,bz-sz,sz*2,sz*2);else g.arc(bx,bz,sz,0,7);g.fill();g.stroke();};
  if(ST.route&&ST.route.length>1){g.strokeStyle=ST.wp?'#c06cff':'#ffd23a';g.lineWidth=3.2/scale;g.lineJoin='round';g.lineCap='round';g.beginPath();ST.route.forEach(([x,z],i)=>{const bx=(x-player.x)*k,bz=(z-player.z)*k;i?g.lineTo(bx,bz):g.moveTo(bx,bz);});g.stroke();}
  {const reach=rr/scale/k+30;for(const q of W.pois){if(Math.abs(q.x-player.x)>reach||Math.abs(q.z-player.z)>reach)continue;const bx=(q.x-player.x)*k,bz=(q.z-player.z)*k;if(Math.hypot(bx,bz)>rr/scale-5)continue;g.save();g.translate(bx,bz);g.rotate(-(cam.yaw+Math.PI));mapLibIcon(g,0,0,q.kind,5.2/scale*1.25);g.restore();}}
  if(ST.wp)blip(ST.wp.x,ST.wp.z,'#c06cff',5);{const jt=jobTarget();if(jt)blip(jt.x,jt.z,ST.job.kind==='vigilante'?((t*4|0)%2?'#ff3030':'#ffffff'):'#ffd23a',5,ST.job.kind==='taxi');}
  // a ? in the radar for a stranger or something happening near you (on the edge when it's farther)
  const qIcon=(x,z,kind,sz)=>{if(mapHidden(kind))return;let bx=(x-player.x)*k,bz=(z-player.z)*k;const l=Math.hypot(bx,bz),max=rr/scale-6;if(l>max*2.2)return;if(l>max){bx*=max/l;bz*=max/l;}g.save();g.translate(bx,bz);g.rotate(-(cam.yaw+Math.PI));mapLibIcon(g,0,0,kind,sz/scale*1.25);g.restore();};
  for(const m of jobMarkers()){if(m.icon==='stranger'){qIcon(m.x,m.z,'stranger',6);continue;}blip(m.x,m.z,m.kind.startsWith('rob')?'#4cff6a':m.flag?'#ffffff':m.kind==='event'&&m.col[1]<.5?'#ff4030':'#ffd23a',m.kind==='mission'||m.kind==='cp'?5:4,true);}
  if(enc&&!ST.mission)for(const e of enc.events())qIcon(e.x,e.z,'event',e.scene?4.6:5.4);
  {const seen=new Set();for(const e of IN.ENTRANCES){if(seen.has(e.room.split('-')[0]))continue;const d=entSpot(e.id);if(!d)continue;seen.add(e.room.split('-')[0]);blip(d.x,d.z,roomOf(e.room).hud[2],4.5);}}
  // the police search area (where they last saw you): get out of it and stay out of sight
  if(police&&police.S.searching&&police.S.lastSeen&&ST.wanted){const L0=police.S.lastSeen;g.globalAlpha=.32;g.fillStyle=(t*2|0)%2?'#ff2a2a':'#2a5aff';g.beginPath();g.arc((L0.x-player.x)*k,(L0.z-player.z)*k,police.S.searchR*k,0,7);g.fill();g.globalAlpha=1;}
  for(const c2 of traffic.cars)if(c2.cop&&(ST.wanted||c2.cop.mode!=='patrol'||Math.hypot(c2.x-player.x,c2.z-player.z)<60))blip(c2.x,c2.z,(t*4|0)%2?'#ff3030':'#3070ff',3.5);for(const p of cops)if(!p.dead&&(ST.wanted||!p.patrol))blip(p.x,p.z,'#4060ff',2.5);
  if(police&&police.S.heli)blip(police.S.heli.x,police.S.heli.z,(t*4|0)%2?'#ff3030':'#ffffff',4.5,true);
  for(const q of peds)if(q.calling)blip(q.x,q.z,(t*5|0)%2?'#ffffff':'#ff9c2a',3);
  g.restore();g.save();g.translate(rx,ry);// you (always up = camera forward)
  const pr=ST.mode==='car'?ST.car.yaw:player.yaw;g.rotate(-(pr-cam.yaw));g.fillStyle='#fff';g.beginPath();g.moveTo(0,-7);g.lineTo(5,6);g.lineTo(0,3);g.lineTo(-5,6);g.fill();g.restore();
  g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.arc(rx,ry,rr,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('N',rx+Math.sin(-cam.yaw-Math.PI)*(rr-8),ry-Math.cos(-cam.yaw-Math.PI)*(rr-8)+3);
   // the time of day under the radar
   const tm=LT.clock(W.hour);g.font='bold 12px sans-serif';g.lineWidth=3;g.strokeStyle='#000c';g.strokeText(tm,rx,ry+rr+15);g.fillStyle=W.day&&W.day.night>.5?'#b8c8ff':'#ffe6a8';g.fillText(tm,rx,ry+rr+15);
   if(ST.route){const dl=ST.routeLeft||RT.pathLen(ST.route),tx=(ST.wp?'◆ ':'! ')+fmtDist(dl);g.font='bold 11px sans-serif';g.strokeText(tx,rx,ry+rr+29);g.fillStyle=ST.wp?'#d7a6ff':'#ffd23a';g.fillText(tx,rx,ry+rr+29);
    // turn-by-turn, like a car GPS: the next instruction (arrow, distance, the road), or Recalculating
    const nx=ST.gpsNext;if((nx||ST.recalcT>0)&&!(ST.mode==='car'&&ST.car&&ST.car.M.plane)){const by=ry+rr+37,bw=Math.max(rr*2+12,128),bx=Math.max(4,rx-bw/2),bh=36;g.fillStyle='#0a0f18d8';g.beginPath();g.roundRect?g.roundRect(bx,by,bw,bh,8):g.rect(bx,by,bw,bh);g.fill();
     const col=ST.wp?'#d7a6ff':'#ffd23a';
     if(ST.recalcT>0){g.fillStyle=col;g.font='bold 12px sans-serif';g.textAlign='center';g.fillText('Recalculating…',bx+bw/2,by+22);}
     else{const ax=bx+18,ay=by+18,k=nx.kind;g.save();g.translate(ax,ay);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3;g.lineCap='round';g.lineJoin='round';
      const turn=k==='left'?-1:k==='right'?1:k==='slight-left'?-.5:k==='slight-right'?.5:0;
      if(k==='arrive'){g.beginPath();g.arc(0,-2,6,0,7);g.stroke();g.beginPath();g.arc(0,-2,2,0,7);g.fill();g.beginPath();g.moveTo(0,4);g.lineTo(0,11);g.stroke();}
      else if(k==='uturn'){g.beginPath();g.moveTo(4,11);g.lineTo(4,-3);g.arc(-1,-3,5,0,Math.PI,true);g.lineTo(-6,6);g.stroke();g.beginPath();g.moveTo(-10,3);g.lineTo(-6,9);g.lineTo(-2,3);g.fill();}
      else{g.beginPath();g.moveTo(0,11);g.lineTo(0,1);const ex=turn*9,ey=-8+Math.abs(turn)*4;g.quadraticCurveTo(0,ey,ex,ey);g.stroke();const an=Math.atan2(ey-(ey),ex)||(turn?0:-Math.PI/2),dir=turn?(turn>0?0:Math.PI):-Math.PI/2;void an;
       g.save();g.translate(turn?ex:0,turn?ey:-9);g.rotate(dir);g.beginPath();g.moveTo(5,0);g.lineTo(-2,-5);g.lineTo(-2,5);g.fill();g.restore();}
      g.restore();
      const verb=k==='arrive'?'Arrive':k==='uturn'?'U-turn':k==='continue'?'Continue':k==='slight-left'?'Keep left':k==='slight-right'?'Keep right':k==='left'?'Turn left':'Turn right';
      g.textAlign='left';g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText(fmtDist(nx.dist)+' · '+verb,bx+34,by+15);g.fillStyle='#cfd6e4';g.font='11px sans-serif';
      const nm=k==='arrive'?(ST.wp&&ST.wp.name||'your destination'):nx.name?'onto '+nx.name:'';let t2=nm;while(t2.length>4&&g.measureText(t2).width>bw-40)t2=t2.slice(0,-2);if(t2!==nm)t2+='…';g.fillText(t2,bx+34,by+29);}
     g.textAlign='center';}}
   btnRects.push({id:'map',x:rx,y:ry,r:rr*.95});
   if(W.phase==='play'&&!W.ride){const qx=rx+rr+20,qy=ry+rr-8;g.fillStyle='#000b';g.beginPath();g.arc(qx,qy,17,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.font='18px sans-serif';g.fillStyle='#fff';g.fillText('📱',qx,qy+6);btnRects.push({id:'phone',x:qx,y:qy,r:19});}}
  // money, health, stars, weapon (top right, under the pills)
  const top=Math.max(fb.top||44,44)+6,right=w-10;g.textAlign='right';g.font='bold 22px "Arial Narrow",Arial,sans-serif';g.lineWidth=4;g.strokeStyle='#000';g.fillStyle='#7ee07e';g.strokeText(fmt$(ST.money),right,top+18);g.fillText(fmt$(ST.money),right,top+18);
  g.fillStyle='#000a';g.fillRect(right-120,top+26,120,8);g.fillStyle=ST.hurtT>0?'#ffffff':ST.hp>30?'#e84040':(t*4|0)%2?'#ff7070':'#801010';g.fillRect(right-119,top+27,118*Math.max(0,ST.hp)/100,6);
  if(ST.armor>0){g.fillStyle='#000a';g.fillRect(right-120,top+35,120,6);g.fillStyle='#4aa8ff';g.fillRect(right-119,top+36,118*ST.armor/100,4);}
  for(let i=0;i<5;i++){const on=i<ST.wanted,flash=on&&ST.lostT>0&&(t*3|0)%2;star(g,right-10-i*22,top+50,8,on&&!flash?'#ffd23a':'#ffffff30');}
  // weapon chip (tap to switch)
  const wx=right-26,wy=top+82;if(ST.mode==='foot'){g.fillStyle='#000a';g.beginPath();g.arc(wx,wy,22,0,7);g.fill();g.strokeStyle='#fff6';g.lineWidth=2;g.stroke();g.font='22px sans-serif';g.textAlign='center';g.fillStyle='#fff';
  const wq=WPN[ST.wpn];g.fillText(wq.icon,wx,wy+8);if(!wq.melee){g.font='bold 11px sans-serif';g.lineWidth=3;g.strokeStyle='#000';g.strokeText(ST.ammoOf[ST.wpn]|0,wx,wy+34);g.fillText(ST.ammoOf[ST.wpn]|0,wx,wy+34);}
   if(ST.wpnShow>0){g.font='bold 12px sans-serif';g.textAlign='right';g.lineWidth=3;g.strokeStyle='#000';g.strokeText(wq.name,wx-28,wy+5);g.fillStyle='#fff';g.fillText(wq.name,wx-28,wy+5);g.textAlign='center';}
   if(ORDER.filter(k=>ST.own.has(k)).length>1)btnRects.push({id:'weapon',x:wx,y:wy,r:24});}
  W.stackY=w<600?Math.max(fb.top||44,44)+150:Math.max(fb.top||44,44)+(h<500?14:40)+(ST.timer>0?26:0);
  if(ST.job){const J=ST.job;g.font='bold 13px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';const tx=J.kind==='taxi'?(J.stage==='pickup'?'TAXI · pick up the fare':`TAXI · to ${J.dest?J.dest.name:''}`)+` · ${J.n} done`:`VIGILANTE · level ${J.level} · ${J.n} caught`+(J.prof&&J.car?` · ${J.phase==='flee'?'CHASE: '+(J.giveAt===Infinity?'take them out':'stay on them'):J.phase==='stopped'?'pulled over':J.phase==='stopping'?'pulling over':J.phase==='foot'?'on foot':'find the '+J.car.M.name.toLowerCase()}`:'');g.strokeText(tx,w/2,W.stackY);g.fillStyle='#ffd23a';g.fillText(tx,w/2,W.stackY);W.stackY+=14;}
  if(police&&police.S.stop&&police.S.stop.phase==='pull'){g.font='bold 16px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';const sk=police.S.stop.kind,tx='🚨 PULL OVER: '+(PO.OFFENCE[sk]||'traffic stop')+' · stop = $'+(PO.FINES[sk]||50)+' ticket · drive off = ★';g.fillStyle=(t*3|0)%2?'#ff5050':'#5a8aff';g.strokeText(tx,w/2,W.stackY+4);g.fillText(tx,w/2,W.stackY+4);W.stackY+=20;}
  if(police&&police.S.radio){const rd=police.S.radio;g.globalAlpha=Math.min(1,rd.t*2);g.font='italic bold 12px sans-serif';g.textAlign='center';const lines=wrap(g,rd.text,Math.min(w-40,520));g.lineWidth=3;g.strokeStyle='#000';g.fillStyle='#8fc0ff';lines.forEach((l,i)=>{g.strokeText(l,w/2,W.stackY+i*14);g.fillText(l,w/2,W.stackY+i*14);});W.stackY+=lines.length*14+4;g.globalAlpha=1;}
  // mission timer
  if(ST.timer>0){g.font='bold 26px sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#000';const tx=`${Math.floor(ST.timer/60)}:${String(Math.floor(ST.timer%60)).padStart(2,'0')}`;g.fillStyle=ST.timer<15?'#ff6040':'#fff';g.strokeText(tx,w/2,top+24);g.fillText(tx,w/2,top+24);}
  // message box (phone call: the caller's face)
  if(ST.msg){const short=h<500,bw=short?Math.min(560,w-2*rr-170):Math.min(w-20,560),bx=short?2*rr+24:(w-bw)/2,face=ST.msg.who;g.font='15px sans-serif';const lines=wrap(g,ST.msg.text,bw-(face?86:24));const bh=16+lines.length*19,by=short?10+bh:h-(ST.mode==='car'?190:175);
   g.fillStyle='#000c';roundRect(g,bx,by-bh,bw,bh,10);g.fill();if(face){const sp=require("src/headFacts.js").faceSprite(face,'normal',48,1);if(sp)g.drawImage(sp.cv,bx+38+sp.x,by-bh/2+sp.y);}
   g.fillStyle='#fff';g.textAlign='left';lines.forEach((l,i)=>g.fillText(l,bx+(face?78:12),by-bh+22+i*19));if(short)W.stackY=Math.max(W.stackY,by+22);}
  // an apartment for sale: the realtor's sign + BUY
  if(ST.forSale&&ST.mode==='foot'&&!W.inside){const v=ST.forSale,bw=Math.min(300,w-24),bx=(w-bw)/2,by=h*.58;g.fillStyle='#0d2a1add';roundRect(g,bx,by,bw,78,12);g.fill();g.strokeStyle='#2fbf5a';g.lineWidth=2;g.stroke();
   g.textAlign='center';g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('FOR SALE',w/2,by+18);g.font='bold 16px sans-serif';g.fillText(v.name,w/2,by+38);g.fillStyle=ST.money>=v.price?'#7ee07e':'#e08080';g.font='bold 14px sans-serif';g.fillText('$'+v.price.toLocaleString()+' · a safehouse with a garage',w/2,by+58);
   button(g,'buyapt',w/2,by+106,26,'BUY','#2fbf5a');}
  if(ST.big){const a=Math.min(1,ST.big.t*2);g.globalAlpha=a;g.textAlign='center';let fs=54;g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;while(fs>14&&g.measureText(ST.big.text).width>w-24){fs-=2;g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;}g.lineWidth=7;g.strokeStyle='#000';const by=w<600?Math.max(h*.36,W.stackY+(W.radioBan&&W.radioBan.t>0&&ST.mode==='car'?56:0)+fs*.9):h*.36;g.strokeText(ST.big.text,w/2,by);g.fillStyle=ST.big.col;g.fillText(ST.big.text,w/2,by);g.globalAlpha=1;}
  if(ST.robbing&&false){g.font='bold 18px sans-serif';g.textAlign='center';g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=4;const tx2=`ROBBING… ${Math.ceil(4-(ST.rob||0))}`;g.strokeText(tx2,w/2,h*.46);g.fillText(tx2,w/2,h*.46);}
  // speech bubbles over people (and drivers yelling from their cars)
  if(!W.inside||true){const who=[];for(const q of peds.concat(cops))if(q.say)who.push([q,q.x,q.y+2.05,q.z]);for(const c2 of allCars())if(c2.say)who.push([c2,c2.x,(c2.y||0)+2.1,c2.z]);for(const f of folks[W.inside]||[])if(f.say)who.push([f,f.x,f.y+2.05,f.z]);
   for(const [q,x,y,z] of who){if(Math.hypot(x-player.x,z-player.z)>30)continue;const sp=project(x,y,z);if(!sp)continue;g.font='bold 13px sans-serif';const lines=wrap(g,q.say.text,170),bw=Math.min(190,Math.max(...lines.map(l=>g.measureText(l).width))+16),bh=lines.length*16+10,a=Math.min(1,q.say.t*3);
    const bx=Math.max(4,Math.min(w-bw-4,sp[0]-bw/2)),by=Math.max(30,sp[1]-bh-10);g.globalAlpha=a;g.fillStyle='#fffdf4';roundRect(g,bx,by,bw,bh,9);g.fill();g.beginPath();g.moveTo(sp[0]-6,by+bh-1);g.lineTo(sp[0]+6,by+bh-1);g.lineTo(sp[0],by+bh+8);g.fill();
    g.strokeStyle='#222';g.lineWidth=1.5;roundRect(g,bx,by,bw,bh,9);g.stroke();g.fillStyle=q.hostile?'#9a1010':'#161616';g.textAlign='center';lines.forEach((l,i)=>g.fillText(l,bx+bw/2,by+18+i*16));g.globalAlpha=1;}}
  // a witness on the phone to 911: a phone over the head and how long until they finish the call
  for(const q of peds){if(!q.calling||Math.hypot(q.x-player.x,q.z-player.z)>45)continue;const sp=project(q.x,q.y+2.3,q.z);if(!sp)continue;const f=Math.max(0,Math.min(1,q.calling.t/5.6));
   g.fillStyle='#000b';g.beginPath();g.arc(sp[0],sp[1]-10,13,0,7);g.fill();g.strokeStyle='#ff9c2a';g.lineWidth=3;g.beginPath();g.arc(sp[0],sp[1]-10,13,-Math.PI/2,-Math.PI/2+Math.PI*2*f);g.stroke();g.font='14px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('📞',sp[0],sp[1]-5);}
  // the target you're locked on: a marker over the head + their health
  if(ST.lock&&!ST.lock.dead&&ST.mode==='foot'){const q=ST.lock,sp=project(q.x,q.y+2.25,q.z);if(sp){const col=q.hostile||q.cop?'#ff4040':'#ffffff';g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(sp[0]-7,sp[1]-12);g.lineTo(sp[0]+7,sp[1]-12);g.lineTo(sp[0],sp[1]-3);g.closePath();g.fill();g.stroke();
    const mx=q.hpMax||(q.cop?70:40),f=Math.max(0,q.hp)/mx;g.fillStyle='#000a';g.fillRect(sp[0]-20,sp[1]-20,40,5);g.fillStyle=f>.4?'#5ad04a':'#e84040';g.fillRect(sp[0]-19,sp[1]-19,38*f,3);}}
  if(W.radioBan&&W.radioBan.t>0&&ST.mode==='car'){const rb=W.radioBan;rb.t-=1/60;g.globalAlpha=Math.min(1,rb.t*2);g.textAlign='center';const yb=W.stackY;W.stackY+=56;
   {const sid=STATIONS[ST.station][1],lg=sid&&RLOGO.logo(sid,128,W.radioPics);if(lg){const ls=Math.min(86,h*.2),pop=Math.min(1,(2.6-rb.t)*5),k2=ls*(.7+.3*pop);W.stackY+=Math.max(0,ls-40);g.drawImage(lg,w/2-k2/2,yb-4,k2,k2);g.translate(0,ls-6);rb._sh=ls-6;}else rb._sh=0;}let fs=24;g.font=`italic 900 ${fs}px Georgia,serif`;g.lineWidth=5;g.strokeStyle='#000';g.fillStyle=rb.on||!STATIONS[ST.station][1]?'#ffd27a':'#888';g.strokeText(rb.text,w/2,yb+fs);g.fillText(rb.text,w/2,yb+fs);
   const np=STATIONS[ST.station][1]&&radio.nowPlaying();if(np&&np.name){g.font='italic 13px Georgia,serif';g.lineWidth=3;g.strokeText('♪ '+np.name,w/2,yb+fs+18);g.fillStyle='#fff';g.fillText('♪ '+np.name,w/2,yb+fs+18);}
   if(STATIONS[ST.station][1]&&!rb.on){g.font='11px sans-serif';g.fillStyle='#ccc';g.fillText('(music is off in Settings)',w/2,yb+fs+32);}g.globalAlpha=1;if(rb._sh)g.translate(0,-rb._sh);}
  if(W.stateBan&&W.stateBan.t>0&&!ST.big){const b0=W.stateBan;b0.t-=1/60;g.globalAlpha=Math.min(1,b0.t*1.5,(3.2-b0.t)*3);g.textAlign='center';g.font='italic 900 15px Georgia,serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;const yb=W.stackY;W.stackY+=60;g.strokeText('WELCOME TO',w/2,yb);g.fillText('WELCOME TO',w/2,yb);
   let fs=Math.min(40,w/9);g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;g.lineWidth=7;g.strokeText(b0.text,w/2,yb+fs*.95);g.fillStyle=b0.col;g.fillText(b0.text,w/2,yb+fs*.95);g.globalAlpha=1;}
  drawRain(g,w,h,t);
  if(W.fade&&W.fade.t>0){W.fade.t-=Math.min(.1,W.dtLast||1/60);/* seconds, not frames: a slow phone was black twice as long */const f=W.fade.t/W.fade.max;g.fillStyle=`rgba(0,0,0,${Math.min(1,Math.sin(f*Math.PI)*1.3)})`;g.fillRect(0,0,w,h);}
  if(W.phone){btnRects.length=0;drawPhone(g,w,h);}
  if(W.trunk){if(ST.mode!=='foot'||Math.hypot(W.trunk.car.x-player.x,W.trunk.car.z-player.z)>6)closeTrunk();else drawTrunk(g,w,h);}
  if(W.carName&&W.carName.t>0){W.carName.t-=1/60;g.globalAlpha=Math.min(1,W.carName.t*2);g.textAlign='right';g.font='italic 900 26px Georgia,serif';g.lineWidth=5;g.strokeStyle='#000';g.fillStyle='#8fd0ff';g.strokeText(W.carName.text,w-14,h*.62);g.fillText(W.carName.text,w-14,h*.62);g.globalAlpha=1;}
  // controls
  const br=Math.max(30,Math.min(44,sm*.085)),bx0=w-br-16,by0=h-br-22;
  if(ST.mode==='foot'&&W.inside){button(g,'jump',bx0-br*2.3,by0+br*.35,br*.8,'JUMP','#3a7ad8');
   if(ST.nearBed)button(g,'sleep',bx0,by0-br*2.5,br*.9,W.inside==='motel-room'&&ST.paidNight!==(W.door&&W.door.id)?'SLEEP $45':'SLEEP','#3a5ad8');
   if(ST.nearCloset)button(g,'clothes',bx0,by0-br*2.5,br*.85,'CLOTHES','#e86fb8');if(ST.nearFridge)button(g,'fridge',bx0,by0-br*2.5,br*.85,'FRIDGE','#2fbf5a');if(ST.nearCarlos)button(g,'buy',bx0,by0,br,'SHOP','#c98a1f');
   const r0=roomOf(W.inside);if(r0.generic){if(gunOut())button(g,'attack',bx0,by0,br,'AIM','#d84a3a');
    if(ST.nearClerk&&!(life&&life.active()))menuButtons(g,w,h,ST.station&&ST.station.label);
    if(ST.robbing&&!ST.robbing.done&&!ST.robbing.pawn){g.font='bold 18px sans-serif';g.textAlign='center';g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=4;const tx2=`ROBBING… ${Math.max(0,Math.ceil(3.2-(ST.rob||0)))}`;g.strokeText(tx2,w/2,h*.4);g.fillText(tx2,w/2,h*.4);}}
   if(ST.hasGun&&ORDER.filter(k=>ST.own.has(k)).length>1){const wx=w-36,wy=Math.max(fb.top||44,44)+88;g.fillStyle='#000a';g.beginPath();g.arc(wx,wy,22,0,7);g.fill();g.font='22px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(WPN[ST.wpn].icon,wx,wy+8);btnRects.push({id:'weapon',x:wx,y:wy,r:24});}}
  else if(ST.mode==='foot'){button(g,'attack',bx0,by0,br,gunOut()?'FIRE':ST.wpn==='bat'?'SWING':'PUNCH','#d84a3a');button(g,'jump',bx0-br*2.3,by0+br*.35,br*.8,fighting()?'DODGE':'JUMP','#3a7ad8');
   if(ST.talkTo&&!ST.near)button(g,'talk',bx0-br*.3,by0-br*2.4,br*.78,'TALK','#2f9e8e');
   if(ST.nearAtm&&!ST.near&&!ST.talkTo)button(g,'atm',bx0-br*.3,by0-br*2.4,br*.78,'ATM','#4ad88a');
   if(ST.near&&!ST.enter)button(g,'car',bx0-br*.3,by0-br*2.4,br*.85,'CAR','#e0a020');
   if(ST.enter&&ST.enter.str){const S5=ST.enter.str,rx=w/2,ry=h*.62,rr=Math.min(58,sm*.13);button(g,'rip',rx,ry,rr,'TAP!','#d84a3a');g.strokeStyle='#ffd23a';g.lineWidth=6;g.beginPath();g.arc(rx,ry,rr+8,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,S5.v));g.stroke();
    g.font='bold 15px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;g.strokeText('RIP THEM OUT!',rx,ry-rr-18);g.fillText('RIP THEM OUT!',rx,ry-rr-18);}
   if(ST.trunkNear&&!ST.enter&&!W.trunk&&!(police&&police.canSurrender()))button(g,'trunk',bx0-br*2.55,by0-br*2.3,br*.74,'TRUNK','#8a6a3a');
   if(police&&police.canSurrender())button(g,'surrender',bx0-br*2.6,by0-br*2.2,br*.78,'HANDS UP','#3a6ad8');
   {const rn=rideNear();if(rn){button(g,'ride',bx0,by0-br*2.5,br*.95,'RIDE','#ffd23a');g.font='bold 13px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(rn.name.toUpperCase(),bx0,by0-br*3.6);}}
   if(ST.garageAt&&store.garage[ST.garageAt.id])button(g,'getcar',bx0-br*2.6,by0-br*2.2,br*.78,'GET CAR','#2fbf5a');
   if(ST.vendor&&!gunOut())menuButtons(g,w,h,ST.vendor[1].toUpperCase());else if(ST.eeMenu&&!gunOut())menuButtons(g,w,h,ST.eeMenu.title);}
  else if(ST.mode==='ride'&&W.ride){const Rd=W.ride;button(g,'skipride',w-br*.7-10,h*.45,br*.65,Rd.kind==='tower'?'DOWN':'EXIT','#e0a020');
   // the ride's own HUD: name, speed, height (the drop tower's and the coaster's), a shout on the big moments
   g.textAlign='left';g.font='bold 15px sans-serif';g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=4;const nm=Rd.r.name.toUpperCase();g.strokeText(nm,14,h-70);g.fillText(nm,14,h-70);
   if(Rd.v!=null){const mph=Math.round(Rd.v*2.237),ft=Math.round((Rd.h||0)*3.28);g.font='bold 24px sans-serif';g.fillStyle='#fff';g.strokeText(mph+' mph',14,h-18);g.fillText(mph+' mph',14,h-18);g.font='bold 14px sans-serif';g.strokeText(ft+' ft up',14,h-44);g.fillText(ft+' ft up',14,h-44);}
   if(W.rideText&&W.rideText.t>0){W.rideText.t-=1/60;g.globalAlpha=Math.min(1,W.rideText.t*1.5);g.textAlign='center';g.font='900 40px "Arial Black",Impact,sans-serif';g.lineWidth=6;g.strokeText(W.rideText.text,w/2,h*.3);g.fillStyle='#ffd23a';g.fillText(W.rideText.text,w/2,h*.3);g.globalAlpha=1;}}
  else if(ST.mode==='car'){const PLN=ST.car&&ST.car.M.plane;if(ST.modShop)menuButtons(g,w,h,ST.modShop.name.toUpperCase());button(g,'gas',bx0,by0,br*1.05,PLN?'THRUST+':'GAS','#2f9e44');button(g,'brake',bx0-br*2.35,by0+br*.25,br*.85,PLN?'THRUST−':'BRAKE','#c03a2e');button(g,'drift',bx0-br*.2,by0-br*2.35,br*.8,PLN?'BRAKES':'DRIFT','#8a5cd8');
   if(PLN)planeHUD(g,w,h);
   if(ST.garageAt&&!store.garage[ST.garageAt.id])button(g,'garage',bx0-br*2.4,by0-br*2.3,br*.78,'STORE CAR','#2fbf5a');
   if(vigNear()){const J=ST.job,arr=J.surrender||J.prof.act!=='ticket';button(g,'vticket',bx0-br*2.5,by0-br*2.4,br*.9,arr?'ARREST':'WRITE TICKET',arr?'#c03a2e':'#2f6fd0');}
   // the side buttons: one column on the right between the money/stars and the pedals, two columns when it's short
   {const jk=jobKind(ST.car),list=[['car',.65,'EXIT','#e0a020'],['horn',.55,'HORN','#555'],['radio',.55,'RADIO',ST.station?'#1f6fb0':'#444'],['cam',.5,'CAM','#3a3f4a']];
    if(jk||ST.job)list.push(['job',.6,ST.job?'END JOB':jk==='taxi'?'TAXI JOB':jk==='paramedic'?'PARAMEDIC':'VIGILANTE',ST.job?'#b02020':'#c9a020']);
    const yTop=Math.max(fb.top||44,44)+6+72+br*.55,yBot=by0-br*2.35-br*.8-br*.7,n=list.length,cols=(yBot-yTop)/(n-1)<br*1.2?2:1,rows=Math.ceil(n/cols),gap=Math.min(br*1.45,(yBot-yTop)/Math.max(1,rows-1));
    list.forEach(([id,k,label,col],i)=>{const c3=cols===2?i%2:0,r3=cols===2?Math.floor(i/2):i;button(g,id,w-br*.7-10-c3*br*1.35,yTop+r3*gap,br*k,label,col);});}
   // speedometer
   const mphOn=store.set.mph!==false,kmh=Math.round(Math.abs(ST.car.vf)*(mphOn?2.237:3.6)),unit=mphOn?' mph':' km/h';g.textAlign='left';g.font='bold 24px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;g.strokeText(kmh+unit,14,h-18);g.fillText(kmh+unit,14,h-18);
   g.font='12px sans-serif';g.strokeText(ST.car.M.name,14,h-46);g.fillText(ST.car.M.name,14,h-46);
   // the car's condition (QoL, Dec 24): a bar once it has taken damage; red and flashing when it's about to catch fire
   {const hm=ST.car.hpMax||ST.car.M.hp,k2=Math.max(0,Math.min(1,ST.car.health/hm));if(k2<.995){const bw2=110,bx2=14,by2=h-42;g.fillStyle='#0009';g.fillRect(bx2-1,by2-1,bw2+2,6);g.fillStyle=k2>.5?'#7dd36a':k2>.25?'#e8b43a':((t*4|0)%2?'#ff3b30':'#8a1a14');g.fillRect(bx2,by2,bw2*k2,4);}}}
  const st=touch.stick;if(st&&ST.mode==='car'){// driving: the same small ring as walking (owner, Dec 26: no steering line); the dot follows the
   // thumb over the steering's reach (a fifth of the screen), up/down too in a plane
   const R1=sm*.2,rr=sm*.11,pl=ST.car&&ST.car.M.plane;g.globalAlpha=.5;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(st.x0,st.y0,rr,0,7);g.stroke();
   g.fillStyle='#fff';g.beginPath();g.arc(st.x0+Math.max(-1,Math.min(1,(st.x-st.x0)/R1))*rr,st.y0+(pl?Math.max(-1,Math.min(1,(st.y-st.y0)/R1))*rr:0),sm*.045,0,7);g.fill();g.globalAlpha=1;}
  else if(st){g.globalAlpha=.5;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(st.x0,st.y0,sm*.11,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(st.x0+Math.max(-1,Math.min(1,(st.x-st.x0)/(sm*.11)))*sm*.11,st.y0+Math.max(-1,Math.min(1,(st.y-st.y0)/(sm*.11)))*sm*.11,sm*.045,0,7);g.fill();g.globalAlpha=1;}
  else if(ST.hint>0&&W.phase==='play'){g.globalAlpha=Math.min(1,ST.hint)*.6;g.fillStyle='#fff';g.font='13px sans-serif';g.textAlign='center';g.fillText(ST.mode==='car'?'stick = steer':'left thumb moves · drag right side to look',w*.25,h-24);g.globalAlpha=1;}
  if(W.festNear&&W.fest&&W.fest.cur&&W.vp){const C=W.fest.cur,S=BH.STAGE,sx=S.x0+3,sz=(S.z0+S.z1)/2,sy=CITY.heightAt(sx,sz)+S.y+2.6,dd=Math.hypot(player.x-sx,player.z-sz);
   if(dd<60){const q=project(sx,sy,sz);if(q&&q[2]>0){g.globalAlpha=Math.min(1,(60-dd)/15);bubbleAt(g,q[0],q[1],(C.who==='host'?'MC: ':C.who.split(' ')[0]+': ')+C.line,w);g.globalAlpha=1;}}}
  if(ST.festBtn&&!(life&&life.active()))button(g,ST.festBtn,w-sm*.2-54,h*.5,30,ST.festBtn==='openmic'?'OPEN MIC':'CORN-HOLE $10','#c0402a');
  if(W.hitDirs&&W.hitDirs.length){const fx2=cam.tx-cam.x,fz2=cam.tz-cam.z,fl=Math.hypot(fx2,fz2)||1,ux=fx2/fl,uz=fz2/fl,Rr=Math.min(w,h)*.36;
   for(let i=W.hitDirs.length-1;i>=0;i--){const hd=W.hitDirs[i];hd.t-=1/60;if(hd.t<=0){W.hitDirs.splice(i,1);continue;}const dx=hd.x-player.x,dz=hd.z-player.z,sx=dx*-uz+dz*ux,sy=dx*ux+dz*uz,a=Math.atan2(sx,sy);
    g.save();g.translate(w/2,h/2);g.rotate(a);g.globalAlpha=Math.min(1,hd.t*1.6)*.85;const gr=g.createLinearGradient(0,-Rr-18,0,-Rr+10);gr.addColorStop(0,'rgba(255,30,20,0)');gr.addColorStop(.5,'rgba(255,40,30,.95)');gr.addColorStop(1,'rgba(255,30,20,0)');
    g.fillStyle=gr;g.beginPath();g.arc(0,0,Rr+14,-Math.PI/2-.32,-Math.PI/2+.32);g.arc(0,0,Rr-8,-Math.PI/2+.28,-Math.PI/2-.28,true);g.closePath();g.fill();g.restore();g.globalAlpha=1;}}
  // the slalom clock at Perfect North
  {const sl=skiR&&skiR.hud&&skiR.hud();if(sl){g.font='bold 15px sans-serif';g.textAlign='center';const tw3=g.measureText(sl).width+28;g.fillStyle='#000b';roundRect(g,w/2-tw3/2,46,tw3,26,13);g.fill();g.fillStyle='#ff6a6a';g.fillText(sl,w/2,64);}}
  // the current objective, a quiet line at the top once the phone call has finished (QoL, Dec 24)
  if(ST.mission&&ST.obj&&!(ST.msg&&ST.msg.t>0)&&!ST.big){g.font='bold 13px sans-serif';g.textAlign='center';let tx2=ST.obj;while(g.measureText(tx2).width>w*.52&&tx2.length>12)tx2=tx2.slice(0,-2);if(tx2!==ST.obj)tx2=tx2.replace(/\s*\S*$/,'')+'…';const tw2=g.measureText(tx2).width+26;
   g.fillStyle='#000a';roundRect(g,w/2-tw2/2,14,tw2,24,12);g.fill();g.fillStyle='#ffd23a';g.fillText(tx2,w/2,31);}
  // after a failed mission: RETRY puts you back where it started
  if(ST.retry&&ST.retry.t>0&&!ST.mission){ST.retry.t-=1/60;button(g,'retry',w/2,h*.62,30,'RETRY','#d58a1a');g.font='11px sans-serif';g.fillStyle='#fff';g.textAlign='center';g.fillText(ST.retry.title,w/2,h*.62+46);}
  if(W.autoSaved>0){W.autoSaved-=1/60;g.globalAlpha=Math.min(1,W.autoSaved);g.font='bold 11px sans-serif';g.textAlign='right';g.fillStyle='#fff';g.fillText('💾 Autosaved',w-12,h-8);g.globalAlpha=1;}
  {const gpsBox=!W.inside&&ST.route&&(ST.gpsNext||ST.recalcT>0),tall=h>w;/* with the turn-by-turn box showing: under it on a tall screen, beside it on a wide one */if(acts&&!W.phone)acts.draw(g,w,h,gpsBox?(tall?2*rr+108:2*rr+14):2*rr+60,!!ST.big,gpsBox&&!tall?2*rr+30:10);}
  if(W.camBan&&W.camBan.t>0&&ST.mode==='car'){W.camBan.t-=1/60;g.textAlign='center';g.font='bold 16px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;const cn=['CHASE CAM','CLOSE CAM','HOOD CAM','CINEMATIC'][store.set.cam|0];g.strokeText(cn,w/2,h*.34);g.fillText(cn,w/2,h*.34);}
  // street + location name
  if(W.streetT>0&&!W.ride){W.streetT-=1/60;g.globalAlpha=Math.min(1,W.streetT);g.textAlign='left';g.font='bold 15px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;const sy2=(ST.mode==='car'?h-76:h-50)-(W.whereT>0?24:0);g.strokeText(W.street,14,sy2);g.fillText(W.street,14,sy2);g.globalAlpha=1;}
  const where=placeName(player.x,player.z);if(where!==W.where){W.where=where;W.whereT=3;}if(W.whereT>0&&!W.ride){W.whereT-=1/60;g.globalAlpha=Math.min(1,W.whereT);g.textAlign='left';g.font='italic bold 20px Georgia,serif';g.fillStyle='#ffe7a8';g.strokeStyle='#000';g.lineWidth=4;const wy2=ST.mode==='car'?h-76:h-50;g.strokeText(where,14,wy2);g.fillText(where,14,wy2);g.globalAlpha=1;}
  if(W.err){g.fillStyle='#f66';g.font='11px monospace';g.textAlign='left';g.fillText(W.err.slice(0,90),8,h-4);}}
 function ensureMapLib(){if(!mapLib){mapLib=MV.makeMap(CITY,city);for(const k of Object.keys(MI.KINDS))if(USER_PORTRAITS['city:map-'+k])pic('city:map-'+k).then(im=>{if(im)mapLib.pics[k]=im;});}return mapLib;}
 const mapHidden=k=>!!(store.set.mapHide&&store.set.mapHide[k]);
 function mapEvents(){return enc?enc.events():[];}
 function mapLibIcon(g,x,y,kind,r){if(mapHidden(kind))return;ensureMapLib().icon(g,x,y,kind,r);}
 const lmPos=[];
 function drawMapScreen(t){const g=hx,w=L.w,h=L.h;mapRects=[];ensureMapLib();const v={cx:MAP.cx,cz:MAP.cz,k:MAP.k};
  g.drawImage(mapLib.baseLayer(v,w,h,L.k),0,0,w,h);const M=worldToMap,on=(a,b)=>a>-30&&b>-30&&a<w+30&&b<h+30;
  if(!lmPos.length)for(const c2 of city.cells)if(c2.lm){const l=CITY.LANDMARKS.find(q=>q.id===c2.lm);if(l&&!lmPos.some(q=>q.name===l.name))lmPos.push({name:l.name,x:(c2.x0+c2.x1)/2,z:(c2.z0+c2.z1)/2});}
  if(MAP.k>.42){g.font='bold 10px sans-serif';g.textAlign='center';for(const l of lmPos){const [a,b]=M(l.x,l.z);if(!on(a,b))continue;g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.save();g.translate(a,b);g.rotate(Math.PI/4);g.fillRect(-3.5,-3.5,7,7);g.strokeRect(-3.5,-3.5,7,7);g.restore();
   g.lineWidth=3;g.strokeStyle='#000b';g.strokeText(l.name,a,b-8);g.fillText(l.name,a,b-8);}}
  // street shops (Dec 26, owner: "a million little icons... unclear"): only once you're zoomed right in, one blip per spot
  // (two within 26 px merge), never under a named place's blip, and the KEY can hide them
  const taken=[];const free=(a,b,d)=>{for(const q of taken)if(Math.abs(q[0]-a)<d&&Math.abs(q[1]-b)<d)return false;taken.push([a,b]);return true;};
  for(const q of W.pois){const [a,b]=M(q.x,q.z);if(on(a,b)&&!mapHidden(q.kind))taken.push([a,b]);}
  if(MAP.k>1.5){for(const q of W.shops){const kk=MI.shopKind(q.type);if(mapHidden(kk))continue;const [a,b]=M(q.x,q.z);if(!on(a,b)||!free(a,b,26))continue;mapLib.icon(g,a,b,kk,7);}}
  // the GPS line
  const RTE=ST.route;if(RTE&&RTE.length>1){g.lineJoin='round';g.lineCap='round';g.strokeStyle='#000a';g.lineWidth=Math.max(5,10*MAP.k)+3;g.beginPath();RTE.forEach(([x,z],i)=>{const [a,b]=M(x,z);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();
   g.strokeStyle=ST.wp?'#c06cff':'#ffd23a';g.lineWidth=Math.max(5,10*MAP.k);g.stroke();}
  // services, jobs, the waypoint, you
  const shown=[];for(const q of W.pois){if(mapHidden(q.kind))continue;const [a,b]=M(q.x,q.z);if(!on(a,b))continue;const rB=MAP.k>.5?11:8;if(MAP.k<.5&&shown.some(o=>o[2]===q.kind&&Math.abs(o[0]-a)<rB*2&&Math.abs(o[1]-b)<rB*2))continue;shown.push([a,b,q.kind]);mapLib.icon(g,a,b,q.kind,rB);if(MAP.k>.6){g.font='bold 11px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle='#fff';g.strokeText(q.name,a,b+22);g.fillText(q.name,a,b+22);}}
  for(const m of jobMarkers()){const [a,b]=M(m.x,m.z);const ic=m.icon||(m.kind.startsWith('rob')?'shop':'mission');if(on(a,b)&&!mapHidden(ic))mapLib.icon(g,a,b,ic,m.icon==='stranger'?11:9);}
  if(enc&&!mapHidden('event'))for(const e of enc.events()){const [a,b]=M(e.x,e.z);if(on(a,b))mapLib.icon(g,a,b,'event',e.scene?8:10);}
  if(ST.wp){const [a,b]=M(ST.wp.x,ST.wp.z);g.fillStyle='#c06cff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(a,b);g.lineTo(a-9,b-16);g.arc(a,b-20,9,Math.PI*.8,Math.PI*.2);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(a,b-20,3.5,0,7);g.fill();}
  {const [a,b]=M(player.x,player.z),yaw=ST.mode==='car'&&ST.car?ST.car.yaw:player.yaw,pu=1+Math.sin(t*5)*.12;g.save();g.translate(a,b);g.fillStyle='#ffffff40';g.beginPath();g.arc(0,0,16*pu,0,7);g.fill();g.rotate(Math.PI-yaw);
   g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,-11);g.lineTo(8,8);g.lineTo(0,4);g.lineTo(-8,8);g.closePath();g.fill();g.stroke();g.restore();}
  // top: back, the four states
  const top=mapTop(),btn=(id,x,y,bw,bh,label,on2,col)=>{g.fillStyle=on2?(col||'#ffd23a'):'#000c';roundRect(g,x,y,bw,bh,bh/2);g.fill();g.strokeStyle=on2?'#000':'#fff8';g.lineWidth=1.5;g.stroke();g.fillStyle=on2?'#111':'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(label,x+bw/2,y+bh/2+1);g.textBaseline='alphabetic';mapRects.push({id,x,y,w:bw,h:bh});};
  g.font='bold 14px sans-serif';btn('close',10,top,74,34,'✕ BACK',false);
  const stW=Math.min(96,(w-10-84-130)/4-6);g.font=`bold ${stW<70?11:13}px sans-serif`;PL.STATES.forEach((st,i)=>btn('st:'+st.id,94+i*(stW+6),top,stW,34,stW<70?st.id:st.name,MAP.state===st.id,st.col==='#1e7a3c'||st.col==='#2a5ab8'?'#9fd0ff':'#ffd27a'));
  // bottom: zoom, find me, nearest services, the waypoint
  const bs=40,narrow=w<600,by=h-bs-12,kinds=[['hospital','✚'],['police','★'],['guns','⌖'],['spray','✎'],['safe','⌂'],['bank','$'],['marina','⚓']];g.font='bold 20px sans-serif';const ky=narrow?by-bs-22:by;
  btn('zout',10,by,bs,bs,'−',false);btn('zin',10+bs+6,by,bs,bs,'+',false);btn('me',10+2*(bs+6),by,bs,bs,'◎',false);
  const kx0=w-10-kinds.length*(bs+6)+6;kinds.forEach(([kk,gl],i)=>{const x=kx0+i*(bs+6);mapRects.push({id:'near:'+kk,x,y:ky,w:bs,h:bs});mapLib.icon(g,x+bs/2,ky+bs/2,kk,bs/2-4);});
  g.font='bold 11px sans-serif';g.textAlign='right';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.strokeText('NEAREST',w-12,ky-6);g.fillText('NEAREST',w-12,ky-6);
  g.font='bold 12px sans-serif';btn('legend',10+3*(bs+6),by,72,bs,MAP.legend?'HIDE KEY':'KEY',MAP.legend);
  const py0=(narrow?ky:by)-46;
  if(ST.wp){const d=RT.pathLen(ST.route||[[player.x,player.z],[ST.wp.x,ST.wp.z]]);g.font='bold 12px sans-serif';const tx=`◆ ${ST.wp.name||'Waypoint'} · ${fmtDist(d)}`;const tw=Math.min(narrow?w-20:w-kinds.length*(bs+6)-30,g.measureText(tx).width+56);
   g.fillStyle='#000c';roundRect(g,10,py0,tw,34,17);g.fill();g.fillStyle='#d7a6ff';g.textAlign='left';g.fillText(tx.length>48?tx.slice(0,46)+'…':tx,22,py0+21);btn('clear',10+tw-34,py0+2,30,30,'✕',false);}
  else{g.font='12px sans-serif';g.textAlign='left';g.fillStyle='#fffc';g.strokeStyle='#000';g.lineWidth=3;const hint=narrow?'Tap a place: go there · tap the map: waypoint':'Tap a place to go there · tap the map for a waypoint · drag to move · pinch to zoom';g.strokeText(hint,12,py0+24);g.fillText(hint,12,py0+24);}
  {const where=placeName(player.x,player.z),st=PL.STATES.find(q=>q.id===PL.stateAt(player.x,player.z));g.font='italic bold 14px Georgia,serif';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#000';g.fillStyle='#ffe7a8';const tx=`${where} · ${st?st.name:''}`;g.strokeText(tx,12,top+56);g.fillText(tx,12,top+56);}
  if(MAP.sel){const S2=MAP.sel,cw=Math.min(340,w-20),ch=104,cx=(w-cw)/2,cy=(narrow?ky:by)-ch-54,dist=Math.hypot(S2.x-player.x,S2.z-player.z),price=Math.round(8+dist/60),stl=PL.POI_STYLE[S2.kind]||PL.POI_STYLE.landmark;
   {const [a,b]=M(S2.x,S2.z);g.strokeStyle='#ffd23a';g.lineWidth=3;g.beginPath();g.arc(a,b,16,0,7);g.stroke();}
   g.fillStyle='#0b1018ee';roundRect(g,cx,cy,cw,ch,14);g.fill();g.strokeStyle=stl.col;g.lineWidth=2;g.stroke();mapLib.icon(g,cx+24,cy+26,S2.kind,10);g.textAlign='left';g.fillStyle='#fff';g.font='bold 15px sans-serif';
   g.fillText(S2.name.length>30?S2.name.slice(0,29)+'…':S2.name,cx+44,cy+24);g.font='12px sans-serif';g.fillStyle='#b8c8dc';g.fillText((S2.desc?`${S2.desc} · ${fmtDist(dist)}`:`${stl.label} · ${fmtDist(dist)} · ${placeName(S2.x,S2.z)}`).slice(0,50),cx+44,cy+42);
   const bw2=(cw-36)/2;g.font='bold 13px sans-serif';btn('sel-go',cx+12,cy+56,bw2,38,ST.wanted>0?'NO CABS (WANTED)':`GO THERE · $${price}`,ST.wanted<=0&&ST.money>=price,'#7dff5a');btn('sel-route',cx+24+bw2,cy+56,bw2,38,'SET ROUTE',true,'#c06cff');btn('sel-x',cx+cw-30,cy+6,24,24,'✕',false);}
  // THE KEY (Dec 26, "a key where you can see what's where and filter locations"): every kind on the map by section, how
  // many there are, tap one to hide or show it (kept in your settings); ALL / NONE at the top, the street shops as one row
  if(MAP.legend){const cnt={};for(const q of W.pois)cnt[q.kind]=(cnt[q.kind]||0)+1;for(const q of W.shops){const kk=MI.shopKind(q.type);cnt[kk]=(cnt[kk]||0)+1;}for(const m of jobMarkers()){const ic=m.icon||(m.kind.startsWith('rob')?'shop':'mission');cnt[ic]=(cnt[ic]||0)+1;}
   for(const e of mapEvents())cnt[e.kind]=(cnt[e.kind]||0)+1;
   const rows=[];for(const gname of MI.GROUPS){const ks=Object.keys(MI.KINDS).filter(k=>MI.KINDS[k].g===gname&&(cnt[k]||k==='event'||k==='stranger'||k==='mission'));if(!ks.length)continue;rows.push({head:gname});for(const k of ks)rows.push({k});}
   const ly=top+44,avail=Math.max(120,(narrow?ky:by)-ly-14),rh=Math.max(17,Math.min(22,Math.floor((avail-46)/Math.ceil(rows.length/Math.max(1,Math.floor((w-20)/170)))))),maxRows=Math.max(5,Math.floor((avail-46)/rh)),cols=Math.min(Math.max(1,Math.floor((w-20)/150)),Math.ceil(rows.length/maxRows)),colW=Math.min(200,(w-20)/cols),per=Math.ceil(rows.length/cols),lw=colW*cols+12,lh=Math.min(avail,per*rh+46),lx=w-lw-10;
   g.fillStyle='#0b1018ee';roundRect(g,lx,ly,lw,lh,12);g.fill();g.strokeStyle='#fff3';g.lineWidth=1;g.stroke();
   g.font='bold 12px sans-serif';btn('key:all',lx+8,ly+8,62,24,'SHOW ALL',false);btn('key:none',lx+76,ly+8,62,24,'HIDE ALL',false);
   rows.forEach((r,i)=>{const c=Math.floor(i/per),x=lx+6+c*colW,y=ly+40+(i%per)*rh;if(y+rh>ly+lh+2)return;
    if(r.head){g.fillStyle='#ffd23a';g.font='bold 11px sans-serif';g.textAlign='left';g.fillText(r.head.toUpperCase(),x+4,y+15);return;}
    const hid=mapHidden(r.k);mapRects.push({id:'key:'+r.k,x,y,w:colW-6,h:rh});g.globalAlpha=hid?.35:1;mapLib.icon(g,x+14,y+11,r.k,8);g.fillStyle='#fff';g.font='12px sans-serif';g.textAlign='left';g.fillText(MI.KINDS[r.k].label,x+28,y+15);
    g.fillStyle='#9fb0c4';g.textAlign='right';g.fillText(String(cnt[r.k]||0),x+colW-12,y+15);g.globalAlpha=1;if(hid){g.strokeStyle='#ff6a6a';g.lineWidth=2;g.beginPath();g.moveTo(x+6,y+19);g.lineTo(x+22,y+3);g.stroke();}});}}
 function placeName(x,z){if(W.inside)return W.door?W.door.name:roomOf(W.inside).name;if(river&&river.deck&&Math.hypot(x-player.x,z-player.z)<2)return river.deckName();if(BH.inFest(x,z))return 'Brew Ha Ha · Sawyer Point';
 {const HV=COUNTRY.HALVES;if(!Object.values(HV).some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)){const t=COUNTRY.nearTown(x,z);if(t)return (t.d<450?'':'Near ')+t.name+', '+t.st;}}/* the countryside (mw/country.js) */
 {const n=CITY.IND.placeName(x,z);if(n)return n;}if(x>330&&z>600){if(x>900||z>800)return 'Riverpointe · Dayton, KY';if(x<360)return 'Licking River';if(x<400)return 'Newport, KY';if(x<840)return z<705?'Bellevue · Fairfield Ave':'Bellevue, KY';return 'Dayton, KY';}if(z>CITY.RIVER.z0&&z<CITY.RIVER.z1)return 'Roebling Bridge';if(z>=CITY.KY.z0)return 'Covington, KY';
  if(x>-288&&x<-150&&z>256&&z<336)return 'Paycor Stadium · The Banks';
  for(const c2 of city.cells){if(x>=c2.x0&&x<=c2.x1&&z>=c2.z0&&z<=c2.z1&&c2.lm){const l=CITY.LANDMARKS.find(q=>q.id===c2.lm);if(l&&l.id!=='home')return l.name;}}
  if(z<-338)return 'Over-the-Rhine';if(z>252)return 'The Banks';if(x>200&&z>-100&&z<180)return 'Downtown · Lytle Park';return 'Downtown';}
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
 s.debug={get gone(){return W.gone;},get loadScreen(){return LS;},get loadSong(){return song;},get ki(){return kiR;},get ride(){return W.ride;},rideOn(id){startRide(KI.RIDES.find(r=>r.id===id)||EEM.RIDES.find(r=>r.id===id));return !!W.ride;},get eeg(){return eeg;},endRide(){if(W.ride)endRide();},get rideNear(){return rideNear();},
  venue(id){const q=W.pois.find(o=>o.id===id);if(!q||!q.venue)return false;enterVenue(q);return W.inside;},sleep,buyApt(id){const q=W.pois.find(o=>o.id===id);ST.forSale=q&&q.venue;buyApt();return store.props.includes(id);},
  get forSale(){return ST.forSale;},get store(){return store;},order(k){buyItem(k);},get itemsHere(){return itemsHere();},kiGate,phone(scr){W.phone=scr?{screen:scr}:null;},phoneTap,get phoneOpen(){return W.phone;},cabSpots,weather(k){store.set.weather=k;if(W.wx)W.wx.kind=k;},get wx(){return W.wx;},get inside(){return W.inside;},leave(){if(W.inside)leaveRoom();},get where(){return player?placeName(player.x,player.z):'';},get hourNow(){return W.hour;},storeCar(id){ST.garageAt=W.pois.find(o=>o.id===id);storeCar();},takeCar(id){ST.garageAt=W.pois.find(o=>o.id===id);takeCar();},
  get map(){return MAP;},openMap,closeMap,fitState,mapButton,setWaypoint,clearWaypoint,get route(){return ST.route;},get pois(){return W.pois;},get shops(){return W.shops;},enterShopDoor:q=>enterShop(q),buyItem,
  nearestShop:(type)=>{let b=null,bd=1e9;for(const q of W.shops){if(type&&q.type!==type)continue;const d=Math.hypot(q.x-player.x,q.z-player.z);if(d<bd){bd=d;b=q;}}return b;},
  hostile:(kind='fist')=>{const p=peds.filter(q=>!q.dead).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];if(p){makeHostile(p,kind);return true;}return false;},
  give:(id='pistol',n)=>{giveWpn(id,n??(WPN[id].box||0));},get wpn(){return ST.wpn;},project,get occupiedCars(){return traffic.cars.filter(occupied).length;},talk,get talkTo(){return ST.talkTo;},
  get job(){return ST.job;},toggleJob,hurt,  get phase(){return W.phase;},get loaded(){return loadK;},pick:i=>{pickI=i;begin();},get st(){return ST;},get mtarget(){return missionTarget();},get life(){return life;},leaveRoom:()=>{if(W.inside)leaveRoom();},buyApt:id=>{const q=PL.POIS.find(o=>o.id===id);if(q)ST.forSale=q;buyApt();return store.props.includes(id);},sleepHere:()=>sleep(),get boats(){return boats;},get map(){return MAP;},openMap,mapButton,cabRide,phoneTap,get phoneState(){return W.phone;},carButton,enterCar,get atms(){return W.atms;},get acts(){return acts;},get car(){return ST.car;},carCamMode:m=>{store.set.cam=m;},walkTo:(x,z,yaw=0)=>{if(W.inside)leaveRoom();if(ST.mode==="car")leaveCar(true);player.x=x;player.z=z;player.yaw=yaw;cam.tx=x;cam.tz=z;cam.cd=null;cam.yaw=yaw;return 1;},
  get carArt(){return W.carArt||[];},get fest(){return W.fest;},get festNear(){return W.festNear;},proj:(x,y,z)=>project(x,y,z),get festBtn(){return ST.festBtn;},hitFrom:(x,z)=>hitFrom(x,z),failNow:w=>failMission(w||'Test.'),get enc(){return enc;},goTrunk:()=>{const c=W.lastDriven;if(!c||!inside||!c._cab)return false;const t=inside.trunkSpot(c,null,seatOf(c)),[fx,fz]=K.fwd(c),r0=K.rgt(c);player.x=c.x+r0[0]*t[0]+fx*t[1];player.z=c.z+r0[1]*t[0]+fz*t[1];return true;},buyKey:k=>buyItem(k),items:()=>itemsHere().map(r=>r[0]),standAt:(lx,lz)=>{const r=roomOf(W.inside);if(!r)return false;const [x,z]=IN.toWorld(r,lx,lz);player.x=x;player.z=z;return true;},get stationKey(){return ST.station&&ST.station.key;},get insideNow(){return W.inside;},toggleJob:()=>toggleJob(),
 // land survey: triangles per C-metre cell and bucket key over every world half (finding empty land seen from the air)
 landStats:(C=500)=>{const o={};for(const w of worlds){if(!w)continue;for(const it of w.meshes||[]){const b=it.box;if(!b||!it.m)continue;const k=Math.floor((b.x0+b.x1)/2/C)+','+Math.floor((b.z0+b.z1)/2/C),c=o[k]||(o[k]={});c[it.key]=(c[it.key]||0)+(it.m.n/3|0);}}return o;},vigAct:()=>vigAct(),
 // vigilante test: the job's suspect gets the given will (1 = pulls over, 0 = runs) and your cruiser is put 14 m behind it
 vigTest:(comply)=>{if(!ST.job)toggleJob();const J=ST.job;if(!J||J.kind!=='vigilante'||!J.car)return false;const v=J.car;J.prof={...J.prof,comply,giveUp:comply?J.prof.giveUp:[3,4]};
  const [fx,fz]=K.fwd(v),c2=ST.car;c2.x=v.x-fx*14;c2.z=v.z-fz*14;c2.yaw=v.yaw;c2.vx=c2.vz=0;player.x=c2.x;player.z=c2.z;return J.prof.id;},
 jackTest:(fight)=>{const c=traffic.cars.find(c=>!c.cop&&!c.M.two&&!c.M.boat&&!c.M.plane&&!c.M.bus&&c.kind!=='bus'&&Math.hypot(c.x-player.x,c.z-player.z)<160);if(!c)return null;c.vx=c.vz=0;const r0=K.rgt(c);player.x=c.x+r0[0]*(c.M.Wd/2+.8);player.z=c.z+r0[1]*(c.M.Wd/2+.8);if(fight!=null){const d=ensureDriver(c);if(d)d.temper=fight;}enterCar(c);return c.kind;},get enter(){return ST.enter&&{t:ST.enter.t,str:ST.enter.str&&{...ST.enter.str},pulled:!!ST.enter.pulled};},rip:()=>press('rip',true),get trunkOpen(){return !!W.trunk;},trunkNow:()=>{const c=trunkCar();if(c)openTrunk(c);return !!c;},trunkTap:id=>trunkTap(id),get doorA(){return ST.car?ST.car.doorA:W.lastDriven?W.lastDriven.doorA:null;},openMapNow:()=>openMap(),mapBtn:id=>mapButton(id),markDone:id=>{ST.doneM.add(id);},get missionNow(){return ST.mission;},get objNow(){return ST.obj;},startM:id=>startMission(id),get retryOffer(){return ST.retry&&{id:ST.retry.id,t:ST.retry.t};},retry:()=>retryMission(),get obj(){return ST.obj;},autoSaveNow:()=>{W.autoSaveT=999;},get autoSaved(){return W.autoSaved||0;},unstick:()=>unstick(),get brkInfo(){let n=0,ch=0;for(const c of brk.chunks.values()){ch++;n+=c.items.length;}return {n,ch,loose:brk.loose.length,jets:brk.jets.length};},brk,putInCar:(kind,x,z,yaw)=>{const c2=K.makeCar(kind,x,z,yaw,K.PAINTS[1]);traffic.parked.push(c2);ST.mode='car';ST.car=c2;c2.driverPlayer=true;P.play(player,c2.M.ski?(c2.M.ski==='tube'?'sit':'crouch'):'drive');player.x=x;player.z=z;cam.tx=x;cam.tz=z;cam.cd=null;return c2.id;},photo:()=>{W.photo={dist:6,flash:0};},get player(){return player;},get cam(){return cam;},get ski(){return skiR;},get scenes(){return scenes;},get river(){return river;},get air(){return air;},
  get city(){return city;},get cars(){return allCars();},get peds(){return peds;},get cops(){return cops;},teleport:(x,z)=>{if(ST.car){ST.car.x=x;ST.car.z=z;}player.x=x;player.z=z;cam.tx=x;cam.tz=z;},
  enterNearest:()=>{const c2=nearCar();if(c2)enterCar(c2);return !!c2;},drive:(thr,steer,hb)=>{keys.clear();if(thr>0)keys.add('w');if(thr<0)keys.add('s');if(steer>0)keys.add('d');if(steer<0)keys.add('a');if(hb)keys.add(' ');},
  art:()=>W.art||[],hour:h=>{if(h!=null)W.hour=h;return W.hour;},timeScale:k=>{W.timeK=k;},get day(){return W.day;},get shadows(){return shadowState.frames;},masks:()=>Object.keys(masks),maskImg:k=>masks[k]?.canvas.toDataURL(),texImg:k=>{const s0=world.src[k];const cv=document.createElement("canvas");cv.width=256;cv.height=Math.round(256*s0.height/s0.width);cv.getContext("2d").drawImage(s0,0,0,cv.width,cv.height);return cv.toDataURL();},wanted:n=>{ST.wanted=n;if(police&&n){police.S.lastSeen={x:player.x,z:player.z};police.S.unseenT=0;police.S.searching=false;}},get police(){return police&&police.S;},crime:(n,o)=>crime(n,null,null,o||{}),
  roadblock:()=>police&&police.placeBlock(),policeOnDeath:q=>police&&police.onDeath(q),surrender:()=>police&&police.surrender(),canSurrender:()=>police&&police.canSurrender(),
  pullMeOver:(kind='red')=>{const c2=traffic.cars.find(q=>q.cop&&q.cop.mode==='patrol'&&Math.hypot(q.x-player.x,q.z-player.z)<60)||police&&(()=>{const q=traffic.spawnNear(player.x,player.z,'cruiser',{lo:20,hi:60});if(q){q.cop={crew:2,mode:'patrol',patrol:true};q.driver={made:true,cop:true};}return q;})();if(c2&&police)police.beginStop(c2,kind);return !!c2;},
  get traffic(){return traffic;},mission:id=>startMission(id),attack,cash:n=>cash(n,''),err:()=>W.err,spawnCar:(kind,x,z,yaw)=>{const c2=K.makeCar(kind,x,z,yaw,K.PAINTS[Math.floor(Math.random()*K.PAINTS.length)]);c2.parked=true;traffic.parked.push(c2);return c2.id;},markers:()=>jobMarkers(),get time(){return W.time||0;},get inside(){return W.inside;},door:()=>srOutside(),homeDoor:()=>mdOutside(),enterHome:()=>enterRoom('momdad'),get folks(){return folks[W.inside]||homeFolks;},rooms:()=>Object.keys(IN.ROOMS),goRoom:(id,at)=>enterRoom(id,at),entrance:id=>entSpot(id),faceImg:id=>faceTex.get(id)?.cv?.toDataURL(),enterShop:()=>enterRoom(),leaveShop:()=>leaveRoom(),buy:()=>buyOutfit(),get carlos(){return carlos;},get ms(){return [W.ms,W.msMax];},camAt:(...a)=>{cam.over=a.length?a:null;},get R(){return R;},get carM(){return carM;},look:(yaw,pitch)=>{cam.yaw=yaw;if(pitch!=null)cam.pitch=pitch;cam.userT=5;}};
 await ready;
 // the session ends from Pause/Exit (cash banked as the score)
 soloProgress(s,ST.money,ST.doneM.size,`${fmt$(ST.money)} · ${ST.doneM.size} jobs`);
 await new Promise(()=>{});
}
Object.assign(exports,{midwest});
