// One reader for everything a longer online game says to the other phone. A game with several matches in one sitting (act/rollback.js starts a
// reader of its own per match, and two readers would steal each other's mail) asks for one of these at the start and passes parts of it on:
//   const B=makeBus(s);  B.send(tag,value); await B.wait(tag) -> value (null = they left);  await B.ready(tag) = both phones got here
//   createDriver(B.match(n), {...})   n = the match's number, the same on both phones; stop it with B.done(n)
function makeBus(s){const net=s.online;if(!net)return null;const Q=new Map(),W=new Map(),M=new Map(),old=new Set(),B={me:net.me,gone:false};
 const match=n=>{if(!M.has(n))M.set(n,{q:[],w:null});return M.get(n);};
 void (async()=>{for(;;){const m=await net.next();if(!m||!s.alive){B.gone=true;for(const L of W.values())for(const r of L)r(null);W.clear();for(const e of M.values()){e.w?.(null);e.w=null;}return;}
  if(m.B!==undefined){const L=W.get(m.B);if(L?.length)L.shift()(m.v);else{if(!Q.has(m.B))Q.set(m.B,[]);Q.get(m.B).push(m.v);}}else if(m.n!==undefined&&!old.has(m.n)){const e=match(m.n);if(e.w){const r=e.w;e.w=null;r(m);}else e.q.push(m);}}})();
 B.send=(tag,v=1)=>{if(!B.gone)net.send({B:tag,v});};
 B.wait=tag=>{const q=Q.get(tag);if(q?.length)return Promise.resolve(q.shift());if(B.gone)return Promise.resolve(null);return new Promise(r=>{if(!W.has(tag))W.set(tag,[]);W.get(tag).push(r);});};
 B.ready=async tag=>{B.send('r:'+tag);await B.wait('r:'+tag);};
 // what createDriver calls `s`: only alive and online
 B.match=n=>({get alive(){return s.alive;},online:{me:net.me,send:m=>{if(!B.gone)net.send({...m,n});},next:()=>{const e=match(n);if(e.q.length)return Promise.resolve(e.q.shift());if(B.gone||old.has(n))return Promise.resolve(null);return new Promise(r=>{e.w=r;});}}});
 B.done=n=>{old.add(n);const e=M.get(n);if(e){e.w?.(null);e.w=null;e.q=[];}};return B;}
Object.assign(exports,{makeBus});
