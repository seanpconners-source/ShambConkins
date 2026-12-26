// The countryside (src/engines/mw/country.js): builds with stand-in geometry helpers and checks the towns sit outside the
// world halves (or in their known empty spots), not on water, in the right state, and that the whole thing stays light.
import {req} from './load.mjs';
const C=req('src/engines/mw/city.js'),CT=req('src/engines/mw/country.js'),B=req('src/engines/mw/boats.js'),{seededRandom}=req('src/utils.js');
let fail=0;const bad=m=>{fail++;console.log('FAIL',m);};
const T={},cnt=k=>T[k]||(T[k]={n:0});let tris=0;const add=(g,n)=>{g.n+=n;tris+=n;};
const x={bk:k=>cnt(k),Gp:cnt('plain'),Gs:cnt('sign'),quad:g=>add(g,2),tri:g=>add(g,1),boxP:g=>add(g,12),walls:(g,...a)=>{add(g,8);const o=a[a.length-1];if(o&&o.top)add(o.topG||g,2);},cyl:(g,cx,y,cz,r0,r1,h,n)=>add(g,n*3),sign:g=>add(g,2),rnd:seededRandom('cincy:dressr'),FACADE:{},C,I74:C.IND.PATHS[0]};
const t0=Date.now();const r=CT.dress(x),ms=Date.now()-t0;
if(r.towns<45)bad('only '+r.towns+' towns placed');if(r.farms<120)bad('only '+r.farms+' farmsteads');
if(tris>450000)bad('too heavy: '+tris+' triangles');if(ms>3000)bad('slow: '+ms+' ms');
const H=Object.values(CT.HALVES),inR=(q,px,pz)=>px>q.x0&&px<q.x1&&pz>q.z0&&pz<q.z1;
for(const [name,[tx,tz],,st] of CT.TOWNS){
 if(H.some(q=>inR(q,tx,tz))&&!CT.OBJ_GAPS.some(q=>inR(q,tx,tz)))bad(name+' stands inside a world half');
 if(B.waterY(tx,tz)!=null)bad(name+' is in the water');
 if(CT.stateOf(tx,tz)!==st)bad(name+' is in '+CT.stateOf(tx,tz)+', not '+st);}
// the lake reaches the Indiana dunes and the Michigan shore; Michigan City is on dry land beside it
if(B.waterY(-4300,-10300)==null)bad('Lake Michigan stops short of its east shore');
if(B.waterY(-4640,-9020)!=null)bad('Michigan City is under the lake');
// the map's places: the old ones keep their states
const P=req('src/engines/mw/places.js');for(const [px,pz,st] of [[36,-42,'OH'],[-4142,-2166,'IN'],[-7822,-10314,'IL'],[0,700,'KY'],[850,-2150,'OH'],[-3037,-8881,'IN'],[-3128,2595,'KY']])if(P.stateAt(px,pz)!==st)bad(`stateAt(${px},${pz}) = ${P.stateAt(px,pz)}, not ${st}`);
console.log(`countryside: ${r.towns} towns, ${r.farms} farmsteads, ${tris} triangles, ${ms} ms`);
if(fail){console.log(fail+' problem(s)');process.exit(1);}console.log('ok');
