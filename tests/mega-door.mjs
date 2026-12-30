// Mega Mylo: whoever dies in a boss's room starts again right at its door (owner, Dec 30), in every stage; dying before the door goes back to the last flag, as ever.   node tests/mega-door.mjs
import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,Set,Map,String,Boolean},{filename:id});return mod.exports;}
const S=load('src/engines/mega/sim.js'),{build}=load('src/engines/mega/build.js'),{STAGES}=load('src/data/megaStages.js'),T=S.T;
let ok=true,doors=0;const check=(n,v,x='')=>{if(!v)ok=false;console.log((v?'ok   ':'FAIL ')+n,x);};
const I=o=>({x:0,y:0,jump:false,jumpP:false,fire:false,fireP:false,slideP:false,dash:false,...o});
// what megaShamb's retry does
const retry=(L,w)=>{const door=w.door===w.check&&w.door,n=S.make(L,{seed:5,check:w.check,loki:L.loki,parts:w.parts});n.mid=w.mid;S.again(n,[],door);return n;};
const enter=(w,g,sec=5)=>{for(let n=0;n<60*sec&&!w.boss;n++){w.seeW=230;w.seeH=170;S.step(w,I({x:1}));}return w.boss?.k===g.boss;};
for(const R of STAGES){const L=build(R);for(const g of L.things.filter(q=>q.k==='gate'&&q.boss)){doors++;const name=`${R.k} ${g.boss}`.padEnd(20),why=[];
 let w=S.make(L,{seed:3,loki:L.loki});w.intro=null;w.p.st='play';w.p.force=null;w.p.inv=0;const flag=w.check;w.p.x=g.x-20;w.p.y=g.F;
 // dead before the door: the last flag, not the door
 {const b=S.make(L,{seed:3,loki:L.loki});if(b.check[0]!==L.start[0]||b.door)why.push('a door before the boss');}
 w.god=true;if(!enter(w,g))why.push('the door does not open');if(w.check===flag)why.push('no check point');w.god=false;
 // three tries one after the other: the last one stands still at the door for eight seconds
 for(let t=0;t<3;t++){w.p.hp=0;w.p.st='dead';w=retry(L,w);w.p.inv=0;const p=w.p,hp=p.hp;const d=g.x-p.x;if(d<13||d>32||p.y!==g.F)why.push(`starts ${d|0} from the door, ${p.y-g.F} off the floor`);if(hp!==p.max)why.push('not at full health');
  if(t===2){let near=0;for(let n=0;n<60*8;n++){w.seeW=230;w.seeH=170;S.step(w,I({}));if(n<300)near=Math.max(near,w.foes.filter(f=>!f.dead).length);}if(p.st!=='play'||p.hp<hp)why.push(`hurt at the door (${p.st}, ${p.hp}/${hp})`);if(near)why.push(near+' machines at the door');if(Math.abs(g.x-p.x-d)>3)why.push('does not stand still there');if(w.boss)why.push('the boss comes by itself');}
  if(!enter(w,g))why.push(`try ${t+2}: no boss behind the door`);}
 check(name+'back at its door',!why.length,why.join('; ')||`${((g.x-w.check[0]*T)/T).toFixed(0)} steps before it, the flag was ${(()=>{const f=L.things.filter(q=>q.k==='flag'&&q.x<g.x).pop();return Math.round((g.x-(f?f.x:L.start[0]*T))/T);})()} away`);
 // a boss in the middle of the stage: once it's beaten the way back starts behind its room
 if(g.mid&&!L.loki){const b=w.boss;w.god=true;for(let n=0;n<400&&!w.bossOn;n++)S.step(w,I({}));b.hp=1;for(let n=0;n<900&&w.boss;n++){if(b.st!=='dying'&&n%10===0)load('src/engines/mega/bosses.js').wound(w,b,9,'buster');S.step(w,I({}));}check(name+'beaten: start behind it',!w.boss&&w.check[0]*T>g.R&&w.door!==w.check);}}}
check('every boss with a door was tried',doors>=14,doors+' doors');
console.log(ok?'BOSS DOORS OK':'BOSS DOORS FAILED');process.exit(ok?0:1);
