// The game shows' families (src/data/family.js): every name in the lists is a real character, everybody gets the right people first.
import {req} from './load.mjs';
const {familyOf,famName,FAMILY,LOOK,CREWS}=req('src/data/family.js'),ids=new Set(req('src/contentPolicy.js').ACTIVE_CATALOG.characters.map(c=>c.id));let bad=0;const check=(ok,m)=>{if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+m);};
const miss=[...new Set([...Object.entries(FAMILY).flatMap(([a,l])=>[a,...l.map(x=>x[0])]),...LOOK.flatMap(x=>x[1])])].filter(x=>!ids.has(x));check(!miss.length,'every family and look-alike id exists '+miss.join(' '));
const cm=[...new Set(CREWS.flatMap(x=>x[1]))].filter(x=>!ids.has(x));console.log('  not in the game (skipped):',cm.join(' '));
const f=(id,n=3)=>familyOf(id,n),has=(id,...w)=>{for(let k=0;k<20;k++)if(!f(id,4).some(x=>w.includes(x.id)))return false;return true;};
for(let k=0;k<20;k++){const s=f('sean');if(s[0].id!=='amber'||!s.slice(1).every(x=>['loki','chris-parent','angie-parent'].includes(x.id)))check(false,'Sean: '+JSON.stringify(s));}
check(f('amber').map(x=>x.id).sort().join()==='kc,mylo,sean','Amber: Sean, Mylo, KC');check(Array.from({length:20},()=>f('charlie').map(x=>x.id)).every(l=>l.includes('mac')&&l.includes('frank')),'Charlie: Mac and Frank');
check(Array.from({length:40},()=>f('bond-craig')).every(l=>l.every(x=>x.rel==='fellow 007'||x.id==='bond-q')),'a James Bond: other Bonds, or Q');check(f('wf-ron-burgundy').every(x=>x.rel==='look-alike'),'Ron Burgundy: other Will Ferrells');
const alone=[...ids].filter(id=>f(id).length<3),none=[...ids].filter(id=>!f(id).length);console.log('  fewer than 3 of their own:',alone.length,'· nobody:',none.join(' '));check([...ids].every(id=>{const l=f(id);return !l.some(x=>x.id===id)&&new Set(l.map(x=>x.id)).size===l.length;}),'nobody twice, nobody their own family');
{const twice=[...ids].filter(id=>{for(let k=0;k<6;k++){const l=[famName(id).name,...f(id,4).map(x=>famName(x.id,x.rel).name)];if(new Set(l).size<l.length)return true;}return false;});check(!twice.length,'no name twice in a family (one Mick Foley) '+twice.slice(0,12).join(' '));}
console.log(bad?'EXIT 1':'FAMILY OK');process.exit(bad?1:0);
