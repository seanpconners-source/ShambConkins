// Mega Mylo: what the nine worlds are made of (engines/mega/worlds.js) and whether each world has it all: node tests/mega-worlds.mjs
// Every stage: a trick of its own, a mini-boss, two check points, a heart, a charged-shot box, long enough. The mini-bosses are fought by a robot with slow fingers.
import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const cache=new Map(),root=new URL('../',import.meta.url);
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,Set,Map,String,Boolean},{filename:id});return mod.exports;}
const S=load('src/engines/mega/sim.js'),{build}=load('src/engines/mega/build.js'),{STAGES}=load('src/data/megaStages.js'),T=S.T;let ok=true;const check=(n,v,x='')=>{if(!v)ok=false;console.log((v?'ok   ':'FAIL ')+n,x);};
const I=o=>({x:0,y:0,...o}),W9=STAGES.filter(R=>R.k!=='bark'&&!R.loki&&R.k!=='king'&&!R.white);
// ---- a robot: keeps its distance, shoots, jumps over what comes along the floor; it reacts 14 steps late, like a thumb
function fight(R,seed){const L=build(R),e=L.things.filter(q=>q.k==='elite');return e.map(q0=>{const w=S.make(L,{seed});w.p.st='play';w.things=w.things.filter(q=>q.k==='elite'&&q.x0===q0.x);const q=w.things[0];w.p.x=q.x+4;w.p.y=q.F;let n=0,hold=0,jp=0;const seen=[];
 for(;n<60*60&&!q.got&&w.p.st==='play';n++){const p=w.p,f=q.foe;seen.push({f:f&&{x:f.x,y:f.y,air:f.fall&&!f.warn},b:w.bad.map(b=>({x:b.x,y:b.y,vx:b.vx}))});const o=seen[Math.max(0,n-14)];const i=I({fire:n%80<72,fireP:n%80===0||n%80>72&&n%2===0});
  if(o.f){const d=o.f.x-p.x;p.dir=d>0?1:-1;const danger=o.b.some(b=>Math.abs(b.x+b.vx*14-p.x)<34&&(p.x-b.x)*b.vx>0&&b.y>p.y-26),under=o.f.air&&Math.abs(d)<60;if(under)i.x=(p.x-q.L<50?1:p.x>q.R-50?-1:-Math.sign(d));else if(Math.abs(d)<58)i.x=(p.x-q.L<30&&d>0||p.x>q.R-30&&d<0)?0:-Math.sign(d);if((danger||Math.abs(d)<46&&!o.f.air)&&p.ground&&!jp){hold=20;jp=1;}else if(p.ground)jp=0;if(hold>0){i.jump=true;i.jumpP=hold===20;hold--;}if(p.ground&&!i.x&&Math.sign(d)!==p.dir)i.x=Math.sign(d)*.3;}
  S.step(w,i);w.ev.length=0;}
 return {f:q.f,won:q.got,secs:n/60,lost:w.p.max-w.p.hp};});}
for(const R of W9){const L=build(R),k=q=>L.things.filter(t=>t.k===q),it=q=>L.things.some(t=>t.k==='item'&&t.i===q),W=L.map[0].length,ys=L.way.map(w=>w[1]);
 const need={elite:k('elite').length>0,'two check points':k('flag').length>=2,heart:it('heart'),box:L.map.some(r=>r.includes('%')),cage:k('cage').length===1,long:W>=280,props:k('prop').length>=6};
 const no=Object.entries(need).filter(q=>!q[1]).map(q=>q[0]);check(R.k.padEnd(10)+'has it all',!no.length,no.length?'MISSING '+no.join(', '):`${(W/16).toFixed(0)} screens, ${Math.max(...ys)-Math.min(...ys)} rows high, ${k('foe').length} machines`);
 for(const s of [1,2,3].map(s=>fight(R,s)).reduce((a,r)=>r.map((q,i)=>[...(a[i]||[]),q]),[])){s.sort((a,b)=>a.lost-b.lost);const m=s[1];check(`${' '.repeat(10)}mini-boss ${m.f}`,m.won&&m.secs>5&&m.secs<45&&m.lost<=16,`${m.secs.toFixed(0)} s, costs ${s.map(q=>q.won?q.lost:'dead').join(' / ')} of 28`);}}
// ---- the heart stays, the lift comes back for you
{const R=W9[0],L=build(R),w=S.make(L),q=w.things.find(q=>q.route);w.p.st='play';w.god=true;w.p.x=q.x+40;w.p.y=q.y;let top=0;for(let n=0;n<900&&q.go!==2;n++)S.step(w,I({}));top=q.y;w.p.x=q.x0-60;w.p.y=q.y0;for(let n=0;n<900&&q.go;n++){S.step(w,I({}));w.foes.length=0;}check('an elevator carries you up and comes back for you',top<q.y0-20*T&&q.y===q.y0&&!q.go,`${((q.y0-top)/T).toFixed(0)} rows`);
 const h=w.p.max;w.things.push({k:'item',i:'heart',x:w.p.x,y:w.p.y,x0:0,y0:0,t:0});w.p.hp=5;S.step(w,I({}));check('a heart gives two more and fills you up',w.p.max===h+2&&w.p.hp===w.p.max);}
// ---- whatever gets shot, thrown or stands in a stage has a place in the picture kit, so nothing stays a drawn shape for ever
{const {SLOTS}=load('src/data/kits/mega.js'),src=readFileSync(new URL('src/engines/megaShamb.js',root),'utf8'),poses=n=>Object.keys(SLOTS[n].rows||{}).concat(SLOTS[n].poses||[]),have=new Set([...poses('foe-shots'),...poses('foe-shots2'),'bunny','dfist','palm','pillar'/* painted with rope: beam, and zap: spark */]);have.add('cage');
 const kinds=new Set();for(const f of ['bosses','bossMoves','foes','loki','sim','worlds','white'])for(const m of readFileSync(new URL(`src/engines/mega/${f}.js`,root),'utf8').matchAll(/bad\(w,'([a-z]+)'/g))kinds.add(m[1]);
 const no=[...kinds].filter(k=>!have.has(k));check('every shot has a cell in the kit',kinds.size>20&&!no.length,no.join(', ')||kinds.size+' kinds');
 const asked=new Set([...src.matchAll(/A\.(?:pic|mid|cell)\((?:x,)?'([a-z][a-z0-9-]*)'/g)].map(m=>m[1])),gone=[...asked].filter(n=>!SLOTS[n]&&!n.endsWith('-')&&n!=='hero-p');check('every picture the game asks for is in the kit',!gone.length,gone.join(', '));}
console.log(ok?'WORLDS OK':'WORLDS FAILED');process.exit(ok?0:1);
