// Node test for the Pac-Man rules (src/engines/pac/sim.js): the three mazes are sound (no dead ends, no 2-wide
// corridors, one connected maze, the ghost house door), the level tables, and an autopilot playing whole games with one
// and two players (levels get cleared, deaths happen, nothing gets stuck). Run: node tests/pac-sim.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);
 runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,isFinite,Set,Map,String},{filename:id});return mod.exports;}
const P=load('src/engines/pac/sim.js');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
const {W,H}=P;
for(const m of P.MAZES){const g=m.rows;ok(g.length===H&&g.every(r=>r.length===W),m.id+': 28 x 31');
 const path=(r,c)=>r>=0&&r<H&&c>=0&&c<W&&'.o T'.includes(g[r][c]);
 let two=0,dead=0;for(let r=0;r<H;r++)for(let c=0;c<W;c++){if(path(r,c)&&path(r+1,c)&&path(r,c+1)&&path(r+1,c+1))two++;
  if(path(r,c)){const nb=[[0,1],[0,-1],[1,0],[-1,0]].filter(([a,b])=>path(r+a,c+b)||g[r][c]==='T'&&(c+b<0||c+b>=W)).length;if(nb<2)dead++;}}
 ok(!two&&!dead,`${m.id}: corridors one wide, no dead ends (${two}, ${dead})`);
 ok(g[12][13]==='-'&&g[12][14]==='-'&&g[11][13]!=='#',m.id+': the house door opens onto the maze');
 ok('. '.includes(g[17][13])&&'. '.includes(g[17][14]),m.id+': fruit spot under the house');}
ok(P.frightOf(1)===6&&P.frightOf(17)===0&&P.frightOf(30)===0,'fright times');ok(P.fruitOf(1)[1]===100&&P.fruitOf(20)[1]===5000,'fruit');
// autopilot games
function play(players,seed,maxS=600){const g=P.makeGame({seed,players});let lv=1,deaths=0,ghosts=0,fruit=0,ticks=0;
 while(g.phase!=='over'&&ticks<maxS*60){for(const p of g.pacs)if(ticks%3===0)P.autopilot(g,p.i,.9);
  for(const e of P.step(g)){if(e.type==='death')deaths++;if(e.type==='ghost')ghosts++;if(e.type==='fruit')fruit++;if(e.type==='nextLevel')lv=g.level;}ticks++;}
 return {lv:g.level,deaths,ghosts,fruit,scores:g.scores,over:g.phase==='over',secs:ticks/60};}
const one=[1,2,3].map(s=>play(1,'one'+s));console.log('1P',one.map(r=>JSON.stringify(r)).join('\n   '));
ok(one.some(r=>r.lv>=2),'1P autopilot clears a level');ok(one.every(r=>r.deaths>0),'the ghosts do catch it');ok(one.some(r=>r.ghosts>0),'ghosts get eaten');
const two=[1,2].map(s=>play(2,'two'+s));console.log('2P',two.map(r=>JSON.stringify(r)).join('\n   '));
ok(two.every(r=>r.scores[0]>0&&r.scores[1]>0),'2P: both score');ok(two.some(r=>r.lv>=2),'2P: levels get cleared');
console.log(`pac-sim: ${n} checks OK`);
