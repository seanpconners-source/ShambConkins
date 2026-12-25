"use strict";
// City game: the East End along the Ohio (Dec 24, owner: "add my childhood home... Coney island was near there. Add that
// too in its entirety too"). Real places in their real order going east from downtown, condensed like the rest of the
// map (about a third of the real distances): Riverside Dr along the river past Sawyer Point and the Purple People Bridge
// (the old L&N bridge, walkers only) under the bluffs of Mt Adams / Columbia Parkway, Columbia-Tusculum's painted ladies
// (Eastern Ave), Lunken Airport's field (Kellogg Ave starts at Wilmer Ave), the Little Miami River, then on the flats
// between Kellogg and the river: Coney Island (classic: Sunlite Pool, Moonlite Gardens, Lake Como, the midway rides),
// Riverbend Music Center and Belterra Park (the old River Downs racetrack + its gaming hall). Above Kellogg the bluff
// climbs (mw/terrain.js) to the plateau where Sutton Rd, Kentucky View Dr, Gwendolyn Dr and Four Mile Rd run: the
// owner's childhood home stands on the corner of Gwendolyn and Kentucky View (a two-storey brick colonial with a white
// portico, three dormers, a side chimney, a one-storey wing, a circle drive with a lantern post, woods behind; laid out
// from the owner's photos and aerial, which are NOT in the repo). Name only: "Childhood Home" (no house number, no ZIP).
// Past the Little Miami the river bends south (the river's north bank is z 680 there), which leaves the flats for Coney.
const TR=require("src/engines/mw/terrain.js");
const ZK=336;// Riverside Dr / Eastern Ave / Kellogg Ave run at the water's edge like Mehring Way downtown
const X={broadway:288,ppb:384,delta:1460,kemper:1580,tusculum:1700,stanley:1820,wilmer:1880,lmW:3460,lmE:3530,coney:3600,riverbend:4060,sutton:4240,gwen:4480,gwenEnd:4600,four:4720,end:4800};
const Z={strafer:172,golden:250,wilmerEnd:262,lunkN:-238,kyview:-200,gwenN:-420,suttonN:-320,coneyLot:404};
const NS=[['Delta Ave',X.delta,Z.strafer,ZK],['Kemper Ln',X.kemper,Z.strafer,ZK],['Tusculum Ave',X.tusculum,Z.strafer,ZK],['Stanley Ave',X.stanley,Z.strafer,ZK],
 ['Wilmer Ave',X.wilmer,Z.lunkN,ZK],['Coney Island Dr',X.coney,ZK,Z.coneyLot],['Riverbend Dr',X.riverbend,ZK,Z.coneyLot],
 ['Sutton Rd',X.sutton,Z.suttonN,ZK],['Gwendolyn Dr',X.gwen,Z.gwenN,Z.kyview],['Four Mile Rd',X.four,Z.kyview,ZK],['',X.gwenEnd,Z.gwenN,Z.gwenN],['',X.end,ZK,ZK]];
const EW=[['Riverside Dr',ZK,X.broadway,X.delta],['Eastern Ave',ZK,X.delta,X.wilmer],['Kellogg Ave',ZK,X.wilmer,X.end],
 ['Golden Ave',Z.golden,X.delta,X.stanley],['Strafer St',Z.strafer,X.delta,X.stanley],['',Z.lunkN,X.wilmer,X.wilmer],['',Z.coneyLot,X.coney,X.coney],['',Z.coneyLot,X.riverbend,X.riverbend],
 ['Kentucky View Dr',Z.kyview,X.sutton,X.four],['Gwendolyn Dr',Z.gwenN,X.gwen,X.gwenEnd],['',Z.suttonN,X.sutton,X.sutton]];
const BOX={x0:1090,x1:4860,z0:-560,z1:700};// zone 'c' (city.js zoneOf): drawn with Cincinnati
const inside=(x,z)=>x>=BOX.x0&&x<=BOX.x1&&z>=BOX.z0&&z<=BOX.z1;
const REGIONS=[{...BOX,name:'East End'}];
const onRoad=(x,z,m)=>NS.some(([,sx,z0,z1])=>Math.abs(x-sx)<m&&z>z0-m&&z<z1+m)||EW.some(([,sz,x0,x1])=>Math.abs(z-sz)<m&&x>x0-m&&x<x1+m);
// ---- the water: the Ohio bends south past the Little Miami; the Little Miami comes down from the north; the Purple People
// Bridge (walkers) crosses to Newport at x 384, Kellogg crosses the Little Miami on a low bridge
const LM={x0:X.lmW,x1:X.lmE,z0:-760,z1:690};
const PPB={x:X.ppb,w:8,z0:346,z1:612,top:9};
const bankN=x=>x<X.lmW?352:680,bankS=x=>x<X.lmW-20?604:x<X.lmE+40?604+(940-604)*Math.min(1,Math.max(0,(x-(X.lmW-20))/90)):940;
const onPPB=(x,z)=>Math.abs(x-PPB.x)<PPB.w/2+1&&z>PPB.z0-2&&z<PPB.z1+2;
const onLMBridge=(x,z)=>x>LM.x0-2&&x<LM.x1+2&&Math.abs(z-ZK)<9;
function inWater(x,z){if(x<1300&&!(x>=X.lmW))return false;
 if(x>=LM.x0&&x<=LM.x1&&z>LM.z0&&z<LM.z1)return !onLMBridge(x,z);
 return z>bankN(x)&&z<bankS(x)+400&&x<=BOX.x1+400;}
// the dry flats where the old river line ran (city.js: its z 352-604 water test skips these)
const dryBank=(x,z)=>x>LM.x1&&z>346&&z<680;
// the Purple People Bridge deck: a gentle hump over the water
function poolDepth(x,z){const S=SUNLITE;if(x<S.x0||x>S.x1||z<S.z0||z>S.z1)return 0;const e=Math.min(x-S.x0,S.x1-x,z-S.z0,S.z1-z);return -Math.min(S.depth,.2+e*.12)*(z>S.z1-14?.45:1);}
function deckAt(x,z){if(!onPPB(x,z)||Math.abs(x-PPB.x)>PPB.w/2+.4)return 0;const k=(z-PPB.z0)/(PPB.z1-PPB.z0);return k>0&&k<1?PPB.top*Math.sin(Math.PI*k):0;}
// ---- places (for the place line, the radar's names, discoveries)
const COASTER=null;void COASTER;
const SUNLITE={x0:3565,x1:3687,z0:482,z1:543,depth:1.3};// the world's biggest recirculating pool (401 x 200 ft)
const COMO={x0:3570,x1:3690,z0:586,z1:664};// Lake Como (the pedal boats)
const CONEY={x0:3540,x1:3940,z0:440,z1:672,gate:{x0:3640,x1:3700,z:440}};
const RIVERBEND={x0:3960,x1:4160,z0:352,z1:672,stage:{x0:4020,x1:4100,z0:620,z1:648},pav:{x0:3995,x1:4125,z0:548,z1:618},lawn:{x0:3985,x1:4135,z0:446,z1:548}};
const TRACK={cx:4500,cz:528,r:72,half:120,w:18};// Belterra Park's oval (a 5/8-mile dirt track here; the real one is a mile)
const BELTERRA={x0:4170,x1:4780,z0:352,z1:672,stand:{x0:4370,x1:4630,z0:404,z1:436},hall:{x0:4180,x1:4300,z0:362,z1:432}};
const LUNKEN={x0:1900,x1:3440,z0:-262,z1:300,terminal:{x0:1910,x1:1990,z0:258,z1:296}};
const HOME={x0:4370,x1:4472,z0:-338,z1:-207,main:{x0:4428,x1:4440,z0:-291,z1:-273},wing:{x0:4430,x1:4439,z0:-273,z1:-263},ell:{x0:4420,x1:4428,z0:-281,z1:-273},
 shed:{x0:4405,x1:4412,z0:-283,z1:-276},circle:{x:4458,z:-278,rx:8.5,rz:12.5},door:{x:4442,z:-282}};
const AREAS=[['Little Miami River',X.lmW-6,-760,X.lmE+6,690],['Sawyer Point',288,200,1090,346],['Columbia-Tusculum',1400,150,1890,346],['Lunken Airport',1890,-260,3450,346],['Coney Island',3540,346,3950,690],['Riverbend Music Center',3950,346,4165,690],
 ['Belterra Park',4165,346,4800,690],['Childhood Home',HOME.x0,HOME.z0,HOME.x1,HOME.z1],['Kentucky View Dr',4200,-460,4800,-120],['California',3530,-120,4860,346],['the East End',1090,-560,4860,700]];
function placeName(x,z){if(!(inside(x,z)||x>=288&&x<=1100&&z>=196&&z<=346))return null;const a=AREAS.find(([,x0,z0,x1,z1])=>x>=x0&&x<x1&&z>=z0&&z<z1);if(!a)return null;
 if(a[0]==='the East End')return 'East End · Cincinnati';return a[0]==='Childhood Home'?'Childhood Home · Kentucky View':a[0]+' · '+(a[0]==='Sawyer Point'?'Riverside Dr':a[0]==='Little Miami River'?'Kellogg Ave':a[0]==='California'||a[0]==='Kentucky View Dr'?'Anderson Twp':'East End');}
// where a point is, for the East End's open ground (city.js surfaceAt asks this after its cells): null = not ours
function surfaceAt(x,z){if(onPPB(x,z))return 'walk';if(!(inside(x,z)||x>=288&&x<=1100&&z>=160&&z<=346))return null;if(inWater(x,z))return 'water';if(onPPB(x,z))return 'walk';
 if(onRoad(x,z,6.6))return 'road'; if(x>=COMO.x0&&x<=COMO.x1&&z>=COMO.z0&&z<=COMO.z1)return 'water';
 if(inTrack(x,z))return 'lot';return lawnAt(x,z)?'park':'lot';}
const lawnAt=(x,z)=>z<250&&x>X.lmE||x>=HOME.x0&&x<=HOME.x1&&z>=HOME.z0&&z<=HOME.z1||x>288&&x<700&&z>200&&z<328||x>RIVERBEND.lawn.x0&&x<RIVERBEND.lawn.x1&&z>RIVERBEND.lawn.z0&&z<RIVERBEND.lawn.z1;
function trackS(x,z){// signed distance from the oval's centre line (along it: + outside)
 const dx=Math.max(0,Math.abs(x-TRACK.cx)-TRACK.half);return Math.hypot(dx,z-TRACK.cz)-TRACK.r;}
const inTrack=(x,z)=>Math.abs(trackS(x,z))<TRACK.w/2;
// a point on the oval at distance s along it (counter-clockwise seen from above = horses run with the rail on their left)
const TRACK_L=4*TRACK.half+2*Math.PI*TRACK.r;
function trackAt(s,off=0){const H=TRACK.half,r=TRACK.r+off,L1=2*H,A=Math.PI*TRACK.r;s=((s%TRACK_L)+TRACK_L)%TRACK_L;
 // start: the home stretch in front of the grandstand (north side, z = cz - r), running east to west
 if(s<L1)return [TRACK.cx+H-s,TRACK.cz-r,-Math.PI/2];s-=L1;
 if(s<A){const a=s/TRACK.r;return [TRACK.cx-H-Math.sin(a)*r,TRACK.cz-Math.cos(a)*r,-Math.PI/2-a];}s-=A;
 if(s<L1)return [TRACK.cx-H+s,TRACK.cz+r,Math.PI/2];s-=L1;
 const a=s/TRACK.r;return [TRACK.cx+H+Math.sin(a)*r,TRACK.cz+Math.cos(a)*r,Math.PI/2-a];}
// ---- the races: one every 3 game minutes = 150 s of real time, all drawn from the clock (both phones / any moment agree)
const RACE={period:150,post:40,run:62,horses:8,dist:TRACK_L};
const HORSES=['Queen City Flash','Porkopolis','Ohio Valley Gal','Skyline Way','Mt. Adams Mist','River Downs Rose','Kellogg Express','Goetta Gold','Bengal Pride','Little Miami','Sawyer Spirit','Moonlite Dancer',
 'Riverbend Rocker','Lunken Flyer','Coney Kid','Paddlewheel'];
const SILKS=[[200,30,40],[30,80,180],[240,200,40],[30,140,70],[230,120,30],[140,50,160],[240,240,240],[30,30,30]];
function rng(n){let s=(n*2654435761)>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function raceCard(n){const R=rng(n+777),names=[...HORSES];for(let i=names.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[names[i],names[j]]=[names[j],names[i]];}
 const field=names.slice(0,RACE.horses).map((name,i)=>({i,name,silk:SILKS[i],q:.7+R()*.6}));const tot=field.reduce((t,h)=>t+h.q,0);
 // the order they finish: weighted by quality (a long shot can win); the odds come from quality, not from the result
 const left=[...field],order=[];while(left.length){let r=R()*left.reduce((t,h)=>t+h.q*h.q,0);let k=0;for(;k<left.length-1;k++){r-=left[k].q*left[k].q;if(r<=0)break;}order.push(left.splice(k,1)[0].i);}
 for(const h of field){const p=h.q/tot;h.odds=Math.max(1.2,Math.round((1/p-1)*.82*2)/2);}
 const fin=[];order.forEach((hi,place)=>{fin[hi]=RACE.run-5+place*.55+R()*.35;});return {n,field,order,fin};}
function raceState(T){const n=Math.floor(T/RACE.period),t=T-n*RACE.period;return {n,t,phase:t<RACE.post?'post':t<RACE.post+RACE.run+4?'race':'done'};}
// where horse i is at race time t (from the gate); smooth: a common pace with each horse's gap growing to its finish time
function horseAt(card,i,tr){const f=card.fin[i],k=Math.max(0,Math.min(1,tr/f)),ease=k<.08?k*k/.16:k-.04;const s=Math.min(RACE.dist,RACE.dist*Math.max(0,ease)/(1-.04));
 const lane=(i-3.5)*1.6+Math.sin(tr*.7+i)*.4;return {s,lane,done:tr>=f,sp:k<1?RACE.dist/f:0};}
// ---- blocks (city.js buildBlocks: town 'east')
function cells(){const out=[],xs=[X.delta,X.kemper,X.tusculum,X.stanley],zs=[Z.strafer,Z.golden,ZK];
 for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++)out.push({x0:xs[i],x1:xs[i+1],z0:zs[j],z1:zs[j+1],town:'east',ctus:true});
 // Sawyer Point: the riverfront park between the river road and the bluff (paths, the Serpentine Wall steps, lawns)
 const park={x0:294,x1:1090,z0:206,z1:330,town:'east',sawyer:true};
 // the north side of Kellogg: Lunken's front (the terminal + its lot), California's strip, past Sutton the strip to Four Mile
 const strip=[{x0:X.wilmer+6,x1:2140,z0:250,z1:330,town:'east',lunkenFront:true},{x0:X.lmE+8,x1:X.sutton-6,z0:252,z1:330,town:'east',cal:true},{x0:X.sutton+6,x1:X.four-6,z0:252,z1:330,town:'east',cal:true}];
 for(const c of [park,...strip]){const walk={x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1},lot={...walk,z1:c.z1-4.5};Object.assign(c,{walk,lot,cx:(c.x0+c.x1)/2,cz:(c.z0+c.z1)/2,keep:true});out.push(c);}
 return out;}
const PAINT=['painted1','painted2','painted3','painted4'];
function fill(c,{blds,lots,parks,R}){const L=c.lot;
 if(c.sawyer){c.lm='park';blds.push({x0:336,x1:418,z0:L.z0+40,z1:L.z1-6,h:22,style:'concrete',lm:'heritage'});parks.push({...L,x0:424,kind:'sawyer'});return true;}
 if(c.ctus){// Columbia-Tusculum: the painted ladies, 2.5-storey frame Victorians facing the side streets, porches, big gables
  for(const side of [0,1]){let z=L.z0+1;while(z<L.z1-6){const w=Math.min(L.z1-z,8+R()*3),x0=side?L.x1-15:L.x0+1,x1=side?L.x1-1:L.x0+15;
    blds.push({x0,x1,z0:z,z1:z+w-1.4,h:7.4+R()*1.6,style:PAINT[Math.floor(R()*PAINT.length)],roof:'gable',roofCol:[70+R()*30|0,56+R()*20|0,54,255],front:side?'e':'w',porch:true,lady:true});z+=w;}}
  if(R()<.5)lots.push({x0:L.x0+17,x1:L.x1-17,z0:L.z0+4,z1:L.z1-4,cars:true});return true;}
 if(c.lunkenFront){lots.push({x0:L.x0+92,x1:L.x1-2,z0:L.z0+2,z1:L.z1-2,cars:true});return true;}// the terminal itself: build()
 if(c.cal){// California / the strip along Kellogg: small houses, a few shops, a gas station, the odd boat dealer
  let x=L.x0+3;while(x<L.x1-14){const w=10+R()*6,shop=R()<.35;blds.push({x0:x,x1:Math.min(L.x1-2,x+w),z0:L.z1-(shop?14:11)-6,z1:L.z1-6,h:shop?5+R()*2:5.5+R()*2.5,style:shop?pick(R,['brickTan','concrete','ky']):pick(R,['house','bluesiding','ky']),
   roof:shop?undefined:'hip',shop,row:true});x+=w+(shop?4:9)+R()*7;}return true;}
 return false;}
function pick(R,a){return a[Math.floor(R()*a.length)];}
// ---- the big places + the hill houses (city.js buildBlocks calls this once)
function build({blds,lots}){const R=rng(4242);
 // Lunken's art deco terminal (1937) by the field, the old hangars along the apron
 const t=LUNKEN.terminal;blds.push({...t,h:9,style:'utstone',lm:'lunken'});blds.push({x0:t.x0+28,x1:t.x0+52,z0:t.z0-8,z1:t.z0+4,h:15,style:'utstone',lm:'lunken-tower'});
 for(let k=0;k<5;k++){const x0=2030+k*58;blds.push({x0,x1:x0+44,z0:150,z1:186,h:10,style:'warehouse',roof:'barrel',lm:'hangar'});}
 // Coney Island: Moonlite Gardens (the open-air ballroom pavilion), the pool house, the midway booths
 blds.push({x0:3708,x1:3712,z0:452,z1:502,h:6,style:'whitewall',lm:'moonlite-back'});
 blds.push({x0:3566,x1:3640,z0:448,z1:470,h:5,style:'whitewall',lm:'sunlite-house'});
 // Riverbend: the box office by the lot
 blds.push({x0:4040,x1:4080,z0:432,z1:442,h:4,style:'concrete',lm:'rb-box'});
 // Belterra Park: the gaming hall by Kellogg, the grandstand facing the track
 const hall=BELTERRA.hall;blds.push({...hall,h:11,style:'glass',lm:'belterra'});
 blds.push({...BELTERRA.stand,h:14,style:'concrete',lm:'grandstand'});
 // the hill houses: along Sutton, Kentucky View, Gwendolyn and Four Mile (set back with front lawns, driveways)
 const homes=[];const keepOut=(x0,z0,x1,z1)=>x1>HOME.x0-6&&x0<HOME.x1+6&&z1>HOME.z0-6&&z0<HOME.z1+6;
 // (Dec 25) the real kinds of house those streets have, a lot every ~27 m: brick ranches most of all, two-storey colonials,
 // split-levels, a Cape Cod now and then; drawn by mw/fill.js home() (own:true = not the generic box), solid like any building
 const KIND=[['ranch',19,10.5,4.6],['ranch',20,11,4.6],['colonial',17,9.6,8.6],['split',18,10,7.4],['cape',12,9,6.6]];
 const row=(alongX,c0,c1,line,side)=>{for(let u=c0+12;u<c1-12;u+=25+R()*6){if(R()<.08)continue;const [kind,w0,d0,h]=pick(R,KIND),w=w0+R()*2,d=d0+R()*1.2,set=13+R()*6;
  let b=alongX?{x0:u,x1:u+w,z0:side>0?line+set:line-set-d,z1:side>0?line+set+d:line-set}:{z0:u,z1:u+w,x0:side>0?line+set:line-set-d,x1:side>0?line+set+d:line-set};
  if(keepOut(b.x0,b.z0,b.x1,b.z1)||onRoad((b.x0+b.x1)/2,(b.z0+b.z1)/2,13)||blds.some(o=>o.hill&&b.x1>o.x0-4&&b.x0<o.x1+4&&b.z1>o.z0-4&&b.z0<o.z1+4)){u-=10;continue;}
  b={...b,h,kind,gside:R()<.5?-1:1,style:pick(R,['cbrick','brickTan','brick','cbrick','house','cbrick2','siding','brickTan']),roofCol:pick(R,[[72,70,68,255],[58,56,54,255],[96,84,72,255],[64,70,78,255],[110,96,84,255]]),hill:true,row:true,own:true,noShop:true,
   face:alongX?(side>0?'n':'s'):(side>0?'w':'e')};blds.push(b);homes.push(b);u+=w-16;}};
 row(false,Z.suttonN,240,X.sutton,1);row(false,Z.suttonN,240,X.sutton,-1);
 row(true,X.sutton,X.four,Z.kyview,-1);row(true,X.sutton,X.four,Z.kyview,1);
 row(false,Z.gwenN,Z.kyview,X.gwen,1);row(false,Z.gwenN+30,Z.kyview,X.gwen,-1);
 row(true,X.gwen,X.gwenEnd,Z.gwenN,-1);row(false,Z.kyview,240,X.four,-1);row(false,Z.kyview,240,X.four,1);
 // the childhood home (owner's photos): salmon-tan brick, two storeys, a lighter one-storey wing at the north end, the
 // back ell (an L from above), a small square outbuilding to the west
 blds.push({...HOME.main,h:7.4,style:'cbrick',roof:'colonial',lm:'childhome',noShop:true});
 blds.push({...HOME.ell,h:6.6,style:'cbrick',roof:'gable',roofCol:[58,58,62,255],lm:'childhome-ell'});
 blds.push({...HOME.wing,h:3.8,style:'cbrick2',roof:'hip',roofCol:[58,58,62,255],lm:'childhome-wing'});
 blds.push({...HOME.shed,h:3.2,style:'cbrick2',roof:'hip',roofCol:[58,58,62,255],lm:'childhome-shed'});
 void lots;return homes;}
// ---- what you bump into
function solids(){const box=[],F=(x0,z0,x1,z1,top,kind='bldg')=>box.push({x0,x1,z0,z1,top,kind});const fence=(x0,z0,x1,z1,top=1.2)=>F(x0,z0,x1,z1,top,'fence');
 // the water (like the river downtown: a box you can't walk or drive into; a car that lands in it sinks): the Little
 // Miami (a gap for Kellogg's bridge), the bent Ohio past it, Lake Como. city.js keeps the old river box west of the
 // Little Miami, with a gap for the Purple People Bridge.
 F(LM.x0,LM.z0,LM.x1,ZK-9,-1,'river');F(LM.x0,ZK+9,LM.x1,692,-1,'river');F(LM.x0,674,BOX.x1+60,962,-1,'river');
 F(COMO.x0,COMO.z0,COMO.x1,COMO.z1,-1,'river');
 // the bridges' rails
 fence(PPB.x-PPB.w/2-.4,PPB.z0,PPB.x-PPB.w/2,PPB.z1);fence(PPB.x+PPB.w/2,PPB.z0,PPB.x+PPB.w/2+.4,PPB.z1);
 fence(LM.x0-2,ZK-9.4,LM.x1+2,ZK-9);fence(LM.x0-2,ZK+9,LM.x1+2,ZK+9.4);
 // bollards: no cars on the walkers' bridge
 for(const z of [PPB.z0+2,PPB.z1-2])for(let k=-1;k<=1;k++)box.push({x0:PPB.x+k*2.6-.25,x1:PPB.x+k*2.6+.25,z0:z-.25,z1:z+.25,top:1,kind:'post'});
 // closed edges: the bluffs above the river road (Mt Adams / Columbia Pkwy, behind Columbia-Tusculum), Lunken's fence,
 // the end of the map past Four Mile, the woods north of the plateau
 F(330,-900,700,200,40,'edge');F(700,-900,X.delta-6,318,40,'edge');F(X.delta-6,-900,X.stanley+30,Z.strafer-6,40,'edge');F(X.stanley+30,-900,X.wilmer-6,318,40,'edge');
 // Lunken: the fence along Kellogg, the field behind it closed off round the block where the game keeps its indoor
 // rooms (mw/interiors.js, x 2000-3060 z 0-110: no solids may overlap it)
 fence(X.wilmer+6,248,LUNKEN.x1,250,2.4);F(X.wilmer-6,-900,LUNKEN.x1,-262,30,'edge');F(1985,-40,3200,-38,5,'edge');F(1985,138,3200,140,5,'edge');F(1985,-40,1987,140,5,'edge');F(3198,-40,3200,140,5,'edge');/* the field is open (planes: mw/airports.js); a ring wall keeps you out of the interiors block x 1985..3200 z -40..140 (the rooms stand inside it: never fill it), low enough to fly over */
 F(LUNKEN.x1,-900,LM.x0-6,318,30,'edge');
 F(X.lmE+6,-900,X.sutton-26,240,40,'edge');F(BOX.x1-40,-900,BOX.x1+60,674,60,'edge');F(X.lmE+6,-900,BOX.x1,-520,60,'edge');
 // Coney Island's fence (the gate gap), Lake Como's rail, Sunlite's deck rail, the track's rails, Riverbend's stage
 const C=CONEY;fence(C.x0,C.z0,C.gate.x0,C.z0+.4);fence(C.gate.x1,C.z0,C.x1,C.z0+.4);fence(C.x0,C.z0,C.x0+.4,C.z1);fence(C.x1-.4,C.z0,C.x1,C.z1);
 const L=COMO;fence(L.x0-1,L.z0-1,L.x1+1,L.z0-.6,.9);fence(L.x0-1,L.z0-1,L.x0-.6,L.z1,.9);fence(L.x1+.6,L.z0-1,L.x1+1,L.z1,.9);
 const S=RIVERBEND.stage;F(S.x0,S.z0,S.x1,S.z1,1.4,'bldg');
 // Brew Ha Ha's stage, tent counters, food trucks, porta-johns (the fence stays walk-through: it's a scrim)
 for(const [a,b,c,d] of require("src/engines/mw/brewHaHa.js").solids())F(a,b,c,d,1.6,'bldg');
 // the racetrack's inner + outer rails: posts every few metres (you can walk/drive through the gaps by the gate only)
 for(let s=0;s<TRACK_L;s+=6){for(const off of [-TRACK.w/2-.6,TRACK.w/2+.6]){const [x,z]=trackAt(s,off);if(off>0&&s>40&&s<110)continue;/* the gap to the paddock by the grandstand */box.push({x0:x-.2,x1:x+.2,z0:z-.2,z1:z+.2,top:1.1,kind:'post'});}}
 // the childhood home's lamp post, the big tree
 box.push({x0:4465.8,x1:4466.4,z0:-278.3,z1:-277.7,top:3,kind:'post'});
 return {box,circ:[{x:4462,z:-251,r:.8,kind:'tree'}]};}
// ---- rides you can take (midwest.js startRide): the Giant Wheel, the pedal boats on Lake Como, Sunlite's slide
const WHEEL={x:3880,z:560,y:16,r:14,cars:16};
const RIDES=[{id:'coney-wheel',name:'The Giant Wheel',kind:'wheel',at:[3880,576],cost:4},{id:'coney-boats',name:'Pedal Boats',kind:'boats',at:[3630,580],cost:3},
 {id:'coney-carousel',name:'The Carousel',kind:'carousel',at:[3760,578],cost:2}];
// crowds (midwest.js keepPeds: people walk loops round these boxes inside the parks)
const RINGS=[{x0:3712,x1:3930,z0:540,z1:600},{x0:3570,x1:3690,z0:470,z1:556},{x0:3700,x1:3770,z0:450,z1:506},{x0:3992,x1:4130,z0:452,z1:540},{x0:4380,x1:4620,z0:438,z1:446},{x0:3712,x1:3930,z0:508,z1:530}];
const inParks=(x,z)=>x>CONEY.x0&&x<BELTERRA.x1&&z>CONEY.z0-6&&z<680;
const LABELS=[...require("src/engines/mw/brewHaHa.js").LABELS,['ee:coney','CONEY ISLAND','#b01e24','#fff6d0'],['ee:sunlite','SUNLITE POOL','#0b5f8a','#ffffff'],['ee:moonlite','MOONLITE GARDENS','#20163a','#f2dfb6'],['ee:como','LAKE COMO · PEDAL BOATS','#1a4a6a','#ffffff'],
 ['ee:riverbend','RIVERBEND MUSIC CENTER','#101010','#ffffff'],['ee:belterra','BELTERRA PARK','#0a2a4a','#e8c878'],['ee:lunken','LUNKEN AIRPORT','#2a2a2a','#e8e0c8'],['ee:ppb','PURPLE PEOPLE BRIDGE','#4a1a6a','#ffffff'],
 ['ee:sawyer','SAWYER POINT','#1d4a2a','#ffffff'],['ee:wheel','GIANT WHEEL','#b01e24','#ffffff'],['ee:carousel','CAROUSEL','#7a1f6a','#ffe9a8'],['ee:tote','TOTE BOARD','#101010','#f2c21d'],['ee:ctus','COLUMBIA-TUSCULUM · EST. 1788','#1c3e7a','#ffffff'],
 ['ee:california','CALIFORNIA','#1c3e7a','#ffffff'],['ee:anderson','ANDERSON TOWNSHIP','#1c3e7a','#ffffff'],['ee:scrambler','SCRAMBLER','#1a3a8a','#ffd23a'],['ee:dodgem','DODGEM','#1a1a1a','#ff4a3a'],['ee:midway','MIDWAY · GAMES','#7a1f1f','#fff4d6']];
Object.assign(exports,{ZK,X,Z,NS,EW,BOX,REGIONS,inside,onRoad,LM,PPB,inWater,dryBank,onPPB,onLMBridge,deckAt,bankN,bankS,SUNLITE,COMO,CONEY,RIVERBEND,TRACK,TRACK_L,BELTERRA,LUNKEN,HOME,AREAS,
 placeName,surfaceAt,poolDepth,trackS,inTrack,trackAt,RACE,HORSES,raceCard,raceState,horseAt,cells,fill,build,solids,WHEEL,RIDES,RINGS,inParks,LABELS,terrainAt:TR.terrainAt});
