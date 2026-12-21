// Open-world city game (working id 'midwest'): the map. Downtown Cincinnati, condensed like the classic open-world games
// do: the real street grid in the real order (Central Ave .. Broadway west to east, 9th .. 2nd north to south), blocks
// about half their real size, the landmarks on their real blocks (Fountain Square at 5th & Vine, Carew Tower across Vine,
// the Great American Tower with its tiara at 4th & Broadway, the P&G twin towers, the Contemporary Arts Center, City Hall,
// the ballpark on the river, the blue Roebling suspension bridge to Covington). Hand-placed from public knowledge of the
// city (no map data copied). Pure data + helpers, no DOM: Node tests can load it.
// Space: metres, X = east, Z = south (north is -Z), Y up. Ground is y 0 except the bridge deck (heightAt).
const {seededRandom}=require("src/utils.js");
const IND=require("src/engines/mw/indy.js");

const ROAD=12,WALK=4.5,LANE=2.75;// carriageway width, sidewalk width, lane centre offset from the street's middle
const NS=[// [name, x, z from, z to]
 ['Central Ave',-288,-336,336],['Plum St',-216,-336,252],['Elm St',-144,-336,252],['Race St',-72,-336,252],['Vine St',0,-336,336],
 ['Walnut St',72,-336,780],['Main St',144,-336,336],['Sycamore St',216,-336,252],['Broadway',288,-336,336],
 ['Madison Ave',-72,620,780],['Scott St',216,620,780],
 // east along the Kentucky shore (owner, Dec 20): Newport, Bellevue's Fairfield Avenue strip, Dayton. Bellevue's cross
 // streets are real names, their order and spacing approximate (to check with the owner)
 ['Taylor Ave',400,620,780],['Lafayette Ave',480,620,780],['Berry Ave',560,620,780],['Van Voast Ave',640,620,780],['Ward Ave',720,620,780],["O'Fallon Ave",800,620,780],
 ['Dayton Ave',900,620,700],['River Rd',1000,620,700],
 ...IND.NS];
const EW=[// [name, z, x from, x to]
 ['9th St',-336,-600,288],['8th St',-252,-288,288],['7th St',-168,-288,288],['6th St',-84,-288,288],['5th St',0,-288,288],
 ['4th St',84,-288,288],['3rd St',168,-288,288],['2nd St',252,-288,288],['Mehring Way',336,-288,288],
 ['Riverside Dr',620,-72,1000],['4th St (KY)',780,-72,216],['Fairfield Ave',700,400,1000],['Center St',780,400,800],
 ...IND.EW];
// the river and the bridge (Walnut St crosses on the Roebling)
const RIVER={z0:352,z1:604,y:-5};
const BRIDGE={x:72,z0:346,z1:610,top:7,towers:[372,584],w:11};
const WORLD=IND.WORLD,CINCY=IND.CINCY;// the whole map (Cincinnati + the road to Indy + Indy); CINCY = the old box
// the Licking River between Covington and Newport (Riverside Dr crosses it on a short bridge)
const LICKING={x0:330,x1:360,bz0:612,bz1:628};// the drivable/walkable box (walls round it)
const KY={z0:612};

// deck height over the river (a gentle hump); 0 everywhere else
function heightAt(x,z){if(Math.abs(x-BRIDGE.x)<BRIDGE.w/2+.5&&z>BRIDGE.z0&&z<BRIDGE.z1){const k=(z-BRIDGE.z0)/(BRIDGE.z1-BRIDGE.z0);return BRIDGE.top*Math.sin(Math.PI*k);}return 0;}
const onBridge=(x,z)=>Math.abs(x-BRIDGE.x)<BRIDGE.w/2+2&&z>BRIDGE.z0-2&&z<BRIDGE.z1+2;

// ---------------------------------------------------------------- road graph: intersections + segments
function buildRoads(){
 const nodes=[],key=new Map(),at=(x,z)=>{const k=x+','+z;let n=key.get(k);if(n==null){n=nodes.length;nodes.push({id:n,x,z,links:[],streets:[]});key.set(k,n);}return n;};
 for(const [nn,x,z0,z1] of NS)for(const [en,z,x0,x1] of EW)if(x>=x0&&x<=x1&&z>=z0&&z<=z1){const n=at(x,z);nodes[n].streets.push(nn,en);}
 const segs=[];
 const link=(a,b,name,dir)=>{const s={id:segs.length,a,b,name,dir,len:Math.hypot(nodes[b].x-nodes[a].x,nodes[b].z-nodes[a].z),bridge:false,hwy:IND.HWY.has(name)};segs.push(s);nodes[a].links.push(s.id);nodes[b].links.push(s.id);return s;};
 for(const [nm,x,z0,z1] of NS){const on=nodes.filter(n=>n.x===x&&n.z>=z0&&n.z<=z1).sort((a,b)=>a.z-b.z);
  for(let i=0;i+1<on.length;i++){const s=link(on[i].id,on[i+1].id,nm,'ns');if(x===BRIDGE.x&&on[i].z<=BRIDGE.z0&&on[i+1].z>=BRIDGE.z1)s.bridge=true;}}
 for(const [nm,z,x0,x1] of EW){const on=nodes.filter(n=>n.z===z&&n.x>=x0&&n.x<=x1).sort((a,b)=>a.x-b.x);for(let i=0;i+1<on.length;i++)link(on[i].id,on[i+1].id,nm,'ew');}
 return {nodes,segs};}

// ---------------------------------------------------------------- blocks and what stands on them
// cell = the rectangle between street centre lines; lot = where buildings go (inside the sidewalks)
function blockCells(){const cells=[];const xs=[-288,-216,-144,-72,0,72,144,216,288],zs=[-336,-252,-168,-84,0,84,168,252];
 for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++)cells.push({x0:xs[i],x1:xs[i+1],z0:zs[j],z1:zs[j+1],ns:i,ew:j});
 for(const [x0,x1] of [[-288,0],[0,72],[72,144],[144,288]])cells.push({x0,x1,z0:252,z1:336,river:true});
 for(const [x0,x1] of [[-72,72],[72,216]])cells.push({x0,x1,z0:620,z1:780,ky:true,town:'covington'});
 cells.push({x0:216,x1:330,z0:620,z1:780,ky:true,town:'covington'},{x0:360,x1:400,z0:620,z1:780,ky:true,town:'newport'});
 for(const [x0,x1] of [[400,480],[480,560],[560,640],[640,720],[720,800]])for(const [z0,z1] of [[620,700],[700,780]])cells.push({x0,x1,z0,z1,ky:true,town:'bellevue',fairfield:z0===620?'s':'n'});
 cells.push({x0:800,x1:900,z0:620,z1:700,ky:true,town:'dayton'},{x0:900,x1:1000,z0:620,z1:700,ky:true,town:'dayton'},{x0:800,x1:1000,z0:700,z1:792,ky:true,town:'dayton'},{x0:1000,x1:1084,z0:620,z1:700,ky:true,town:'dayton'});
 cells.push(...IND.cells());
 for(const c of cells){const h=ROAD/2,w=ROAD/2+WALK;c.walk={x0:c.x0+h,x1:c.x1-h,z0:c.z0+h,z1:c.z1-h};c.lot={x0:c.x0+w,x1:c.x1-w,z0:c.z0+w,z1:c.z1-w};c.cx=(c.x0+c.x1)/2;c.cz=(c.z0+c.z1)/2;}
 // the edge of the map: a solid row of buildings on the far side of the outer streets (9th, Central, Broadway), with
 // their own sidewalk, so the city doesn't end in an empty lot
 const H=ROAD/2,E2=[{x0:-330,x1:330,z0:-372,z1:-336-H,side:'n'},{x0:-330,x1:-288-H,z0:-336+H,z1:342,side:'w'},{x0:288+H,x1:330,z0:-336-H,z1:342,side:'e'}];
 for(const e of E2){const walk={x0:e.x0,x1:e.x1,z0:e.z0,z1:e.z1},lot={...walk};if(e.side==='n')lot.z1-=WALK;if(e.side==='w')lot.x1-=WALK;if(e.side==='e')lot.x0+=WALK;
  cells.push({...walk,walk,lot,edge:e.side,cx:(e.x0+e.x1)/2,cz:(e.z0+e.z1)/2});}
 return cells;}
const cellAt=(cells,x0,z0)=>cells.find(c=>c.x0===x0&&c.z0===z0);

// facade styles (textures made in mw/world.js): brick, brickTan, glass, glassGreen, stone, deco, concrete, ky
const STYLES=['brick','brickTan','glass','glassGreen','stone','concrete'];
// landmark blocks: which cell and what
const LANDMARKS=[
 {id:'fountain',name:'Fountain Square',x0:0,z0:0},
 {id:'carew',name:'Carew Tower',x0:-72,z0:0},
 {id:'gat',name:'Great American Tower',x0:216,z0:84},
 {id:'scripps',name:'Scripps Center',x0:72,z0:84},
 {id:'pg',name:'P&G Towers',x0:216,z0:-84},
 {id:'cac',name:'Contemporary Arts Center',x0:72,z0:-84},
 {id:'cityhall',name:'City Hall',x0:-288,z0:-336},
 {id:'chili',name:'Queen City Chili',x0:-144,z0:-84},
 {id:'home',name:'Your place',x0:72,z0:-336},
 {id:'park',name:'Smale Riverfront Park',x0:-288,z0:252},
 {id:'ballpark',name:'The Ballpark',x0:144,z0:252},
 {id:'banks',name:'The Banks',x0:0,z0:252},
 {id:'banks2',name:'The Banks',x0:72,z0:252},
 {id:'library',name:'Public Library',x0:0,z0:-336},
 {id:'taft',name:'Taft Theatre',x0:144,z0:-84},
 {id:'slowride',name:'Slow Ride Vintage',x0:480,z0:620},
 {id:'marianne',name:'Marianne Theatre',x0:720,z0:620},
 {id:'momdad',name:"Mom & Dad's",x0:1000,z0:620},
 ...IND.LANDMARKS];

// buildings: {x0,z0,x1,z1,h,style,shop?,set?:{in,h} upper setback, roof:'flat'|'pyramid'|'deco'|'tiara', lm}
function buildBlocks(seed){const cells=blockCells(),R=seededRandom(seed+':city'),blds=[],parks=[],lots=[],plazas=[];
 const lmAt=new Map(LANDMARKS.map(l=>[l.x0+','+l.z0,l]));
 for(const c of cells){const L=c.lot,lm=lmAt.get(c.x0+','+c.z0);c.lm=lm?.id||null;
  if(lm&&(special(c,lm)||IND.special(c,lm,{blds,parks,lots,plazas,R,pick,split})))continue;
  if(c.town==='river'||c.town==='burbs'){houses(c,L);continue;}
  if(c.town==='park'){warehouses(c,L);continue;}
  if(c.town==='bellevue'){fairfieldRow(c,L);continue;}
  if(c.ky){fillLow(c,L,c.town==='dayton'?pick(['ky','brickTan']):'ky',8,c.town==='dayton'?12:16);continue;}
  if(c.edge){edgeRow(c,L);continue;}
  // height by distance from the core (5th & Vine): towers in the middle, brick lowrise north of 7th (Over-the-Rhine side)
  const [kx,kz]=c.town==='indy'?[IND.MER,-4636]:[30,40],d=Math.hypot(c.cx-kx,(c.cz-kz)*1.15),otr=!c.town&&c.cz<-168,core=d<150,mid=d<260;
  if(otr){fillLow(c,L,R()<.5?'brick':'brickTan',11,19);continue;}
  if(R()<.08&&!core){lots.push({...L,cars:true});continue;}// surface parking
  if(core&&R()<.55){// one tower on a podium
   const st=pick(['glass','glassGreen','stone','glass','concrete']),h=55+R()*70;
   blds.push({...L,h:14,style:'stone',shop:true});const inset=6+R()*5;
   blds.push({x0:L.x0+inset,x1:L.x1-inset,z0:L.z0+inset,z1:L.z1-inset,y0:14,h,style:st,roof:R()<.3?'crown':'flat'});continue;}
  const hi=core?[30,70]:mid?[16,42]:[10,26];split(L,(r)=>{const h=hi[0]+R()*(hi[1]-hi[0]);blds.push({...r,h,style:pick(mid?STYLES:['brick','brickTan','concrete','stone']),shop:R()<.7});});}
 function pick(a){return a[Math.floor(R()*a.length)];}
 // Indy's north side: houses with yards along the street(s) of the block; Whitestown: big tan warehouses
 function houses(c,L){const sides=c.town==='river'?['s']:['n','s'];for(const sd of sides){let x=L.x0+2;while(x<L.x1-12){const w=10+R()*4,d=9+R()*3,z0=sd==='s'?L.z1-d-8-R()*6:L.z0+8+R()*6;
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
  case 'fountain':// the square on the north half, a hotel/office on the south half
   plazas.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z0+(L.z1-L.z0)*.55,kind:'fountain',fx:cx,fz:L.z0+(L.z1-L.z0)*.3});
   blds.push({x0:L.x0,x1:L.x1,z0:L.z0+(L.z1-L.z0)*.55,z1:L.z1,h:58,style:'stone',shop:true});return true;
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
  case 'chili':blds.push({x0:L.x0,x1:L.x0+22,z0:L.z1-18,z1:L.z1,h:7,style:'chili',shop:false,lm:'chili',sign:'QUEEN CITY CHILI'});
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
  case 'momdad':// a row of riverside townhomes, decks over the river side; Mom & Dad's is the EAST end unit (the listing photos were the west end's mirror image, Dec 20; no address in the game)
   {let x=L.x0;for(let k=0;k<6;k++){const w=(L.x1-L.x0)/6;blds.push({x0:x,x1:x+w-.4,z0:L.z0+6,z1:L.z0+20,h:10.4,style:'townhome',su:w-.4,sv:10.4,deck:'n',lm:k===5?'momdad':undefined,row:true,
      extDoors:k===5?[{side:'e',at:-1.0,w:.95,h:2.1,kind:'door'}]:undefined});
     // owner (Dec 21): the front door is round the side, a two-car garage in front (the west part of the unit)
     if(k===5)blds.push({x0:x,x1:x+6.6,z0:L.z0+20,z1:L.z0+26.6,h:3.3,style:'siding',lm:'momdad-garage',row:true,extDoors:[{side:'s',at:'mid',w:4.9,h:2.15,kind:'garage'}]});x+=w;}
    lots.push({x0:L.x0+2,x1:L.x1-2,z0:L.z0+28,z1:L.z1-2,cars:true});}return true;
  case 'park':parks.push({...c.walk,kind:'park'});return true;
  case 'ballpark':parks.push({...c.walk,kind:'ballpark'});return true;
  case 'banks':case 'banks2':blds.push({x0:L.x0,x1:L.x1,z0:L.z0,z1:L.z0+30,h:24,style:'brickTan',shop:true});blds.push({x0:L.x0,x1:L.x1,z0:L.z0+34,z1:L.z1,h:18,style:'glass',shop:true});return true;}
  return false;}
 return {cells,blds,parks,lots,plazas};}

// ---------------------------------------------------------------- collision: axis-aligned boxes in XZ (+ height) and circles
function solids(city){const box=[],circ=[];
 for(const b of city.blds)if(!b.y0||b.y0<2)box.push({x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1,top:(b.y0||0)+b.h,kind:'bldg'});
 // upper parts that hang out past their base (CAC boxes) still block a car at street level? no: only bases block
 for(const p of city.plazas)if(p.kind==='fountain')circ.push({x:p.fx,z:p.fz,r:7.5,top:1,kind:'fountain'});
 for(const p of city.parks)if(p.kind==='ballpark'){const w=p;box.push({x0:w.x0+6,x1:w.x1-6,z0:w.z0+8,z1:w.z1-4,top:26,kind:'stadium'});}
 // the river: walls along both banks except the bridge gap; bridge railings
 const r=RIVER,bx=BRIDGE.x,bw=BRIDGE.w/2;
 box.push({x0:-400,x1:bx-bw,z0:r.z0-6,z1:r.z1+6,top:-1,kind:'river'},{x0:bx+bw,x1:WORLD.x1+40,z0:r.z0-6,z1:r.z1+6,top:-1,kind:'river'});
 box.push({x0:LICKING.x0,x1:LICKING.x1,z0:LICKING.bz1,z1:WORLD.z1+40,top:-1,kind:'river'});
 // world edge: everything in WORLD that isn't one of the regions you can be in (Cincinnati, the road, Indy...)
 const W=WORLD;box.push(...IND.edgeBoxes(9));
 // Indy: the monument (Monument Circle), the White River behind the homes
 for(const p of city.plazas)if(p.kind==='circle')circ.push({x:p.x,z:p.z,r:9,top:6,kind:'monument'});
 // Home's above-ground pool, the trailers parked along the plant's driveway
 for(const p of city.plazas){if(p.kind==='pool')circ.push({x:p.x,z:p.z,r:(p.rx+p.rz)/2+.3,top:1.3,kind:'pool'});if(p.kind==='trailer')box.push({x0:p.x0,x1:p.x1,z0:p.z0,z1:p.z1,top:4,kind:'trailer'});
  if(p.kind==='pool2')box.push({x0:p.x0,x1:p.x1,z0:p.z0,z1:p.z1,top:1.2,kind:'fence'});if(p.kind==='sign')box.push({x0:p.x-p.w/2-.2,x1:p.x+p.w/2+.2,z0:p.z-.3,z1:p.z+.3,top:1.5,kind:'sign'});}
 box.push({x0:W.x0,x1:W.x1,z0:IND.RIVER_W.z0,z1:IND.RIVER_W.z1,top:-1,kind:'river'});
 // Kentucky side: only the blocks south of Riverside Dr are land; the rest of that bank is closed off
 box.push({x0:W.x0,x1:-84,z0:r.z1+6,z1:W.z1,top:9,kind:'edge'},{x0:330,x1:W.x1,z0:W.z0-40,z1:r.z0-6,top:9,kind:'edge'});
 return {box,circ};}

// a coarse grid over the boxes so a lookup only tests nearby ones
function solidIndex(S,cell=24){const g=new Map(),k=(i,j)=>i*4096+j;
 for(const b of S.box){for(let i=Math.floor(b.x0/cell);i<=Math.floor(b.x1/cell);i++)for(let j=Math.floor(b.z0/cell);j<=Math.floor(b.z1/cell);j++){const kk=k(i,j);let a=g.get(kk);if(!a)g.set(kk,a=[]);a.push(b);}}
 return {near(x,z,r=4){const out=new Set();for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){const a=g.get(k(i,j));if(a)for(const b of a)out.add(b);}return out;}};}

// where a point is: 'road' | 'walk' | 'lot' | 'water' | 'park'
function surfaceAt(city,x,z){if(z>IND.RIVER_W.z0&&z<IND.RIVER_W.z1)return 'water';if(z>RIVER.z0&&z<RIVER.z1&&!onBridge(x,z))return 'water';if(x>LICKING.x0&&x<LICKING.x1&&z>LICKING.bz1)return 'water';
 for(const c of city.cells){if(x<c.x0||x>c.x1||z<c.z0||z>c.z1)continue;const L=c.lot,Wk=c.walk;if(x>L.x0&&x<L.x1&&z>L.z0&&z<L.z1)return c.lm==='park'?'park':'lot';if(x>Wk.x0&&x<Wk.x1&&z>Wk.z0&&z<Wk.z1)return 'walk';return 'road';}
 return 'road';}

// the part of the map one world mesh is built from: 'c' = Cincinnati (the old box), 'n' = the road north + Indy
function cityPart(city,zone){const inC=(x,z)=>IND.inCincy(x,z)===(zone==='c');const mid=o=>inC((o.x0+o.x1)/2,(o.z0+o.z1)/2);
 return {...city,zone,segs:city.segs.filter(s=>{const a=city.nodes[s.a],b=city.nodes[s.b];return inC((a.x+b.x)/2,(a.z+b.z)/2);}),cells:city.cells.filter(mid),blds:city.blds.filter(mid),
  parks:city.parks.filter(mid),lots:city.lots.filter(mid),plazas:city.plazas.filter(p=>p.x0!=null?mid(p):inC(p.x,p.z)),nodeOk:n=>inC(n.x,n.z)};}
function makeCity(seed='cincy'){const roads=buildRoads(),blocks=buildBlocks(seed),city={...roads,...blocks,seed};city.solid=solids(city);city.solid.box.push(...require("src/engines/mw/interiors.js").interiorSolids());city.index=solidIndex(city.solid);return city;}
Object.assign(exports,{makeCity,cityPart,CINCY,IND,heightAt,onBridge,surfaceAt,ROAD,WALK,LANE,NS,EW,RIVER,BRIDGE,WORLD,KY,LICKING,LANDMARKS,cellAt});
