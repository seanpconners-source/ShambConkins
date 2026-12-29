// Mega Mylo, New Bark City's set pieces in the real rules: THE HORNET falls through the road and you climb out by wall kicks; Suckulon's hose eats the street
// behind you and an ordinary run outruns it; every machine on the ground can be shot standing up.   node tests/mega-set.mjs
import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,Set,Map,String,Boolean},{filename:id});return mod.exports;}
const S=load('src/engines/mega/sim.js'),{build}=load('src/engines/mega/build.js'),{STAGES}=load('src/data/megaStages.js'),FO=load('src/engines/mega/foes.js'),T=S.T;
let ok=true;const check=(n,v,t='')=>{if(!v)ok=false;console.log(v?'ok  ':'FAIL',n,t);};
const I=o=>({x:0,y:0,jump:false,jumpP:false,fire:false,fireP:false,slideP:false,dash:false,...o});
const L=build(STAGES.find(s=>s.k==='bark'));
// every machine that walks: one shot fired standing still reaches it
for(const k of Object.keys(FO.K)){const D=FO.K[k];if(D.fly||D.wall)continue;const y=S.muzzle({ground:true,vx:0})[1];if(D.h+3+3.5<y)check(`${k} can be hit standing up`,false,`${D.h} high, the shot is ${y} up`);}
check('nobody on the ground is too short to hit',ok);
// the hornet
{const w=S.make(L),q=w.things.find(q=>q.k==='ambush');w.p.st='play';w.things=w.things.filter(t=>t.k!=='foe'&&t.k!=='flag');w.p.x=q.x-20;w.p.y=q.F;let n=0,low=0,out=0,hurtN=0,hp=w.p.hp,shot=0,wreck=0;
 for(;n<60*90&&!out;n++){const p=w.p,f=w.foes.find(f=>f.k==='hornet');let i=I({});
  if(q.st===0||!q.st)i=I({x:1});else if(q.st===1&&f){const want=Math.sign(f.x-p.x)||1,high=p.y-20>f.y;i=I({x:p.dir!==want?want:0,fire:n%16<9,fireP:n%16===0,jump:n%70<16&&high,jumpP:n%70===0&&high});for(const b of w.bad)if(Math.abs(b.x-p.x)<34&&p.ground&&n%5===0){i.jump=i.jumpP=true;}}
  else if(q.st===3){if(p.y>q.F+q.D-4&&p.ground)low=1;const c1=q.c1*T;i=I({x:1,jump:p.vy<0||!!p.wall||p.ground&&p.x>c1-30,jumpP:p.ground&&p.x>c1-26&&n%6===0||!!p.wall&&n%4===0});if(low&&p.ground&&p.y<=q.F+1&&p.x>c1)out=n;}
  S.step(w,i);if(w.ev.some(e=>e[0]==='shotdown'))shot=n;if(w.ev.some(e=>e[0]==='wreck'))wreck=n;w.ev.length=0;w.drops.length=0;if(p.hp<hp)hurtN++;hp=p.hp;if(p.st==='dead')break;}
 check('the hornet can be shot down',shot>0,`${(shot/60).toFixed(0)} s, ${hurtN} hits taken, ${w.p.hp}/${w.p.max} left`);check('it takes the road with it and Mylo falls',wreck>0&&low);check('wall kicks bring him out',out>0,`${((out-wreck)/60).toFixed(0)} s after the crash`);}
// the hose: runs at walking speed the whole way, jumps when something is in the way
{const w=S.make(L),q=w.things.find(q=>q.k==='eater');w.p.st='play';w.things=w.things.filter(t=>t.k!=='flag');w.p.x=q.x-10;w.p.y=q.F;let near=1e9,done=0,n=0,falls=0,hold=0;const hp0=w.p.hp;
 const solid=(x,y)=>{const t=w.T[Math.floor(y/T)]?.[Math.floor(x/T)];return t&&t!==' '&&t!=='-';};
 for(;n<60*60&&!done;n++){const p=w.p;const wall=solid(p.x+20,p.y-4)||solid(p.x+20,p.y-20),gap=!solid(p.x+9,p.y+4);const j=p.ground&&(wall||gap);if(j)hold=24;S.step(w,I({x:1,jump:hold-->0,jumpP:j}));if(q.st===1)near=Math.min(near,p.x-q.ex);if(w.ev.some(e=>e[0]==='burst'))done=n;w.ev.length=0;if(p.st==='dead'){falls++;break;}if(q.st===3)done=n;}
 check('an ordinary run gets away from the hose',done>0&&!falls&&w.p.hp===hp0,`${(n/60).toFixed(0)} s, nearest ${near.toFixed(0)} units, ${w.p.hp}/${hp0} hp, x ${(w.p.x/T).toFixed(0)}`);}
// dogs are dogs: he stands still at something KC marked and makes it his, once; walking on stops it
{const w=S.make(L),q=w.things.find(q=>q.k==='prop'&&!q.car&&S.isMarked(q));w.p.st='play';w.foes.length=0;w.things=w.things.filter(t=>t===q);w.p.x=q.x-16;w.p.y=q.y;w.p.hp=10;let at=0,times=0,pee=0;
 for(let n=1;n<900;n++){w.p.inv=99;S.step(w,I({}));w.foes.length=0;if(w.p.dog==='pee')pee++;if(w.ev.some(e=>e[0]==='mine')){times++;at||=n;}w.ev.length=0;}
 check('Mylo pees where KC peed, once, and feels better',times===1&&pee>60&&w.p.hp===12&&q.mine===1,`after ${(at/60).toFixed(1)} s, hp ${w.p.hp}`);
 for(let n=0;n<200;n++)S.step(w,I({x:1}));check('no dog business while he walks',!w.p.dog);}
console.log(ok?'SET PIECES OK':'SET PIECES FAILED');process.exit(ok?0:1);
