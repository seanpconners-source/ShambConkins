// Louder Than Hell's rules, Node only: a plain pilot must finish every show on both roads, alone and as two; every headliner goes through its
// whole set without a NaN; from every show the map leads on to an ending; the same buttons give the same flight (co-op on two phones needs that).
//   node tests/metal-sim.mjs [stage,stage]
import {req} from './load.mjs';
const S=req('src/engines/metal/sim.js'),{STAGES}=req('src/data/metalStages.js'),{pilot}=req('src/engines/metal/pilot.js'),{D}=req('src/engines/metal/bosses.js'),ST=req('src/data/metalStory.js');
const want=process.argv[2]?.split(','),bad=[],ok=(v,t)=>{if(!v)bad.push(t);},MAIN=STAGES.filter(q=>!q.extra);
const run=(k,{np=1,seed=1,pick='r',skill=.75,secs=420,...o}={})=>{const w=S.make(k,{seed,np,lives:4,...o});w.pick=pick;let n=0,peak=0;while(!w.over&&n<60*secs){n++;S.step(w,Array.from({length:np},(_,i)=>pilot(w,i,skill)));peak=Math.max(peak,w.foes.length);if(!w.ps.every(p=>Number.isFinite(p.x+p.y+p.sc))||!Number.isFinite(w.d)||w.boss&&!Number.isFinite(w.boss.x+w.boss.y+w.boss.z)){ok(false,`${k}: NaN at ${S.metre(w)|0} m, boss ${w.boss?.st}`);break;}}return {w,secs:n/60,peak};};
for(const L of STAGES){if(want&&!want.includes(L.k))continue;const R=[run(L.k,{pick:'l'}),run(L.k,{pick:'r',seed:14}),run(L.k,{np:2,seed:27,pick:'l'})];
 ok(R.every(r=>r.w.over),`${L.k}: stuck at ${R.map(r=>S.metre(r.w)|0)} m`);ok(R.filter(r=>r.w.over?.won).length>=2,`${L.k}: the pilot can't finish it`);const T=S.total(R[0].w);
 if(!L.extra){ok(R[0].secs>70&&R[0].secs<240,`${L.k}: ${R[0].secs.toFixed(0)} s long`);ok(R[0].w.spawned>60,`${L.k}: only ${R[0].w.spawned} enemies`);ok(R[0].peak>=9,`${L.k}: never more than ${R[0].peak} enemies at once`);ok(L.medal<R[0].w.spawned*2.2,`${L.k}: the medal asks for ${L.medal} hits`);if(L.next.l&&L.next.l!==L.next.r)ok(R[0].w.route[0]==='l'&&R[1].w.route[0]==='r',`${L.k}: the two roads (${R[0].w.route}, ${R[1].w.route})`);}
 console.log(`${L.k.padEnd(7)} ${R.map(r=>`${r.w.over?.won?'won':'lost'} ${r.secs.toFixed(0)}s`).join(', ')} · ${R[0].w.spawned} enemies, ${R[0].peak} at once, ${T.hits} hits (medal ${L.medal})`);}
if(!want){
 // the same buttons = the same flight, also from a copy in the middle (act/rollback.js)
 for(const k of ['skull','rivals']){const a=S.make(k,{seed:5,np:2}),keys=i=>({x:Math.sin(i/40),y:Math.cos(i/55),b:(i>>4)%5===0?S.FIRE:0});for(let i=0;i<900;i++)S.step(a,[keys(i),keys(i+99)]);const b=S.clone(a);for(let i=900;i<1500;i++){S.step(a,[keys(i),keys(i+99)]);S.step(b,[keys(i),keys(i+99)]);}ok(a.ps.every((p,i)=>p.x===b.ps[i].x&&p.sc===b.ps[i].sc)&&a.foes.length===b.foes.length&&a.d===b.d,`${k}: a copy flies differently`);}
 // the map: every road ends at the throne or inside the orb, all shows can be reached
 const seen=new Set(),walk=(k,d)=>{ok(d<9,'the map goes round in circles');if(d>8)return;seen.add(k);const N=STAGES.find(q=>q.k===k).next;if(!N.l&&!N.r){ok(['void','core'].includes(k),`${k} is a dead end`);return;}for(const q of [N.l,N.r])walk(q,d+1);};walk('skull',0);for(const L of MAIN)ok(seen.has(L.k),`no road leads to ${L.k}`);
 // the story: pages and shots before and after every show, for one and for two, with and without losses; every ending
 for(const L of MAIN)for(const c of [{},{co:1,lost:2,side:'l',route:['skull']}]){const a=ST.PRE[L.k](c),b=ST.POST[L.k](c);ok(a.page.length&&a.fly.length&&a.fly.at(-1).cam==='orbit',`${L.k}: before`);ok(b.page.length&&b.fly.length,`${L.k}: after`);}
 for(const e of ['throne','smash','good','bitter','solo'])ok(ST.ENDINGS[e].page({}).length>=3&&ST.ENDINGS[e].name,`ending ${e}`);for(const L of MAIN)ok(D[L.boss],`${L.k}: no headliner`);}
console.log(bad.length?bad.join('\n')+'\nMETAL FAILED':'METAL OK');process.exit(bad.length?1:0);
