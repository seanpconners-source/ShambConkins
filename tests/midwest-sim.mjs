// Open-world city game (Node): the map holds together, cars drive and crash sanely, traffic flows, stops at red lights and
// never piles into itself. Usage: node tests/midwest-sim.mjs [seconds]
import {req} from './load.mjs';
const C=req('src/engines/mw/city.js'),K=req('src/engines/mw/cars.js'),TR=req('src/engines/mw/traffic.js');
const {seededRandom}=req('src/utils.js');
let bad=0;const fail=m=>{bad++;console.log('FAIL',m);};
const city=C.makeCity('cincy');
console.log('city:',city.nodes.length,'intersections',city.segs.length,'segments',city.blds.length,'buildings');
// buildings stay on their lots (never on a road or a sidewalk)
const IND0=req('src/engines/mw/indy.js');for(const b of city.blds){if(b.y0)continue;const pts=b.rot?IND0.rectPts(b).map(([x,z])=>{const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,P=IND0.rectPts({...b,x0:cx,x1:cx,z0:cz,z1:cz})[0];return [x+(P[0]-x)*.05,z+(P[1]-z)*.05];}):[[b.x0+.5,b.z0+.5],[b.x1-.5,b.z1-.5]];for(const [x,z] of pts){const s=C.surfaceAt(city,x,z);if(s!=='lot'&&s!=='park'){fail(`building ${b.style} at ${x|0},${z|0} stands on ${s}`);break;}}}
// every road segment's middle is road and has nothing solid on it
for(const s of city.segs){const A=city.nodes[s.a],B=city.nodes[s.b],x=(A.x+B.x)/2,z=(A.z+B.z)/2;if(C.surfaceAt(city,x,z)!=='road'&&!s.bridge)fail(`segment ${s.name} middle is ${C.surfaceAt(city,x,z)}`);
 for(const b of city.index.near(x,z,1))if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.top>-.5)fail(`segment ${s.name} blocked by ${b.kind}`);}
// a car on 5th St: accelerates, tops out, steers, brakes
{const c=K.makeCar('sedan',-250,3,Math.PI/2);for(let i=0;i<60*6;i++){K.stepCar(c,1/60,{thr:1,steer:0});K.collideWorld(c,city);}
 console.log('sedan after 6 s flat out:',c.vf.toFixed(1),'m/s at x',c.x|0);if(!(c.vf>25))fail('a car should reach 25 m/s in 6 s');if(Math.abs(c.z-3)>.5)fail('driving straight drifted sideways '+c.z);
 const y0=c.yaw;for(let i=0;i<60;i++)K.stepCar(c,1/60,{thr:.4,steer:1});const turned=c.yaw-y0;console.log('steer right 1 s: yaw',turned.toFixed(2));if(!(turned<-.3))fail('steering right should turn right (yaw down)');
 for(let i=0;i<60*4;i++)K.stepCar(c,1/60,{thr:-1,steer:0});if(!(c.vf<1))fail('braking 4 s should stop the car, vf '+c.vf);}
// crash into a building: stops, bounces, no tunnelling, health drops
{const b=city.blds.find(b=>!b.y0&&b.h>10&&b.x1-b.x0>10);const c=K.makeCar('sedan',b.x0-12,(b.z0+b.z1)/2,Math.PI/2);let hard=0;for(let i=0;i<60*4;i++){K.stepCar(c,1/60,{thr:1,steer:0});hard=Math.max(hard,K.collideWorld(c,city));}
 console.log('wall hit at',hard.toFixed(1),'m/s, ended at x',c.x.toFixed(1),'wall at',b.x0);if(!(hard>5))fail('the car never hit the wall hard');if(c.x>b.x0)fail('the car went through the building');}
// handbrake turn: the car slides (drift)
{const c=K.makeCar('muscle',-250,3,Math.PI/2);for(let i=0;i<240;i++)K.stepCar(c,1/60,{thr:1});let slip=0;for(let i=0;i<60;i++){K.stepCar(c,1/60,{thr:1,steer:1,hb:true});slip=Math.max(slip,Math.abs(c.vs));}
 console.log('handbrake slide: max slip',slip.toFixed(1),'m/s');if(!(slip>3))fail('the handbrake should make the car slide');}
// traffic for a while round Fountain Square
{const T=TR.makeTraffic(city,seededRandom('t'));T.park();const secs=+(process.argv[2]||120);let stops=0,overlap=0,moved=0,nan=0;const start=new Map();
 for(let f=0;f<secs*30;f++){const dt=1/30;const before=T.cars.map(c=>[c,c.x,c.z]);T.step(dt,{obstacles:[]});for(const [c,x,z] of before)start.set(c,(start.get(c)||0)+Math.hypot(c.x-x,c.z-z));T.maintain(20,40,26);
  if(f%30===0){for(const c of T.cars){if(!isFinite(c.x+c.z))nan++;}
   for(let i=0;i<T.cars.length;i++)for(let j=i+1;j<T.cars.length;j++){const a=T.cars[i],b=T.cars[j];if(Math.abs(a.x-b.x)<6&&Math.abs(a.z-b.z)<6&&K.vsCar(a,b))overlap++;}
   for(const c of T.cars){const a=c.ai;if(!a||a.turn)continue;const e=T.E[a.e];if(T.signal.has(e.to)&&T.lightAt(e.to,e.dir)==='r'&&a.v<.3&&e.stop-a.s>-1&&e.stop-a.s<4)stops++;}}}
 for(const [c,d] of start)if(d>40)moved++;
 console.log(`traffic ${secs}s: ${T.cars.length} cars, ${moved}/${start.size} drove 40 m+, red-light stops seen ${stops}, overlaps ${overlap}, NaN ${nan}, parked ${T.parked.length}`);
 if(nan)fail('traffic positions went NaN');if(moved<start.size*.5)fail('most traffic should move');if(!stops)fail('nobody stopped at a red light');if(overlap>secs*.05)fail('traffic cars drive into each other');}
// the road to Indianapolis (Dec 21): I-74 + I-65 exist, every street is open (nothing solid across a road), the
// landmarks have their cells, every room link + street entrance points at a real room
{const hw=city.segs.filter(s=>s.hwy);if(hw.length<2){console.log('FAIL highways',hw.length);bad++;}
 let blocked=0;for(const s of city.segs){const a=city.nodes[s.a],b=city.nodes[s.b];for(let k=.05;k<1;k+=.05){const x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;for(const bx of city.index.near(x,z,1))if(x>bx.x0&&x<bx.x1&&z>bx.z0&&z<bx.z1&&bx.top>0){blocked++;break;}}}
 if(blocked){console.log('FAIL roads blocked',blocked);bad++;}
 for(const id of ['circle','statehouse','indyhome','uss'])if(!city.cells.find(c=>c.lm===id)){console.log('FAIL no cell',id);bad++;}
 const IN=req('src/engines/mw/interiors.js');for(const r of Object.values(IN.ROOMS))for(const L of r.links||[]){if(L.to==='out'?!r.generic&&!IN.ENTRANCES.find(e=>e.id===L.exit):!IN.ROOMS[L.to]){console.log('FAIL link',r.id,L.to,L.exit);bad++;}}
 for(const e of IN.ENTRANCES){if(!IN.ROOMS[e.room]||!city.blds.find(b=>b.lm===e.lm)){console.log('FAIL entrance',e.id);bad++;}}
 // where you appear in a room (its spawn, any link's `at`) is clear of every link box and solid thing
 const chk=(id,at,why)=>{const r=IN.ROOMS[id],L=[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].map(([dx,dz])=>IN.linkAt(r,...IN.toWorld(r,at[0]+dx,at[1]+dz))).find(q=>q);if(L){console.log('FAIL',why,id,at,'is in the link to',L.to);bad++;}
  for(const it of r.items||[])if(it[5]&&at[0]>it[1]-.3&&at[0]<it[3]+.3&&at[1]>it[2]-.3&&at[1]<it[4]+.3){console.log('FAIL',why,id,at,'in',it[0]);bad++;}};
 for(const [id,r] of Object.entries(IN.ROOMS)){chk(id,r.spawn,'spawn');for(const L of r.links||[])if(L.to!=='out')chk(L.to,L.at,'from '+id);}for(const e of IN.ENTRANCES)if(e.at)chk(e.room,e.at,'entrance '+e.id);
 console.log('indy: highways',hw.map(s=>s.name+' '+Math.round(s.len)+' m').join(', '),'| cells',city.cells.length,'| buildings',city.blds.length);}
console.log(bad?`${bad} FAILED`:'midwest-sim OK');process.exit(bad?1:0);
