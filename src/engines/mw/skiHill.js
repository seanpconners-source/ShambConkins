"use strict";
// City game: PERFECT NORTH SLOPES (Dec 25, owner: "add perfect north ski slopes where it actually would be ish"): the real ski
// area in the hills of Dearborn County, Indiana, just west of the Ohio line near Lawrenceburg, south of I-74. Facts from the
// resort and the ski guides: 23 trails, 2 terrain parks, ~100 skiable acres, 5 chairlifts + carpet lifts, a 25-lane tubing
// hill, 400 ft from the top (800 ft) to the base (400 ft), three areas: the North Side, the Front Side and the South Side,
// night skiing under lights, snowmaking ("making winter"), the main lodge at the base. Like the rest of the map it's
// condensed (about a third of the real distances: 60 m of hill instead of 122) so the slopes keep their real steepness.
// This file = the shape (no requires: terrain.js reads it): the hill's height, the lifts, the trails, the parks.
const BOX={x0:-2340,x1:-1560,z0:-1120,z1:-380};// the whole resort incl. the parking lot (zone 'n', west of zone 'c')
const ZB=-960,ZS=-560,ZT=-500,ZBACK=-400;// the base line, the top of the front face, the summit's far edge, the back slope's foot
const AREAS=[['North Side',-2340,-2060,44],['Front Side',-2060,-1820,60],['South Side',-1820,-1560,56]];
const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
// how tall the hill stands at x (the North Side is the gentle learning side; the Front Side the tallest)
function vert(x){let v=0,w=0;for(const [,a,b,V] of AREAS){const k=Math.exp(-(((x-(a+b)/2)/((b-a)*.55))**2));v+=V*k;w+=k;}return w?v/w:0;}
// the terrain parks' kickers (physics only: the mesh draws them as wedges): [x, z of the lip, width, rise, run]
const KICKERS=[[-1935,-830,6,1.8,9],[-1935,-760,6,1.4,7],[-1920,-700,5,1.1,6],[-2150,-860,5,1.0,6]];
function kickAt(x,z){let h=0;for(const [kx,kz,w,r,l] of KICKERS){if(Math.abs(x-kx)>w/2||z<kz||z>kz+l)continue;const u=1-(z-kz)/l;h=Math.max(h,r*u*u);}return h;}
// the ground of the hill (0 = the valley floor); kick=false for the mesh
function skiH(x,z,kick=true){if(x<BOX.x0-80||x>BOX.x1+80||z<ZB-20||z>ZBACK)return 0;
 const side=sm(BOX.x0-80,BOX.x0+20,x)*sm(BOX.x1+80,BOX.x1-20,x),V=vert(x);
 let h;if(z<=ZS){const t=(z-ZB)/(ZS-ZB);if(t<=0)return 0;
  // the face: gentle at the foot, steepest two-thirds up, rounding over at the top
  h=V*(t*t*(3-2*t)*.82+.18*Math.pow(t,3));}
 else if(z<=ZT)h=V*(1+.03*Math.sin((z-ZS)/20));else h=V*(1-sm(ZT,ZBACK,z));
 // gullies between the areas (the tree lines), a roll across the face
 const t=Math.max(0,Math.min(1,(z-ZB)/(ZS-ZB)));let g=0;for(const xg of [-2060,-1820])g+=Math.exp(-(((x-xg)/26)**2));
 h+=-3.2*g*Math.sin(Math.PI*t)+1.4*Math.sin(x/37+z/53)*Math.sin(Math.PI*t);
 h*=side;if(kick)h+=kickAt(x,z);return Math.max(0,h);}
// the five chairlifts: x of the line, base z, top z (the quad up the Front Side is the longest)
const LIFTS=[{name:'North Side Triple',x:-2200,z0:-975,z1:-575},{name:'Front Side Quad',x:-2000,z0:-978,z1:-548},{name:'Park Double',x:-1880,z0:-975,z1:-565},{name:'South Side Quad',x:-1760,z0:-976,z1:-552},{name:'Back Side Triple',x:-1640,z0:-972,z1:-568}];
// the carpet lifts at the learning area (North Side's foot) and the tubing hill's
const CARPETS=[[-2300,-975,-905],[-2280,-975,-910],[-2260,-975,-915],[-2116,-975,-890]];
// the tubing hill: 25 lanes down the North Side's west end, 3 m apart
const TUBING={x0:-2336,x1:-2261,z0:-960,z1:-820,lanes:25};
// tree islands between the runs: x bands where woods stand, broken by crossovers (z gaps)
const WOODS=[[-2246,-2232],[-2132,-2112],[-2068,-2050],[-1834,-1812],[-1712,-1694],[-1600,-1572]];
const GAPS=[-640,-780,-900];
const inWoods=(x,z)=>z>ZB+30&&z<ZT&&WOODS.some(([a,b])=>x>a&&x<b)&&!GAPS.some(g=>Math.abs(z-g)<14);
// the lodge, the rental shop, the parking lot
const LODGE={x0:-1990,x1:-1930,z0:-1032,z1:-1004};
const RENTAL={x0:-2040,x1:-2012,z0:-1028,z1:-1010};
const LOT={x0:-2120,x1:-1830,z0:-1110,z1:-1046};
const onSnow=(x,z)=>x>BOX.x0&&x<BOX.x1&&z>ZB-38&&z<ZBACK-6;
// the slalom course down the Front Side: gates (x, z), red/blue
const SLALOM=[[-1990,-575],[-1975,-615],[-1992,-655],[-1972,-695],[-1990,-735],[-1970,-775],[-1988,-815],[-1972,-855],[-1986,-895],[-1980,-935]];
const inside=(x,z)=>x>=BOX.x0&&x<=BOX.x1&&z>=BOX.z0&&z<=BOX.z1;
// the trees (the same list draws them and stops a skier): the tree islands, the woods past the runs' edges and over the top
const hash=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
const TREES=[],TG=new Map(),tkey=(i,j)=>i*7919+j;
(()=>{const G=7;for(let i=Math.floor((BOX.x0-80)/G);i<=Math.floor((BOX.x1+80)/G);i++)for(let j=Math.floor((ZB+12)/G);j<=Math.floor((ZBACK-4)/G);j++){
 const x=i*G+hash(i,j)*G*.9,z=j*G+hash(j+11,i)*G*.9,edge=x<BOX.x0+4||x>BOX.x1-4,behind=z>ZT+10;
 if(!(inWoods(x,z)||edge||behind))continue;if((edge||behind)&&hash(i+7,j+3)<.3)continue;
 if(LIFTS.some(L=>Math.abs(x-L.x)<8&&z>L.z0-12&&z<L.z1+16))continue;if(x>TUBING.x0-4&&x<TUBING.x1+4&&z<TUBING.z1+12)continue;
 const t=[x,z,.8+hash(j+3,i+5)*.7];TREES.push(t);const k=tkey(Math.floor(x/10),Math.floor(z/10));if(!TG.has(k))TG.set(k,[]);TG.get(k).push(t);}})();
// the nearest tree trunk within r of (x,z), else null
function treeNear(x,z,r){let best=null,bd=r;const i0=Math.floor(x/10),j0=Math.floor(z/10);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const L=TG.get(tkey(i,j));if(!L)continue;for(const t of L){const d=Math.hypot(t[0]-x,t[1]-z);if(d<bd){bd=d;best=t;}}}return best;}
// what a walker or a car bumps into (city.js solids): the lodge, the rental shop, the lift stations
function solids(){const box=[];const F=(x0,z0,x1,z1,top)=>box.push({x0,z0,x1,z1,top,kind:'bldg'});F(LODGE.x0,LODGE.z0,LODGE.x1,LODGE.z1,9);F(RENTAL.x0,RENTAL.z0,RENTAL.x1,RENTAL.z1,5);
 for(const L of LIFTS){F(L.x+2.6,L.z0-9,L.x+8,L.z0-1,4);}return {box,circ:[]};}
Object.assign(exports,{BOX,ZB,ZS,ZT,ZBACK,AREAS,KICKERS,skiH,kickAt,LIFTS,CARPETS,TUBING,WOODS,GAPS,inWoods,LODGE,RENTAL,LOT,onSnow,SLALOM,inside,vert,TREES,treeNear,solids,hash});
