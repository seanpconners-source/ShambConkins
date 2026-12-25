// Shamb Golf Story: every land can be walked, every quest can be reached and done, every hole can be finished, and rivals get better.
import {req} from './load.mjs';
const S=req('src/engines/story/sim.js'),{LANDS,GEAR,TALE}=req('src/data/golfStory.js'),K=req('src/data/kits/rpg.js');let bad=0;const no=(...a)=>{bad++;console.log('BAD',...a);};
const only=process.argv.slice(2);
for(const L of LANDS.filter(l=>!only.length||only.includes(l.key))){const w=S.make(L),t0=Date.now();if(!K.REGIONS[L.key])no(L.key,'no pictures');
 // walkable everywhere it matters: flood fill from the gate
 const N=2,seen=new Set(),Q=[[L.gate[0],3]],key=(x,z)=>Math.round(x*N)+','+Math.round(z*N);while(Q.length){const [x,z]=Q.pop();const k=key(x,z);if(seen.has(k)||!w.walk(x,z,.3))continue;seen.add(k);for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])Q.push([x+a,z+b]);}
 const near=(p,n,r=2.2)=>{for(let a=-r;a<=r;a+=.5)for(let b=-r;b<=r;b+=.5)if(seen.has(key(p[0]+a,p[1]+b)))return;no(L.key,'cannot reach',n,p);};
 for(const n of L.npc){near([n[1],n[2]],n[0]);if(!w.walk(n[1],n[2],.2))no(L.key,'stuck in something',n[0]);}for(const q of L.quests){if(q.at)near(q.at,q.t);for(const p of q.pts||[])near(p,q.t,1.4);if(!L.npc.some(n=>n[0]===q.n))no(L.key,q.t,'nobody asks');if(q.to&&q.k==='tell'&&!L.npc.some(n=>n[0]===q.to))no(L.key,q.t,'nobody to tell');}for(const p of L.gold)near(p,'gold',2);near(L.shop.at,'shop');for(const i of L.shop.items)if(!GEAR[i])no(i);if(!L.npc.some(n=>n[0]===L.champ.who))no(L.key,'champ missing');
 // shots a good player can make
 const R=S.rngOf(L.key),st={wind:[0,0]};for(const q of L.quests){if(q.k==='land'){let n=0;for(let i=0;i<20;i++){const o=S.plan(w,q.at,q.to,{skill:.93,r:R}),b=S.run(w,q.at,{...o,...st}),raft=q.look==='raft'||q.look==='barrel',e=raft?b.land||[b.x,b.z]:[b.x,b.z];if(Math.hypot(e[0]-q.to[0],e[1]-q.to[1])<q.r+(raft?.6:0))n++;}if(n<3)no(L.key,q.t,'too hard',n,'of 20');}
  if(q.k==='hit')for(const T of q.T){let n=0;for(let i=0;i<14;i++){const o=S.plan(w,q.at,T,{skill:.95,r:R}),b=S.run(w,q.at,{...o,...st,targets:[{x:T[0],z:T[1],r:q.size,h:2}]});if(b.targets[0].done)n++;}if(n<2)no(L.key,q.t,T,'hard to hit',n,'of 14');}
  if(q.k==='drive'){const d=Math.atan2(q.dir[0]-q.at[0],q.dir[1]-q.at[1]),b=S.run(w,q.at,{club:'dr',dir:d,p:1.05,pow:1});if(b.far<q.dist*.9)no(L.key,q.t,'drive only',b.far.toFixed(1));}}
 // the holes
 const row=w.holes.map(h=>{const out=[];for(const sk of [.5,.75,.95]){let n=0;for(let i=0;i<8;i++)n+=S.playHole(w,h,sk,R).n;out.push(n/8);}if(out[2]>h.par+2)no(L.key,h.name,'too long for the best',out[2]);if(out[2]>out[0]+.4)no(L.key,h.name,'better is worse',out);if(w.surf(...h.cup)!=='green')no(L.key,h.name,'cup not on the green');return `par ${h.par} ${Math.round(h.len*4)}yd [${out.map(v=>v.toFixed(1)).join(' ')}]`;});
 console.log(L.key.padEnd(10),row.join('  '),w.props.length+' props',Date.now()-t0+'ms');}
const lv=S.level(LANDS.flatMap(l=>[...l.quests.map(q=>q.xp),400]).reduce((a,b)=>a+b,0));console.log('everything done = level',lv.l);
console.log(bad?`${bad} PROBLEMS`:'GOLF STORY OK');process.exit(bad?1:0);
