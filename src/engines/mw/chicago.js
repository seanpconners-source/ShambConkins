"use strict";
// City game: the road from Indianapolis to Chicago, Gary, and Chicago (owner, Dec 24: "a long stretch of highway from
// indianapolis to chicago. gary should be close to chicago and its a shithole. so include that. then lots of chicago
// landmarks and the city"). Condensed like the Cincinnati and Indy maps, real places in their real order, hand-placed
// from public knowledge (no map data copied):
//  - I-65 leaves the Indy map at Whitestown and runs ~6 km north through farm country (Lebanon, Lafayette/Purdue, the
//    wind farms round Remington, Rensselaer, Fair Oaks Farms, Merrillville) to Gary.
//  - GARY: the real grid round Broadway (presidents' streets west, states east, numbered avenues), boarded-up and
//    burned-out, City Methodist Church's ruin, the abandoned Union Station and Palace Theater, Hotel Gary, the Jackson 5
//    house; the Gary Works steel mill on the lake past the toll road.
//  - I-90 west along the lake: the Whiting refinery, the Illinois line, the Chicago Skyway hump over the Calumet River,
//    then the Dan Ryan north past the Sox park and Chinatown to Congress Parkway.
//  - CHICAGO: the Loop's real streets in the real order (Wacker .. Michigan west to east, Wacker .. Roosevelt north to
//    south), the river and its branches with a bascule bridge on every street, the L round the Loop, Grant Park and
//    Millennium Park on the lake, the Museum Campus, River North, the Magnificent Mile, the Gold Coast, Lincoln Park,
//    Wrigleyville, Navy Pier, Lake Michigan.
// Pure data, no DOM; indy.js merges it into the map (city.js reads IND.*).
const HX=-6142,ZJ=-2418;// I-65 north leg (x), where it meets the I-65 out of downtown Indy (z)
const ZT=-8390;// I-90: Indiana Toll Road -> Chicago Skyway
const XR=-8442;// the Dan Ryan
const GX=[['Jackson St',-6482],['Washington St',-6402],['Broadway',-6322],['Massachusetts St',-6242]];
const GZ=[['4th Ave',-8350],['5th Ave',-8270],['6th Ave',-8190],['7th Ave',-8110],['9th Ave',-8030],['11th Ave',-7950]];
const G0=GZ[0][1],G1=GZ[GZ.length-1][1];
// Chicago streets (x west->east, z north->south)
const CX={canal:-8282,wackerW:-8182,wells:-8110,lasalle:-8038,clark:-7966,dearborn:-7894,state:-7822,wabash:-7750,mich:-7678,columbus:-7582,lsd:-7482,sheffield:-7792};
const CZ={addison:-11550,fullerton:-11370,north:-11170,oak:-11020,chicago:-10930,ontario:-10850,grand:-10770,kinzie:-10690,riverN:-10634,riverS:-10598,
 wacker:-10570,lake:-10506,randolph:-10442,washington:-10378,madison:-10314,monroe:-10250,adams:-10186,jackson:-10122,vanburen:-10058,congress:-9994,
 harrison:-9930,roosevelt:-9830,mcfetridge:-9690,south:-9540};
const LAKE_X=-7460;// the lakefront downtown
const BR={x0:-8246,x1:-8202};// the river's south/north branch (between Canal St and Wacker Dr)
const CORE={x:CX.state,z:CZ.madison};// State & Madison: the middle of the city's address grid

const NS=[
 ['I-65',HX,ZT,ZJ],
 ...GX.map(([n,x])=>[n,x,G0,G1]),
 ['Dan Ryan Expy',XR,CZ.congress,ZT],
 ['Canal St',CX.canal,CZ.washington,CZ.roosevelt],
 ['Wacker Dr',CX.wackerW,CZ.wacker,CZ.roosevelt],
 ['Wells St',CX.wells,CZ.chicago,CZ.roosevelt],
 ['LaSalle St',CX.lasalle,CZ.chicago,CZ.jackson],// ends at the Board of Trade, as it does
 ['Clark St',CX.clark,CZ.addison,CZ.roosevelt],
 ['Dearborn St',CX.dearborn,CZ.oak,CZ.roosevelt],
 ['State St',CX.state,CZ.oak,CZ.roosevelt],
 ['Wabash Ave',CX.wabash,CZ.chicago,CZ.roosevelt],
 ['Michigan Ave',CX.mich,CZ.oak,CZ.roosevelt],
 ['Columbus Dr',CX.columbus,CZ.grand,CZ.mcfetridge],
 ['Lake Shore Dr',CX.lsd,CZ.addison,CZ.mcfetridge],
 ['Sheffield Ave',CX.sheffield,CZ.addison,CZ.fullerton]];
const EW=[
 ['I-90',ZT,XR,HX],
 ...GZ.map(([n,z])=>[n,z,GX[0][1],n==='5th Ave'?HX:GX[GX.length-1][1]]),// 5th Ave = the Gary exit off I-65
 ['Addison St',CZ.addison,CX.clark,CX.lsd],['Fullerton Ave',CZ.fullerton,CX.clark,CX.lsd],['North Ave',CZ.north,CX.clark,CX.lsd],['Oak St',CZ.oak,CX.clark,CX.lsd],
 ['Chicago Ave',CZ.chicago,CX.wells,CX.lsd],['Ontario St',CZ.ontario,CX.wells,CX.lsd],['Grand Ave',CZ.grand,CX.wells,CX.lsd],['Kinzie St',CZ.kinzie,CX.wells,CX.columbus],
 ['Wacker Dr',CZ.wacker,CX.wackerW,CX.lsd],['Lake St',CZ.lake,CX.wackerW,CX.mich],['Randolph St',CZ.randolph,CX.wackerW,CX.lsd],
 ['Washington St',CZ.washington,CX.canal,CX.mich],['Madison St',CZ.madison,CX.canal,CX.mich],['Monroe St',CZ.monroe,CX.wackerW,CX.lsd],
 ['Adams St',CZ.adams,CX.canal,CX.mich],['Jackson Blvd',CZ.jackson,CX.canal,CX.lsd],['Van Buren St',CZ.vanburen,CX.wackerW,CX.mich],
 ['Congress Pkwy',CZ.congress,XR,CX.columbus],// ends at Columbus Dr, Buckingham Fountain on its axis['Harrison St',CZ.harrison,CX.wackerW,CX.mich],['Roosevelt Rd',CZ.roosevelt,CX.canal,CX.lsd],
 ['McFetridge Dr',CZ.mcfetridge,CX.columbus,CX.lsd]];
const HWY=['I-90','Dan Ryan Expy'];

// where you can be
const REGIONS=[
 {x0:-6212,x1:-6072,z0:-8450,z1:-2350,name:'I-65',hwy:true},
 {x0:-6542,x1:-6102,z0:-8410,z1:-7910,name:'Gary'},
 {x0:-6552,x1:-5832,z0:-8630,z1:-8445,name:'Gary Works'},
 {x0:-8502,x1:-6082,z0:-8450,z1:-8330,name:'I-90',hwy:true},
 {x0:-8502,x1:-8382,z0:-10010,z1:-8330,name:'Dan Ryan Expy',hwy:true},
 {x0:-8452,x1:-8272,z0:-10410,z1:-9540,name:'West Loop'},
 {x0:-8382,x1:-8202,z0:-9250,z1:-9050,name:'Rate Field'},// the White Sox (real: 35th St at the Dan Ryan)
 {x0:-8302,x1:LAKE_X,z0:-10600,z1:-9540,name:'The Loop'},
 {x0:-8132,x1:LAKE_X,z0:-10940,z1:-10590,name:'River North'},
 {x0:-7982,x1:LAKE_X,z0:-11570,z1:-10930,name:'North Side'},
 {x0:LAKE_X-8,x1:-7062,z0:-10792,z1:-10748,name:'Navy Pier'},
 {x0:LAKE_X-8,x1:-7408,z0:-11430,z1:-10950,name:'Oak Street Beach'},
 {x0:LAKE_X-8,x1:-7328,z0:-9864,z1:-9716,name:'Museum Campus'}];
const WORLD={x0:-8542,z0:-11630};// merged with Indy's

// blocks
function cells(){const out=[],P=(x0,x1,z0,z1,o)=>out.push({x0,x1,z0,z1,...o});
 // Gary
 const gx=GX.map(q=>q[1]),gz=GZ.map(q=>q[1]);
 for(let i=0;i+1<gx.length;i++)for(let j=0;j+1<gz.length;j++)P(gx[i],gx[i+1],gz[j],gz[j+1],{town:'gary'});
 for(let j=0;j+1<gz.length;j++)P(gx[gx.length-1],HX-4,gz[j],gz[j+1],{town:'garyeast'});
 P(-6542,-5842,-8630,-8445,{town:'mill',noSlab:true});
 P(-8382,-8202,-9250,-9070,{town:'sox',open:'w'});// Rate Field, east of the Dan Ryan at 35th St
 // the Loop (LaSalle stops at Jackson: the Board of Trade's block runs Wells to Clark)
 const LC=[CX.wackerW,CX.wells,CX.lasalle,CX.clark,CX.dearborn,CX.state,CX.wabash,CX.mich];
 const LR=[CZ.wacker,CZ.lake,CZ.randolph,CZ.washington,CZ.madison,CZ.monroe,CZ.adams,CZ.jackson,CZ.vanburen,CZ.congress,CZ.harrison,CZ.roosevelt];
 for(let j=0;j+1<LR.length;j++)for(let i=0;i+1<LC.length;i++){let x0=LC[i],x1=LC[i+1];const south=LR[j]>=CZ.jackson;if(south&&x0===CX.lasalle)continue;if(south&&x0===CX.wells)x1=CX.clark;P(x0,x1,LR[j],LR[j+1],{town:'loop'});}
 // Grant Park side (east of Michigan only Wacker, Randolph, Monroe, Jackson, Congress, Roosevelt go through)
 const GR=[CZ.wacker,CZ.randolph,CZ.monroe,CZ.jackson,CZ.congress,CZ.roosevelt];
 for(let j=0;j+1<GR.length;j++){P(CX.mich,CX.columbus,GR[j],GR[j+1],{town:'grant'});if(GR[j]===CZ.congress)continue;P(CX.columbus,CX.lsd,GR[j],GR[j]===CZ.jackson?CZ.roosevelt:GR[j+1],{town:'grant'});}
 P(CX.mich,CX.columbus,CZ.roosevelt,CZ.south,{town:'campus',noSlab:true});P(CX.columbus,CX.lsd,CZ.roosevelt,CZ.mcfetridge,{town:'campus'});P(CX.columbus,CX.lsd,CZ.mcfetridge,CZ.south,{town:'campus',noSlab:true});
 // the Loop's south edge (south of Roosevelt, west of Michigan): South Loop
 const SC=[CX.wackerW,CX.wells,CX.clark,CX.dearborn,CX.state,CX.wabash,CX.mich];
 for(let i=0;i+1<SC.length;i++)P(SC[i],SC[i+1],CZ.roosevelt,CZ.south,{town:'southloop',open:'s'});
 // West Loop: west of Canal
 const WR=[CZ.washington,CZ.madison,CZ.adams,CZ.jackson,CZ.congress,CZ.roosevelt];
 for(let j=0;j+1<WR.length;j++)P(-8446,CX.canal,WR[j],WR[j+1],{town:'westloop',open:'w'});
 // River North: the riverfront row (river edge to Kinzie), then Kinzie .. Chicago Ave
 const RC=[CX.wells,CX.lasalle,CX.clark,CX.dearborn,CX.state,CX.wabash,CX.mich,CX.columbus];
 for(let i=0;i+1<RC.length;i++)P(RC[i],RC[i+1],CZ.kinzie,CZ.riverN,{town:'rivern',riverfront:true});
 P(CX.columbus,CX.lsd,CZ.grand,CZ.riverN,{town:'rivern',riverfront:true});
 const NC=[CX.wells,CX.lasalle,CX.clark,CX.dearborn,CX.state,CX.wabash,CX.mich,CX.columbus];
 for(let i=0;i+1<NC.length;i++)P(NC[i],NC[i+1],CZ.grand,CZ.kinzie,{town:NC[i]>=CX.mich?'mag':'rivern'});
 const NC2=[CX.wells,CX.lasalle,CX.clark,CX.dearborn,CX.state,CX.wabash,CX.mich,CX.lsd];
 for(const [z0,z1] of [[CZ.ontario,CZ.grand],[CZ.chicago,CZ.ontario]])for(let i=0;i+1<NC2.length;i++)P(NC2[i],NC2[i+1],z0,z1,{town:NC2[i]>=CX.wabash?'mag':'rivern'});
 // the north side
 for(const [x0,x1] of [[CX.clark,CX.dearborn],[CX.dearborn,CX.state],[CX.state,CX.mich],[CX.mich,CX.lsd]])P(x0,x1,CZ.oak,CZ.chicago,{town:'goldcoast'});
 P(CX.clark,CX.lsd,CZ.north,CZ.oak,{town:'goldcoast'});P(CX.clark,CX.lsd,CZ.fullerton,CZ.north,{town:'lincolnpark'});
 P(CX.clark,CX.sheffield,CZ.addison,CZ.fullerton,{town:'wrigleyville'});P(CX.sheffield,CX.lsd,CZ.addison,CZ.fullerton,{town:'lincolnpark'});
 // the lakefront: Navy Pier, Oak Street Beach, the Museum Campus point
 P(LAKE_X-8,-7062,-10792,-10748,{town:'pier',noSlab:true});
 P(LAKE_X-8,-7408,-11430,-10950,{town:'beach',noSlab:true});
 P(LAKE_X-8,-7328,-9864,-9716,{town:'point',noSlab:true});
 // riverfront cells: the sidewalk on the river side is the Riverwalk; cells with an `open` side have no street there
 const ROAD=12,WALK=4.5,h=ROAD/2,w=ROAD/2+WALK;
 for(const c of out){if(c.noSlab)continue;if(c.riverfront){c.walk={x0:c.x0+h,x1:c.x1-h,z0:c.z0+h,z1:c.z1};c.lot={x0:c.x0+w,x1:c.x1-w,z0:c.z0+w,z1:c.z1-5};c.keep=true;}
  else if(c.open){c.walk={x0:c.x0+h,x1:c.x1-h,z0:c.z0+h,z1:c.z1-h};c.lot={x0:c.x0+w,x1:c.x1-w,z0:c.z0+w,z1:c.z1-w};if(c.open==='s'){c.walk.z1=c.z1;c.lot.z1=c.z1-4;}if(c.open==='w'){c.walk.x0=c.x0;c.lot.x0=c.x0+4;}c.keep=true;}}
 return out;}

const LANDMARKS=[
 // the Loop
 {id:'willis',name:'Willis Tower',x0:CX.wackerW,z0:CZ.adams},
 {id:'cbot',name:'Chicago Board of Trade',x0:CX.wells,z0:CZ.jackson},
 {id:'daley',name:'Daley Plaza',x0:CX.clark,z0:CZ.randolph},
 {id:'chitheatre',name:'The Chicago Theatre',x0:CX.state,z0:CZ.lake},
 {id:'cityhallchi',name:'City Hall',x0:CX.lasalle,z0:CZ.randolph},
 {id:'unionchi',name:'Union Station',x0:-8446,z0:CZ.adams},
 {id:'firehouse',name:'Firehouse 51',x0:-8446,z0:CZ.washington},
 {id:'millennium',name:'Millennium Park',x0:CX.mich,z0:CZ.randolph},
 {id:'artinst',name:'The Art Institute of Chicago',x0:CX.mich,z0:CZ.monroe},
 {id:'aon',name:'Aon Center',x0:CX.mich,z0:CZ.wacker},// real: west of Columbus, Lake to Randolph (Prudential Plaza beside it on Michigan)
 {id:'lakeshoreeast',name:'Lakeshore East',x0:CX.columbus,z0:CZ.wacker},// east of Columbus, Aqua on its west edge
 {id:'maggie',name:'Maggie Daley Park',x0:CX.columbus,z0:CZ.randolph},
 {id:'buckingham',name:'Buckingham Fountain',x0:CX.columbus,z0:CZ.jackson},
 {id:'field',name:'The Field Museum',x0:CX.columbus,z0:CZ.roosevelt},
 {id:'soldier',name:'Soldier Field',x0:CX.columbus,z0:CZ.mcfetridge},
 {id:'shedd',name:'Shedd Aquarium',x0:LAKE_X-8,z0:-9864},
 // north of the river
 {id:'marina',name:'Marina City',x0:CX.dearborn,z0:CZ.kinzie},
 {id:'trump',name:'Riverfront Tower',x0:CX.state,z0:CZ.kinzie},
 {id:'wrigleybldg',name:'Wrigley Building',x0:CX.wabash,z0:CZ.kinzie},
 {id:'tribune',name:'Tribune Tower',x0:CX.mich,z0:CZ.kinzie},
 {id:'beef',name:'The Original Beef of Chicagoland',x0:CX.wells,z0:CZ.grand},
 {id:'watertower',name:'Water Tower',x0:CX.state,z0:CZ.oak},
 {id:'hancock',name:'John Hancock Center',x0:CX.mich,z0:CZ.oak},
 {id:'lpzoo',name:'Lincoln Park',x0:CX.clark,z0:CZ.fullerton},
 {id:'wrigley',name:'Wrigley Field',x0:CX.clark,z0:CZ.addison},
 {id:'navypier',name:'Navy Pier',x0:LAKE_X-8,z0:-10792},
 {id:'oakbeach',name:'Oak Street Beach',x0:LAKE_X-8,z0:-11430},
 // Gary
 {id:'methodist',name:'City Methodist Church (ruins)',x0:-6402,z0:-8270},
 {id:'garyunion',name:'Gary Union Station (abandoned)',x0:-6402,z0:-8350},
 {id:'hotelgary',name:'Hotel Gary',x0:-6322,z0:-8350},
 {id:'palace',name:'Palace Theater (abandoned)',x0:-6322,z0:-8190},
 {id:'jackson5',name:'The Jackson 5 house',x0:-6482,z0:-8030},
 {id:'garyworks',name:'Gary Works',x0:-6542,z0:-8630},
 {id:'steelyard',name:'U.S. Steel Yard',x0:-6482,z0:-8350},// the RailCats' ballpark by the toll road
 {id:'ratefield',name:'Rate Field',x0:-8382,z0:-9250}];

// what stands on the landmark cells. ctx = {blds,parks,lots,plazas,R,pick,split}
function special(c,lm,ctx){const {blds,lots,plazas,R,pick}=ctx,L=c.lot,cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2;
 switch(lm.id){
 case 'steelyard':ctx.parks.push({...L,kind:'ballpark',label:'lm:steelyard'});return true;
 case 'ratefield':ctx.parks.push({...L,kind:'ballpark',label:'lm:ratefield'});return true;
 case 'willis':{// nine square tubes bundled 3 x 3, dropping off at different heights (floors x 2.2 m), the black skin
  const s=(L.x1-L.x0)/3,t=Math.min(s,(L.z1-L.z0)/3),x0=cx-1.5*s,z0=cz-1.5*t;const F=[[50,90,66],[66,108,108],[50,90,90]];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)blds.push({x0:x0+i*s,x1:x0+(i+1)*s,z0:z0+j*t,z1:z0+(j+1)*t,h:F[j][i]*2.2,style:'blackglass',lm:j===1&&i===1?'willis':'willis-tube',su:s/2,sv:8});
  plazas.push({kind:'plaza',x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1});return true;}
 case 'cbot':// the Board of Trade: an art deco tower at the end of LaSalle St, pyramid roof (Ceres on top)
  blds.push({x0:L.x0,x1:L.x1,z0:L.z0+2,z1:L.z1,h:30,style:'limestone',shop:true});blds.push({x0:CX.lasalle-18,x1:CX.lasalle+18,z0:L.z0+2,z1:L.z0+34,y0:30,h:68,style:'limestone',lm:'cbot',roof:'pyramid'});return true;
 case 'daley':// Daley Plaza: the rusty Daley Center tower at the back, the Picasso in front
  blds.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:cz-2,h:110,style:'rust',lm:'daleyctr'});plazas.push({kind:'plaza',x0:L.x0,x1:L.x1,z0:cz-2,z1:L.z1,picasso:true});return true;
 case 'chitheatre':blds.push({x0:L.x0,x1:L.x0+22,z0:L.z0,z1:L.z1,h:24,style:'terracotta',lm:'chitheatre'});blds.push({x0:L.x0+22,x1:L.x1,z0:L.z0,z1:L.z1,h:60,style:'stone',shop:true});return true;
 case 'cityhallchi':blds.push({...L,h:48,style:'limestone',lm:'cityhallchi'});return true;
 case 'unionchi':blds.push({x0:L.x0+2,x1:L.x1-2,z0:L.z0+4,z1:L.z1-4,h:26,style:'limestone',lm:'unionchi'});return true;
 case 'firehouse':blds.push({x0:L.x1-24,x1:L.x1,z0:L.z0+6,z1:L.z0+30,h:9,style:'brick',lm:'firehouse',extDoors:[{side:'e',at:8,w:4,h:4.2,kind:'garage',col:[170,30,26,255]},{side:'e',at:16,w:4,h:4.2,kind:'garage',col:[170,30,26,255]}]});
  blds.push({x0:L.x0,x1:L.x1-30,z0:L.z0,z1:L.z1,h:22+R()*20,style:'brick',shop:true});return true;
 case 'millennium':plazas.push({kind:'millennium',x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1});return true;
 case 'artinst':blds.push({x0:L.x0+2,x1:L.x0+40,z0:L.z0+6,z1:L.z1-6,h:16,style:'limestone',lm:'artinst'});plazas.push({kind:'lawn',x0:L.x0+40,x1:L.x1,z0:L.z0,z1:L.z1});return true;
 case 'aon':blds.push({x0:L.x1-36,x1:L.x1-4,z0:L.z1-36,z1:L.z1-4,h:200,style:'aon',lm:'aon'});blds.push({x0:L.x0+4,x1:L.x0+30,z0:L.z1-30,z1:L.z1-4,h:120,style:'stone',roof:'flat'});blds.push({x0:L.x0+6,x1:L.x0+28,z0:L.z1-62,z1:L.z1-36,h:140,style:'chiglass',roof:'pyramid'});plazas.push({kind:'plaza',...L});return true;
 case 'lakeshoreeast':blds.push({x0:L.x0+4,x1:L.x0+26,z0:L.z0+4,z1:L.z0+26,h:150,style:'chiglass',lm:'aqua'});blds.push({x0:L.x1-30,x1:L.x1-4,z0:L.z1-30,z1:L.z1-4,h:110,style:'glass'});plazas.push({kind:'lawn',...L});return true;
 case 'maggie':plazas.push({kind:'lawn',...L,trees:true});return true;
 case 'buckingham':plazas.push({kind:'buckingham',x:cx,z:CZ.congress,...L});return true;
 case 'field':blds.push({x0:L.x0+6,x1:L.x1-6,z0:L.z0+20,z1:L.z1-20,h:22,style:'limestone',lm:'field'});plazas.push({kind:'lawn',...L});return true;
 case 'soldier':plazas.push({kind:'soldier',x0:c.x0+8,x1:c.x1-8,z0:c.z0+8,z1:c.z1-4});blds.push({x0:c.x0+22,x1:c.x1-22,z0:c.z0+26,z1:c.z1-20,h:14,style:'limestone',lm:'soldier'});return true;
 case 'shedd':blds.push({x0:c.x0+28,x1:c.x0+78,z0:c.z0+48,z1:c.z0+98,h:14,style:'limestone',lm:'shedd'});blds.push({x0:c.x1-34,x1:c.x1-10,z0:c.z0+16,z1:c.z0+40,h:9,style:'limestone',lm:'adler'});plazas.push({kind:'lawn',x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1});return true;
 case 'marina':plazas.push({kind:'marina',x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1});{const r=Math.min(12,(L.z1-L.z0)/2-1);for(const k of [-1,1]){const x=cx+k*(r+2.5),z=cz;blds.push({x0:x-r*.7,x1:x+r*.7,z0:z-r*.7,z1:z+r*.7,h:2,style:'concrete',lm:'marina-core',hidden:true});}}return true;
 case 'trump':blds.push({x0:L.x0+3,x1:L.x1-3,z0:L.z0+4,z1:L.z1-2,h:60,style:'chiglass',lm:'trump'});blds.push({x0:L.x0+8,x1:L.x1-8,z0:L.z0+8,z1:L.z1-6,y0:60,h:60,style:'chiglass',lm:'trump2'});blds.push({x0:L.x0+13,x1:L.x1-13,z0:L.z0+11,z1:L.z1-10,y0:120,h:52,style:'chiglass',lm:'trump3'});return true;
 case 'wrigleybldg':blds.push({x0:L.x0+2,x1:cx-3,z0:L.z0+2,z1:L.z1-2,h:52,style:'terracotta',lm:'wrigleybldg'});blds.push({x0:cx+3,x1:L.x1-2,z0:L.z0+2,z1:L.z1-2,h:34,style:'terracotta',lm:'wrigleybldg2'});return true;
 case 'tribune':blds.push({x0:L.x0+4,x1:L.x0+30,z0:L.z0+2,z1:L.z0+30,h:110,style:'limestone',lm:'tribune'});blds.push({x0:L.x0+30,x1:L.x1-4,z0:L.z0+2,z1:L.z1-4,h:20,style:'limestone',shop:true});return true;
 case 'beef':blds.push({x0:L.x0+2,x1:L.x0+18,z0:L.z1-16,z1:L.z1,h:7,style:'brick',lm:'beef',shop:true});blds.push({x0:L.x0+20,x1:L.x1,z0:L.z0,z1:L.z1,h:20+R()*30,style:'brickTan',shop:true});blds.push({x0:L.x0,x1:L.x0+18,z0:L.z0,z1:L.z1-18,h:14,style:'brick'});return true;
 case 'watertower':blds.push({x0:L.x0+8,x1:L.x0+30,z0:L.z0+8,z1:L.z0+30,h:16,style:'limestone',lm:'watertower'});plazas.push({kind:'lawn',x0:L.x0,x1:L.x0+40,z0:L.z0,z1:L.z1,trees:true});blds.push({x0:L.x0+44,x1:L.x1,z0:L.z0,z1:L.z1,h:90,style:'stone',shop:true,lm:'wtplace'});return true;
 case 'hancock':blds.push({x0:L.x0+4,x1:L.x0+40,z0:L.z0+6,z1:L.z0+36,h:4,style:'blackglass',lm:'hancock-base',hidden:true});blds.push({x0:L.x0+46,x1:L.x1-6,z0:L.z0,z1:L.z1,h:40+R()*40,style:'concrete',shop:true});return true;
 case 'lpzoo':plazas.push({kind:'lawn',...L,trees:true,zoo:true});return true;
 case 'wrigley':plazas.push({kind:'wrigley',x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1});{const W=L.x1-L.x0,D=L.z1-L.z0;// the grandstand round home plate (the Clark & Addison corner), bleachers in the outfield
   blds.push({x0:L.x0,x1:L.x0+W*.42,z0:L.z0,z1:L.z0+10,h:16,style:'brick',lm:'wrigley-stand'});blds.push({x0:L.x0,x1:L.x0+10,z0:L.z0+10,z1:L.z0+D*.55,h:16,style:'brick',lm:'wrigley-stand'});
   blds.push({x0:L.x1-8,x1:L.x1,z0:L.z0+D*.25,z1:L.z1,h:9,style:'brick',lm:'wrigley-bleach'});blds.push({x0:L.x0+W*.35,x1:L.x1,z0:L.z1-8,z1:L.z1,h:9,style:'brick',lm:'wrigley-bleach'});}return true;
 case 'navypier':plazas.push({kind:'navypier',x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1});blds.push({x0:c.x0+60,x1:c.x0+200,z0:c.z0+3,z1:c.z0+14,h:9,style:'brickTan',lm:'pier-shed',row:true});blds.push({x0:c.x1-36,x1:c.x1-4,z0:c.z0+4,z1:c.z1-4,h:14,style:'brickTan',lm:'ballroom'});return true;
 case 'oakbeach':plazas.push({kind:'beach',x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1});return true;
 // Gary
 case 'methodist':blds.push({x0:L.x0+6,x1:L.x0+30,z0:L.z0+4,z1:L.z1-8,h:3,style:'garystone',lm:'methodist',hidden:true});plazas.push({kind:'weeds',...L});blds.push({x0:L.x1-14,x1:L.x1-4,z0:L.z0+4,z1:L.z0+14,h:28,style:'garystone',lm:'methodist-tower'});return true;
 case 'garyunion':blds.push({x0:L.x0+6,x1:L.x1-6,z0:L.z0+4,z1:L.z0+24,h:13,style:'garyunion',lm:'garyunion'});plazas.push({kind:'weeds',...L});return true;
 case 'hotelgary':blds.push({x0:L.x0+4,x1:L.x0+26,z0:L.z0+4,z1:L.z0+26,h:38,style:'garybrick',lm:'hotelgary'});blds.push({x0:L.x0+30,x1:L.x1,z0:L.z0,z1:L.z1,h:8,style:'garybrick',base:'garystore',shop:false});return true;
 case 'palace':blds.push({x0:L.x0+2,x1:L.x0+28,z0:L.z0+2,z1:L.z1-10,h:14,style:'garybrick',lm:'palace'});plazas.push({kind:'weeds',x0:L.x0+30,x1:L.x1,z0:L.z0,z1:L.z1});return true;
 case 'jackson5':blds.push({x0:L.x0+8,x1:L.x0+16,z0:L.z1-16,z1:L.z1-6,h:3.4,style:'j5',lm:'jackson5',roof:'gable',roofCol:[70,64,60,255]});plazas.push({kind:'sign',key:'lm:j5',x:L.x0+12,z:L.z1-2,w:3.6});return true;
 case 'garyworks':plazas.push({kind:'mill',x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1});mill(c,ctx);return true;}
 return false;}
// Gary Works: long rusty mill sheds, blast furnaces, stoves, stacks, ore piles (the drawn kit is in chiWorld.js)
function mill(c,{blds}){blds.push({x0:c.x0+40,x1:c.x0+300,z0:c.z0+70,z1:c.z0+110,h:24,style:'rust',lm:'millshed',row:true});blds.push({x0:c.x0+330,x1:c.x0+560,z0:c.z0+60,z1:c.z0+100,h:30,style:'rust',lm:'millshed',row:true});
 blds.push({x0:c.x0+40,x1:c.x0+200,z0:c.z0+130,z1:c.z0+160,h:16,style:'rust',lm:'millshed',row:true});}

// the plain blocks (towns). Returns true when it filled the cell.
function fill(c,{blds,lots,plazas,R,pick,split}){const L=c.lot;
 switch(c.town){
 case 'loop':case 'rivern':case 'southloop':case 'westloop':case 'mag':{
  const d=Math.hypot(c.cx-CORE.x,(c.cz-CORE.z)*1.1),core=d<330,mid=d<620;
  // the L's two-storey buildings under the tracks stay low on the near side; otherwise towers by distance from State & Madison
  if(c.town==='southloop'||c.town==='westloop'){if(R()<.35){fillOld(c,L,blds,R,pick);return true;}}
  if(c.town==='mag'){blds.push({...L,h:12,style:pick(['limestone','stone','terracotta']),shop:true,mag:true});const i=7+R()*4;blds.push({x0:L.x0+i,x1:L.x1-i,z0:L.z0+i,z1:L.z1-i,y0:12,h:40+R()*90,style:pick(['glass','chiglass','stone','concrete'])});return true;}
  if(core&&R()<.6||mid&&R()<.3){const st=pick(['glass','chiglass','blackglass','stone','limestone','glassGreen','glassBlue']),h=(core?110:60)+R()*(core?120:70);
   blds.push({...L,h:16,style:pick(['stone','limestone']),shop:true});const inset=4+R()*5;blds.push({x0:L.x0+inset,x1:L.x1-inset,z0:L.z0+inset,z1:L.z1-inset,y0:16,h,style:st,roof:R()<.25?'crown':'flat'});return true;}
  if(R()<.06&&!core){lots.push({...L,cars:true});return true;}
  const hi=core?[45,110]:mid?[24,70]:[14,40];split(L,r=>{blds.push({...r,h:hi[0]+R()*(hi[1]-hi[0]),style:pick(['brickTan','stone','limestone','terracotta','concrete','glass','brick']),shop:R()<.75});});return true;}
 case 'grant':plazas.push({kind:'lawn',...L,trees:true});return true;
 case 'campus':lots.push({...L,cars:true});return true;
 case 'goldcoast':{if(L.x1-L.x0>200){// one wide block: a row of lakefront high-rises along Lake Shore Dr, greystones behind
   for(let z=L.z0;z<L.z1-24;z+=40){blds.push({x0:L.x1-34,x1:L.x1-6,z0:z+4,z1:z+30,h:50+R()*70,style:pick(['concrete','stone','glass','brickTan'])});}
   for(let x=L.x0+4;x<L.x1-60;x+=9){if(R()<.15)continue;blds.push({x0:x,x1:x+8,z0:L.z1-14,z1:L.z1,h:11,style:'brownstone',row:true,su:8,sv:11});blds.push({x0:x,x1:x+8,z0:L.z0,z1:L.z0+14,h:11,style:'brownstone',row:true,su:8,sv:11});}
   return true;}
  if(R()<.5){blds.push({...L,h:30+R()*60,style:pick(['concrete','stone','brickTan']),shop:R()<.4});return true;}
  for(let x=L.x0;x<L.x1-7;x+=8.5)for(const s of ['n','s']){const z0=s==='s'?L.z1-14:L.z0;blds.push({x0:x,x1:x+8,z0,z1:z0+14,h:10+R()*3,style:'brownstone',row:true,su:8,sv:11});}return true;}
 case 'lincolnpark':plazas.push({kind:'lawn',...L,trees:true});return true;
 case 'wrigleyville':return false;
 case 'gary':{// a shithole: boarded brick storefronts, burned-out frame houses, empty lots of weeds and tires, the odd house still lived in
  const sides=['n','s'];for(const sd of sides){let x=L.x0+1;while(x<L.x1-8){const r=R(),w=Math.min(9+R()*5,L.x1-x);
   if(r<.38){plazas.push({kind:'weeds',x0:x,x1:x+w,z0:sd==='s'?L.z1-22:L.z0,z1:sd==='s'?L.z1:L.z0+22});}
   else if(r<.66)blds.push({x0:x,x1:x+w,z0:sd==='s'?L.z1-16:L.z0,z1:sd==='s'?L.z1:L.z0+16,h:7+R()*4,style:'garybrick',base:'garystore',row:true,front:sd});
   else if(r<.85){const d=10;blds.push({x0:x+1,x1:x+w-1,z0:sd==='s'?L.z1-d-6:L.z0+6,z1:sd==='s'?L.z1-6:L.z0+6+d,h:5.5,style:R()<.5?'burnt':'garysiding',roof:'gable',roofCol:R()<.5?[40,36,34,255]:[80,70,64,255],row:true,burnt:R()<.4});}
   else{const d=10;blds.push({x0:x+1,x1:x+w-1,z0:sd==='s'?L.z1-d-6:L.z0+6,z1:sd==='s'?L.z1-6:L.z0+6+d,h:5.5,style:'garysiding',roof:'gable',roofCol:[90,82,76,255],row:true});}
   x+=w+1;}}
  return true;}
 case 'garyeast':{if(R()<.5)lots.push({...L,cars:true,cracked:true});else plazas.push({kind:'weeds',...L});return true;}
 case 'mill':return true;}
 return false;}
function fillOld(c,L,blds,R,pick){// low old brick buildings (lofts, warehouses)
 let x=L.x0;while(x<L.x1-6){const w=Math.min(L.x1-x,12+R()*14);blds.push({x0:x,x1:x+w,z0:L.z0,z1:L.z1,h:12+R()*16,style:pick(['brick','brickTan','warehouse']),shop:R()<.5});x+=w;}}

// ---------------------------------------------------------------- water: the Chicago River + branches, Lake Michigan, the Calumet River
// Dec 26: the lake goes on east past the breakwater to its real Indiana dunes / Michigan shore (Michigan City, then north-east
// toward St. Joseph); it used to end in a straight wall at x -5042
const LAKE=[[LAKE_X,-11830],[-3700,-11830],[-3930,-11100],[-4240,-10400],[-4580,-9720],[-4860,-9180],[-4960,-8900],[-5042,-8630],[-7142,-8630],[-7342,-8930],[-7342,CZ.south],[LAKE_X,CZ.south],[LAKE_X,-9716],[-7328,-9716],[-7328,-9864],[LAKE_X,-9864],
 [LAKE_X,-10748],[-7062,-10748],[-7062,-10792],[LAKE_X,-10792],[LAKE_X,-10950],[-7408,-10950],[-7408,-11430],[LAKE_X,-11430]];
const WATER=[
 {name:'Chicago River',pts:[[BR.x0,CZ.riverN],[LAKE_X,CZ.riverN],[LAKE_X,CZ.riverS],[BR.x1,CZ.riverS],[BR.x1,-9536],[BR.x0,-9536],[BR.x0,CZ.riverS]],river:true,y:-3},
 {name:'Chicago River',pts:[[BR.x0,-10990],[BR.x1,-10990],[BR.x1,CZ.riverN],[BR.x0,CZ.riverN]],river:true,y:-3},
 {name:'Lake Michigan',pts:LAKE,lake:true,y:-1},
 {name:'Calumet River',pts:[[-7792,-8830],[-7722,-8830],[-7722,-7930],[-7792,-7930]],river:true,y:-3}];
const BRIDGES=[
 ...[CZ.washington,CZ.madison,CZ.adams,CZ.jackson,CZ.congress,CZ.roosevelt].map(z=>({x0:BR.x0-4,x1:BR.x1+4,z0:z-8,z1:z+8,kind:'bascule'})),
 ...[CX.wells,CX.lasalle,CX.clark,CX.dearborn,CX.state,CX.wabash,CX.mich,CX.columbus,CX.lsd].map(x=>({x0:x-8,x1:x+8,z0:CZ.riverN-4,z1:CZ.riverS+4,kind:'bascule'})),
 {x0:LAKE_X-8,x1:-7062,z0:-10792,z1:-10748,kind:'pier'},
 {x0:-7982,x1:-7532,z0:ZT-10,z1:ZT+10,kind:'skyway'}];
const SKY={x0:-7982,x1:-7532,top:14};
function heightAt(x,z){if(Math.abs(z-ZT)<10&&x>SKY.x0&&x<SKY.x1)return SKY.top*Math.sin(Math.PI*(x-SKY.x0)/(SKY.x1-SKY.x0));return 0;}
function inPoly(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
const WBOX=WATER.map(w=>({x0:Math.min(...w.pts.map(p=>p[0])),x1:Math.max(...w.pts.map(p=>p[0])),z0:Math.min(...w.pts.map(p=>p[1])),z1:Math.max(...w.pts.map(p=>p[1]))}));
function waterAt(x,z){if(z>-7830)return null;for(let i=0;i<WATER.length;i++){const b=WBOX[i];if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;if(inPoly(WATER[i].pts,x,z))return WATER[i];}return null;}
const inWater=(x,z)=>!!waterAt(x,z);
const onBridge=(x,z)=>BRIDGES.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1);
// a water box minus the bridges that cross it
function cutBridges(q){let parts=[q];for(const b of BRIDGES){const nx=[];for(const p of parts){if(p.z1<=b.z0||p.z0>=b.z1||p.x1<=b.x0||p.x0>=b.x1){nx.push(p);continue;}
  const alongX=b.x1-b.x0<b.z1-b.z0;// a north-south bridge over an east-west river: cut the x range; else the z range
  if(alongX){if(p.x0<b.x0)nx.push({...p,x1:b.x0});if(p.x1>b.x1)nx.push({...p,x0:b.x1});}else{if(p.z0<b.z0)nx.push({...p,z1:b.z0});if(p.z1>b.z1)nx.push({...p,z0:b.z1});}}parts=nx;}return parts;}

// ---------------------------------------------------------------- the road north: exits, overpasses, the L
const EXITS=[[-2930,'LEBANON 1 MI'],[-3730,'LAFAYETTE  PURDUE  EXIT 172'],[-4630,'REMINGTON  EXIT 201'],[-5430,'RENSSELAER  EXIT 215'],[-6230,'FAIR OAKS FARMS  EXIT 220'],
 [-7030,'MERRILLVILLE  EXIT 253'],[-7680,'GARY  I-90  CHICAGO 2 MI']];
const OVERPASSES=[-3430,-4930,-6430,-7430];
// the elevated Loop: Lake St (Wells..Wabash), Wabash (Lake..Van Buren), Van Buren (Wabash..Wells), Wells (Van Buren..Lake)
const LOOP_L=[[CX.wells,CZ.lake],[CX.wabash,CZ.lake],[CX.wabash,CZ.vanburen],[CX.wells,CZ.vanburen]];
const L_Y=7;// deck height
// solid things that aren't buildings: the L's columns (at the curbs, every 18 m), the mill fence
function solids(){const out=[];for(let i=0;i<4;i++){const [ax,az]=LOOP_L[i],[bx,bz]=LOOP_L[(i+1)%4],alongX=az===bz,a=alongX?Math.min(ax,bx):Math.min(az,bz),b=alongX?Math.max(ax,bx):Math.max(az,bz);
  for(let t=a+12;t<b-10;t+=18)for(const s of [-1,1]){const x=alongX?t:ax+s*6.1,z=alongX?az+s*6.1:t;out.push({x0:x-.25,x1:x+.25,z0:z-.25,z1:z+.25,top:L_Y,kind:'pillar'});}}
 return out;}

// zones for the world meshes: 'h' = the road north of the Indy map, 'k' = Gary + Chicago
function zoneOf(x,z){if(z>-4330||x>-5042)return null;return z>-7830?'h':'k';}
function placeName(x,z){if(z>-3030||x>-5842)return null;
 const w=onBridge(x,z)?null:waterAt(x,z);if(w)return w.name;
 if(Math.abs(z-ZT)<20&&x>SKY.x0&&x<SKY.x1)return 'Chicago Skyway';
 // south of Gary everything is the I-65 corridor (fields, exits, the shoulders), whatever the distance from the road
 if(z>-7890)return z>-4130?'I-65 · Boone County':z>-5530?'I-65 · Tippecanoe County':z>-6830?'I-65 · Jasper County':'I-65 · Lake County';
 if(x>-6562&&x<-6082&&z>-8420&&z<-7910)return 'Gary, IN';
 if(x>-6562&&x<-5822&&z>-8640&&z<-8440)return 'Gary Works · Gary, IN';
 if(Math.abs(z-ZT)<70)return x>-6942?'I-90 · Gary, IN':'I-90 · Chicago';
 if(Math.abs(x-XR)<70&&z>-10010)return 'Dan Ryan Expressway';
 const lm=LANDMARKS.find(l=>{const c=CELLS_BY.get(l.x0+','+l.z0);return c&&x>=c.x0&&x<=c.x1&&z>=c.z0&&z<=c.z1;});if(lm)return lm.name;
 if(z<CZ.fullerton)return 'Wrigleyville · Chicago';if(z<CZ.north)return 'Lincoln Park · Chicago';if(z<CZ.chicago)return 'Gold Coast · Chicago';
 if(z<CZ.riverN)return x>CX.wabash-6?'Magnificent Mile · Chicago':'River North · Chicago';
 if(z>CZ.roosevelt+320)return x>-6942?'Northwest Indiana':'South Side · Chicago';if(z>CZ.roosevelt)return 'South Loop · Chicago';if(x<CX.canal+8)return 'West Loop · Chicago';return 'The Loop · Chicago';}
const CELLS_BY=new Map(cells().map(c=>[c.x0+','+c.z0,c]));

Object.assign(exports,{HX,ZJ,ZT,XR,GX,GZ,CX,CZ,LAKE_X,BR,CORE,NS,EW,HWY,REGIONS,WORLD,cells,LANDMARKS,special,fill,WATER,BRIDGES,SKY,heightAt,waterAt,inWater,onBridge,cutBridges,
 EXITS,OVERPASSES,LOOP_L,L_Y,solids,zoneOf,placeName,inPoly});
