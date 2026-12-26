"use strict";
// City game: STRANGERS + LIVE EVENTS (Dec 26, owner: "side quest style active events that are happening to the map as ?
// icons. Just like gta... start the strangers and random encounters now... little sub stories"). Two things on the map:
//  stranger  yellow ?  a roster character waiting at a real spot with a story in parts (src/data/cityStrangers.js). Walk up
//            to them and the next part starts as a mission (ST.mission 'enc:<id>'); a finished part is 'enc:<id>:<n>' in
//            store.done, so the story goes on next time. Each part ends with a RUMOR (store.rumors, the phone's STORIES).
//  event     white ?   something happening right now: a show (Riverbend, Music Hall, the Green Mill...), a game, a market,
//            a street band or a protest near you (streetScenes). Tap it on the map: GO THERE / SET ROUTE.
// Steps are explained in cityStrangers.js. env: see makeEncounters' destructuring.
const D=require("src/data/cityStrangers.js");
const EE=require("src/engines/mw/eastEnd.js");
const mid=b=>[(b.x0+b.x1)/2,(b.z0+b.z1)/2];
// shows, games and markets on the game clock: [name, what, where, from, to]; where = [x,z] | 'poi:<id>' | a box
const LIVE=[
 ['Riverbend Music Center','Live music on the lawn',mid(EE.RIVERBEND.lawn),19.5,23.5],
 ['Music Hall','The Cincinnati Symphony tonight','poi:otr-musichall',19,22],
 ['Belterra Park','Horse racing: a race every few minutes',mid(EE.BELTERRA.stand),12,22],
 ['Findlay Market','The market is open: vendors and food',[-108,-668],8,18],
 ['Fountain Square','Music on the Square',[40,-90],18,22],
 ['Washington Park','Food trucks at lunch',[-108,-500],11,14],
 ['Great American Ball Park','Reds game',[180,262],13,16],
 ['Great American Ball Park','Reds game under the lights',[180,262],19,22],
 ['TQL Stadium','FC Cincinnati match',[-366,-732],19.5,21.5],
 ['Southgate House Revival','Late show','poi:ky-southgate',21,25],
 ['Hofbräuhaus Newport','Oompah band in the beer hall','poi:ky-hofbrau',18,23],
 ['Coney Island','Sunlite Pool and the rides are open',mid(EE.CONEY),11,20],
 ['Kings Island','The park is open',[10,-1880],10,22],
 ['Duke Energy Convention Center','A convention is on today','poi:cin-conv',9,18],
 ['Slippery Noodle Inn','Blues on two stages','poi:ind-noodle',20,25],
 ['Monument Circle','Concert on the Circle',[-4102,-2130],18,21],
 ['Indiana Convention Center','A convention is on today','poi:ind-conv',9,18],
 ['Green Mill Cocktail Lounge','Jazz till late','poi:chi-greenmill',21,26],
 ['Wrigley Field','Cubs game',[-7792,-11520],13,16],
 ['Navy Pier','Fireworks over the lake',[-7472,-10770],21.5,22.5],
 ['Millennium Park','Free concert at the pavilion',[-7670,-10380],18,21],
 ['Hard Rock Casino Cincinnati','High-stakes poker night','poi:cin-hardrock',20,26]];
const SCENE_NAMES={band:['Street band','A band is playing on the sidewalk'],protest:['Protest march','A march round the block'],preacher:['Street preacher','Somebody preaching on a crate'],
 dancer:['Breakdancer','A breakdancer and a crowd'],cart:['Coney cart','A hot dog cart with a line'],crew:['Road work','A crew at work'],dogs:['Dog walkers','People walking their dogs'],shoppers:['Shoppers','Shoppers out on the street']};
const inHours=(h,a,b)=>{h=((h%24)+24)%24;if(b>24)return h>=a||h<b-24;return h>=a&&h<b;};
function makeEncounters(env){const {W,ST,store,player,peds,spawnPed,makeHostile,faceFor,bubble,say,big,SFX,passMission,failMission,walkSpot,roadSpot,poiAt,scenes,rand}=env;
 const E={ped:null,pedFor:null,run:null};
 store.rumors=Array.isArray(store.rumors)?store.rumors.filter(r=>r&&typeof r.text==='string').slice(-60):[];
 const done=id=>ST.doneM.has(id);
 const where=(w,foot)=>{if(typeof w==='string'&&w.startsWith('poi:')){const q=poiAt(w.slice(4));return q||null;}if(Array.isArray(w))return foot?walkSpot(w[0],w[1]):w;return null;};
 // the part a chain is on (-1 = finished), and whether it's waiting now
 const partOf=c=>{for(let i=0;i<c.parts.length;i++)if(!done(`enc:${c.id}:${i}`))return i;return -1;};
 const open=c=>partOf(c)>=0&&(!c.hours||inHours(W.hour||12,c.hours[0],c.hours[1]));
 const spotCache={};const startSpot=c=>{if(spotCache[c.id])return spotCache[c.id];const p=where(c.at,true);if(!p)return null;const s=walkSpot(p[0],p[1]);spotCache[c.id]=s;return s;};
 // strangers waiting right now
 function starts(){const out=[];if(ST.mission)return out;for(const c of D.CHAINS){if(!open(c))continue;const s=startSpot(c);if(s)out.push({x:s[0],z:s[1],col:[1,.85,.15],kind:'start:enc:'+c.id,icon:'stranger',name:`${c.name} · ${c.parts[partOf(c)].title}`});}return out;}
 // happening now
 function events(){const out=[],h=W.hour||12;for(const [name,what,w,a,b] of LIVE){if(!inHours(h,a,b))continue;const p=where(w);if(p)out.push({x:p[0],z:p[1],kind:'event',name,desc:what});}
  if(scenes&&scenes.live)for(const q of scenes.live){const n=SCENE_NAMES[q.kind];if(n&&isFinite(q.x))out.push({x:q.x,z:q.z,kind:'event',name:n[0],desc:n[1],scene:true});}return out;}
 const blips=()=>[...starts().map(s=>({x:s.x,z:s.z,kind:'stranger',name:s.name})),...events()];
 // the stranger stands at their spot while you're near (a roster face, their name over their head now and then)
 function stepPed(dt){const p=player();let want=null;if(!ST.mission&&!W.inside)for(const c of D.CHAINS){if(!open(c))continue;const s=startSpot(c);if(s&&Math.hypot(s[0]-p.x,s[1]-p.z)<110){want=c;break;}}
  if(E.ped&&(E.pedFor!==(want&&want.id)||!peds().includes(E.ped))){if(!ST.mission||!E.run){const i=peds().indexOf(E.ped);if(i>=0)peds().splice(i,1);}E.ped=null;E.pedFor=null;}
  if(want&&!E.ped){const s=startSpot(want),q=spawnPed(s[0]+.8,s[1]+.8,{body:want.body});if(q){q.face=want.face;q.faceT=faceFor(want.face);q.name=want.name;q.ring=null;q.scen='ev';q.scenT=1e9;q.scenAnim='yes';q.temper=0;q.role='stranger';q.noHurt=true;E.ped=q;E.pedFor=want.id;E.waveT=0;}}
  if(E.ped&&!ST.mission){E.ped.scenYaw=Math.atan2(p.x-E.ped.x,p.z-E.ped.z);E.waveT-=dt;if(E.waveT<=0&&Math.hypot(E.ped.x-p.x,E.ped.z-p.z)<30){E.waveT=7;bubble(E.ped,`${want.name}: Hey! You! Over here!`,2.4);}}}
 // ---- running a part
 const chainOf=id=>D.CHAINS.find(c=>c.id===id);
 function start(mid){const c=chainOf(mid.slice(4));if(!c)return false;const pi=partOf(c);if(pi<0)return false;const pt=c.parts[pi];
  E.run={c,pi,pt,si:-1,T:0};ST.mission=mid;ST.missionStep=0;ST.mGot=new Set();ST.mCar=ST.car;big(pt.title,'#ffd23a',3);
  pt.intro.forEach((l,i)=>setTimeout(()=>{if(E.run&&E.run.c===c)say(l,6,c.face);},i*5200));SFX.pick&&SFX.pick();next();
  if(E.ped){E.ped.scenAnim='talk';const q=E.ped;setTimeout(()=>{q.scenT=0;q.scenAnim=null;q.role='event';},6000);E.ped=null;E.pedFor=null;}return true;}
 function next(){const R=E.run;R.si++;R.T=0;R.stay=0;R.sayT=6;R.sayN=0;R.spawned=null;R.tgt=null;ST.mGot=new Set();const s=R.pt.steps[R.si];
  if(!s){ST.timer=0;const id=`enc:${R.c.id}:${R.pi}`,pt=R.pt,c=R.c;E.run=null;passMission(id,pt.pay,pt.done);if(pt.rumor){store.rumors.push({who:c.name,face:c.face,text:pt.rumor,at:Date.now()});setTimeout(()=>say(`NEW STORY LEAD (phone › STORIES): ${pt.rumor}`,6),6500);}env.save&&env.save();return;}
  ST.missionStep=R.si;if(!s.keepTimer)ST.timer=s.timer||0;ST.mCar=ST.car;ST.obj=objText(s);}
 function objText(s){const R=E.run;if(s.speed)return `Get a car up to ${s.speed} mph`;if(s.stay)return `Stay put for ${s.stay} s`;if(s.fight)return s.fight>1?`Take them down (${s.fight})`:'Take them down';if(s.chase)return 'Catch them';
  if(s.any)return `Every stop (${s.any.length})`;return s.car?'Drive there':'Get there';}
 const tgtOf=(s,w)=>{const foot=!s.car;const p=where(w,foot);if(!p)return null;return s.car?roadSpot(p[0],p[1]):foot?walkSpot(p[0],p[1]):p;};
 function target(){const R=E.run;if(!R)return null;const s=R.pt.steps[R.si];if(!s)return null;
  if(s.any){R.anyT=R.anyT||s.any.map(w=>tgtOf(s,w));return R.anyT.find((p,i)=>p&&!ST.mGot.has(i))||null;}
  if(s.chase&&R.spawned&&R.spawned[0])return [R.spawned[0].x,R.spawned[0].z];
  if(s.speed)return null;const w=s.to||s.at;if(!w)return null;if(!R.tgt)R.tgt=tgtOf(s,w);return R.tgt;}
 const isDown=q=>!q||q.dead||q.hp<=0||q.ragdoll>0||q.down>0||!peds().includes(q);
 function step(dt){const R=E.run;if(!R)return;const s=R.pt.steps[R.si];if(!s)return;const p=player();R.T+=dt;
  if(ST.timer>0){ST.timer-=dt;if(ST.timer<=0)return fail('Too late.');}
  if(s.keepCar&&ST.mCar&&ST.car!==ST.mCar)return fail('You left the car!');
  if(s.minHp&&ST.mCar&&ST.mCar.health<s.minHp*(ST.mCar.hpMax||ST.mCar.M.hp))return fail(`${R.c.name}: You wrecked it!`);
  if(s.say&&ST.mode==='car'){R.sayT-=dt;if(R.sayT<=0&&R.sayN<s.say.length){R.sayT=10;say(s.say[R.sayN++],4.5,R.c.face);}}
  const inV=ST.mode==='car',okMode=!(s.car&&!inV)&&!(s.foot&&inV);
  const near=(t,r)=>t&&Math.hypot(t[0]-p.x,t[1]-p.z)<(inV?r:Math.min(r,7));
  if(s.speed){if(inV&&ST.car){const mph=Math.hypot(ST.car.vx,ST.car.vz)*2.237;ST.obj=`Get a car up to ${s.speed} mph · now ${Math.round(mph)}`;if(mph>=s.speed){if(s.line)say(s.line,5,R.c.face);SFX.cash&&SFX.cash();next();}}return;}
  if(s.any){const T=R.anyT||(target(),R.anyT);for(let i=0;i<T.length;i++){if(ST.mGot.has(i)||!near(T[i],s.r||12))continue;if(!okMode){hint(s);return;}ST.mGot.add(i);SFX.cash&&SFX.cash();
    if(ST.mGot.size<T.length){say(`${s.line||'Got one.'} ${ST.mGot.size} of ${T.length}.`,3,R.c.face);ST.obj=`Every stop (${ST.mGot.size}/${T.length})`;return;}if(s.line)say(s.line,5,R.c.face);return next();}return;}
  if(s.stay){const t=target();if(t&&near(t,s.r||8)&&okMode){R.stay+=dt;ST.obj=`Stay put: ${Math.max(0,Math.ceil(s.stay-R.stay))} s`;if(s.say&&!inV){R.sayT-=dt;if(R.sayT<=0&&R.sayN<s.say.length){R.sayT=Math.max(4,s.stay/(s.say.length+1));say(s.say[R.sayN++],4,R.c.face);}}
    if(R.stay>=s.stay){if(s.line)say(s.line,5,R.c.face);SFX.cash&&SFX.cash();next();}}else if(R.stay>0){R.stay=Math.max(0,R.stay-dt*2);ST.obj=objText(s);}return;}
  if(s.fight){const t=target();if(!R.spawned){if(t&&Math.hypot(t[0]-p.x,t[1]-p.z)<32){R.spawned=[];for(let i=0;i<s.fight;i++){const a=i/s.fight*Math.PI*2+rand(),q=spawnPed(t[0]+Math.cos(a)*3,t[1]+Math.sin(a)*3,{body:'m'});if(!q)continue;
      if(s.who){q.face=s.who;q.faceT=faceFor(s.who);q.name=R.c.name;}else q.name='';makeHostile(q,s.gun?'gun':'fist');q.encFoe=true;R.spawned.push(q);}
     if(s.who&&R.spawned[0])bubble(R.spawned[0],'Hey, butthead!',2.4);else if(R.spawned[0])bubble(R.spawned[0],['Who are you?','Wrong block, pal.','You lost?'][Math.floor(rand()*3)],2.4);ST.obj=objText(s);}return;}
   for(const q of R.spawned)if(isDown(q))q.encDown=true;const left=R.spawned.filter(q=>!q.encDown).length;ST.obj=left?`Take them down (${left} left)`:'';
   if(!left){if(s.line)say(s.line,5,R.c.face);SFX.cash&&SFX.cash();next();}return;}
  if(s.chase){if(!R.spawned){const t=s.at?target():[p.x,p.z];if(!t||Math.hypot(t[0]-p.x,t[1]-p.z)>40)return;const a=rand()*Math.PI*2,q=spawnPed(t[0]+Math.cos(a)*7,t[1]+Math.sin(a)*7,{body:s.chase==='f'?'f':'m'});if(!q)return;
    q.ring=null;q.fear=999;q.hp=q.hpMax=45;q.temper=0;q.encFoe=true;R.spawned=[q];bubble(q,'You\'ll never catch me!',2.4);ST.obj='Catch them';say('There they go! Run them down.',2.4);return;}
   const q=R.spawned[0];if(!q||!peds().includes(q))return fail('They got away.');if(isDown(q)){if(s.line)say(s.line,5,R.c.face);SFX.cash&&SFX.cash();return next();}
   q.fear=999;q.fleeFrom=[p.x,p.z];const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>180||R.T>120)return fail('They got away.');ST.obj=`Catch them · ${Math.round(d)} m`;return;}
  const t=target();if(!near(t,s.r||12))return;if(!okMode){hint(s);return;}
  if(s.clean&&ST.wanted>0){if(ST.hint<=0){say('Lose the cops first.',2.4);ST.hint=4;}return;}
  if(s.line)say(s.line,5,R.c.face);next();}
 function hint(s){if(ST.hint>0)return;ST.hint=4;say(s.car?'You need a car for this.':'On foot for this one.',2.2);}
 function fail(why){const R=E.run;if(R&&R.spawned)for(const q of R.spawned)if(q&&!q.dead){q.fear=0;q.hostile=null;}E.run=null;failMission(why);}
 function cancel(){E.run=null;}
 const title=()=>E.run?E.run.pt.title:'';
 // the phone's STORIES page: every stranger met (with the part they're on) and the rumors heard, newest first
 function stories(){const met=D.CHAINS.map(c=>({c,n:c.parts.filter((_,i)=>done(`enc:${c.id}:${i}`)).length})).filter(o=>o.n>0);
  return {met:met.map(o=>({name:o.c.name,face:o.c.face,done:o.n,of:o.c.parts.length})),rumors:store.rumors.slice().reverse(),total:D.CHAINS.reduce((s,c)=>s+c.parts.length,0),doneN:met.reduce((s,o)=>s+o.n,0)};}
 const ids=()=>D.CHAINS.flatMap(c=>c.parts.map((_,i)=>`enc:${c.id}:${i}`));
 return {starts,events,blips,stepPed,start,step,target,title,cancel,stories,ids,get running(){return !!E.run;},get ped(){return E.ped;},debug:()=>({run:E.run&&{c:E.run.c.id,pi:E.run.pi,si:E.run.si,T:E.run.T},ped:E.pedFor})};}
Object.assign(exports,{makeEncounters,LIVE,inHours});
