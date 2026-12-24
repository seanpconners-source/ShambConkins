"use strict";
// City game: OVER-THE-RHINE and the WEST END, north of downtown Cincinnati (owner, Dec 24: "Over-the-Rhine (Findlay
// Market, Music Hall), Union Terminal... do all these now"). Condensed like the rest of downtown, the real streets in the
// real order: Central Parkway along OTR's south edge (where the canal was) turning north at Plum St up its west side;
// 12th, 14th, Liberty and Elder St going north; Elm, Race, Vine, Walnut, Main and Sycamore carrying on north from
// downtown. MUSIC HALL on the west side of Elm between 12th and 14th, its back to Central Parkway, WASHINGTON PARK across
// Elm from it, MEMORIAL HALL next door to the north, FINDLAY MARKET between Elm and Race north of Liberty (the market
// house and its open-air sheds), RHINEGEIST's taproom in the old bottling plant across Elm. Italianate row houses three
// to five storeys tall with bracketed cornices on every block. EZZARD CHARLES DRIVE runs west from Central Parkway, from
// behind Music Hall, through the West End to UNION TERMINAL: the Art Deco half-dome with the big arched window and the
// clock, its wings stepping down either side, the cascade fountain and the long lawn in front, the rail yard behind
// (I-74 stands in for I-75 down the Mill Creek valley). Our own shapes, real place names; no logos copied.
// Pure data + drawing helpers; city.js builds the blocks, world.js dresses them (zone 'c').
const {seededRandom}=require("src/utils.js");

const ROAD=12,WALK=4.5,H=ROAD/2;
const Z={pkwy:-420,ezzard:-546,twelfth:-504,fourteenth:-588,liberty:-672,elder:-756};
const X={central:-288,pkwy:-216,elm:-144,race:-72,vine:0,walnut:72,main:144,sycamore:216};
const UT={x:-404,z:-546,r:26};// Union Terminal: the front of the half dome (its centre at ground level), radius
const UT_END=-372;// where Ezzard Charles Dr ends at the terminal's plaza
// the streets (merged into city.js through indy.js). Elm .. Sycamore carry on north from their downtown entries.
const NS=[['Elm St',X.elm,Z.elder,-336],['Race St',X.race,Z.elder,-336],['Vine St',X.vine,Z.elder,-336],['Walnut St',X.walnut,Z.elder,-336],
 ['Main St',X.main,Z.elder,-336],['Sycamore St',X.sycamore,Z.elder,-336],['Central Pkwy',X.pkwy,Z.elder,Z.pkwy],['Plum St',X.pkwy,Z.pkwy,-336],
 ['Central Ave',X.central,Z.ezzard,-336],['',UT_END,Z.ezzard,Z.ezzard]];
const EW=[['Central Pkwy',Z.pkwy,X.pkwy,X.sycamore],['12th St',Z.twelfth,X.pkwy,X.sycamore],['Ezzard Charles Dr',Z.ezzard,UT_END,X.pkwy],
 ['14th St',Z.fourteenth,X.pkwy,X.sycamore],['Liberty St',Z.liberty,X.pkwy,X.sycamore],['Elder St',Z.elder,X.pkwy,X.sycamore]];
// where you can be: OTR, the West End (Union Terminal's lawn and plaza)
const OTR_BOX={x0:-250,x1:262,z0:-806,z1:-372,name:'Over-the-Rhine'};
const WEST_BOX={x0:-480,x1:-250,z0:-652,z1:-340,name:'West End'};
const TQL_BOX={x0:-480,x1:-252,z0:-812,z1:-652,name:'TQL Stadium'};// FC Cincinnati's stadium (real: Central Pkwy at Wade St)
const REGIONS=[OTR_BOX,WEST_BOX,TQL_BOX];
const BOXES=REGIONS;
const inside=(x,z)=>BOXES.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1);
const AREAS=[['TQL Stadium',-480,-812,-252,-652],['Union Terminal',-480,-652,-288,-452],['Findlay Market',-144,-756,-72,-672],['Washington Park',-144,-588,-72,-504],['Music Hall',-216,-588,-144,-504],
 ['the West End',-480,-806,-222,-336],['Over-the-Rhine',-222,-806,262,-372]];
function placeName(x,z){if(!inside(x,z))return null;const a=AREAS.find(([,x0,z0,x1,z1])=>x>=x0&&x<x1&&z>=z0&&z<z1);return a?a[0]==='Over-the-Rhine'||a[0]==='the West End'?a[0]:a[0]+' · '+(a[0]==='Union Terminal'?'West End':'Over-the-Rhine'):null;}

// ---------------------------------------------------------------- blocks (city.js turns these into sidewalks + lots)
// town 'otr' cells are filled by fill() below; the landmark cells by build()
const LM={musichall:[X.pkwy,Z.fourteenth],wpark:[X.elm,Z.fourteenth],memorial:[X.pkwy,Z.liberty],findlay:[X.elm,Z.elder],rhinegeist:[X.pkwy,Z.elder]};
function cells(){const out=[],xs=[X.pkwy,X.elm,X.race,X.vine,X.walnut,X.main,X.sycamore],zs=[Z.elder,Z.liberty,Z.fourteenth,Z.twelfth,Z.pkwy,-336];
 for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){const c={x0:xs[i],x1:xs[i+1],z0:zs[j],z1:zs[j+1],town:'otr'};
  for(const [id,[lx,lz]] of Object.entries(LM))if(lx===c.x0&&lz===c.z0)c.otrLm=id;out.push(c);}
 // the West End block between Central Ave and Plum / Central Pkwy (9th to Ezzard Charles)
 out.push({x0:X.central,x1:X.pkwy,z0:Z.ezzard,z1:-336,town:'otr',west:true});
 // edges: a row of buildings on the far side of the outer streets so OTR doesn't end in a void (their own sidewalk)
 out.push({x0:X.pkwy-H,x1:262,z0:-806,z1:Z.elder-H,edgeRow:'n'});// north of Elder
 out.push({x0:X.sycamore+H,x1:258,z0:Z.elder-H,z1:-342,edgeRow:'e'});// east of Sycamore, up against I-71
 out.push({x0:-250,x1:X.pkwy-H,z0:-806,z1:Z.ezzard-H,edgeRow:'w'});// west of Central Pkwy, north of Ezzard Charles
 // the West End south of Ezzard Charles: rows along 9th St and Central Ave (the terminal's parking lot behind them)
 out.push({x0:-480,x1:X.central-H,z0:-452,z1:-336-H,edgeRow:'sw'});
 for(const c of out){if(c.edgeRow){const walk={x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1},lot={...walk};
   if(c.edgeRow==='n')lot.z1-=WALK;if(c.edgeRow==='e')lot.x0+=WALK;if(c.edgeRow==='w'){lot.x1-=WALK;lot.z1-=WALK;}if(c.edgeRow==='sw'){lot.x1-=WALK;lot.z1-=WALK;}
   Object.assign(c,{walk,lot,cx:(c.x0+c.x1)/2,cz:(c.z0+c.z1)/2,keep:true});}}
 return out;}

// the row houses: tall narrow Italianate fronts (OTR's own painted textures: red brick, cream, sage, umber), bracketed
// cornices, storefronts on the busy streets (Vine, Main, Race, Liberty)
const STY=[['otr1',[232,224,206]],['otr2',[120,62,44]],['otr3',[236,232,220]],['otr4',[214,196,160]],['bellevue',[234,217,189]],['bellevue2',[230,226,214]]];
const SHOPPY=new Set([X.vine,X.main,X.race]);
function fill(c,ctx){const {blds,parks,plazas,lots,R}=ctx,L=c.lot;
 if(c.edgeRow){edge(c,ctx);return true;}
 if(c.otrLm&&landmark(c,ctx))return true;
 if(c.west){westBlock(c,ctx);return true;}
 // two rows facing the north-south streets (west face on the street to the west, east face to the east), a back alley
 const depth=Math.min(22,(L.x1-L.x0)/2-2);
 for(const side of [0,1]){let z=L.z0;const front=side?'e':'w',streetX=side?c.x1:c.x0,shop=SHOPPY.has(streetX);
  while(z<L.z1-2){const w=Math.min(L.z1-z,6+R()*3.5),[st,cor]=STY[Math.floor(R()*STY.length)],x0=side?L.x1-depth:L.x0,x1=side?L.x1:L.x0+depth;
   const h=w<6.5&&R()<.3?9+R()*2:11+R()*8;blds.push({x0,x1,z0:z,z1:z+w-.05,h,style:st,shop:shop?R()<.8:R()<.25,row:true,front,cornice:cor,otr:true});z+=w;}}
 // the odd courtyard or parking lot in the middle of the block
 if(R()<.4)lots.push({x0:L.x0+depth+1,x1:L.x1-depth-1,z0:L.z0+6,z1:L.z1-6,cars:true});void parks;void plazas;
 return true;}
function edge(c,{blds,R}){const L=c.lot;
 if(c.edgeRow==='n'){let x=L.x0;while(x<L.x1-2){const w=Math.min(L.x1-x,7+R()*6),[st,cor]=STY[Math.floor(R()*4)];blds.push({x0:x,x1:x+w-.05,z0:L.z0,z1:L.z1,h:11+R()*9,style:st,shop:R()<.4,row:true,front:'s',cornice:cor,otr:true});x+=w;}return;}
 if(c.edgeRow==='e'||c.edgeRow==='w'){let z=L.z0;while(z<L.z1-2){const w=Math.min(L.z1-z,7+R()*6),[st,cor]=STY[Math.floor(R()*4)];blds.push({x0:L.x0,x1:L.x1,z0:z,z1:z+w-.05,h:11+R()*9,style:st,shop:R()<.35,row:true,front:c.edgeRow==='e'?'w':'e',cornice:cor,otr:true});z+=w;}
  return;}
 if(c.edgeRow==='sw'){// along 9th St (facing south) and Central Ave (facing east)
  let x=L.x0;while(x<L.x1-20){const w=Math.min(L.x1-20-x,7+R()*5);blds.push({x0:x,x1:x+w-.05,z0:L.z1-18,z1:L.z1,h:9+R()*7,style:pick(R,['otr2','otr4','brick','brickTan']),shop:R()<.3,row:true,front:'s',cornice:[226,214,190]});x+=w;}
  let z=L.z0+20;while(z<L.z1-2){const w=Math.min(L.z1-z,7+R()*5);blds.push({x0:L.x1-18,x1:L.x1,z0:z,z1:z+w-.05,h:9+R()*7,style:pick(R,['otr2','otr4','brick']),shop:R()<.3,row:true,front:'e',cornice:[226,214,190]});z+=w;}}
}
function westBlock(c,{blds,lots,R}){const L=c.lot;// West End rows facing Central Ave (west) and Plum (east), a church on the corner
 blds.push({x0:L.x0+2,x1:L.x0+22,z0:L.z0+2,z1:L.z0+34,h:14,style:'stone',lm:'wechurch',roof:'none'});
 for(const side of [0,1]){let z=side?L.z0:L.z0+38;while(z<L.z1-2){const w=Math.min(L.z1-z,6.5+R()*3),[st,cor]=STY[Math.floor(R()*4)];
   blds.push({x0:side?L.x1-20:L.x0,x1:side?L.x1:L.x0+20,z0:z,z1:z+w-.05,h:10+R()*6,style:st,shop:R()<.2,row:true,front:side?'e':'w',cornice:cor,otr:true});z+=w;}}
 lots.push({x0:L.x0+24,x1:L.x1-22,z0:L.z0+40,z1:L.z1-30,cars:true});}
function pick(R,a){return a[Math.floor(R()*a.length)];}

// the landmark blocks
function landmark(c,{blds,parks,plazas,lots,R}){const L=c.lot,cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2;
 switch(c.otrLm){
 case 'musichall':{// Music Hall faces Elm (east): the tall gabled centre hall with the rose window, a tower each side of it, the wings
  const fx=L.x1-1.5;blds.push({x0:L.x0+5,x1:fx,z0:cz-10,z1:cz+10,h:24,style:'mhbrick',lm:'musichall',roof:'gable',door:true});
  blds.push({x0:L.x0+8,x1:fx-2,z0:L.z0+1,z1:cz-10,h:17,style:'mhbrick',lm:'musichall'},{x0:L.x0+8,x1:fx-2,z0:cz+10,z1:L.z1-1,h:17,style:'mhbrick',lm:'musichall'});
  for(const s of [-1,1])blds.push({x0:fx-5,x1:fx+.5,z0:s<0?cz-15:cz+10,z1:s<0?cz-10:cz+15,h:33,style:'mhbrick',lm:'musichall',roof:'pyramid'});
  plazas.push({x0:fx,x1:c.walk.x1,z0:cz-14,z1:cz+14,kind:'steps'});return true;}
 case 'wpark':parks.push({...c.walk,kind:'wpark'});return true;// Washington Park: lawn, bandstand, playground, splash pad (world.js)
 case 'memorial':{// Memorial Hall (just north of Music Hall on Elm), rows on the rest of the block
  blds.push({x0:L.x1-30,x1:L.x1,z0:L.z1-24,z1:L.z1,h:16,style:'stone',lm:'memorial'});
  let z=L.z0;while(z<L.z1-28){const w=Math.min(L.z1-28-z,6.5+R()*3),[st,cor]=STY[Math.floor(R()*4)];blds.push({x0:L.x1-20,x1:L.x1,z0:z,z1:z+w-.05,h:11+R()*6,style:st,shop:R()<.4,row:true,front:'e',cornice:cor,otr:true});z+=w;}
  lots.push({x0:L.x0+1,x1:L.x1-32,z0:L.z0+2,z1:L.z1-2,cars:true});return true;}
 case 'findlay':{// the market house (east-west down the middle), open-air sheds either side, all on a pedestrian plaza
  plazas.push({...c.walk,kind:'market'});
  blds.push({x0:L.x0+3,x1:L.x1-3,z0:cz-6,z1:cz+6,h:7.5,style:'findlay',lm:'findlay',roof:'gable'});return true;}
 case 'rhinegeist':{// the old Christian Moerlein bottling plant: a big brick block, the taproom up top, rows beside it
  blds.push({x0:L.x0+2,x1:L.x1,z0:L.z0+2,z1:L.z0+40,h:19,style:'otr2',lm:'rhinegeist'});
  let x=L.x0;while(x<L.x1-2){const w=Math.min(L.x1-x,7+R()*4),[st,cor]=STY[Math.floor(R()*4)];blds.push({x0:x,x1:x+w-.05,z0:L.z1-16,z1:L.z1,h:11+R()*5,style:st,shop:R()<.5,row:true,front:'s',cornice:cor,otr:true});x+=w;}
  return true;}}
 void cx;return false;}

// Union Terminal + the West End's open ground (called from city.js after the blocks)
function build({blds,lots,plazas}){const u=UT;
 blds.push({x0:-462,x1:-292,z0:-796,z1:-678,h:26,style:'concrete',lm:'tql'});lots.push({x0:-470,x1:-262,z0:-674,z1:-656,cars:true});
 // the wings either side of the half dome (stone, two steps down), the concourse block behind
 for(const s of [-1,1]){blds.push({x0:u.x-38,x1:u.x-1,z0:s<0?u.z-u.r-22:u.z+u.r,z1:s<0?u.z-u.r:u.z+u.r+22,h:15,style:'utstone',lm:'ut'});
  blds.push({x0:u.x-32,x1:u.x-2,z0:s<0?u.z-u.r-40:u.z+u.r+22,z1:s<0?u.z-u.r-22:u.z+u.r+40,h:8.5,style:'utstone',lm:'ut'});}
 // the plaza in front (the fountain runs down its middle), the lawn north of the drive, the big lot south of it
 plazas.push({x0:u.x,x1:UT_END,z0:u.z-54,z1:u.z+54,kind:'utplaza'});
 plazas.push({x0:UT_END,x1:-256,z0:-646,z1:Z.ezzard-H-1,kind:'lawn'});
 lots.push({x0:UT_END+2,x1:X.central-H-WALK,z0:Z.ezzard+H+1,z1:-456,cars:true});
 // a strip of grass north of the terminal up to the region's edge
 plazas.push({x0:-478,x1:u.x,z0:-650,z1:u.z-u.r-40,kind:'lawn'});plazas.push({x0:-478,x1:u.x,z0:u.z+u.r+40,z1:-456,kind:'lawn'});}

// collision: the half dome + the concourse behind it, the fountain's pools, the rail yard fence
function solids(){const box=[],F=(x0,z0,x1,z1,top,kind='bldg')=>box.push({x0,x1,z0,z1,top,kind});const u=UT;
 // the dome as three steps (a quarter sphere)
 for(const [d,k] of [[u.r*.35,1],[u.r*.75,.85],[u.r,.6]])F(u.x-d,u.z-u.r*k,u.x,u.z+u.r*k,u.r*(1-d/u.r/1.6),'bldg');
 F(u.x-60,u.z-14,u.x-u.r+2,u.z+14,16);// the concourse
 F(u.x+3,u.z-9,u.x+30,u.z+9,.7,'fence');// the cascade fountain
 F(-482,-652,-479,-340,3,'fence');// the yard fence behind
 return box;}

// ---------------------------------------------------------------- the look (world.js, zone 'c')
const LABELS=[['otr:musichall','MUSIC HALL','#3a1c14','#f2dfb6'],['otr:cso','CINCINNATI SYMPHONY ORCHESTRA','#1a1a28','#e8d08a'],['otr:memorial','MEMORIAL HALL','#2a2420','#efe4cc'],
 ['otr:findlay','FINDLAY MARKET','#1e4a2a','#f4e9c8'],['otr:findlay2','FINDLAY MARKET · SINCE 1855','#7a1f1f','#ffffff'],['otr:rhinegeist','RHINEGEIST','#151515','#f2f2f2'],['otr:wpark','WASHINGTON PARK','#1d4a30','#ffffff'],
 ['otr:ut','UNION TERMINAL','#cbbfa6','#2a2018'],['otr:cmc','CINCINNATI MUSEUM CENTER','#1a2a3a','#ffffff'],['otr:amtrak','AMTRAK','#1c3f6e','#ffffff'],['otr:church','ST. ANTHONY','#2a2420','#efe4cc'],
 ['otr:otr','OVER-THE-RHINE','#7a1f1f','#ffffff'],
 ['otr:v0','ECKERLIN MEATS · GOETTA','#5a1a12','#ffe9b8'],['otr:v1','DOJO GELATO','#1f4f6a','#ffffff'],['otr:v2','TASTE OF BELGIUM','#3a2a10','#ffd27a'],['otr:v3','FRESH PRODUCE','#2a5a1a','#ffffff'],
 ['otr:v4','MUSTARD PRETZELS','#6a4a10','#fff4d6'],['otr:v5','FLOWERS','#6a1a4a','#ffffff']];
// the market's open-air stalls (places.js VENDORS uses the same spots)
const STALLS=[[-123,-730.5,'v0'],[-108,-730.5,'v1'],[-93,-730.5,'v2'],[-123,-697.5,'v3'],[-108,-697.5,'v4'],[-93,-697.5,'v5']];
function dress(x){const {bk,Gp,Gs,flat,boxP,cyl,blob,quad,sign,tree,rnd,walls,tri,city,obox,T,lamp}=x,gray=v=>[v,v,v,255];void T;void lamp;
 const gA=bk('asphalt'),gG=bk('grass'),gW=bk('water'),gP=bk('plaza'),CURB=.15;
 // ground: asphalt under OTR and the West End (the dark fill used to be here)
 flat(gA,OTR_BOX.x0,OTR_BOX.z0,OTR_BOX.x1,-378,0,8);flat(gA,WEST_BOX.x0-30,WEST_BOX.z0,WEST_BOX.x1,-336,0,8);
 // ---- Union Terminal: the half dome (a quarter sphere), the big arched window with its mullions, the arch's stone bands,
 // the clock at the top of the arch, the name over the doors, the cascade fountain down the plaza
 {const u=UT,stone=[220,210,188,255],stoneD=[196,184,160,255],glass=[214,150,72,255],mull=[232,222,198,255];
  const NA=28,NB=10,P=(a,b,r)=>[u.x-Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r,u.z+Math.cos(a)*Math.cos(b)*r];
  for(let i=0;i<NA;i++)for(let j=0;j<NB;j++){const a0=i/NA*Math.PI,a1=(i+1)/NA*Math.PI,b0=j/NB*Math.PI/2,b1=(j+1)/NB*Math.PI/2;
   const p=[P(a0,b0,u.r),P(a1,b0,u.r),P(a1,b1,u.r),P(a0,b1,u.r)],mid=P((a0+a1)/2,(b0+b1)/2,1),n=[mid[0]-u.x,mid[1],mid[2]-u.z];
   const col=j%2?stone:stoneD;quad(Gp,p[0],p[3],p[2],p[1],n,undefined,col);}
  // ribs over the dome (the real one is banded)
  for(let i=1;i<6;i++){const a=i/6*Math.PI;let pr=null;for(let j=0;j<=NB;j++){const b=j/NB*Math.PI/2,q=P(a,b,u.r+.25);if(pr)obox(Gp,(pr[0]+q[0])/2,(pr[1]+q[1])/2,(pr[2]+q[2])/2,.35,.35,.35,0,stoneD);pr=q;}}
  // the window: vertical strips of amber glass between stone mullions, filling the arch
  const R0=u.r-2.2,fxp=u.x+.06;for(let k=-18;k<18;k++){const z0=k/18*R0,z1=(k+1)/18*R0,h0=Math.sqrt(Math.max(0,R0*R0-z0*z0)),h1=Math.sqrt(Math.max(0,R0*R0-z1*z1)),h=Math.min(h0,h1)*.98;
   quad(Gp,[fxp,0,u.z+z1],[fxp,0,u.z+z0],[fxp,h,u.z+z0],[fxp,h,u.z+z1],[1,0,0],undefined,k%2?glass:[196,132,60,255]);boxP(Gp,fxp,0,u.z+z0-.18,fxp+.3,h,u.z+z0+.18,mull);}
  for(let y=4;y<R0;y+=4){const hw=Math.sqrt(Math.max(0,R0*R0-y*y));boxP(Gp,fxp,y-.15,u.z-hw,fxp+.25,y+.15,u.z+hw,mull);}
  // the arch's stone bands (three steps out from the window) and the piers at its feet
  for(const [r0,r1,o] of [[R0,R0+.9,.5],[R0+.9,R0+1.6,1],[R0+1.6,u.r+.3,1.5]]){const n=40;for(let i=0;i<n;i++){const a0=i/n*Math.PI,a1=(i+1)/n*Math.PI,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),xx=u.x+o;
    quad(Gp,[xx,s0*r0,u.z+c0*r0],[xx,s1*r0,u.z+c1*r0],[xx,s1*r1,u.z+c1*r1],[xx,s0*r1,u.z+c0*r1],[1,0,0],undefined,stone);
    quad(Gp,[xx,s0*r0,u.z+c0*r0],[xx,s0*r1,u.z+c0*r1],[xx-o,s0*r1,u.z+c0*r1],[xx-o,s0*r0,u.z+c0*r0],[0,-s0,-c0],undefined,stoneD);}}
  for(const s of [-1,1])boxP(Gp,u.x,0,u.z+s*(u.r+.3)-(s<0?3:0),u.x+2.4,16,u.z+s*(u.r+.3)+(s>0?3:0),stone);
  // the clock near the top of the window
  {const cy=R0-4.2,cr=2.4;for(let i=0;i<24;i++){const a0=i/24*Math.PI*2,a1=(i+1)/24*Math.PI*2;
    quad(Gp,[u.x+.45,cy,u.z],[u.x+.45,cy+Math.sin(a0)*cr,u.z+Math.cos(a0)*cr],[u.x+.45,cy+Math.sin(a1)*cr,u.z+Math.cos(a1)*cr],[u.x+.45,cy,u.z],[1,0,0],undefined,[246,240,226,255]);}
   boxP(Gp,u.x+.5,cy-.08,u.z-.08,u.x+.6,cy+1.9,u.z+.08,gray(30));boxP(Gp,u.x+.5,cy-.08,u.z-.08,u.x+.6,cy+.08,u.z+1.3,gray(30));}
  // the entrance: three bronze door bays under the window, the name above them, the museum's banner
  for(const dz of [-6,0,6])boxP(Gp,u.x+.1,0,u.z+dz-2,u.x+.5,3.4,u.z+dz+2,[120,84,40,255]);
  boxP(Gp,u.x+.1,4.2,u.z-11,u.x+.4,6.4,u.z+11,stone);sign(Gs,'otr:ut',[u.x+.42,4.4,u.z],0,0,20,1.8,[1,0,0]);
  for(const s of [-1,1]){boxP(Gp,u.x+.5,6,u.z+s*16-1.2,u.x+.6,13,u.z+s*16+1.2,[30,50,80,255]);}sign(Gs,'otr:cmc',[u.x+.62,13.6,u.z],0,0,16,1.1,[1,0,0]);
  boxP(Gp,u.x+2.4,0,u.z-u.r-20,u.x+2.5,3,u.z-u.r-17,[28,63,110,255]);sign(Gs,'otr:amtrak',[u.x+2.52,1.6,u.z-u.r-18.5],0,0,2.8,.7,[1,0,0]);
  // the concourse block behind the dome
  walls(bk('utstone'),u.x-60,u.z-14,u.x-u.r+2,u.z+14,0,16,9,8,[255,255,255,255],{top:true,topG:bk('roof')});
  // the cascade fountain: three stepped pools down the plaza with jets
  for(const [x0,x1,y] of [[u.x+3,u.x+12,.7],[u.x+12,u.x+21,.5],[u.x+21,u.x+30,.3]]){boxP(Gp,x0,0,u.z-9,x1,y,u.z-8.4,gray(205));boxP(Gp,x0,0,u.z+8.4,x1,y,u.z+9,gray(205));boxP(Gp,x1-.5,0,u.z-9,x1,y,u.z+9,gray(205));
   flat(gW,x0,u.z-8.4,x1-.5,u.z+8.4,y-.1,8);for(let zz=-6;zz<=6;zz+=3)cyl(Gp,(x0+x1)/2,y-.1,u.z+zz,.08,.04,1.6+(zz===0?1.4:0),5,[220,236,255,255],{cap:false});}
  // the rail yard behind: tracks, a few parked cars, light towers
  for(let k=0;k<6;k++){const xx=-506+k*4.2;flat(Gp,xx-1.4,-700,xx+1.4,-300,.02,4,[70,62,54,255]);for(const o of [-.72,.72])boxP(Gp,xx+o-.05,.02,-700,xx+o+.05,.16,-300,gray(150));}
  for(let k=0;k<9;k++){const xx=-506+(k%5)*4.2,zz=-640+k*36,col=[[150,40,30],[60,70,80],[40,70,120],[180,160,120]][k%4];boxP(Gp,xx-1.4,.4,zz,xx+1.4,4.4,zz+17,[...col,255]);}
  for(const zz of [-600,-480,-380]){cyl(Gp,-494,0,zz,.25,.2,18,6,gray(120));boxP(Gp,-495.5,18,zz-1.5,-492.5,19.5,zz+1.5,gray(90));}}
 // ---- Music Hall: the gable roofs, the rose window, the name, the banner, the steps
 for(const b of city.blds){if(b.lm==='musichall'&&b.roof==='gable'){const y=b.h,rz=(b.z0+b.z1)/2,top=y+10,rf=[90,46,38,255];
   quad(Gp,[b.x0,y,b.z1],[b.x1,y,b.z1],[b.x1,top,rz],[b.x0,top,rz],[0,.7,.7],undefined,rf);quad(Gp,[b.x1,y,b.z0],[b.x0,y,b.z0],[b.x0,top,rz],[b.x1,top,rz],[0,.7,-.7],undefined,rf);
   tri(Gp,[b.x1,y,b.z1],[b.x1,y,b.z0],[b.x1,top,rz],[178,88,58,255]);tri(Gp,[b.x0,y,b.z0],[b.x0,y,b.z1],[b.x0,top,rz],[178,88,58,255]);
   // the rose window high in the east gable + a stone ring
   const cy=y+1.5,R1=3.4;for(let i=0;i<20;i++){const a0=i/20*Math.PI*2,a1=(i+1)/20*Math.PI*2,c=i%2?[60,90,150,255]:[180,60,60,255];
    quad(Gp,[b.x1+.08,cy,rz],[b.x1+.08,cy+Math.sin(a0)*R1,rz+Math.cos(a0)*R1],[b.x1+.08,cy+Math.sin(a1)*R1,rz+Math.cos(a1)*R1],[b.x1+.08,cy,rz],[1,0,0],undefined,c);
    boxP(Gp,b.x1+.05,cy+Math.sin(a0)*(R1+.3)-.2,rz+Math.cos(a0)*(R1+.3)-.2,b.x1+.3,cy+Math.sin(a0)*(R1+.3)+.2,rz+Math.cos(a0)*(R1+.3)+.2,[226,210,180,255]);}
   // three tall arched doors, the name over them, the orchestra's banner
   for(const dz of [-5,0,5]){boxP(Gp,b.x1+.04,0,rz+dz-1.3,b.x1+.2,4.6,rz+dz+1.3,[60,34,24,255]);boxP(Gp,b.x1+.02,4.6,rz+dz-1.5,b.x1+.22,5.4,rz+dz+1.5,[226,210,180,255]);}
   sign(Gs,'otr:musichall',[b.x1+.25,7.2,rz],0,0,12,2,[1,0,0]);sign(Gs,'otr:cso',[b.x1+.25,6,rz],0,0,12,.8,[1,0,0]);}
  if(b.lm==='memorial')sign(Gs,'otr:memorial',[b.x1+.08,11,(b.z0+b.z1)/2],0,0,12,1.6,[1,0,0]);
  if(b.lm==='rhinegeist'){sign(Gs,'otr:rhinegeist',[b.x1+.08,14,(b.z0+b.z1)/2],0,0,18,3,[1,0,0]);sign(Gs,'otr:rhinegeist',[(b.x0+b.x1)/2,14,b.z1+.08],0,0,18,3,[0,0,1]);
   // the rooftop deck's railing and string lights
   for(const [x0,z0,x1,z1] of [[b.x0+2,b.z0+2,b.x1-2,b.z0+2.1],[b.x0+2,b.z1-2.1,b.x1-2,b.z1-2],[b.x0+2,b.z0+2,b.x0+2.1,b.z1-2],[b.x1-2.1,b.z0+2,b.x1-2,b.z1-2]])boxP(Gp,x0,b.h,z0,x1,b.h+1.1,z1,gray(40));}
  if(b.lm==='wechurch'){const cx=(b.x0+b.x1)/2;tri(Gp,[b.x0,b.h,b.z1],[b.x1,b.h,b.z1],[cx,b.h+7,b.z1],[120,110,100,255]);tri(Gp,[b.x1,b.h,b.z0],[b.x0,b.h,b.z0],[cx,b.h+7,b.z0],[120,110,100,255]);
   quad(Gp,[b.x0,b.h,b.z0],[b.x0,b.h,b.z1],[cx,b.h+7,b.z1],[cx,b.h+7,b.z0],[-.7,.7,0],undefined,[70,60,56,255]);quad(Gp,[b.x1,b.h,b.z1],[b.x1,b.h,b.z0],[cx,b.h+7,b.z0],[cx,b.h+7,b.z1],[.7,.7,0],undefined,[70,60,56,255]);
   {const t0=b.z0+1,t1=b.z0+8,tm=(t0+t1)/2,tc=[70,60,56,255];boxP(Gp,b.x0+6,0,t0,b.x1-6,26,t1,[200,190,170,255]);tri(Gp,[b.x0+6,26,t0],[b.x1-6,26,t0],[cx,34,tm],tc);tri(Gp,[b.x1-6,26,t1],[b.x0+6,26,t1],[cx,34,tm],tc);
    tri(Gp,[b.x0+6,26,t1],[b.x0+6,26,t0],[cx,34,tm],tc);tri(Gp,[b.x1-6,26,t0],[b.x1-6,26,t1],[cx,34,tm],tc);}
   sign(Gs,'otr:church',[b.x0-.08,5,(b.z0+b.z1)/2],0,0,8,1.1,[-1,0,0]);}
  // Findlay Market's house: the green metal gable roof with a clerestory, the name at both ends and on the sides
  if(b.lm==='findlay'){const y=b.h,rz=(b.z0+b.z1)/2,gr=[48,96,62,255];
   quad(Gp,[b.x0-.6,y,b.z1+.8],[b.x1+.6,y,b.z1+.8],[b.x1+.6,y+3,rz+1.2],[b.x0-.6,y+3,rz+1.2],[0,.8,.6],undefined,gr);quad(Gp,[b.x1+.6,y,b.z0-.8],[b.x0-.6,y,b.z0-.8],[b.x0-.6,y+3,rz-1.2],[b.x1+.6,y+3,rz-1.2],[0,.8,-.6],undefined,gr);
   walls(bk('findlay'),b.x0+1,rz-1.2,b.x1-1,rz+1.2,y+1.5,y+4.4,6,6,[255,255,255,255],{top:true,topG:Gp});boxP(Gp,b.x0+.6,y+4.4,rz-1.8,b.x1-.6,y+4.7,rz+1.8,gr);
   for(const s of [-1,1]){sign(Gs,'otr:findlay',[(b.x0+b.x1)/2,y-1.9,s<0?b.z0-.08:b.z1+.08],0,0,14,1.5,[0,0,s]);}sign(Gs,'otr:findlay2',[b.x1+.08,y-1.8,rz],0,0,9,1.2,[1,0,0]);sign(Gs,'otr:findlay2',[b.x0-.08,y-1.8,rz],0,0,9,1.2,[-1,0,0]);
   // the sheds: posts, a sloped roof, a stall under each section with produce on the table
   for(const s of [-1,1]){const zf=s<0?b.z0-1:b.z1+1,zo=zf+s*9;for(let xx=b.x0;xx<=b.x1+.1;xx+=6)cyl(Gp,xx,0,zo,.1,.1,3.6,6,gr);
    quad(Gp,[b.x0-.5,4,zf],[b.x1+.5,4,zf],[b.x1+.5,3.4,zo+s*.6],[b.x0-.5,3.4,zo+s*.6],[0,.95,s*.3],undefined,[220,214,196,255]);
    for(let xx=b.x0+2;xx<b.x1-2;xx+=6){boxP(Gp,xx,.0,zo-s*3-1,xx+4,.9,zo-s*3+1,[120,84,50,255]);for(let k=0;k<6;k++)blob(Gp,xx+.5+k*.6,1.05,zo-s*3+(rnd()-.5)*1.2,.28,[[200,40,40,255],[240,170,40,255],[90,150,50,255],[150,60,170,255],[230,220,90,255]][(k+xx|0)%5],.7);}}
   // the stall signs (vendors you can buy from)
   STALLS.forEach(([sx,sz,key])=>{const s=sz<rz?-1:1;sign(Gs,'otr:'+key,[sx,2.6,sz+s*.05],0,0,6.5,.8,[0,0,s]);sign(Gs,'otr:'+key,[sx,2.6,sz-s*.05],0,0,6.5,.8,[0,0,-s]);});}}
 // ---- Washington Park: lawn, paths, the bandstand, the playground, the splash pad, the dog park, trees round the edge
 for(const p of city.parks)if(p.kind==='wpark'){const y=CURB+.02,cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;flat(gG,p.x0,p.z0,p.x1,p.z1,y,10);
  for(const [x0,z0,x1,z1] of [[p.x0,cz-1.5,p.x1,cz+1.5],[cx-1.5,p.z0,cx+1.5,p.z1]])flat(gP,x0,z0,x1,z1,y+.01,6);
  // the bandstand (an octagon with a dome) on the south lawn
  {const bx=cx+10,bz=cz+14;cyl(Gp,bx,y,bz,5,5,.9,8,gray(220));for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cyl(Gp,bx+Math.cos(a)*4.4,y+.9,bz+Math.sin(a)*4.4,.15,.15,3.4,6,gray(240));}
   cyl(Gp,bx,y+4.3,bz,5.4,1,2.2,8,[60,90,70,255]);}
  // the playground (bright frames), the splash pad (a fountain grid), the dog park fence
  {const px=cx-12,pz=cz+12;for(const [o,col] of [[0,[230,80,40]],[4,[40,120,220]],[8,[240,200,40]]]){boxP(Gp,px+o-1,y,pz-1,px+o+1,y+2.6,pz+1,[...col,255]);boxP(Gp,px+o-1.6,y+2.6,pz-1.6,px+o+1.6,y+2.9,pz+1.6,[...col,255]);}
   flat(gP,cx-16,cz-18,cx-4,cz-6,y+.015,4,[160,180,200,255]);for(let i=0;i<4;i++)for(let j=0;j<4;j++)cyl(Gp,cx-14.5+i*3,y,cz-16.5+j*3,.07,.03,1.4,5,[210,230,255,255],{cap:false});
   const dx0=cx+5,dz0=cz-20,dx1=cx+20,dz1=cz-6;for(let xx=dx0;xx<=dx1;xx+=2.5){boxP(Gp,xx-.04,y,dz0-.04,xx+.04,1.3,dz0+.04,gray(60));boxP(Gp,xx-.04,y,dz1-.04,xx+.04,1.3,dz1+.04,gray(60));}
   for(let zz=dz0;zz<=dz1;zz+=2.5){boxP(Gp,dx0-.04,y,zz-.04,dx0+.04,1.3,zz+.04,gray(60));boxP(Gp,dx1-.04,y,zz-.04,dx1+.04,1.3,zz+.04,gray(60));}}
  for(let i=0;i<22;i++){const e=rnd(),tx=e<.5?p.x0+2+rnd()*3:p.x1-2-rnd()*3,tz=p.z0+3+rnd()*(p.z1-p.z0-6);tree(tx,tz);}
  boxP(Gp,p.x1-.5,y,cz+18,p.x1-.3,y+1.6,cz+24,gray(60));sign(Gs,'otr:wpark',[p.x1-.28,y+.3,cz+21],0,0,5.6,1,[1,0,0]);}
 // ---- an OTR street banner at Vine & Central Pkwy (where downtown ends)
 for(const s of [-1,1]){cyl(Gp,X.vine+s*7.2,0,Z.pkwy+8,.12,.12,6.4,6,gray(60));}boxP(Gp,X.vine-7.2,5.4,Z.pkwy+7.95,X.vine+7.2,6.4,Z.pkwy+8.05,[122,31,31,255]);
 sign(Gs,'otr:otr',[X.vine,5.5,Z.pkwy+8.06],0,0,11,.8,[0,0,1]);sign(Gs,'otr:otr',[X.vine,5.5,Z.pkwy+7.94],0,0,11,.8,[0,0,-1]);}

Object.assign(exports,{Z,X,UT,UT_END,NS,EW,REGIONS,BOXES,OTR_BOX,WEST_BOX,AREAS,LABELS,STALLS,inside,placeName,cells,fill,build,solids,dress});
