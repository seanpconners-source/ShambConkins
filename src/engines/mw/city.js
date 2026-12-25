// Open-world city game (working id 'midwest'): the map. Downtown Cincinnati, condensed like the classic open-world games
// do: the real street grid in the real order (Central Ave .. Broadway west to east, 9th .. 2nd north to south), blocks
// about half their real size, the landmarks on their real blocks (Fountain Square at 5th & Vine, Carew Tower across Vine,
// the Great American Tower with its tiara at 4th & Broadway, the P&G twin towers, the Contemporary Arts Center, City Hall,
// the ballpark on the river, the blue Roebling suspension bridge to Covington). Hand-placed from public knowledge of the
// city (no map data copied). Pure data + helpers, no DOM: Node tests can load it.
// Space: metres, X = east, Z = south (north is -Z), Y up. Ground is y 0 except the bridge deck (heightAt).
const {seededRandom}=require("src/utils.js");
const RP=require("src/engines/mw/ramps.js");
const TR=require("src/engines/mw/terrain.js");
const IND=require("src/engines/mw/indy.js");

const ROAD=12,WALK=4.5,LANE=2.75;// carriageway width, sidewalk width, lane centre offset from the street's middle
const NS=[// [name, x, z from, z to]
 ['Central Ave',-288,-336,336],['Plum St',-216,-336,252],['Elm St',-144,-336,252],['Race St',-72,-336,252],['Vine St',0,-336,336],
 ['Walnut St',72,-336,780],['Main St',144,-336,336],['Sycamore St',216,-336,252],['Broadway',288,-336,336],
 ['Madison Ave',-72,620,780],['Scott St',216,620,780],
 // east along the Kentucky shore (owner, Dec 20): Newport, Bellevue's Fairfield Avenue strip, Dayton. Bellevue's cross
 // streets in their real order from the owner's map (Dec 21: Lafayette, Taylor, Washington, Foote, Ward; Slow Ride just
 // north-east of the Taylor corner), blocks about half their real ~140 m
 ['Lafayette Ave',400,620,780],['Taylor Ave',480,620,780],['Washington Ave',560,620,780],['Foote Ave',640,620,780],['Ward Ave',720,620,780],["O'Fallon Ave",800,620,780],
 ['Dayton Ave',900,620,876],['',1078,620,620],
 ...IND.NS];
const EW=[// [name, z, x from, x to]
 ['9th St',-336,-600,288],['8th St',-252,-288,288],['7th St',-168,-288,288],['6th St',-84,-288,288],['5th St',0,-288,288],
 ['4th St',84,-288,288],['3rd St',168,-288,288],['2nd St',252,-288,288],['Mehring Way',336,-288,288],
 ['Riverside Dr',620,-72,1078],['4th St (KY)',780,-72,216],['Fairfield Ave',700,400,900],['Prospect St',780,400,800],
 ...IND.EW];
// the river and the bridge (Walnut St crosses on the Roebling)
const RIVER={z0:352,z1:604,y:-5};
const BRIDGE={x:72,z0:346,z1:610,top:7,towers:[372,584],w:11};
const WORLD=IND.WORLD,CINCY=IND.CINCY;// the whole map (Cincinnati + the road to Indy + Indy); CINCY = the old box
// the Licking River between Covington and Newport (Riverside Dr crosses it on a short bridge)
const LICKING={x0:330,x1:360,bz0:612,bz1:628};// the drivable/walkable box (walls round it)
const KY={z0:612};

// deck height over the river (a gentle hump); 0 everywhere else
function heightAt(x,z){const rp=RP.rampAt(x,z);if(rp>0)return rp;/* stunt ramps (mw/ramps.js) */if(z<-7830)return IND.CHI.heightAt(x,z);if(x>292&&z<-1832&&z>-2310&&x<532)return IND.KI.SC.depthAt(x,z);// Soak City's pools (you wade)
 if(Math.abs(x-BRIDGE.x)<BRIDGE.w/2+.5&&z>BRIDGE.z0&&z<BRIDGE.z1){const k=(z-BRIDGE.z0)/(BRIDGE.z1-BRIDGE.z0);return BRIDGE.top*Math.sin(Math.PI*k);}
 if(x>330){const d=IND.EE.deckAt(x,z);if(d>0)return d;const p=IND.EE.poolDepth(x,z);if(p<0)return p;}/* the Purple People Bridge, Sunlite Pool (you wade) */return TR.terrainAt(x,z);/* the hills (mw/terrain.js) */}
const onBridge=(x,z)=>Math.abs(x-BRIDGE.x)<BRIDGE.w/2+2&&z>BRIDGE.z0-2&&z<BRIDGE.z1+2;

// each intersection's lights run on one of 4 offsets (a quarter of the cycle apart), so the city doesn't flip all at once
// and a run of green lights rolls along a street like a timed downtown grid
// the main streets of the quiet parts of the map (Bellevue, Newport, Dayton, the East End, Indy's north side, Gary, Lincoln Park)
const MAJOR=new Set(['Fairfield Ave','Riverside Dr','Eastern Ave','Kellogg Ave','Delta Ave','Columbia Pkwy','Monmouth St','York St','Dayton Pike',
 'Keystone Ave','E 82nd St','E 86th St','Broadway','5th Ave','Lake Shore Dr','Fullerton Ave','North Ave','Clark St','Washington St','Beechmont Ave',
 'Sutton Rd','Four Mile Rd','Union Chapel Rd','Dayton Ave','Taylor Ave','Madison Ave','Riverbend Dr','Coney Island Dr']);
// where the neighbourhoods are (everywhere else every junction of three roads or more has a light)
function quietAt(x,z){const nm=IND.placeName?IND.placeName(x,z):null;
 if(nm&&/White River|Solana|Keystone|Gary|Columbia-Tusculum|California|Kentucky View|Lincoln Park|Riverpointe|Lake Clearwater|Mt\. Lookout|Linwood|East End|Fulton/.test(nm))return true;
 if(z>604&&x>330)return true;/* Newport, Bellevue, Dayton */if(x>700&&z<604&&z>-400)return true;/* the East End */return false;}
function signalGroup(n){return ((Math.round(n.x/60)+Math.round(n.z/70)*3)%4+4)%4;}
// ---------------------------------------------------------------- road graph: intersections + segments
function buildRoads(){
 const nodes=[],key=new Map(),at=(x,z)=>{const k=x+','+z;let n=key.get(k);if(n==null){n=nodes.length;nodes.push({id:n,x,z,links:[],streets:[]});key.set(k,n);}return n;};
 for(const [nn,x,z0,z1] of NS)for(const [en,z,x0,x1] of EW)if(x>=x0&&x<=x1&&z>=z0&&z<=z1){const n=at(x,z);nodes[n].streets.push(nn,en);}
 const segs=[];
 const link=(a,b,name,dir)=>{const s={id:segs.length,a,b,name,dir,len:Math.hypot(nodes[b].x-nodes[a].x,nodes[b].z-nodes[a].z),bridge:IND.CHI.onBridge((nodes[a].x+nodes[b].x)/2,(nodes[a].z+nodes[b].z)/2),hwy:IND.HWY.has(name)};
  // one-way streets (only where the direction is confirmed: Chicago's Loop, Dearborn northbound and Clark southbound,
  // the river to Roosevelt). 'ab' = only from a to b. Segments run a -> b in growing x / z order (north is -z).
  {const zm=(nodes[a].z+nodes[b].z)/2;if(zm>IND.CHI.CZ.riverS&&zm<IND.CHI.CZ.roosevelt){if(name==='Dearborn St')s.oneway='ba';else if(name==='Clark St')s.oneway='ab';}}
  segs.push(s);nodes[a].links.push(s.id);nodes[b].links.push(s.id);return s;};
 for(const [nm,x,z0,z1] of NS){const on=nodes.filter(n=>n.x===x&&n.z>=z0&&n.z<=z1).sort((a,b)=>a.z-b.z);
  for(let i=0;i+1<on.length;i++){const s=link(on[i].id,on[i+1].id,nm,'ns');if(x===BRIDGE.x&&on[i].z<=BRIDGE.z0&&on[i+1].z>=BRIDGE.z1)s.bridge=true;}}
 for(const [nm,z,x0,x1] of EW){const on=nodes.filter(n=>n.z===z&&n.x>=x0&&n.x<=x1).sort((a,b)=>a.x-b.x);for(let i=0;i+1<on.length;i++)link(on[i].id,on[i+1].id,nm,'ew');}
 // highway curves (indy.js CURVES): the corner's two legs stop where the arc starts; the arc is a chain of 'd' segments
 for(const cv of IND.CURVES){const n=nodes.find(q=>q.x===cv.x&&q.z===cv.z);if(!n||n.links.length!==2)continue;const ends=[];
  for(const u of [cv.uA,cv.uB]){const sid=n.links.find(id=>{const sg=segs[id],o=nodes[sg.a===n.id?sg.b:sg.a];return Math.sign(o.x-n.x)===u[0]&&Math.sign(o.z-n.z)===u[1];});
   if(sid==null||segs[sid].len<=cv.R+20)break;ends.push({sg:segs[sid],u});}
  if(ends.length<2)continue;
  const tips=ends.map(({sg,u})=>{const id=nodes.length;nodes.push({id,x:cv.x+u[0]*cv.R,z:cv.z+u[1]*cv.R,links:[sg.id],streets:[sg.name],curve:true});if(sg.a===n.id)sg.a=id;else sg.b=id;sg.len-=cv.R;return id;});
  n.links=[];n.dead=true;const P=cv.pts;let prev=tips[0];
  for(let i=4;i<P.length-2;i+=4){const id=nodes.length;nodes.push({id,x:P[i][0],z:P[i][1],links:[],streets:[cv.name],curve:true});const sg=link(prev,id,cv.name,'d');sg.hwy=true;sg.curve=cv;prev=id;}
  const sg=link(prev,tips[1],cv.name,'d');sg.hwy=true;sg.curve=cv;}
 // polyline roads (indy.js PATHS: I-74 to Indy): a chain of 'd' segments between its two end nodes, a node every ~24 m
 for(const P of IND.PATHS){const f=P.pts[0],l=P.pts[P.pts.length-1],A=nodes.find(q=>q.x===f[0]&&q.z===f[1]),Bn=nodes.find(q=>q.x===l[0]&&q.z===l[1]);if(!A||!Bn)continue;
  let prev=A.id;for(let i=4;i<P.pts.length-2;i+=4){const id=nodes.length;nodes.push({id,x:P.pts[i][0],z:P.pts[i][1],links:[],streets:[P.name],curve:true});const sg=link(prev,id,P.name,'d');sg.hwy=!P.local;sg.curve=P;prev=id;}
  const sg=link(prev,Bn.id,P.name,'d');sg.hwy=!P.local;sg.curve=P;}
 // a highway running through a junction (an exit, the Dan Ryan's end) gets no traffic light
 for(const n of nodes){n.hwyThru=n.links.filter(id=>segs[id].hwy).length>=2;n.grp=signalGroup(n);}
 // who has the right of way (Dec 25, owner: "traffic lights, stop signs... just like the real world"): downtowns and two main
 // streets meeting = a traffic light; in the neighbourhoods a side street meeting a main street stops (two-way stop) and two
 // side streets meeting = an all-way stop. n.ctl 'signal' | 'stop2' | 'stop'; n.stopSegs = the segments whose traffic stops.
 for(const n of nodes){n.ctl=null;n.stopSegs=null;if(n.links.length<3||n.hwyThru||n.dead)continue;
  if(!quietAt(n.x,n.z)){n.ctl='signal';continue;}
  const major=n.links.filter(id=>MAJOR.has(segs[id].name)||segs[id].hwy);
  if(major.length>=2&&new Set(major.map(id=>segs[id].name)).size>=2)n.ctl='signal';
  else if(major.length>=1){n.ctl='stop2';n.stopSegs=new Set(n.links.filter(id=>!major.includes(id)));}
  else{n.ctl='stop';n.stopSegs=new Set(n.links);}}
 // bus stops: about one city block in four, a little past the middle (a shelter on the curb each way; buses pull in)
 for(const s of segs)if(!s.hwy&&!s.bridge&&s.len>50&&s.len<400&&((s.id*7)%4===0))s.busStop=.6;
 return {nodes,segs};}

// ---------------------------------------------------------------- blocks and what stands on them
// cell = the rectangle between street centre lines; lot = where buildings go (inside the sidewalks)
function blockCells(){const cells=[];const xs=[-288,-216,-144,-72,0,72,144,216,288],zs=[-336,-252,-168,-84,0,84,168,252];
 for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++)cells.push({x0:xs[i],x1:xs[i+1],z0:zs[j],z1:zs[j+1],ns:i,ew:j});
 for(const [x0,x1] of [[-288,0],[0,72],[72,144],[144,288]])cells.push({x0,x1,z0:252,z1:336,river:true});
 for(const [x0,x1] of [[-72,72],[72,216]])cells.push({x0,x1,z0:620,z1:780,ky:true,town:'covington'});
 cells.push({x0:216,x1:330,z0:620,z1:780,ky:true,town:'covington'},{x0:360,x1:400,z0:620,z1:780,ky:true,town:'newport'});
 for(const [x0,x1] of [[400,480],[480,560],[560,640],[640,720],[720,800]])for(const [z0,z1] of [[620,700],[700,780]])cells.push({x0,x1,z0,z1,ky:true,town:'bellevue',fairfield:z0===620?'s':'n'});
 cells.push({x0:800,x1:900,z0:620,z1:700,ky:true,town:'dayton'},{x0:800,x1:900,z0:700,z1:792,ky:true,town:'dayton'});
 // Riverpointe (Mom & Dad's complex) at its real size: one open cell east of Dayton Ave (drives, no sidewalk slab)
 cells.push({x0:900,x1:1300,z0:620,z1:1010,ky:true,town:'riverpointe',noSlab:true});
 cells.push(...IND.cells(),...IND.OTR.cells(),...IND.EE.cells());
 for(const c of cells){const h=ROAD/2,w=ROAD/2+WALK;if(c.keep){c.cx=(c.x0+c.x1)/2;c.cz=(c.z0+c.z1)/2;continue;}c.walk={x0:c.x0+h,x1:c.x1-h,z0:c.z0+h,z1:c.z1-h};c.lot={x0:c.x0+w,x1:c.x1-w,z0:c.z0+w,z1:c.z1-w};c.cx=(c.x0+c.x1)/2;c.cz=(c.z0+c.z1)/2;if(c.noSlab){c.walk={x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1};c.lot={...c.walk};}}
 // the edge of the map: a solid row of buildings on the far side of the outer streets (9th, Central, Broadway), with
 // their own sidewalk, so the city doesn't end in an empty lot
 // (north of 9th St is Over-the-Rhine now: mw/otr.js gives its blocks and its own edge rows)
 const H=ROAD/2,E2=[{x0:-330,x1:-288-H,z0:-336+H,z1:342,side:'w'},{x0:288+H,x1:330,z0:-336-H,z1:325,side:'e'}];
 for(const e of E2){const walk={x0:e.x0,x1:e.x1,z0:e.z0,z1:e.z1},lot={...walk};if(e.side==='n')lot.z1-=WALK;if(e.side==='w')lot.x1-=WALK;if(e.side==='e')lot.x0+=WALK;
  cells.push({...walk,walk,lot,edge:e.side,cx:(e.x0+e.x1)/2,cz:(e.z0+e.z1)/2});}
 return cells;}
const cellAt=(cells,x0,z0)=>cells.find(c=>c.x0===x0&&c.z0===z0);

// facade styles (textures made in mw/world.js): brick, brickTan, glass, glassGreen, stone, deco, concrete, ky
const STYLES=['brick','brickTan','glass','glassGreen','stone','concrete'];
// landmark blocks: which cell and what
const LANDMARKS=[
 {id:'fountain',name:'Fountain Square',x0:0,z0:-84},// north side of 5th between Vine and Walnut (Carew Tower is across 5th, south-west)
 {id:'carew',name:'Carew Tower',x0:-72,z0:0},
 {id:'gat',name:'Great American Tower',x0:216,z0:84},
 {id:'scripps',name:'Scripps Center',x0:72,z0:84},
 {id:'pg',name:'P&G Towers',x0:216,z0:-84},
 {id:'cac',name:'Contemporary Arts Center',x0:72,z0:-84},
 {id:'cityhall',name:'City Hall',x0:-288,z0:-336},
 {id:'chili',name:'Empress Chili',x0:-144,z0:-84},
 {id:'convention',name:'Duke Energy Convention Center',x0:-216,z0:-84},// Elm to Plum, 5th to 6th (real: 525 Elm St)
 {id:'home',name:'Your place',x0:72,z0:-336},
 {id:'park',name:'Smale Riverfront Park',x0:-288,z0:252},
 {id:'ballpark',name:'The Ballpark',x0:144,z0:252},
 {id:'banks',name:'The Banks',x0:0,z0:252},
 {id:'banks2',name:'The Banks',x0:72,z0:252},
 {id:'library',name:'Public Library',x0:0,z0:-336},
 {id:'taft',name:'Taft Theatre',x0:216,z0:0},// 317 E 5th: the south side of 5th at Sycamore, across from P&G
 {id:'slowride',name:'Slow Ride Vintage',x0:480,z0:620},
 {id:'marianne',name:'Marianne Theatre',x0:720,z0:620},
 {id:'momdad',name:"Mom & Dad's",x0:900,z0:620},
 ...IND.LANDMARKS];

// buildings: {x0,z0,x1,z1,h,style,shop?,set?:{in,h} upper setback, roof:'flat'|'pyramid'|'deco'|'tiara', lm}
function buildBlocks(seed){const cells=blockCells(),R=seededRandom(seed+':city'),blds=[],parks=[],lots=[],plazas=[];
 const lmAt=new Map(LANDMARKS.map(l=>[l.x0+','+l.z0,l]));
 for(const c of cells){const L=c.lot,lm=lmAt.get(c.x0+','+c.z0);c.lm=lm?.id||null;
  if(lm&&(special(c,lm)||IND.special(c,lm,{blds,parks,lots,plazas,R,pick,split})))continue;
  if(c.town==='east'&&IND.EE.fill(c,{blds,parks,lots,plazas,R}))continue;// the East End (mw/eastEnd.js)
  if((c.town==='otr'||c.edgeRow)&&IND.OTR.fill(c,{blds,parks,lots,plazas,R}))continue;// Over-the-Rhine + the West End (mw/otr.js)
  if(c.town&&IND.CHI.fill(c,{blds,parks,lots,plazas,R,pick,split}))continue;// Gary + Chicago (mw/chicago.js)
  if(c.town==='north')continue;// the true-layout north side: only its landmark cells hold anything
  if(c.town==='river'||c.town==='burbs'){houses(c,L);continue;}
  if(c.town==='park'){warehouses(c,L);continue;}
  if(c.town==='bellevue'){fairfieldRow(c,L);continue;}
  if(c.ky){fillLow(c,L,c.town==='dayton'?pick(['ky','brickTan']):'ky',8,c.town==='dayton'?12:16);continue;}
  if(c.edge){edgeRow(c,L);continue;}
  // height by distance from the core (5th & Vine): towers in the middle, brick lowrise north of 7th (Over-the-Rhine side)
  const [kx,kz]=c.town==='indy'?[IND.MER,IND.CIRCLE.z]:[30,40],d=Math.hypot(c.cx-kx,(c.cz-kz)*1.15),otr=!c.town&&c.cz<-168,core=d<150,mid=d<260;
  if(otr){fillLow(c,L,R()<.5?'brick':'brickTan',11,19);continue;}
  if(R()<.08&&!core){lots.push({...L,cars:true});continue;}// surface parking
  if(core&&R()<.55){// one tower on a podium
   const st=pick(['glass','glassGreen','stone','glass','concrete']),h=55+R()*70;
   blds.push({...L,h:14,style:'stone',shop:true});const inset=6+R()*5;
   blds.push({x0:L.x0+inset,x1:L.x1-inset,z0:L.z0+inset,z1:L.z1-inset,y0:14,h,style:st,roof:R()<.3?'crown':'flat'});continue;}
  const hi=core?[30,70]:mid?[16,42]:[10,26];split(L,(r)=>{const h=hi[0]+R()*(hi[1]-hi[0]);blds.push({...r,h,style:pick(mid?STYLES:['brick','brickTan','concrete','stone']),shop:R()<.7});});}
 // RIVERPOINTE, Dayton KY (Mom & Dad's complex; owner's aerials Dec 21, no address in the game). Laid out from the wide aerial:
 // display px -> metres (K, scale from cars, the clubhouse lot and the close-up's row length), turned TH like the rest of
 // the Kentucky side (Fairfield Ave runs east-west in the game, really ~46 degrees off), centred on O. Mom & Dad's =
 // the NORTH end unit of the south row of five west of the loop, garages and drives on its east side, decks west over the field.
 function riverpointe(){const K=.3,TH=.8,O=[1080,860],c=Math.cos(TH),sn=Math.sin(TH);
  const P=(dx,dy)=>{const lx=(dx-605)*K,lz=(dy-560)*K;return [O[0]+lx*c-lz*sn,O[1]+lx*sn+lz*c];},PS=a=>a.map(([x,y])=>P(x,y)),rotOf=a=>TH-a*Math.PI/180;
  // a townhome building of n units along its length (a = angle of the length from east on the aerial, + = toward the top)
  const row=(dx,dy,lpx,dpx,a,o={})=>{const [cx,cz]=P(dx,dy),rot=rotOf(a),len=lpx*K,dep=Math.min(18,dpx*K*.9),n=o.n||Math.max(2,Math.round(len/8)),w=len/n,x0=cx-len/2;
   for(let k=0;k<n;k++)blds.push({x0:x0+k*w,x1:x0+(k+1)*w-.3,z0:cz-dep/2,z1:cz+dep/2,h:10.4,style:'townhome',su:w-.3,sv:10.4,row:true,rot,rp:[cx,cz],...(o.unit?o.unit(k,n):{})});
   return {cx,cz,rot,x0,w,dep};};
  // Mom & Dad's row (5 units of ~8 m: the inside is 8.1 wide), the end unit is local +x = north on the aerial
  const md=row(606,628,133,40,90,{n:5,unit:(k,n)=>k===n-1?{lm:'momdad',deck:'n',extDoors:[{side:'e',at:-1.0,w:.95,h:2.1,kind:'door'}]}:{deck:'n'}});
  {const x=md.x0+4*md.w;blds.push({x0:x,x1:x+6.6,z0:md.cz+md.dep/2,z1:md.cz+md.dep/2+6.6,h:3.3,style:'siding',lm:'momdad-garage',row:true,rot:md.rot,rp:[md.cx,md.cz],extDoors:[{side:'s',at:'mid',w:4.9,h:2.15,kind:'garage'}]});
   plazas.push({kind:'apron',x0:md.x0,x1:md.x0+5*md.w,z0:md.cz+md.dep/2,z1:md.cz+md.dep/2+8,rot:md.rot,rp:[md.cx,md.cz]});}
  row(612,483,125,40,85,{n:5,unit:()=>({deck:'n'})});// the row just north of theirs
  // the other buildings round the loop [aerial x, y, length px, depth px, angle]
  for(const [x,y,l,d,a] of [[725,715,100,62,0],[835,715,100,62,0],[982,678,112,60,-55],[942,575,106,60,-55],[892,475,106,60,-60],[680,360,121,62,35],[807,307,121,62,10],
   [975,147,121,62,90],[828,105,121,62,5],[692,130,121,62,20],[567,180,128,62,30],[465,275,121,62,55],[412,410,121,62,75]])row(x,y,l,d,a);
  // the clubhouse, its pool and parking lot
  {const [x,z]=P(442,645),r=rotOf(60);blds.push({x0:x-12,x1:x+12,z0:z-8,z1:z+8,h:7.2,style:'siding',lm:'rpclub',rot:r});
   const [px,pz]=P(398,622);plazas.push({kind:'pool2',x0:px-9,x1:px+9,z0:pz-6.5,z1:pz+6.5,px0:px-6,px1:px+4,pz0:pz-4,pz1:pz+3,rot:r});
   const [lx,lz]=P(497,640);lots.push({x0:lx-28,x1:lx+28,z0:lz-7,z1:lz+7,cars:true,rot:rotOf(82)});}
  // the little garage buildings inside the loop
  for(const [x,y,l,d,a] of [[708,465,30,20,60],[800,540,25,20,0],[830,632,30,15,0],[855,588,25,18,0]]){const [gx,gz]=P(x,y);blds.push({x0:gx-l*K/2,x1:gx+l*K/2,z0:gz-d*K/2,z1:gz+d*K/2,h:3.3,style:'siding',rot:rotOf(a)});}
  // Riverpointe Dr: in at the south-west, up the west side, round the top and down the east side; the inner loop past
  // Mom & Dad's front; the branch to the east rows. Dayton Pike runs along the west side to Riverside Dr.
  const loop=PS([[410,1015],[430,950],[370,860],[320,740],[330,640],[380,570],[455,530],[480,460],[500,380],[540,290],[600,230],[690,205],[800,190],[900,185],[935,215],[950,290],[940,370],[900,400],[820,415],[730,425],[688,452],[662,490],[650,530],[648,580],[660,628],[700,652],[800,655],[880,652],[935,662],[975,730],[990,800],[995,900]]);
  plazas.push({kind:'drive',pts:loop,w:8,stalls:[{a:P(880,520),b:P(880,620),side:1,d:5},{a:P(760,430),b:P(860,418),side:-1,d:5}]});
  plazas.push({kind:'drive',pts:PS([[650,522],[720,505],[820,500],[862,522],[885,580],[880,652]]),w:7});
  plazas.push({kind:'drive',pts:PS([[20,0],[40,100],[65,250],[80,400],[85,550],[95,650],[120,720],[160,800],[210,955],[231,1020]]).concat([[900,876]]),w:10});
  plazas.push({kind:'drive',pts:[P(410,1015),P(300,1030),P(231,1020)],w:8});
  {const [x,z]=P(452,930);plazas.push({kind:'sign',key:'lm:riverpointe',x,z,w:4.4});}
  // woods round the edges (the aerial's tree lines), kept off the drives
  const avoid=[loop,PS([[20,0],[85,550],[120,720],[231,1020]])];
  for(const w of [[[100,40],[360,40],[330,150],[290,330],[270,480],[270,640],[230,700],[140,700],[100,560]],[[0,150],[40,150],[55,500],[60,700],[0,700]],
   [[380,-40],[1180,-40],[1180,55],[380,55]],[[1060,60],[1180,60],[1180,1000],[1010,1000],[1010,780],[1060,700],[1050,300]],[[560,860],[1000,800],[1010,1000],[500,1000]],
   [[0,730],[110,730],[150,810],[185,960],[0,960]]])plazas.push({kind:'woods',poly:PS(w),avoid,keep:[],dense:true});}
 function pick(a){return a[Math.floor(R()*a.length)];}
 // Indy's north side: houses with yards along the street(s) of the block; Whitestown: big tan warehouses
 function houses(c,L){const sides=c.town==='river'?['s']:['n','s'];for(const sd of sides){let x=L.x0+2;while(x<L.x1-12){const w=Math.min(10+R()*4,L.x1-1-x),d=9+R()*3,z0=sd==='s'?L.z1-d-8-R()*6:L.z0+8+R()*6;if(w<9)break;
   blds.push({x0:x,x1:x+w,z0,z1:z0+d,h:5.5+R()*3,style:pick(['house','bluesiding','ky','brickTan']),roof:'hip',row:true});x+=w+8+R()*8;}}}
 function warehouses(c,L){if(c.lm)return;const n=Math.max(1,Math.round((L.z1-L.z0)/150));for(let k=0;k<n;k++){const z0=L.z0+k*(L.z1-L.z0)/n+10,z1=L.z0+(k+1)*(L.z1-L.z0)/n-10;blds.push({x0:L.x0+20,x1:L.x1-20,z0,z1,h:11,style:'warehouse',row:true});}}
 // Bellevue: two- and three-storey 19th-century brick storefronts shoulder to shoulder along Fairfield Ave, houses on the
 // other side of the block, a back alley + parking between
 function fairfieldRow(c,L,slow){const front=c.fairfield==='s'?L.z1:L.z0,back=c.fairfield==='s'?L.z0:L.z1,dir=c.fairfield==='s'?-1:1,fd=20,hd=12;let x=L.x0;
  // Slow Ride's real block (owner's Street View, Oct 2024): pink-painted three-storey Italianate on the left, Slow Ride's
  // red-brick three-storey with the bracketed cornice in the middle, the slate-gray two-storey with arched windows on the
  // right, then a white-painted side wall. Facing the shop from Fairfield, left = west.
  if(c.lm==='slowride'){const sd=c.fairfield;let bx=L.x0+12;
   for(const q of [{w:8.2,h:13.6,style:'pinkbrick',base:'pinkfront',cornice:[236,232,222]},{w:7.6,h:13,style:'srupper',base:'srfront',cornice:[214,200,170],lm:'slowride'},
     {w:7.2,h:9.4,style:'slate',base:'slatefront',cornice:[236,234,228]},{w:6.4,h:8.2,style:'whitewall'}]){
    blds.push({x0:bx,x1:bx+q.w,z0:sd==='s'?front-fd:front,z1:sd==='s'?front:front+fd,...q,su:q.w,sv:q.base?q.h-4.6:q.h,front:sd,row:true,shop:false});bx+=q.w;}
   const real=blds.slice(-4);x=L.x0;
   while(x<L.x1-2){let w=Math.min(L.x1-x,6+R()*5);if(x<real[0].x0&&x+w>real[0].x0)w=real[0].x0-x;if(x>=real[0].x0&&x<real[3].x1){x=real[3].x1;continue;}if(w<2){x+=w;continue;}
    const z0=dir<0?front-fd:front,z1=dir<0?front:front+fd;blds.push({x0:x,x1:x+w,z0:Math.min(z0,z1),z1:Math.max(z0,z1),style:pick(['brick','brickTan','bellevue','bellevue2']),h:7+R()*5,shop:true,row:true});x+=w;}}
  const special=c.lm==='marianne'?{x:L.x0+22,w:16,style:'brickTan',h:12,lm:'marianne',sign:'MARIANNE'}:null;
  if(c.lm!=='slowride')while(x<L.x1-2){let w=Math.min(L.x1-x,6+R()*5);let b={style:pick(['brick','brickTan','bellevue','bellevue2','brick']),h:7+R()*5,shop:true};
   if(special&&x<=special.x&&x+w>special.x){if(special.x-x>3){w=special.x-x;}else{w=special.w;b={style:special.style,h:special.h,shop:special.style!=='slowride',lm:special.lm,sign:special.sign};}}
   const z0=dir<0?front-fd:front,z1=dir<0?front:front+fd;blds.push({x0:x,x1:x+w,z0:Math.min(z0,z1),z1:Math.max(z0,z1),...b,row:true});x+=w;}
  x=L.x0;while(x<L.x1-2){const w=Math.min(L.x1-x,7+R()*4),z0=dir<0?back:back-hd,z1=dir<0?back+hd:back;blds.push({x0:x,x1:x+w-1.2,z0,z1,h:6+R()*4,style:pick(['ky','brickTan','house']),row:true,shop:false});x+=w;}
  if(R()<.6)lots.push({x0:L.x0+1,x1:L.x1-1,z0:dir<0?back+hd+1:front+fd+1,z1:dir<0?front-fd-1:back-hd-1,cars:true});}
 function edgeRow(c,L){const alongX=c.edge==='n',a0=alongX?L.x0:L.z0,a1=alongX?L.x1:L.z1;let a=a0;while(a<a1-2){const w=Math.min(a1-a,9+R()*12),h=c.edge==='n'?12+R()*14:14+R()*26;
  blds.push(alongX?{x0:a,x1:a+w,z0:L.z0,z1:L.z1,h,style:pick(['brick','brickTan','brick','concrete']),shop:R()<.5,row:true}:{x0:L.x0,x1:L.x1,z0:a,z1:a+w,h,style:pick(['brick','brickTan','stone','concrete','glass']),shop:R()<.5,row:true});a+=w;}}
 function split(L,fn){const xm=L.x0+(L.x1-L.x0)*(.42+R()*.16),nz=R()<.5?2:3;
  for(const [x0,x1] of [[L.x0,xm],[xm,L.x1]]){let z=L.z0;for(let k=0;k<nz;k++){const z1=k===nz-1?L.z1:z+(L.z1-L.z0)/nz*(.8+R()*.4);fn({x0,x1,z0:z,z1});z=z1;}}}
 function fillLow(c,L,style,h0,h1){// row houses: narrow fronts along the long streets
  for(const side of [0,1]){const depth=(L.x1-L.x0)/2;let z=L.z0;while(z<L.z1-2){const w=Math.min(L.z1-z,7+R()*7);
   const x0=side?L.x0+depth:L.x0,x1=side?L.x1:L.x0+depth;blds.push({x0,x1,z0:z,z1:z+w,h:h0+R()*(h1-h0),style:R()<.8?style:pick(['brick','brickTan']),shop:R()<.45,row:true});z+=w;}}}
 function special(c,lm){const L=c.lot,cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2;
  switch(lm.id){
  case 'fountain':// the square on the south half, open to 5th St; the Fifth Third tower behind it on the north half
   plazas.push({x0:L.x0,x1:L.x1,z0:L.z1-(L.z1-L.z0)*.55,z1:L.z1,kind:'fountain',fx:cx,fz:L.z1-(L.z1-L.z0)*.3,face:1});
   blds.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1-(L.z1-L.z0)*.55,h:58,style:'stone',shop:true});return true;
  case 'carew':// art deco: wide base, tower with setbacks, stepped crown
   blds.push({...L,h:24,style:'deco',shop:true,lm:'carew'});
   blds.push({x0:L.x0+10,x1:L.x1-6,z0:L.z0+6,z1:L.z1-14,y0:24,h:70,style:'deco',lm:'carew'});
   blds.push({x0:L.x0+15,x1:L.x1-11,z0:L.z0+11,z1:L.z1-19,y0:94,h:18,style:'deco',lm:'carew'});
   blds.push({x0:L.x0+19,x1:L.x1-15,z0:L.z0+15,z1:L.z1-23,y0:112,h:10,style:'deco',roof:'pyramid',lm:'carew'});return true;
  case 'gat':// Great American Tower: glass, curved top + the tiara
   blds.push({...L,h:16,style:'stone',shop:true});blds.push({x0:L.x0+9,x1:L.x1-9,z0:L.z0+8,z1:L.z1-8,y0:16,h:118,style:'glass',roof:'tiara',lm:'gat'});return true;
  case 'scripps':blds.push({...L,h:12,style:'stone',shop:true});blds.push({x0:L.x0+8,x1:L.x1-8,z0:L.z0+10,z1:L.z1-10,y0:12,h:88,style:'glassGreen',roof:'crown',lm:'scripps'});return true;
  case 'pg':// two octagonal-ish towers with pyramid hats on a long low wing
   blds.push({x0:L.x0,x1:L.x1,z0:L.z1-16,z1:L.z1,h:18,style:'stone',shop:true});
   for(const zz of [L.z0+12,L.z0+34]){const h=62;blds.push({x0:cx-11,x1:cx+11,z0:zz-10,z1:zz+10,h,style:'stone',roof:'pghat',lm:'pg'});}return true;
  case 'cac':// Contemporary Arts Center: stacked boxes sticking out at odd places on the corner; the rest normal
   blds.push({x0:L.x0,x1:L.x0+24,z0:L.z0,z1:L.z0+26,h:9,style:'concrete',shop:true,lm:'cac'});
   blds.push({x0:L.x0-1,x1:L.x0+16,z0:L.z0+3,z1:L.z0+19,y0:9,h:8,style:'cac',lm:'cac'});blds.push({x0:L.x0+8,x1:L.x0+25,z0:L.z0-1,z1:L.z0+14,y0:17,h:7,style:'cacDark',lm:'cac'});
   blds.push({x0:L.x0+2,x1:L.x0+20,z0:L.z0+8,z1:L.z0+24,y0:24,h:6,style:'cac',lm:'cac'});
   blds.push({x0:L.x0+24,x1:L.x1,z0:L.z0,z1:L.z1,h:28,style:'brick',shop:true});blds.push({x0:L.x0,x1:L.x0+24,z0:L.z0+26,z1:L.z1,h:20,style:'brickTan',shop:true});return true;
  case 'cityhall':blds.push({x0:L.x0+4,x1:L.x1-4,z0:L.z0+6,z1:L.z1-6,h:22,style:'hall',roof:'hall',lm:'cityhall'});plazas.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z1,kind:'lawn'});return true;
  case 'convention':blds.push({x0:L.x0,x1:L.x1,z0:L.z0+4,z1:L.z1,h:18,style:'glass',shop:false,lm:'convention'});return true;// a long glass hall, the entrance on 5th
  case 'chili':blds.push({x0:L.x0,x1:L.x0+22,z0:L.z1-18,z1:L.z1,h:7,style:'chili',shop:false,lm:'chili',sign:'EMPRESS CHILI'});
   lots.push({x0:L.x0,x1:L.x0+22,z0:L.z0,z1:L.z1-19,cars:true});
   split({x0:L.x0+23,x1:L.x1,z0:L.z0,z1:L.z1},r=>blds.push({...r,h:14+R()*14,style:pick(['brick','brickTan']),shop:true}));return true;
  case 'home':// your building: a brick walk-up with a garage door on Walnut
   blds.push({x0:L.x0,x1:L.x0+20,z0:L.z0,z1:L.z0+22,h:15,style:'brick',lm:'home',garage:true});
   split({x0:L.x0,x1:L.x1,z0:L.z0+23,z1:L.z1},r=>blds.push({...r,h:12+R()*8,style:'brickTan',shop:true}));
   blds.push({x0:L.x0+21,x1:L.x1,z0:L.z0,z1:L.z0+22,h:17,style:'brick',shop:true});return true;
  case 'library':blds.push({...L,h:16,style:'concrete',shop:false,lm:'library',sign:'PUBLIC LIBRARY'});return true;
  case 'taft':blds.push({x0:L.x0,x1:L.x0+26,z0:L.z0,z1:L.z0+30,h:20,style:'brickTan',lm:'taft',sign:'TAFT THEATRE'});
   split({x0:L.x0,x1:L.x1,z0:L.z0+31,z1:L.z1},r=>blds.push({...r,h:16+R()*20,style:pick(STYLES),shop:true}));blds.push({x0:L.x0+27,x1:L.x1,z0:L.z0,z1:L.z0+30,h:30,style:'stone',shop:true});return true;
  case 'slowride':case 'marianne':fairfieldRow(c,L);return true;
  case 'momdad':riverpointe();return true;
  case 'park':{// Smale Riverfront Park, with the Bengals' stadium at its west end (the real one sits at the west end of the riverfront)
   const W0=c.lot,sx=W0.x0+128,t=7;parks.push({...c.walk,x0:sx+6,kind:'park'});
   for(const b of [[W0.x0+1,W0.z0+1,sx,W0.z0+1+t],[W0.x0+1,W0.z1-1-t,sx,W0.z1-1],[W0.x0+1,W0.z0+1,W0.x0+1+t,W0.z1-1],[sx-t,W0.z0+1,sx,W0.z1-1]])
    blds.push({x0:b[0],z0:b[1],x1:b[2],z1:b[3],h:20,style:'concrete',lm:'paycor'});
   blds.push({x0:sx-60,x1:sx-30,z0:W0.z0+1,z1:W0.z0+1+t,h:24,style:'concrete',lm:'paycor',sign:'PAYCOR STADIUM'});parks.push({x0:W0.x0+1+t,x1:sx-t,z0:W0.z0+1+t,z1:W0.z1-1-t,kind:'field'});return true;}
  case 'ballpark':parks.push({...c.walk,kind:'ballpark'});return true;
  case 'banks':case 'banks2':blds.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z0+30,h:24,style:'brickTan',shop:true});blds.push({x0:L.x0,x1:L.x1,z0:L.z0+34,z1:L.z1,h:18,style:'glass',shop:true});return true;}
  return false;}
 IND.KI.build({blds,parks,lots,plazas});// Kings Island: gate, International Street, the hangar, the front lot
 IND.OTR.build({blds,parks,lots,plazas});IND.EE.build({blds,parks,lots,plazas});// Union Terminal, its plaza, the lawn and the lot in front
 return {cells,blds,parks,lots,plazas};}

// ---------------------------------------------------------------- collision: axis-aligned boxes in XZ (+ height) and circles
function solids(city){const box=[],circ=[];
 for(const b of city.blds)if(!b.y0||b.y0<2){if(b.rot)box.push(...IND.polyStrips(IND.rectPts(b),1.2,{top:(b.y0||0)+b.h,kind:'bldg'}));else box.push({x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1,top:(b.y0||0)+b.h,kind:'bldg'});}
 // upper parts that hang out past their base (CAC boxes) still block a car at street level? no: only bases block
 for(const p of city.plazas)if(p.kind==='fountain')circ.push({x:p.fx,z:p.fz,r:7.5,top:1,kind:'fountain'});
 for(const p of city.parks)if(p.kind==='ballpark'){const w=p;box.push({x0:w.x0+6,x1:w.x1-6,z0:w.z0+8,z1:w.z1-4,top:26,kind:'stadium'});}
 // the river: walls along both banks except the bridge gap; bridge railings
 const r=RIVER,bx=BRIDGE.x,bw=BRIDGE.w/2;
 const pp=IND.EE.PPB;box.push({x0:-400,x1:bx-bw,z0:r.z0-6,z1:r.z1+6,top:-1,kind:'river'},{x0:bx+bw,x1:pp.x-pp.w/2,z0:r.z0-6,z1:r.z1+6,top:-1,kind:'river'},{x0:pp.x+pp.w/2,x1:IND.EE.LM.x0,z0:r.z0-6,z1:r.z1+6,top:-1,kind:'river'});
 box.push({x0:LICKING.x0,x1:LICKING.x1,z0:LICKING.bz1,z1:WORLD.z1+40,top:-1,kind:'river'});
 // world edge: everything in WORLD that isn't one of the regions you can be in (Cincinnati, the road, Indy...)
 const W=WORLD;box.push(...IND.edgeBoxes(9));
 box.push(...IND.OTR.solids(),...RP.solids());{const e=IND.EE.solids();box.push(...e.box);circ.push(...e.circ);}// Union Terminal's dome, the fountain, the rail yard fence
 // Indy: the monument (Monument Circle), the White River behind the homes
 for(const p of city.plazas)if(p.kind==='circle')circ.push({x:p.x,z:p.z,r:9,top:6,kind:'monument'});
 // Home's above-ground pool, the trailers parked along the plant's driveway
 for(const p of city.plazas){if(p.kind==='pool')circ.push({x:p.x,z:p.z,r:(p.rx+p.rz)/2+.3,top:1.3,kind:'pool'});if(p.kind==='trailer')box.push({x0:p.x0,x1:p.x1,z0:p.z0,z1:p.z1,top:4,kind:'trailer'});
  if(p.kind==='pool2'&&!p.rot)box.push({x0:p.x0,x1:p.x1,z0:p.z0,z1:p.z1,top:1.2,kind:'fence'});if(p.kind==='sign')box.push({x0:p.x-p.w/2-.2,x1:p.x+p.w/2+.2,z0:p.z-.3,z1:p.z+.3,top:1.5,kind:'sign'});}
 // Indy's rivers and lakes (polygons): water walls in 3 m strips, cut where a bridge crosses; bridge railings
 for(const w of IND.WATER)for(const q of IND.polyStrips(w.pts,3,{top:-1,kind:'river'}))box.push(...IND.cutBridges(q));
 for(const br of IND.BRIDGES){const alongX=br.x1-br.x0>br.z1-br.z0;if(alongX)box.push({x0:br.x0,x1:br.x1,z0:br.z0,z1:br.z0+.4,top:1.1,kind:'fence'},{x0:br.x0,x1:br.x1,z0:br.z1-.4,z1:br.z1,top:1.1,kind:'fence'});
  else box.push({x0:br.x0,x1:br.x0+.4,z0:br.z0,z1:br.z1,top:1.1,kind:'fence'},{x0:br.x1-.4,x1:br.x1,z0:br.z0,z1:br.z1,top:1.1,kind:'fence'});}
 // Chicago: the river and its branches + the Calumet (the lake needs no walls: the map's edge stops you at the shore),
 // the bascule bridges' railings, the L's columns
 for(const w of IND.CHI.WATER)if(w.river)for(const q of IND.polyStrips(w.pts,3,{top:-1,kind:'river'}))box.push(...IND.CHI.cutBridges(q));
 for(const br of IND.CHI.BRIDGES){if(br.kind!=='bascule')continue;const nsB=br.x1-br.x0<br.z1-br.z0;if(nsB)box.push({x0:br.x0,x1:br.x0+.4,z0:br.z0,z1:br.z1,top:1.2,kind:'fence'},{x0:br.x1-.4,x1:br.x1,z0:br.z0,z1:br.z1,top:1.2,kind:'fence'});
  else box.push({x0:br.x0,x1:br.x1,z0:br.z0,z1:br.z0+.4,top:1.2,kind:'fence'},{x0:br.x0,x1:br.x1,z0:br.z1-.4,z1:br.z1,top:1.2,kind:'fence'});}
 box.push(...IND.CHI.solids(),...IND.KI.solids());{const s=require("src/engines/mw/skiHill.js").solids();box.push(...s.box);}box.push(...require("src/engines/mw/airports.js").solids());/* the airports' buildings */
 // rotated plazas that stand up (a fenced pool)
 for(const p of city.plazas)if(p.rot&&p.kind==='pool2')box.push(...IND.polyStrips(IND.rectPts(p),1.2,{top:1.2,kind:'fence'}));
 // Kentucky side: only the blocks south of Riverside Dr are land; the rest of that bank is closed off
 {let parts=[{x0:W.x0,x1:-84,z0:r.z1+6,z1:W.z1}];// minus CVG and the road to it (their boxes in IND.REGIONS, all but the city's own)
  const holes=IND.REGIONS.filter(q=>q!==IND.CINCY&&q!==IND.RIVERPOINTE&&q.x0<-84&&q.z1>r.z1+6&&q.x1>W.x0);
  for(const h of holes){const nx=[];for(const p of parts){if(h.x1<=p.x0||h.x0>=p.x1||h.z1<=p.z0||h.z0>=p.z1){nx.push(p);continue;}
    if(h.x0>p.x0)nx.push({x0:p.x0,x1:h.x0,z0:p.z0,z1:p.z1});if(h.x1<p.x1)nx.push({x0:h.x1,x1:p.x1,z0:p.z0,z1:p.z1});const xa=Math.max(p.x0,h.x0),xb=Math.min(p.x1,h.x1);
    if(h.z0>p.z0)nx.push({x0:xa,x1:xb,z0:p.z0,z1:h.z0});if(h.z1<p.z1)nx.push({x0:xa,x1:xb,z0:h.z1,z1:p.z1});}parts=nx;}
  for(const p of parts)if(p.x1-p.x0>.5&&p.z1-p.z0>.5)box.push({...p,top:9,kind:'edge'});}// (the Ohio side east of Broadway: the East End, mw/eastEnd.js, closes its own bluffs)
 return {box,circ};}

// a coarse grid over the boxes so a lookup only tests nearby ones
function solidIndex(S,cell=24){const g=new Map(),k=(i,j)=>i*4096+j;
 for(const b of S.box){for(let i=Math.floor(b.x0/cell);i<=Math.floor(b.x1/cell);i++)for(let j=Math.floor(b.z0/cell);j<=Math.floor(b.z1/cell);j++){const kk=k(i,j);let a=g.get(kk);if(!a)g.set(kk,a=[]);a.push(b);}}
 return {near(x,z,r=4){const out=new Set();for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){const a=g.get(k(i,j));if(a)for(const b of a)out.add(b);}return out;}};}

// on a street of the map (Cincinnati/KY + Indy)
const onStreet=(x,z,m)=>NS.some(([,sx,z0,z1])=>Math.abs(x-sx)<m&&z>z0-m&&z<z1+m)||EW.some(([,sz,x0,x1])=>Math.abs(z-sz)<m&&x>x0-m&&x<x1+m);
// where a point is: 'road' | 'walk' | 'lot' | 'water' | 'park'
function surfaceAt(city,x,z){if(z<-7830&&IND.CHI.inWater(x,z)&&!IND.CHI.onBridge(x,z))return 'water';if(x<-2900&&z<-1500&&IND.inWater(x,z)&&!IND.onBridge(x,z))return 'water';if(z>RIVER.z0&&z<RIVER.z1&&!onBridge(x,z)&&!IND.EE.dryBank(x,z)&&!IND.EE.onPPB(x,z))return 'water';if(x>LICKING.x0&&x<LICKING.x1&&z>LICKING.bz1)return 'water';
 if(IND.onCurve(x,z,6.6))return 'road';// a highway curve (indy.js CURVES) wins over the blocks it cuts the corner of
 for(const c of city.cells){if(x<c.x0||x>c.x1||z<c.z0||z>c.z1)continue;if(c.noSlab)return onStreet(x,z,6.6)?'road':'lot';const L=c.lot,Wk=c.walk;if(x>L.x0&&x<L.x1&&z>L.z0&&z<L.z1)return c.lm==='park'?'park':'lot';if(x>Wk.x0&&x<Wk.x1&&z>Wk.z0&&z<Wk.z1)return 'walk';return 'road';}
 {const e=IND.EE.surfaceAt(x,z);if(e)return e;}
 if(x<-2900&&z<-1500&&!IND.onRoad(x,z,6.6))return 'lot';// the Indy side + I-65 + Chicago
 if(IND.KI.inPark(x,z)&&!IND.onRoad(x,z,6.6))return 'lot';// Kings Island: the park's walks and lawns, the gate plaza
 if(IND.OTR.inside(x,z)&&!IND.onRoad(x,z,6.6))return 'lot';// the West End's lawn + Union Terminal's plaza
 return 'road';}

// the part of the map one world mesh is built from: 'c' = Cincinnati (the old box), 'n' = the road north + Indy, 'h' = I-65 on
// north to Gary, 'k' = Gary + Chicago
const zoneOf=(x,z)=>IND.inCincy(x,z)?'c':IND.CHI.zoneOf(x,z)||'n';
function cityPart(city,zone){const inC=(x,z)=>zoneOf(x,z)===zone;const mid=o=>inC((o.x0+o.x1)/2,(o.z0+o.z1)/2);
 return {...city,zone,allSegs:city.segs,segs:city.segs.filter(s=>{const a=city.nodes[s.a],b=city.nodes[s.b];return inC((a.x+b.x)/2,(a.z+b.z)/2);}),cells:city.cells.filter(mid),blds:city.blds.filter(mid),
  parks:city.parks.filter(mid),lots:city.lots.filter(mid),plazas:city.plazas.filter(p=>p.x0!=null?mid(p):p.pts?inC(...p.pts[0]):p.poly?inC(...p.poly[0]):inC(p.x,p.z)),nodeOk:n=>inC(n.x,n.z)};}
function makeCity(seed='cincy'){const roads=buildRoads(),blocks=buildBlocks(seed),city={...roads,...blocks,seed};city.solid=solids(city);city.solid.box.push(...require("src/engines/mw/interiors.js").interiorSolids());city.index=solidIndex(city.solid);return city;}
Object.assign(exports,{signalGroup,quietAt,MAJOR,makeCity,cityPart,zoneOf,CINCY,IND,heightAt,onBridge,surfaceAt,ROAD,WALK,LANE,NS,EW,RIVER,BRIDGE,WORLD,KY,LICKING,LANDMARKS,cellAt});
