// The pub story (src/data/paddysStory1-3.js) on paper: every line parses, everybody and every place exists, every flag that is read is
// set somewhere, everyone in the cast can be beaten, and 600 random playthroughs of all 29 episodes reach the end (no browser).
import {req} from './load.mjs';
const SC=req('src/engines/paddys/script.js'),C=req('src/data/paddysCast.js'),EP=[1,2,3].flatMap(n=>req(`src/data/paddysStory${n}.js`)['S'+n]);
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
const PLACES=['bar','street','attic','velvet','backroom','hall','tea','parlor','stage','shore','dinner','plane','court','prison'],GAMES=['pool8','pool9','darts','pong','flip','gauntlet'];
const set=new Set(['won','scratched','cash','buzz','rounds']),read=new Set(),probs=[];let lines=0,words=0;
const walk=(steps,ep)=>{for(const n of steps){if(n.k==='if')for(const [c,b] of n.arms){for(const t of c.split(/[|&]/)){const m=t.trim().match(/^!?(\w+)/);if(m&&m[1]!=='1')read.add(m[1]);}walk(b,ep);}
 else if(n.k==='say'){lines++;words+=n.text.split(' ').length;if(n.id!=='you'&&!C.who(n.id))probs.push(ep.id+' who is '+n.id);if(!['normal','win','sad','angry','think'].includes(n.mood))probs.push(ep.id+' mood '+n.mood);if(n.text.length>210)probs.push(`${ep.id} long line (${n.text.length}): ${n.text.slice(0,40)}`);}
 else if(n.k==='note'){lines++;words+=n.text.split(' ').length;if(n.text.length>250)probs.push(`${ep.id} long note (${n.text.length}): ${n.text.slice(0,40)}`);}
 else if(n.k==='place'){if(!PLACES.includes(n.at))probs.push(ep.id+' place '+n.at);for(const w of n.who)if(!C.who(w))probs.push(ep.id+' cast '+w);}
 else if(n.k==='match'){if(!GAMES.includes(n.game))probs.push(ep.id+' game '+n.game);for(const o of n.opp)if(!C.who(o))probs.push(ep.id+' opponent '+o);if(!n.opp.length||!(n.skill>0))probs.push(ep.id+' match without a rival or skill');}
 const fx=n.k==='set'?[n.fx]:n.k==='ask'?n.o.map(o=>o.fx):[];for(const f of fx)for(const t of f.split(',')){const k=t.trim().split(/[+=-]/)[0];if(k)set.add(k);}}};
const parsed=EP.map(ep=>{const st=SC.parse(ep.text);walk(st,ep);const flat=JSON.stringify(st);if((flat.match(/"k":"title"/g)||[]).length!==1)probs.push(ep.id+' needs exactly one title card');if(!/"k":"match"/.test(flat))probs.push(ep.id+' has no match');return st;});
check(!probs.length,'every line, place, person, mood and match'+(probs.length?': '+probs.join('; '):''));
const un=[...read].filter(f=>!set.has(f)&&!/^w\d+$/.test(f)&&!C.who(f));check(!un.length,'every flag that is read is set somewhere'+(un.length?': '+un:''));
check(C.CAST.every(c=>c.from||EP.some(e=>e.opp.includes(c.id))),'all '+C.CAST.length+' regulars can be beaten, in an episode or at the bar');
check(new Set(EP.map(e=>e.id)).size===EP.length&&EP.every(e=>e.title&&e.sub),EP.length+' episodes, '+lines+' lines, '+words+' words');
const ends={};for(let g=0;g<600;g++){const S=C.fresh(),p=g/600;for(let i=0;i<EP.length;i++){let match=0;await SC.run(parsed[i],S,{isWho:k=>!!C.who(k),place(){},say(){},note(){},title(){},fx(){},ask:(q,o)=>Math.floor(Math.random()*o.length),match(m){match++;const won=Math.random()<p;S.w[EP[i].id]=won?1:0;return {won,scratched:Math.random()<.5};}});if(match!==1)throw Error('episode '+EP[i].id+' played '+match+' matches');S.ep=i+1;}
 const V=C.validOne(JSON.parse(JSON.stringify(S)));if(JSON.stringify(V.f)!==JSON.stringify(S.f)||V.ep!==EP.length||JSON.stringify(V.r)!==JSON.stringify(S.r))throw Error('the save changed');const k=(S.f.keys?'keys':'not yet')+' / '+(S.f.father?'Cricket is all right':'Cricket is outside');ends[k]=(ends[k]||0)+1;}
check(Object.keys(ends).length===4,'600 playthroughs, all four endings: '+JSON.stringify(ends));
process.exit(bad?1:0);
