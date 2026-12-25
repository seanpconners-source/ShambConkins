// City game round 7 (Dec 25): airports, planes and riverboats, checked in Node (no browser).
// node tests/midwest-air.mjs  -> "ALL OK" or the failures
import {req} from './load.mjs';
const C=req('src/engines/mw/city.js'),K=req('src/engines/mw/cars.js'),AP=req('src/engines/mw/airports.js'),BT=req('src/engines/mw/boats.js');
req('src/engines/mw/flight.js');const W=req('src/engines/mw/world.js');W.bake=()=>({});// no GL here
const RB=req('src/engines/mw/riverboats.js');
let bad=0;const fail=m=>{console.log('FAIL',m);bad++;};
const city=C.makeCity();
// 1. nothing solid on a runway, every runway inside its airport, airport roads open
for(const ap of AP.LIST)for(const r of ap.runways){for(let k=0;k<=1;k+=.02){const x=r.a[0]+(r.b[0]-r.a[0])*k,z=r.a[1]+(r.b[1]-r.a[1])*k;
  if(!AP.inBox(ap,x,z,0))fail(`${ap.id} ${r.id} leaves its box at k ${k.toFixed(2)}`);
  for(const b of city.index.near(x,z,r.w/2))if(b.kind!=='river'&&x+r.w/2>b.x0&&x-r.w/2<b.x1&&z+r.w/2>b.z0&&z-r.w/2<b.z1){fail(`${ap.id} ${r.id}: ${b.kind} on the runway at k ${k.toFixed(2)}`);break;}}}
for(const s of city.segs){const a=city.nodes[s.a],b=city.nodes[s.b];if(!AP.airportAt(a.x,a.z)&&!AP.airportAt(b.x,b.z))continue;
 for(let k=.05;k<1;k+=.05){const x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;for(const q of city.index.near(x,z,1))if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&q.top>0){fail(`airport road ${s.name} blocked by ${q.kind}`);break;}}}
for(const [x,z] of [[-72,790],[-160,940],[-470,960],[-780,1000],[-1000,1300]])for(const q of city.index.near(x,z,1))if(q.kind==='edge'&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)fail(`the way to CVG is walled off at ${x},${z}`);
if(Math.abs(C.heightAt(-1000,1300)-46)>.5)fail('CVG should stand on its 46 m plateau');
{const I=req('src/engines/mw/interiors.js');for(const id of Object.keys(I.ROOMS)){const r=I.ROOMS[id];if(r.x0==null)continue;const cx=r.x0+(r.W||10)/2,cz=(r.z0||0)+(r.D||10)/2;for(const b of city.index.near(cx,cz,1))if(b.kind==='edge'&&cx>b.x0&&cx<b.x1&&cz>b.z0&&cz<b.z1)fail(`room ${id} stands inside an edge wall (Lunken's field must not fill the interiors block)`);}}
// 2. planes: a Cessna and a 737 take off from real runways and climb
const yawOf=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
function takeoff(kind,ap,rid,vr){const A=AP.LIST.find(q=>q.id===ap),r=A.runways.find(q=>q.id.startsWith(rid));const c=K.makeCar(kind,r.a[0],r.a[1],yawOf(r.a,r.b));c.y=C.heightAt(r.a[0],r.a[1]);let liftAt=null;
 for(let i=0;i<60*40;i++){K.stepCar(c,1/60,{thr:1,steer:0,pitch:c.as>vr?.3:0},city);K.collideWorld(c,city);if(c.air&&liftAt==null)liftAt=Math.hypot(c.x-r.a[0],c.z-r.a[1]);if(c.crashed)break;}
 if(c.crashed)fail(`${kind} crashed on takeoff`);else if(liftAt==null)fail(`${kind} never left the ground`);else if(liftAt>r.len)fail(`${kind} lifted off past the runway end (${liftAt|0} of ${r.len|0} m)`);else if((c.agl||0)<60)fail(`${kind} didn't climb (${(c.agl||0)|0} m)`);
 console.log(`${kind}: lift-off after ${liftAt|0} m of ${r.len|0}, ${(c.agl||0)|0} m up after 40 s`);}
takeoff('cessna','luk','3R',25);takeoff('jet','cvg','18C',64);
// 3. riverboats: down the ramp, aboard for $25, the whole loop on water, off at the landing; tows clear of the cruise
{const peds=[],said=[],ST={mode:'foot',money:100},p={x:490,z:613.5,yaw:Math.PI,speed:2,y:0};
 const river=RB.makeRiver({R:{draw(){}},glow:null,ST,say:t=>said.push(t),cash:d=>{ST.money+=d;},SFX:{},player:()=>p,atlasAt:()=>[0,0,1,1],spawnPed:(x,z)=>{const q={x,z,y:0,rig:{play(){}}};peds.push(q);return q;},peds:()=>peds,traffic:()=>({cars:[]}),inside:()=>null,rand:()=>.3});
 let t=0;const step=s=>{for(let i=0;i<s*30;i++){t+=1/30;river.step(1/30,t);}};step(.5);
 if(river.state().deck!=='landing')fail('walking onto the ramp should put you on the landing');
 for(let k=0;k<200&&river.state().deck==='landing';k++){const [nx,nz]=river.clamp(p.x+(496-p.x)*.1,p.z-.15);p.x=nx;p.z=nz;step(1/30);}
 if(river.state().deck!=='belle')fail('stepping through the gangway should board the Belle');if(ST.money!==75)fail('the cruise should cost $25');
 const b=river.boat('belle');let dry=0;while(b.state==='dock')step(1);const said0=said.length;
 while(b.state==='cruise'){step(1);for(const k of [-.45,0,.45])if(BT.waterY(b.x+Math.sin(b.yaw)*b.S.L*k,b.z+Math.cos(b.yaw)*b.S.L*k)==null)dry++;const [px,pz]=river.clamp(p.x,p.z);p.x=px;p.z=pz;if(river.state().deck!=='belle'){fail('fell off the boat during the cruise');break;}}
 if(dry)fail(`the Belle ran aground ${dry} times`);if(said.length-said0<6)fail('the captain should talk on the way');
 const [ox,oz]=river.clamp(p.x-Math.cos(b.yaw)*3,p.z+Math.sin(b.yaw)*3);let off=false;for(let k=0;k<20&&!off;k++){const s=river.state();if(s.deck==='landing'){off=true;break;}const [nx,nz]=river.clamp(...(()=>{const [lx,lz]=[-9,-8];const c=Math.cos(b.yaw),sn=Math.sin(b.yaw);return [b.x+lx*c+lz*sn,b.z-lx*sn+lz*c];})());p.x=nx;p.z=nz;}
 if(!off)fail('stepping off at the landing should put you back on it');
 let minGap=1e9;for(let i=0;i<900;i++){step(1);const s=river.state();for(const T of s.tows)for(const q of s.boats)if(Math.abs(q.x-T[1])<150)minGap=Math.min(minGap,Math.abs(q.z-(T[0]>0?505:445)));}
 if(minGap<19)fail(`a riverboat came within ${minGap|0} m of a tow's lane`);
 console.log(`riverboats: loop ${b.path.len|0} m, ${said.length-said0} captain lines, closest tow lane ${minGap|0} m`);}
console.log(bad?`${bad} FAILED`:'ALL OK');process.exit(bad?1:0);
