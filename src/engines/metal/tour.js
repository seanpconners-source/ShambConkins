const {play}=require('src/engines/metal/play.js');
async function tour(X){const {G,sv}=X,s=G.s;X.mates=[0,1,2].map(i=>{const id=G.randomChar(.17+.3*i);return {id,name:G.nameOf(id)};});let go=null;s.debug.level=(k,o={})=>{go?.({k,o});};s.debug.w=()=>X.play?.w;s.debug.X=X;
 for(;;){const {k,o}=await new Promise(r=>{go=r;});await X.prep(k);const V=X.view(k,true);const np=o.np||1;await play(X,{k,view:V,np,...o});}}
Object.assign(exports,{tour});
