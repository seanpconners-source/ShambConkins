// The chocolate belt: a quick pair of hands finishes all twelve shifts, slow hands get fired in the later ones.
import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),cache=new Map();
function load(id){if(cache.has(id))return cache.get(id).exports;const mod={exports:{}};cache.set(id,mod);runInNewContext(readFileSync(new URL(id,root),'utf8'),{exports:mod.exports,require:load,Math,console,Object,Array,Number,JSON,Infinity,NaN,Set,Map,String,Boolean},{filename:id});return mod.exports;}
const S=load('src/engines/lucy/sim.js');let ok=true;
for(let n=0;n<S.SHIFTS.length;n++){const go=(sk,wk)=>{let won=0,pat=0,secs=0,wr=0,hid=0;for(let g=0;g<8;g++){const w=S.make(n,{seed:g+1,workers:wk}),m=[{},{}];let i=0;while(!w.over&&i<60*240){i++;S.step(w,1/60);for(let p=0;p<wk;p++)S.bot(w,p,wk>1&&p?.5:sk,m[p],1/60);}won+=w.over?.won?1:0;pat+=w.patience;secs+=w.t;wr+=w.who[0].wrapped;hid+=w.who[0].hidden;}return [won,(pat/8).toFixed(1),(secs/8).toFixed(0),(wr/8).toFixed(0),(hid/8).toFixed(0)];};
 const a=go(1,1),b=go(.4,1),z=go(.1,1),c=go(.8,2);if(a[0]<6||c[0]<(n>10?0:6)||n<3&&b[0]<7)ok=false;console.log(`${a[0]<6||c[0]<(n>10?0:6)?'BAD':'ok '} ${String(n+1).padStart(2)} ${S.SHIFTS[n].name.padEnd(22)} quick ${a[0]}/8 (patience ${a[1]}, ${a[2]} s, wrapped ${a[3]}, hid ${a[4]}) · average ${b[0]}/8 (${b[1]}, hid ${b[4]}) · clumsy ${z[0]}/8 · two ${c[0]}/8 (${c[1]})`);}
console.log(ok?'LUCY OK':'LUCY FAILED');process.exit(ok?0:1);
