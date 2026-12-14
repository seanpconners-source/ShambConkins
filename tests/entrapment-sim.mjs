// Node test for Entrapment's rules (src/engines/trap/sim.js): the poses get lower step by step, the rooms are sane,
// walking upright into a beam trips the alarm, and the CPU (route planner + timing) clears rooms on several seeds
// without stalling. Run: node tests/entrapment-sim.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);
 runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,isFinite,Set,Map,String,performance},{filename:id});return mod.exports;}
const T=load('src/engines/trap/sim.js');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
// poses: each lower than the last
let last=9;for(let p=0;p<=3;p+=.5){const top=Math.max(...T.bodyAt(0,p).map(j=>j[1]))+.11;ok(top<last,`pose ${p} lower (${top.toFixed(2)})`);last=top;}
ok(last<.45,'crawling fits under a knee-high beam');
// rooms
for(let r=0;r<14;r++){const room=T.buildRoom('t',r);ok(room.gates.length>=5&&room.len>8,`room ${r} has gates`);
 ok(room.gates.every((g,k)=>!k||g.x>room.gates[k-1].x),`room ${r} gates in order`);
 for(const b of room.beams)for(const tt of [0,1.3,2.7]){const L=T.beamAt(b,tt);ok(L.ay<=T.CEIL+1e-9&&L.by<=T.CEIL+1e-9&&Math.min(L.ay,L.by)>=0,`room ${r} beam inside the room`);}}
ok(JSON.stringify(T.buildRoom('same',3))===JSON.stringify(T.buildRoom('same',3)),'same seed = same room');
// walking upright into the first (head-high) beam of room 0 trips the alarm
{const room=T.buildRoom('t',0),R=T.makeRunner();let alarm=false,t=0;for(let k=0;k<200&&!alarm;k++){alarm=T.step(R,room,{move:1,pose:0},t,1/30).some(e=>e.k==='alarm');t+=1/30;}ok(alarm,'upright into a beam = alarm');}
// the CPU clears rooms on every seed, with few alarms
const t0=Date.now();
for(const seed of ['a','b','c','d']){const r=T.simulate(seed,{rooms:4,limit:260});ok(r.cleared>=4,`seed ${seed}: CPU cleared ${r.cleared} rooms in ${r.t.toFixed(0)} s (alarms ${r.alarms})`);ok(r.alarms<=4,`seed ${seed}: few alarms`);}
console.log(`entrapment-sim: ${n} checks OK (${((Date.now()-t0)/1000).toFixed(1)} s for the CPU runs)`);
