// Mega Mylo: Loki's armour (engines/mega/armour.js): where the pods stand, the order of the pieces, the scene in the pod, what every piece does. How to get to them: tests/mega-sim.mjs
import {req} from './load.mjs';
const S=req('src/engines/mega/sim.js'),AM=req('src/engines/mega/armour.js'),{build}=req('src/engines/mega/build.js'),{STAGES}=req('src/data/megaStages.js'),B=req('src/engines/mega/bosses.js'),{TALK}=req('src/data/megaStory.js'),{SLOTS}=req('src/data/kits/mega.js'),T=S.T;
let ok=true;const say=(c,m,x='')=>{console.log(c?'ok  ':'FAIL',m,x);if(!c)ok=false;};
const none={x:0,y:0},flat=(parts,o={})=>{const w=S.make(build({k:'t',W:140,H:40,f:20,p:[['flat',60,{bare:1}],...(o.p||[]),['flat',20,{bare:1}]]}),{parts,hp:o.hp||28,...o});w.p.st='play';for(let i=0;i<10;i++)S.step(w,none);return w;};
// where they are
const hid=STAGES.map(R=>[R.k,build(R).things.filter(q=>q.k==='capsule')]).filter(([,L])=>L.length);
say(hid.filter(([,L])=>L.some(q=>q.hid)).length===4&&hid.every(([k,L])=>L.length===1&&(k==='bark')!==!!L[0].hid),'the boots stand on the way in the first level, four pods are hidden in four other worlds',hid.map(q=>q[0]).join(' '));
for(const [k,L] of hid)if(L[0].hid){const R=build(STAGES.find(q=>q.k===k)),q=L[0],near=R.way.some(([c,r])=>Math.abs(c-q.x/T)<8&&Math.abs(r-q.y/T)<2);say(!near,k+': not on the way');}
say(AM.PIECES.every(q=>TALK[q.talk]),'every piece has its words');say([1,2,3,4,5].every(n=>SLOTS['hero-p1-a'+n]&&SLOTS['dog-p1-a'+n]),'and its look');
// the scene
for(let n=0;n<5;n++){const w=flat(AM.partsOf(n),{p:[['capsule','next']]}),q=w.things.find(q=>q.k==='capsule'),hp0=w.p.max;w.p.x=q.x-40;w.p.y=q.y;let up=0,t=0,got=0,ev=[];while(!q.done&&t<900){S.step(w,{x:w.cap?0:1,y:0});t++;for(const e of w.ev){ev.push(e[0]);if(e[0]==='part')got=e[4];}up=Math.max(up,q.y-w.p.y);if(w.p.st==='dead')break;}
 say(got===n+1&&AM.count(w.parts)===n+1&&w.parts[AM.PIECES[n].id]&&up>20&&w.p.st==='play'&&w.p.y===q.y&&!w.cine&&['talk','podup','podfly','part','podland','podname','podend'].every(k=>ev.includes(k)),`pod with ${n} pieces on: he goes up and gets ${AM.PIECES[n].name}`,`${(t/60).toFixed(1)} s, ${up.toFixed(0)} up, ${w.p.hp}/${w.p.max}`);if(n===4)say(w.p.max===Math.round(hp0*1.25)&&w.p.hp===w.p.max,'the second heart: a quarter more health');}
{const w=flat({}, {p:[['capsule','next']]}),q=w.things.find(q=>q.k==='capsule');w.p.x=q.x-6;w.p.y=q.y;let t=0;while(!q.done&&t<900){S.step(w,{x:1,y:0,jumpP:t%20===0,jump:true});t++;}say(w.parts.air&&t<220,'who is in a hurry presses JUMP and still gets it',(t/60).toFixed(1)+' s');}
{const w=flat(AM.partsOf(5),{p:[['capsule','next']]}),q=w.things.find(q=>q.k==='capsule');q.got=true;q.t=999;w.p.x=q.x-20;w.p.y=q.y;for(let i=0;i<60;i++)S.step(w,{x:1,y:0});say(!w.cap&&w.p.x>q.x+10,'an empty pod lets him pass');}
// arms: faster, third step, goes through three machines
const load=parts=>{const w=flat(parts);let t=0,two=0,three=0;while(t<220){S.step(w,{x:0,y:0,fire:true,fireP:t===0});t++;for(const e of w.ev)if(e[0]==='charge'){if(e[3]===2)two=t;if(e[3]===3)three=t;}}S.step(w,{x:0,y:0,fire:false});return {two,three,sh:w.shots.map(s=>s.lv)};};
{const a=load(AM.partsOf(1)),b=load(AM.partsOf(2));say(b.two<a.two*.75&&!a.three&&b.three>0&&b.sh.includes(3)&&!a.sh.includes(3),'the arms load faster and one step further',`${a.two} against ${b.two} steps, the third after ${b.three}`);}
{const w=flat(AM.partsOf(2)),F=req('src/engines/mega/foes.js');for(const d of [60,90,120])w.foes.push(F.make?F.make(w,'tracker',w.p.x+d,w.p.y):{...F.K.tracker,k:'tracker',x:w.p.x+d,y:w.p.y,hp:3,dir:-1,t:0,vx:0,vy:0});const n0=w.foes.length;w.p.dir=1;w.p.ch=140;S.step(w,{x:0,y:0,fire:false});for(let i=0;i<50;i++)S.step(w,none);say(n0>=3&&w.foes.filter(f=>!f.dead).length===0,'the great shot goes through three machines');}
// chest: one hit whole, then not, then again
{const w=flat(AM.partsOf(3));const h0=w.p.hp;S.hurt(w,4,w.p.x+5);const h1=w.p.hp;w.p.inv=0;w.p.hurt=0;S.hurt(w,4,w.p.x+5);const h2=w.p.hp;for(let i=0;i<AM.SHIELD+90;i++)S.step(w,none);w.p.inv=0;const h3=w.p.hp;S.hurt(w,4,w.p.x+5);say(h1===h0&&h2===h0-3&&w.p.hp===h3,'the plate stops the first hit, the next costs a quarter less, twelve seconds later it holds again',`${h0} ${h1} ${h2} ${h3} ${w.p.hp}`);}
// helmet: the shot bends, he smells the pod
{const run=n=>{const w=flat(AM.partsOf(n)),F=req('src/engines/mega/foes.js');w.foes.length=0;w.foes.push({...F.K.drone,k:'drone',x:w.p.x+110,y:w.p.y-34,hp:9,dir:-1,t:0,vx:0,vy:0,h:F.K.drone.h||16,w:F.K.drone.w||18,st:'x'});w.p.dir=1;const f=w.foes[0];let hit=0;S.step(w,none);w.p.ch=70;S.step(w,{x:0,y:0,fire:false});for(let i=0;i<40;i++){f.x=w.p.x+110;f.y=w.p.y-34;S.step(w,none);if(f.hp<9||f.dead)hit=1;}return hit;};say(!run(3)&&run(4),'with the helmet a loaded shot finds somebody above him, without it it passes under');}
{const w=flat(AM.partsOf(4),{p:[['pod','crack']]}),q=w.things.find(q=>q.k==='capsule');w.p.x=q.x-150;let s=0;for(let i=0;i<60;i++){S.step(w,none);if(w.ev.some(e=>e[0]==='scent'))s++;}say(s===1,'he smells a hidden pod, once');}
// back: comes back up to a quarter, not further
{const w=flat(AM.partsOf(5),{hp:35});w.p.hp=2;for(let i=0;i<60*40;i++)S.step(w,none);say(w.p.hp===8,'the second heart brings him back to a quarter',w.p.hp);}
// a new try after dying: found stays found
{const R=STAGES.find(q=>q.k==='saloon'),L=build(R),w=S.make(L,{parts:AM.partsOf(2),check:L.start}),q=w.things.find(q=>q.k==='capsule');S.again(w,[q.x0+','+q.y0],null);say(q.got,'a pod he has emptied stays empty after he dies');const w2=S.make(L,{parts:AM.partsOf(2),check:[Math.floor(q.x/T)+40,Math.floor(q.y/T)]});S.again(w2,[],null);say(!w2.things.find(q=>q.k==='capsule').got,'one he walked past is still there');}
void B;console.log(ok?'ARMOUR OK':'ARMOUR FAILED');process.exit(ok?0:1);
