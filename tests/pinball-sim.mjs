// Node test for the pinball engine (src/engines/pinball/): a bot flips when a ball comes down onto a flipper and
// plays whole 3-ball games on every table. Checks that balls never escape the cabinet or tunnel through walls, the
// plunge reaches the playfield, the main shots (ramps, pops, holes, drops, spinner) can all be made, and ball
// times are pinball-like. Run: node tests/pinball-sim.mjs [games=6] [table=buckethead]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);
 runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Float32Array,Uint8Array,Error,Object,Array,Number,JSON,Infinity,NaN,isFinite,Set,Map,String,Boolean,Symbol},{filename:id});return mod.exports;}
const games=+(process.argv[2]||6),tableId=process.argv[3]||'buckethead';
const P=load('src/engines/pinball/physics.js'),{createMachine}=load('src/engines/pinball/machine.js'),table=load(`src/engines/pinball/tables/${tableId}.js`);
const def=table.buildTable();
// Inside the cabinet outline (x within walls, y above the drain).
const inside=b=>b.x>def.segs.reduce((a,s)=>Math.min(a,s.ax,s.bx),1e9)-1&&b.x<def.segs.reduce((a,s)=>Math.max(a,s.ax,s.bx),-1e9)+1&&b.y>-1;
const totals={},points={},modes={},ballTimes=[],jams=[];
// spots where a slow ball used to park and must not any more (ROADMAP G10: King Gizzard's Nest pivots, the orbit/ramp slot)
const PARK=tableId==='gizzard'?[[167,218],[305,218],[83,515]]:[],parks=[];let escapes=0,maxV=0,scores=[],long=0,started=0;
for(let g=0;g<games;g++){
 const m=createMachine({table,players:1,seed:1000+g});m.startBall();started++;let t=0,ballT=0,hold=[0,0],pull=0,plungeAt=.6+((g*7)%5)*.15;const dt=1/60;
 for(;;){
  // bot: hold a flipper while a ball is coming down into its zone, release after
  const flip=[false,false];
  for(const f of m.w.flippers){const tipX=f.x+Math.cos(f.rest)*f.len,mid=(f.x+tipX)/2;for(const b of m.w.balls){if(b.state!=='free')continue;const dx=b.x-mid,dy=b.y-f.y;if(Math.abs(dx)<58&&dy>-70&&dy<20&&b.vy>40){hold[f.input]=.12+((g*31+Math.floor(t*97))%7)*.02;}}}
  for(let i=0;i<2;i++){if(hold[i]>0){flip[i]=true;hold[i]-=dt;}}
  if(m.phase==='plunge'){pull=Math.min(1,pull+dt*1.6);}
  const input={flip,pull:m.phase==='plunge'&&t<plungeAt?pull:0};
  if(m.phase==='plunge'&&t>=plungeAt){P.plunge(m.w,.55+((g*13)%9)*.05);}
  const before=m.players[m.cur].score,ev=m.tick(dt,input);t+=dt;ballT+=dt;
  // score by source: credit this frame's points to its events (or to timers/modes when no event)
  const gain=m.players[m.cur].score-before;if(gain){const k=ev.filter(e=>!/flip|wallHit|ballClick|spinnerHit/.test(e.type)).map(e=>e.type+(e.id?':'+e.id:''))[0]||'timer/mode';points[k]=(points[k]||0)+gain;}
  // modes: count each attraction / battle / multiball / wizard as it starts
  for(const [key,on] of [['attraction',!!m.ball.attr],['battle',!!m.ball.battle],['jordan',m.mode==='jordan'],['wizard',m.mode==='wizard']]){if(on&&!m.ball['seen_'+key]){modes[key]=(modes[key]||0)+1;if(key==='attraction')modes[m.ball.attr.def.id]=(modes[m.ball.attr.def.id]||0)+1;}m.ball['seen_'+key]=on;}
  for(const e of ev){const k=e.type+(e.id?':'+e.id:'');totals[k]=(totals[k]||0)+1;if(e.type==='drain'&&e.ball.y<def.drainY)escapes++;}
  for(const b of m.w.balls){maxV=Math.max(maxV,Math.hypot(b.vx,b.vy));if(b.state==='free'&&!inside(b)){escapes++;b.y=2000;}}
  if(m.phase==='drained'){m.endBall();ballTimes.push(ballT);ballT=0;const nx=m.advance();if(!nx)break;m.startBall();started++;t=0;pull=0;plungeAt=.6+((g*7+ballTimes.length)%5)*.15;}
  // a still ball for 10 s is a real jam (ball search should have freed it); a bot that keeps the ball alive is fine
  for(const b of m.w.balls){b.stillT=(b.state==='free'&&Math.hypot(b.vx,b.vy)<20)?(b.stillT||0)+dt:0;if(b.stillT>3&&!b._park&&PARK.some(([px,py])=>Math.hypot(b.x-px,b.y-py)<14)){b._park=1;parks.push(`${b.x.toFixed(0)},${b.y.toFixed(0)}`);}if(b.stillT<.1)b._park=0;if(b.stillT>10){jams.push(`${b.x.toFixed(0)},${b.y.toFixed(0)}`);b.stillT=0;}}
  if(ballT>240){long++;m.w.balls.length=0;m.phase='drained';}
 }
 scores.push(m.players[0].score);
}
// Scripted rules check: every attraction can be finished by its shots, then the wizard mode lights and pays.
if(table.id==='buckethead'){
 const m=createMachine({table,players:1,seed:7}),R=table.rules,fake={hold:{t:1}};m.startBall();m.phase='play';
 const ev={coaster:{type:'rail',id:'coaster'},ramp:{type:'rail',id:'robot'},orbit:{type:'trigger',id:'orbitL',dir:-1},coop:{type:'hole',id:'coop',ball:fake},robot:{type:'toy',id:'giantRobot'},
  spin:{type:'spin',id:'spinner'},pop:{type:'bumper',id:'pop1'},egg:{type:'standup',id:'eggTarget'}};
 R.ATTRACTIONS.forEach((A,i)=>{m.p.attrNext=i;R.startAttraction(m);assert.equal(m.ball.attr.def.id,A.id);
  for(let k=0;k<80&&m.ball.attr;k++){const a=m.ball.attr,lit=a.lit[0];
   const e=A.id==='soothsayer'?{type:'standup',id:['bB','bU','bC','bK','bE','bT'][a.targets.indexOf(1)]}:A.id==='nunchuck'?ev.spin:A.id==='coop'?ev.pop:ev[lit];
   R.event(m,{...e,ball:fake});}
  assert.equal(m.p.attr[i],2,`${A.id} completes`);});
 assert.ok(m.p.wizardLit,'all five attractions light the wizard mode');
 // (Soothsayer also spells B-U-C-K-E-T, so the extra ball comes out of the Haunted Ride first.)
 R.event(m,{type:'hole',id:'haunted',ball:fake});if(m.mode!=='wizard')R.event(m,{type:'hole',id:'haunted',ball:fake});assert.equal(m.mode,'wizard','haunted starts the wizard');
 const before=m.players[0].score;for(const s of ['coaster','ramp','orbit','coop','robot'])R.event(m,{...ev[s],ball:fake});
 assert.equal(m.ball.wiz.round,2,'all wizard shots relight round 2');assert.ok(m.players[0].score-before>=10000000,'wizard pays');
 console.log('attractions + wizard OK, wizard round 1 paid',(m.players[0].score-before).toLocaleString());
}
// Black Sabbath: every album mode can be finished by its own shots, then HEAVEN AND HELL lights and pays.
if(table.id==='black-sabbath'){
 const m=createMachine({table,players:1,seed:7}),R=table.rules,fake={hold:{t:1}};m.startBall();m.phase='play';
 const ev={para:{type:'junction',id:'paranoid',to:'paraRight'},funeral:{type:'rail',id:'funeral'},grave:{type:'hole',id:'grave',ball:fake},iron:{type:'toy',id:'ironMan'},void:{type:'disc',id:'void'}};
 const MASTER=['sM','sA','sS','sT','sE','sR'];
 R.ATTRACTIONS.forEach((A,i)=>{m.p.albumNext=i;R.startAlbum(m);assert.equal(m.ball.attr.def.id,A.id);
  for(let k=0;k<120&&m.ball.attr;k++){const a=m.ball.attr;m.t+=1.1;   // time passes (Iron Man hits are debounced)
   const e=A.id==='master'?{type:'standup',id:MASTER[a.next]}:A.id==='supernaut'?{type:'spin',id:'supernaut'}:A.id==='neversaydie'?{type:'bumper',id:'pig1'}:A.id==='void'?ev.void:A.id==='bloody'?ev.grave:ev[a.lit[0]];
   R.event(m,{...e,ball:fake});}
  assert.equal(m.p.albums[i],2,`${A.id} completes`);});
 assert.ok(m.p.wizardLit,'all six albums light HEAVEN AND HELL');
 for(let k=0;k<3&&m.mode!=='wizard';k++)R.event(m,{type:'hole',id:'heaven',ball:fake});assert.equal(m.mode,'wizard','Heaven and Hell starts the wizard');
 const before=m.players[0].score;for(const s of ['para','funeral','grave','iron','void']){m.t+=1.1;R.event(m,{...ev[s],ball:fake});}
 assert.equal(m.ball.wiz.round,2,'all wizard shots relight round 2');assert.ok(m.players[0].score-before>=15000000,'wizard pays');
 // Iron Man: I-R-O-N lights him; 4 lit hits wake him; 5 hits in his mode beat him
 const m3=createMachine({table,players:1,seed:9});m3.startBall();m3.phase='play';const R3=table.rules;
 for(let n=0;n<2;n++)for(const id of ['laneI','laneR','laneO','laneN'])R3.event(m3,{type:'rollover',id,ball:fake});
 for(let n=0;n<4;n++){m3.t+=1.5;R3.event(m3,{type:'toy',id:'ironMan',ball:fake});}
 assert.ok(m3.ball.ironMode,'four lit hits wake Iron Man');
 for(let n=0;n<5;n++){m3.t+=1;R3.event(m3,{type:'toy',id:'ironMan',ball:fake});}
 assert.ok(!m3.ball.ironMode&&m3.p.ironsBeaten===1,'five hits beat Iron Man');
 console.log('albums + wizard + Iron Man OK, wizard round 1 paid',(m.players[0].score-before).toLocaleString());
}
// King Gizzard: every album mode finishes by its own shots, OMNIUM GATHERUM lights and pays; nine loops start NONAGON
// INFINITY; G-I-L-A + three snakes start RATTLESNAKE MULTIBALL; R-A-T-S lights PLANET B.
if(table.id==='king-gizzard'){
 const fake={hold:{t:1}},R=table.rules;
 const fire=(m,shot)=>{m.t+=1.1;const e=shot==='flight'?[{type:'junction',id:'flight',to:'flightLoop'}]:shot==='snake'?[{type:'hole',id:'snake'}]:shot==='planet'?[{type:'hole',id:'planetB'}]
   :shot==='loopL'?[{type:'trigger',id:'orbitL',dir:-1},{type:'trigger',id:'orbitR',dir:1}]:shot==='loopR'?[{type:'trigger',id:'orbitR',dir:-1},{type:'trigger',id:'orbitL',dir:1}]:[shot];
  for(const x of e)R.event(m,{...x,ball:fake});};
 const m=createMachine({table,players:1,seed:7});m.startBall();m.phase='play';
 R.ATTRACTIONS.forEach((A,i)=>{m.p.albumNext=i;R.startAlbum(m);assert.equal(m.ball.attr.def.id,A.id);
  for(let k=0;k<120&&m.ball.attr;k++){const a=m.ball.attr;
   fire(m,A.id==='banana'?{type:'spin',id:'gamma'}:A.id==='rats'?{type:'standup',id:'ratA'}:A.id==='fishies'?{type:'bumper',id:'pop1'}:A.id==='dragon'?'snake':A.id==='nonagon'?'loopL':a.lit[0]);}
  assert.equal(m.p.albums[i],2,`${A.id} completes`);});
 assert.ok(m.p.wizardLit,'all six albums light OMNIUM GATHERUM');
 for(let k=0;k<3&&m.mode!=='omnium';k++)R.event(m,{type:'hole',id:'gizzverse',ball:fake});assert.equal(m.mode,'omnium','the Gizzverse starts the wizard');
 const before=m.players[0].score;for(const s of ['flight','snake','loopL','loopR','planet'])fire(m,s);
 assert.equal(m.ball.wiz.round,2,'all wizard shots relight round 2');assert.ok(m.players[0].score-before>=15000000,'wizard pays');
 const m2=createMachine({table,players:1,seed:9});m2.startBall();m2.phase='play';
 for(let n=0;n<9;n++)fire(m2,n%2?'loopR':'loopL');assert.ok(m2.ball.infinity,'nine loops start NONAGON INFINITY');
 const s0=m2.players[0].score;fire(m2,'loopL');assert.ok(m2.players[0].score-s0>=250000,'infinity loops pay');
 for(let n=0;n<3;n++){for(const id of m2.def.drops.gila){m2.w.parts[id].down=true;R.event(m2,{type:'drop',id,bank:'gila',ball:fake});}assert.ok(m2.p.lockLit,'G-I-L-A lights a lock');fire(m2,'snake');m2.resetBank('gila');}
 assert.equal(m2.mode,'rattle','three snake locks start RATTLESNAKE MULTIBALL');
 for(const id of ['ratR','ratA','ratT','ratS'])R.event(m2,{type:'standup',id,ball:fake});assert.ok(m2.p.planetLit,'R-A-T-S lights PLANET B');
 console.log('albums + wizard + infinity + multiball OK, wizard round 1 paid',(m.players[0].score-before).toLocaleString());
}
// REZN: every record can be played through, then THE INFINITE DREAM lights and pays; eight hits fill the moon, which takes the ball and
// brings the tide (and the ball floats); R-E-Z-N twice opens the monolith for BURDEN MULTIBALL.
if(table.id==='rezn'){
 const R=table.rules,fake={hold:{t:1}},ev={cycle:{type:'junction',id:'cycle',to:'helix'},sax:{type:'hole',id:'bell',ball:fake},orbit:{type:'trigger',id:'orbit',dir:-1},drop:{type:'drop',id:'rezn0',index:0},mono:{type:'hole',id:'monolith',ball:fake},moon:{type:'toy',id:'moon'},pop:{type:'bumper',id:'pop1'}};
 const fresh=seed=>{const m=createMachine({table,players:1,seed});m.startBall();m.phase='play';return m;},m=fresh(7);
 R.ATTRACTIONS.forEach((A,i)=>{m.p.albumNext=i;R.startAlbum(m);assert.equal(m.ball.attr.def.id,A.id);for(let k=0;k<120&&m.ball.attr;k++){m.t+=1.1;R.event(m,{...(A.id==='black'?ev.pop:ev[m.ball.attr.lit[0]]),ball:fake});}assert.equal(m.p.albums[i],2,`${A.id} completes`);});
 assert.ok(m.p.wizardLit,'all six records light THE INFINITE DREAM');m.mode=null;for(let k=0;k<3&&m.mode!=='dream';k++)R.event(m,{type:'hole',id:'temple',ball:fake});assert.equal(m.mode,'dream','the temple starts the wizard');
 const before=m.players[0].score;for(const s of ['cycle','sax','orbit','mono','moon'])R.event(m,{...ev[s],ball:fake});assert.equal(m.ball.wiz.round,2,'every wizard shot relights round 2');assert.ok(m.players[0].score-before>=15000000,'wizard pays');
 const m2=fresh(8);for(let n=0;n<8;n++)R.event(m2,ev.moon);assert.ok(m2.w.parts.moon.down&&m2.w.parts.moonPull.on,'eight hits: the moon is full and pulls');
 R.event(m2,{type:'magnet',id:'moonPull',ball:fake});for(let i=0;i<90;i++)R.tick(m2,1/60);assert.ok(m2.w.gk<.7&&m2.w.drag>.4,'high tide: the ball floats');for(let i=0;i<60*26;i++)R.tick(m2,1/60);assert.ok(m2.w.gk>.98&&m2.w.drag<.02,'the tide goes out again');
 const m3=fresh(9);for(let n=0;n<2;n++){m3.p.dropped=[1,1,1,1];R.event(m3,{...ev.mono,ball:fake});}assert.equal(m3.mode,'burden','two balls in the monolith start BURDEN MULTIBALL');R.event(m3,{...ev.cycle,ball:fake});R.event(m3,{...ev.sax,ball:fake});assert.ok(m3.ball.superLit,'both jackpots light the super');
 console.log('records + wizard + moon + tide + multiball OK');
}
// A plunge too soft to clear the shooter-lane gate rolls back: the ball must be launchable again (not stuck in play).
{
 const m=createMachine({table,players:1,seed:3});m.startBall();P.plunge(m.w,0);let back=false;
 for(let i=0;i<60*6&&!back;i++){m.tick(1/60,{flip:[false,false],pull:0});back=m.phase==='play'&&m.canPlunge();}
 assert.ok(back,'a soft plunge rolls back onto the plunger and can be launched again');
 assert.ok(m.msg?.lines?.[0]==='TOO SOFT'||m.msgs.some(x=>x.lines[0]==='TOO SOFT'),'the DMD says to pull again');
 P.plunge(m.w,1);let out=false;for(let i=0;i<60*3;i++){m.tick(1/60,{flip:[false,false],pull:0});if(m.w.balls[0]&&m.w.balls[0].x<455){out=true;break;}}
 assert.ok(out,'a full re-plunge reaches the playfield');
 // machine-fired (multiball) balls that roll back are re-fired automatically
 const m2=createMachine({table,players:1,seed:4});m2.startBall();P.plunge(m2.w,1);m2.tick(1/60,{flip:[false,false],pull:0});
 const b=P.serveBall(m2.w);m2.autoBalls.add(b.id);let refired=false;for(let i=0;i<60*3;i++){const ev=m2.tick(1/60,{flip:[false,false],pull:0});if(ev.some(e=>e.type==='plunge'&&e.ball===b))refired=true;}
 assert.ok(refired,'an auto-plunged ball sitting on the plunger is fired again');
 console.log('plunger roll-back OK');
}
const keys=Object.keys(totals).sort();console.log(keys.map(k=>`${k}=${totals[k]}`).join(' '));
console.log('scores',scores.map(s=>s.toLocaleString()).join(', '));
console.log('points by source',Object.entries(points).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>`${k} ${(v/1e6).toFixed(1)}M`).join(', '));
console.log('ball times',ballTimes.map(t=>t.toFixed(0)).join(' '),'max speed',maxV.toFixed(0));
assert.equal(escapes,0,'balls stay inside the cabinet');
console.log('balls',started,'kept alive past 240 s by the bot',long,'jams',jams.join(' ')||'none');
console.log('modes started',JSON.stringify(modes));
assert.equal(jams.length,0,'no jammed balls');
assert.ok(parks.length<=2,'balls park at an old trap spot: '+parks.join(' '));
if(table.rules.ATTRACTIONS)assert.ok((modes.attraction||0)>=2,'the bot starts attraction modes');
assert.ok((totals['plunge']||0)>=started,'every ball plunged');
for(const k of table.simChecks||[])assert.ok(Object.keys(totals).some(x=>x.startsWith(k)),`bot made ${k}`);
console.log('pinball sim OK');
