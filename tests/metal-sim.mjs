// Louder Than Hell: a plain pilot (dodges what is close, sweeps, lets go) must finish every stage; everybody that is written in shows up.
import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,Set,Map,String,Boolean},{filename:id});return mod.exports;}
const S=load('src/engines/metal/sim.js'),{STAGES}=load('src/data/metalStages.js'),P=load('src/engines/metal/pilot.js');let ok=true;
for(const L of STAGES){let won=0,secs=0,hits=0,kills=0,lives=0,score=0,close=0;const N=6;for(let g=0;g<N;g++){const w=S.make(L,{seed:g*13+1,lives:3});let n=0;while(!w.over&&n<60*300){n++;S.step(w,P.pilot(w,.75),1/60);for(const e of w.ev)if(e[0]==='close')close++;}if(w.over?.won)won++;secs+=n/60;hits+=w.hits;kills+=w.kills/Math.max(1,w.spawned);lives+=w.p.lives;score+=w.score;if(!w.over)console.log('   stuck',L.k,w.boss?.st,w.boss?.hp);}
 console.log(`${won>=N-2?'ok ':'BAD'} ${L.name.padEnd(22)} ${won}/${N} finished, ${(secs/N).toFixed(0)} s, hit ${(hits/N).toFixed(1)} times, ${(kills/N*100).toFixed(0)}% shot down, ${(lives/N).toFixed(1)} lives left, ${Math.round(score/N)} points`);if(won<N-2)ok=false;}
console.log(ok?'METAL OK':'METAL FAILED');process.exit(ok?0:1);
