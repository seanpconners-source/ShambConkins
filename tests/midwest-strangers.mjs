// City game strangers + live events (mw/encounters.js, src/data/cityStrangers.js), in Node: every stranger's face is a
// roster character, every 'poi:' place exists, every step is a kind the engine runs, and a fake player can walk/drive
// every part of every story from start to MISSION PASSED (fights and chases are won by knocking the spawned people down).
import {req} from './load.mjs';
const D=req('src/data/cityStrangers.js'),ENC=req('src/engines/mw/encounters.js'),PL=req('src/engines/mw/places.js'),C=req('src/contentPolicy.js');
let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const cat=(C.ACTIVE_CATALOG||C.activeCatalog()).characters||C.ACTIVE_CATALOG;const ids=new Set((Array.isArray(cat)?cat:[]).map(c=>c.id));
const pois=new Set(PL.POIS.map(p=>p.id));
const KINDS=['to','any','stay','fight','chase','speed'];
for(const c of D.CHAINS){if(!ids.has(c.face))fail(`${c.id}: face ${c.face} is not in the roster`);
 const ref=w=>{if(typeof w==='string'){if(!w.startsWith('poi:')||!pois.has(w.slice(4)))fail(`${c.id}: unknown place ${w}`);}else if(!Array.isArray(w)||!isFinite(w[0])||!isFinite(w[1]))fail(`${c.id}: bad spot ${JSON.stringify(w)}`);};
 ref(c.at);c.parts.forEach((p,i)=>{if(!p.title||!p.intro||!p.intro.length||!p.pay||!p.done)fail(`${c.id} part ${i}: missing title/intro/pay/done`);
  p.steps.forEach((s,j)=>{const k=KINDS.filter(n=>s[n]!=null);if(k.length<1)fail(`${c.id} ${i}.${j}: no step kind`);if(s.to)ref(s.to);if(s.at)ref(s.at);if(s.any)s.any.forEach(ref);if(s.who&&!ids.has(s.who))fail(`${c.id}: fighter face ${s.who}`);});});}
for(const L of ENC.LIVE)if(typeof L[2]==='string'&&!pois.has(L[2].slice(4)))fail(`live event ${L[0]}: unknown place ${L[2]}`);
// a fake world: every poi at a made-up spot, the player teleports, people are plain objects
const spot={};let n=0;for(const p of PL.POIS)spot[p.id]=[(n%20)*300,Math.floor(n++/20)*300];
const W={hour:12,pois:[]},ST={doneM:new Set(),mission:null,mode:'foot',car:null,timer:0,hint:0,wanted:0},store={done:[]};const player={x:0,z:0};const peds=[];
let passed=0,failed=[];const env={W,ST,store,player:()=>player,peds:()=>peds,rand:Math.random,scenes:{live:[]},
 spawnPed:(x,z)=>{const p={x,z,hp:40};peds.push(p);return p;},makeHostile:(p)=>{p.hostile={};},faceFor:()=>null,bubble:()=>{},say:()=>{},big:()=>{},SFX:{},
 passMission:(id)=>{ST.doneM.add(id);ST.mission=null;passed++;},failMission:(w)=>{failed.push(w);ST.mission=null;},
 walkSpot:(x,z)=>[x,z],roadSpot:(x,z)=>[x,z],poiAt:id=>spot[id]||null};
const E=ENC.makeEncounters(env);
globalThis.setTimeout=(f)=>0;// intros/rumor lines are timed: not needed here
let parts=0;
for(const c of D.CHAINS)for(let i=0;i<c.parts.length;i++){parts++;
 const st=E.starts().find(s=>s.kind==='start:enc:'+c.id);if(!st&&!c.hours){fail(`${c.id} part ${i}: not waiting`);continue;}
 if(c.hours)W.hour=c.hours[0]+.5;
 ST.mission='enc:'+c.id;if(!E.start('enc:'+c.id)){fail(`${c.id} part ${i}: did not start`);continue;}
 const steps=c.parts[i].steps;let guard=0;const before=passed;
 while(ST.mission&&guard++<4000){const s=steps[E.debug().run?E.debug().run.si:0];if(!s)break;
  ST.mode=s.car?'car':'foot';ST.car=s.car?{vx:0,vz:0,health:100,M:{hp:100}}:null;ST.mCar=ST.car;
  if(s.speed){ST.car.vx=s.speed/2.237+1;}
  const t=E.target();if(t){player.x=t[0];player.z=t[1];}
  for(const p of peds)if(p.hostile||p.fear)p.hp=0;// knock down whoever came at you / ran
  E.step(.5);}
 if(passed!==before+1)fail(`${c.id} part ${i}: never passed (${failed.slice(-1)[0]||'stuck'})`);W.hour=12;}
console.log(`strangers: ${D.CHAINS.length} stories, ${parts} parts, ${passed} passed, live events ${ENC.LIVE.length}`);
if(failed.length)console.log('fails seen:',failed.join(' | '));
if(bad){console.log(`${bad} problem(s)`);process.exit(1);}console.log('ok');
