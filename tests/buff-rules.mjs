// Node test for Little Buff Boys' rules (src/engines/buff/rules.js): schedules are seeded and sane, judging and
// scoring behave, and a CPU at full skill out-flexes one at low skill. Run: node tests/buff-rules.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);
 runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,isFinite,Set,Map,String},{filename:id});return mod.exports;}
const R=load('src/engines/buff/rules.js'),U=load('src/utils.js');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
for(const seed of ['a','b','zz']){
 const ch=R.flexChart(seed,22);ok(ch.length===22,'22 calls');ok(JSON.stringify(ch)===JSON.stringify(R.flexChart(seed,22)),'chart repeats from the seed');
 for(let i=1;i<ch.length;i++)ok(ch[i].t-ch[i-1].t>=.44,'calls at least a beat apart');ok(ch.at(-1).t<40,'flex round under 40 s');
 for(let s=0;s<3;s++){const p=R.popPoint(seed,s);ok(p>=.62&&p<=.96,'pop point in range '+p);}
 const sc=R.stopChart(seed);ok(sc.length===R.STOP.cuts&&JSON.stringify(sc)===JSON.stringify(R.stopChart(seed)),'stop chart from the seed');
 for(const c of sc){ok(c.run>=2&&c.run<=5.6,'run length');ok(c.fake==null||(c.fake>=1&&c.fake<c.run-.9),'fake inside the run');}
 const gp=R.gazePath(seed);ok(gp.length>=5,'gaze moves around');for(let i=1;i<gp.length;i++)ok(gp[i].who!==gp[i-1].who&&gp[i].t0>=gp[i-1].t1,'gaze steps');
 ok([0,1].every(w=>gp.some(g=>g.who===w)),'both boys get looked at');ok(R.gazeAt(gp,gp[0].t0+.01)===gp[0].who&&R.gazeAt(gp,99)===-1,'gazeAt');
 const w=R.waterDelay(seed,0);ok(w>=1.4&&w<=3.8,'water delay');}
ok(R.judgeFlex(.05,'up','up')==='perfect'&&R.judgeFlex(-.15,'up','up')==='good'&&R.judgeFlex(.3,'up','up')==='miss'&&R.judgeFlex(0,'down','up')==='miss','flex judging');
ok(R.flexPoints('perfect',5)>R.flexPoints('good',5)&&R.flexPoints('miss',9)===0,'flex points');
// pumping: about 12-25 taps to fill, points grow with the level
let lv=0,taps=0;while(lv<.95&&taps<100){lv+=R.pumpTap(lv);taps++;}ok(taps>=12&&taps<=30,'taps to fill '+taps);
ok(R.pumpPoints(.9,true)>R.pumpPoints(.6,true)&&R.pumpPoints(.5,true)>R.pumpPoints(.5,false),'pump points');
ok(R.waterWinner(300,200)===1&&R.waterWinner(-1,900)===1&&R.waterWinner(null,-1)===-1&&R.waterWinner(250,null)===0,'water winner');
ok(R.judgeFreeze(.1).pts===150&&R.judgeFreeze(.4).grade==='GOOD'&&R.judgeFreeze(null).pts<0&&R.judgeFreeze(2).pts<0&&R.judgeFreeze(-1).pts===0,'freeze judging');
ok(R.clapWinner(40,39)===0&&R.clapWinner(3,3)===-1,'clap winner');
ok(R.card(0,100)===1&&R.card(1000,100)===10&&R.card(50,100)===5.5,'judge cards');
// CPU: skill matters
const flexAvg=k=>{const Rn=U.seededRandom('cpu'+k);let s=0;for(let i=0;i<400;i++){const r=R.cpuFlex(Rn,k);s+=r.wrong?0:R.FLEX.pts[R.judgeFlex(r.dt,'up','up')];}return s/400;};
ok(flexAvg(1)>flexAvg(.2)+15,'skilled CPU flexes better');
console.log(`buff rules: ${n} checks OK`);
