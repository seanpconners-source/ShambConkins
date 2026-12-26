// THE COUNTRYSIDE (Dec 26, owner: "Fill all the empty areas with something. Farms, neighborhoods, shopping centers,
// suburban stuff, too much nothing when flying around"). The four world halves (Cincinnati, the road north + Indy, I-65,
// Chicago) only cover their own boxes; everything between and around them was a grey void seen from a plane. This is a
// fifth half, scenery only (no collision, no traffic), drawn from far away:
//  - GROUND: a patchwork of fields (corn, soybeans, wheat, hay, pasture, plowed) over the whole map and 4 km past its
//    edges, skipped over water (boats.waterY) and inside the other halves except their known holes (GAPS). It is drawn
//    pushed back in depth (bucket key 'back3:' = render.js polygon offset), so wherever another half has its own ground
//    the other ground always wins, at any distance: no flicker where they meet.
//  - ROADS: county section roads every 1.6 km (like the real survey grid), and the interstates / US routes between the
//    real towns (I-70, I-75, I-69, US-31, the Toll Road, I-94, I-74 west, I-65 and I-71/75 south), drawn over the
//    fields ('back1:'); rivers ('back2:') = the Wabash, the Great Miami, the Maumee, the St. Joseph, the Kankakee, the Scioto
//  - FARMSTEADS along the roads (house, red barn, silos, a machine shed, trees round the yard), fence-row tree lines,
//    woodlots (more in the Ohio and Kentucky hills, fewer on the flat Indiana and Illinois plain)
//  - TOWNS at their real places on the game's warped map (where the game already puts Cincinnati, Indy, Lafayette,
//    Rensselaer, Gary and Chicago, the others follow by latitude and longitude): a street grid, houses thinning out from
//    the middle, a main street of brick stores, a water tower with the town's name, a grain elevator on the edge, a
//    church, a school with its ball field, a strip mall; the cities (Dayton, Columbus, Fort Wayne, South Bend, Toledo,
//    Lexington, Louisville, Champaign) get a cluster of towers downtown
// Objects only go where nothing else stands: outside the halves (plus the empty land north of the Indy box and the
// Kentucky hills south-east of the East End, OBJ_GAPS), away from Cincinnati's and Kings Island's spill-over towns
// (STRAY) and back from I-74's hills.
// (boats.js is required inside dress(): world.js -> country.js -> boats.js -> cars.js -> world.js would be a loop at load time)

// the world halves' boxes (midwest.js uses these for drawing; each half has its own ground inside its box)
const HALVES={c:{x0:-1500,x1:4950,z0:-1000,z1:1960},n:{x0:-6300,x1:600,z0:-4430,z1:-300},h:{x0:-7342,x1:-4942,z0:-7830,z1:-2330},k:{x0:-9342,x1:-4842,z0:-12530,z1:-7830}};
const HB=Object.values(HALVES);
// holes in the halves' own ground (found by flying over them: the Kentucky hills south-east of the East End, the land
// west of I-65 south of the wind farms)
const GAPS=[{x0:1450,x1:4950,z0:1500,z1:1960},{x0:-7342,x1:-6300,z0:-4430,z1:-2330}];
// places inside a half with nothing standing on them, where country things may go
const OBJ_GAPS=[{x0:1500,x1:4900,z0:1560,z1:1950},{x0:-3000,x1:560,z0:-4400,z1:-3120}];
// towns and fill that spill out of the halves' boxes (Cincinnati's northern suburbs, the Mason fill by Kings Island)
const STRAY=[{x0:-1500,x1:1420,z0:-1320,z1:-1000},{x0:330,x1:920,z0:-1720,z1:-1290},{x0:-6300,x1:-1500,z0:-300,z1:1600,i74:true}];
const inR=(r,x,z,m=0)=>x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m;

// real places -> game: z from latitude through the game's own anchors (it squeezes north-south more toward Chicago),
// x from longitude, blended from the Cincinnati-Indy scale to the Gary-Chicago one going north
const LAT=[[38.0,3380],[39.1015,-42],[39.7684,-2166],[40.048,-3160],[40.417,-3720],[40.937,-5930],[41.483,-7545],[41.593,-8300],[41.882,-10314],[42.3,-13320]];
function zOf(lat){for(let i=0;i+1<LAT.length;i++){const [a,za]=LAT[i],[b,zb]=LAT[i+1];if(lat<=b||i===LAT.length-2)return za+(zb-za)*(lat-a)/(b-a);}return 0;}
function xOf(lat,lon){const s=-4142+(lon+86.158)*2538,n=-6360+(lon+87.3464)*3036,w=Math.max(0,Math.min(1,(lat-39.77)/1.83));return s*(1-w)+n*w;}
const G=(lat,lon,dx=0,dz=0)=>[Math.round(xOf(lat,lon)+dx),Math.round(zOf(lat)+dz)];
// [name, [x,z], size: 'city' | 'town' | 'village', state] (some nudged off the game's own places)
const TOWNS=[
 ['DAYTON',G(39.7589,-84.1916,0,-20),'city','OH'],['COLUMBUS',G(39.9612,-82.9988),'city','OH'],['SPRINGFIELD',G(39.9242,-83.8088),'town','OH'],['XENIA',G(39.6848,-83.9297),'town','OH'],
 ['WILMINGTON',G(39.4453,-83.8285,0,-120),'village','OH'],['LEBANON',[1210,-1620],'village','OH'],['TROY',G(40.0395,-84.2033,170,120),'village','OH'],['SIDNEY',G(40.2842,-84.1555),'village','OH'],
 ['LIMA',G(40.7426,-84.1052),'town','OH'],['FINDLAY',G(41.0442,-83.6499),'town','OH'],['TOLEDO',G(41.6528,-83.5379),'city','OH'],['DEFIANCE',G(41.2845,-84.3558),'village','OH'],
 ['VAN WERT',G(40.8695,-84.5841),'village','OH'],['BELLEFONTAINE',G(40.3612,-83.7597),'village','OH'],['MARYSVILLE',G(40.2364,-83.3671),'village','OH'],['DELAWARE',G(40.2987,-83.068),'village','OH'],['LONDON',G(39.8865,-83.4483),'village','OH'],
 ['MUNCIE',G(40.1934,-85.3864),'town','IN'],['ANDERSON',G(40.1053,-85.6803),'town','IN'],['KOKOMO',[-3700,-4760],'town','IN'],['MARION',[-2170,-5020],'town','IN'],['PERU',[-3140,-5360],'village','IN'],
 ['LOGANSPORT',[-4300,-5660],'town','IN'],['WABASH',[-2560,-5720],'village','IN'],['HUNTINGTON',[-1320,-5930],'village','IN'],['FORT WAYNE',G(41.0793,-85.1394),'city','IN'],['WARSAW',[-2130,-6840],'town','IN'],
 ['ROCHESTER',[-3300,-6220],'village','IN'],['PLYMOUTH',[-3400,-7150],'village','IN'],['SOUTH BEND',G(41.6764,-86.252),'city','IN'],['ELKHART',[-2150,-8930],'town','IN'],['GOSHEN',[-1760,-8260],'village','IN'],
 ['LA PORTE',G(41.6106,-86.7225,0,-40),'town','IN'],['MICHIGAN CITY',[-4640,-9020],'town','IN'],['NILES',[-3040,-10020],'village','MI'],['ST. JOSEPH',[-3460,-11300],'town','MI'],
 ['TERRE HAUTE',G(39.4667,-87.4139),'town','IN'],['BRAZIL',G(39.5237,-87.1253),'village','IN'],['BLOOMINGTON',G(39.1653,-86.5264),'town','IN'],['SEYMOUR',G(38.9592,-85.8903),'village','IN'],['MADISON',G(38.7359,-85.3799),'village','IN'],
 ['DANVILLE',G(40.1245,-87.63),'town','IL'],['CHAMPAIGN',G(40.1164,-88.2434),'city','IL'],['KANKAKEE',G(41.12,-87.8612),'town','IL'],['WATSEKA',G(40.7761,-87.7364),'village','IL'],
 ['LOUISVILLE',G(38.2527,-85.7585),'city','KY'],['LEXINGTON',G(38.0406,-84.5037),'city','KY'],['GEORGETOWN',G(38.2098,-84.5588),'village','KY'],['FRANKFORT',G(38.2009,-84.8733),'village','KY']];
const SIZE={city:{r:620,tow:26,house:300},town:{r:330,tow:0,house:150},village:{r:170,tow:0,house:55}};
// the routes between them (polylines in game metres; only drawn outside the halves) [name, width, points]
const P=n=>{const t=TOWNS.find(q=>q[0]===n);return t?t[1]:[0,0];};
const ROUTES=[
 ['I-70',2,[[600,-2560],[1000,-2420],P('SPRINGFIELD').map((v,i)=>v+(i?80:0)),P('LONDON').map((v,i)=>v+(i?-90:0)),P('COLUMBUS').map((v,i)=>v+(i?120:0)),[9500,-3150]]],
 ['I-75',2,[[820,-1760],P('DAYTON').map((v,i)=>v+(i?0:-180)),P('TROY').map((v,i)=>v+(i?0:-110)),P('SIDNEY').map((v,i)=>v+(i?0:-110)),P('LIMA').map((v,i)=>v+(i?0:-150)),P('FINDLAY').map((v,i)=>v+(i?0:-150)),P('TOLEDO').map((v,i)=>v+(i?0:-260)),[5500,-12500]]],
 ['I-69',2,[[-2950,-3150],P('ANDERSON').map((v,i)=>v+(i?0:150)),P('MUNCIE').map((v,i)=>v+(i?0:-260)),[-1900,-4300],P('MARION').map((v,i)=>v+(i?0:200)),P('HUNTINGTON').map((v,i)=>v+(i?120:0)),P('FORT WAYNE').map((v,i)=>v+(i?0:-200)),[400,-7600],[900,-12500]]],
 ['US-31',1,[[-4000,-4440],P('KOKOMO').map((v,i)=>v+(i?0:120)),P('PERU').map((v,i)=>v+(i?0:-100)),P('ROCHESTER').map((v,i)=>v+(i?0:120)),P('PLYMOUTH').map((v,i)=>v+(i?0:110)),P('SOUTH BEND').map((v,i)=>v+(i?0:-150)),P('NILES').map((v,i)=>v+(i?0:-100)),[-3200,-12500]]],
 ['TOLL ROAD',2,[[-4842,-8720],P('LA PORTE').map((v,i)=>v+(i?-240:0)),P('SOUTH BEND').map((v,i)=>v+(i?-330:0)),P('ELKHART').map((v,i)=>v+(i?-280:0)),[0,-9400],P('TOLEDO').map((v,i)=>v+(i?-330:0)),[9500,-8900]]],
 ['I-94',2,[[-4842,-9010],[-4560,-9260],[-3820,-10280],[-3640,-11000],[-3480,-12500]]],
 ['US-30',1,[[-4842,-8180],P('PLYMOUTH').map((v,i)=>v+(i?-120:0)),P('WARSAW').map((v,i)=>v+(i?-110:0)),P('FORT WAYNE'),[2000,-6700],[9500,-7000]]],
 ['US-24',1,[[-4942,-5900],P('LOGANSPORT'),P('PERU'),P('WABASH'),P('HUNTINGTON'),P('FORT WAYNE'),P('DEFIANCE'),P('TOLEDO')]],
 ['I-74',2,[[-7342,-2720],P('DANVILLE').map((v,i)=>v+(i?120:0)),P('CHAMPAIGN').map((v,i)=>v+(i?150:0)),[-13500,-3400]]],
 ['I-57',2,[[-9342,-8900],P('KANKAKEE').map((v,i)=>v+(i?0:-160)),P('CHAMPAIGN').map((v,i)=>v+(i?0:-200)),[-9600,1000],[-10500,4500]]],
 ['I-65',2,[[-3860,-300],P('SEYMOUR').map((v,i)=>v+(i?0:-150)),P('LOUISVILLE').map((v,i)=>v+(i?0:200)),[-3400,6500]]],
 ['I-71',2,[[-560,1960],[-1700,2400],P('LOUISVILLE').map((v,i)=>v+(i?-200:0)),[-6500,3800]]],
 ['I-75',2,[[-240,1960],P('GEORGETOWN').map((v,i)=>v+(i?0:-140)),P('LEXINGTON').map((v,i)=>v+(i?0:-200)),[400,6500]]],
 ['I-64',2,[P('LOUISVILLE'),P('FRANKFORT'),P('LEXINGTON'),[3800,4200],[7000,5200]]],
 ['I-70',2,[[-6300,-2120],P('BRAZIL').map((v,i)=>v+(i?-100:0)),P('TERRE HAUTE').map((v,i)=>v+(i?-150:0)),[-13500,-900]]],
 ['US-35',1,[P('DAYTON'),P('XENIA'),[3500,-1500],[7000,-600]]],
 ['US-33',1,[P('COLUMBUS'),P('MARYSVILLE'),P('BELLEFONTAINE'),P('LIMA'),P('VAN WERT'),P('FORT WAYNE')]],
 ['US-23',1,[P('COLUMBUS'),P('DELAWARE'),[4600,-5600],P('TOLEDO')]],
 ['I-71',2,[P('COLUMBUS'),[2900,-2000],P('WILMINGTON').map((v,i)=>v+(i?0:150)),[1450,-1000]]]];
// rivers [name, width, points] (drawn like the roads: only outside the halves)
const RIVERS=[
 ['Wabash',48,[[-600,-6300],P('HUNTINGTON').map((v,i)=>v+(i?140:0)),P('WABASH').map((v,i)=>v+(i?140:0)),P('PERU').map((v,i)=>v+(i?150:0)),P('LOGANSPORT').map((v,i)=>v+(i?150:0)),[-4942,-5500]]],
 ['Wabash',60,[[-6300,-1500],[-6900,-1450],P('TERRE HAUTE').map((v,i)=>v+(i?0:-250)),[-7600,200],[-8200,2800],[-8800,5000]]],
 ['Great Miami',44,[P('SIDNEY').map((v,i)=>v+(i?0:180)),P('TROY').map((v,i)=>v+(i?0:150)),P('DAYTON').map((v,i)=>v+(i?160:0)),[700,-1820]]],
 ['Maumee',56,[P('FORT WAYNE').map((v,i)=>v+(i?150:0)),[1200,-6900],P('DEFIANCE').map((v,i)=>v+(i?150:0)),[3800,-8000],P('TOLEDO').map((v,i)=>v+(i?200:0)),[6300,-9400]]],
 ['St. Joseph',40,[P('ELKHART').map((v,i)=>v+(i?160:0)),P('SOUTH BEND').map((v,i)=>v+(i?150:0)),P('NILES').map((v,i)=>v+(i?0:180)),[-3930,-11120]]],
 ['Kankakee',38,[P('SOUTH BEND').map((v,i)=>v+(i?400:-300)),[-4200,-8000],[-4942,-7400]]],
 ['Kankakee',38,[[-7342,-7000],P('KANKAKEE').map((v,i)=>v+(i?0:200)),[-10500,-6700]]],
 ['Scioto',48,[P('DELAWARE').map((v,i)=>v+(i?200:0)),P('COLUMBUS').map((v,i)=>v+(i?0:-150)),[3950,-1500],[4300,-1000]]],
 ['Kentucky',46,[[-1500,5800],P('FRANKFORT').map((v,i)=>v+(i?0:-140)),[-200,3800],[1400,4600]]]];
const LABELS=TOWNS.map(t=>['ct:'+t[0],t[0],'#e8e8e4','#2a3a4a']);

function dress(x){const {bk,Gp,Gs,quad,tri,boxP,walls,cyl,sign,rnd,FACADE,C,I74}=x;const B=require("src/engines/mw/boats.js");const H=(px,pz)=>C.heightAt(px,pz);
 const gray=v=>[v,v,v,255],pick=a=>a[Math.floor(rnd()*a.length)],jit=(v,k)=>v+(rnd()*2-1)*k;
 const wet=(px,pz)=>B.waterY(px,pz)!=null;
 const inHalf=(px,pz,m=0)=>HB.some(r=>inR(r,px,pz,m));
 const groundHere=(px,pz)=>!inHalf(px,pz)||GAPS.some(r=>inR(r,px,pz));
 // I-74's hills (indyWorld HA): nothing stands within 1.3 km of the road between Cincinnati and Indy
 const i74=[];if(I74)for(let s=0;s<=I74.len;s+=120){const p=I74.at(s);i74.push([p[0],p[1]]);}
 const nearI74=(px,pz,d=1300)=>i74.some(p=>Math.abs(p[0]-px)<d&&Math.abs(p[1]-pz)<d&&Math.hypot(p[0]-px,p[1]-pz)<d);
 const objOK=(px,pz,m=0)=>{if(inHalf(px,pz,m)&&!OBJ_GAPS.some(r=>inR(r,px,pz,-m)))return false;for(const r of STRAY)if(inR(r,px,pz,m)&&(!r.i74||nearI74(px,pz)))return false;return !wet(px,pz);};
 const EXT={x0:-12600,x1:9000,z0:-15700,z1:6000};// the map plus ~4 km round it (a plane sees 5.4 km)
 // ---------------------------------------------------------------- the towns' footprints (fields and farms keep out)
 const towns=TOWNS.map(([name,[tx,tz],size,st])=>({name,x:tx,z:tz,size,st,S:SIZE[size],ok:objOK(tx,tz,40)}));
 const inTown=(px,pz,m=0)=>towns.some(t=>t.ok&&Math.hypot(px-t.x,pz-t.z)<t.S.r+m);
 // ---------------------------------------------------------------- ground: the patchwork of fields
 // crops by region: corn and soybeans everywhere on the plain, more pasture and hay in the Ohio and Kentucky hills
 const hilly=(px,pz)=>pz>1200||px>2200&&pz>-2400;
 const CROPS=[['corn',[255,255,255,255],.34],['beans',[255,255,255,255],.30],['wheat',[176,158,112,255],.08],['hay',[196,206,150,255],.09],['pasture',[200,226,170,255],.12],['plowed',[168,146,124,255],.07]];
 const CROPS_H=[['pasture',[196,224,166,255],.38],['hay',[196,206,150,255],.22],['corn',[255,255,255,255],.16],['beans',[255,255,255,255],.12],['plowed',[168,146,124,255],.04],['wheat',[176,158,112,255],.08]];
 const bucket={corn:'back3:corn',beans:'back3:beans',wheat:'back3:sand',hay:'back3:grass',pasture:'back3:grass',plowed:'back3:dirt'};
 const crop=(px,pz)=>{const L=hilly(px,pz)?CROPS_H:CROPS;let r=rnd();for(const c of L){if((r-=c[2])<=0)return c;}return L[0];};
 const field=(x0,z0,x1,z1,c)=>{const g=bk(bucket[c[0]]),s=c[0]==='corn'||c[0]==='beans'?6:c[0]==='plowed'?5:14,col=c[0]==='corn'||c[0]==='beans'?c[1]:[jit(c[1][0],10)|0,jit(c[1][1],10)|0,jit(c[1][2],8)|0,255];
  const rows=rnd()<.5;const uv=(px,pz)=>rows?[px/s,pz/s]:[pz/s,px/s];
  const y=(px,pz)=>H(px,pz)-.12;
  quad(g,[x0,y(x0,z1),z1],[x1,y(x1,z1),z1],[x1,y(x1,z0),z0],[x0,y(x0,z0),z0],[0,1,0],[uv(x0,z1),uv(x1,z1),uv(x1,z0),uv(x0,z0)],col);};
 const place=(x0,z0,x1,z1,c)=>{const w=x1-x0,d=z1-z0;let n=0,dry=0;
  for(const fx of [0,.5,1])for(const fz of [0,.5,1]){const px=x0+w*fx,pz=z0+d*fz;n++;if(!wet(px,pz)&&groundHere(px,pz))dry++;}
  if(!dry)return;if(dry===n&&w<=260){field(x0,z0,x1,z1,c);return;}
  if(w<22){if(!wet(x0+w/2,z0+d/2)&&groundHere(x0+w/2,z0+d/2))field(x0,z0,x1,z1,c);return;}
  const mx=x0+w/2,mz=z0+d/2;place(x0,z0,mx,mz,c);place(mx,z0,x1,mz,c);place(x0,mz,mx,z1,c);place(mx,mz,x1,z1,c);};
 // the grid lines: the section roads every 1.6 km, the fields between them split 2-4 ways each way (uneven, like
 // real quarter sections and the odd 40-acre lot)
 const SEC=1600,OX=-820,OZ=-460;
 for(let gx=Math.floor((EXT.x0-OX)/SEC)*SEC+OX;gx<EXT.x1;gx+=SEC)for(let gz=Math.floor((EXT.z0-OZ)/SEC)*SEC+OZ;gz<EXT.z1;gz+=SEC){
  const cuts=(a,L)=>{const n=2+Math.floor(rnd()*3),o=[a];for(let i=1;i<n;i++)o.push(a+L*i/n+jit(0,L/n*.28));o.push(a+L);return o;};
  const xs=cuts(gx,SEC),zs=cuts(gz,SEC);
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){const a0=xs[i],a1=xs[i+1],b0=zs[j],b1=zs[j+1];
   // split long strips into the narrow fields you see from the air (one more cut along the long side)
   const c=crop((a0+a1)/2,(b0+b1)/2);if(rnd()<.5&&a1-a0>300){const m=a0+(a1-a0)*(.35+rnd()*.3);place(a0,b0,m,b1,c);place(m,b0,a1,b1,crop(m+1,b0+1));}else place(a0,b0,a1,b1,c);}}
 // ---------------------------------------------------------------- strips: roads and rivers along polylines
 const strip=(g,pts,w,y0,col,uvS=10,clip=true)=>{for(let i=0;i+1<pts.length;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az);if(L<1)continue;const n=Math.max(1,Math.ceil(L/200)),ux=(bx-ax)/L,uz=(bz-az)/L,nx=-uz*w/2,nz=ux*w/2;
   for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,px=ax+(bx-ax)*t0,pz=az+(bz-az)*t0,qx=ax+(bx-ax)*t1,qz=az+(bz-az)*t1,mx=(px+qx)/2,mz=(pz+qz)/2;
    if(clip&&(!groundHere(mx,mz)||wet(mx,mz)||STRAY.some(r=>inR(r,mx,mz)&&(!r.i74||nearI74(mx,mz)))))continue;
    const s0=L*t0/uvS,s1=L*t1/uvS;quad(g,[qx+nx,H(qx,qz)+y0,qz+nz],[qx-nx,H(qx,qz)+y0,qz-nz],[px-nx,H(px,pz)+y0,pz-nz],[px+nx,H(px,pz)+y0,pz+nz],[0,1,0],[[1,s1],[0,s1],[0,s0],[1,s0]],col);}}};
 const roadsG=bk('back1:asphalt'),waterG=bk('back2:water');
 // rivers first (the roads cross them on low bridges: a pale deck over the water)
 for(const [,w,pts] of RIVERS)strip(waterG,smooth(pts),w,-.1,[150,176,186,255],30);
 // the county roads: the section grid, left out over water, in towns (their own streets) and inside the halves
 const secRoads=[];
 for(let gx=Math.floor((EXT.x0-OX)/SEC)*SEC+OX;gx<=EXT.x1;gx+=SEC)for(let gz=Math.floor((EXT.z0-OZ)/SEC)*SEC+OZ;gz<EXT.z1;gz+=SEC){
  for(const [ax,az,bx,bz] of [[gx,gz,gx,gz+SEC],[gx,gz,gx+SEC,gz]]){const mx=(ax+bx)/2,mz=(az+bz)/2;if(wet(mx,mz))continue;
   strip(roadsG,[[ax,az],[bx,bz]],6.5,-.08,gray(196),8);secRoads.push([ax,az,bx,bz]);}}
 for(const [,lanes,pts] of ROUTES){const sp=smooth(pts);if(lanes>1){for(const sd of [-1,1])strip(roadsG,offsetLine(sp,sd*9),9,-.06,gray(170),8);}else strip(roadsG,sp,8,-.06,gray(182),8);}
 // ---------------------------------------------------------------- little things
 // a crown of leaves = an octahedron (8 triangles); a tree line / woodlot is hundreds of them
 const crown=(px,pz,r,h,c,y0)=>{const y=(y0??H(px,pz))+h,c2=[c[0]*.72|0,c[1]*.72|0,c[2]*.72|0,255],a=rnd()*1.6;
  const Q=[0,1,2,3].map(i=>[px+Math.cos(a+i*Math.PI/2)*r,y,pz+Math.sin(a+i*Math.PI/2)*r]),T=[px,y+r*1.1,pz],Bt=[px,y-r*.8,pz];
  for(let i=0;i<4;i++){const p=Q[i],q=Q[(i+1)%4];tri(Gp,T,q,p,c);tri(Gp,Bt,p,q,c2);}};
 const leaf=()=>[52+rnd()*36|0,88+rnd()*46|0,40+rnd()*22|0,255];
 const tree=(px,pz,s=1)=>{const y=H(px,pz);boxP(Gp,px-.25*s,y,pz-.25*s,px+.25*s,y+2.2*s,pz+.25*s,[78,60,44,255]);crown(px,pz,(2.4+rnd()*1.6)*s,(3.6+rnd()*1.2)*s,leaf(),y);};
 const roofT=[[168,160,150,255],[132,128,122,255],[176,124,104,255],[128,138,150,255],[184,172,158,255],[116,120,112,255]];
 const gR=bk('roof');
 // a gable roof, ridge along x (alongX) or z
 const gable=(x0,z0,x1,z1,y,rh,alongX,col)=>{const o=.3;if(alongX){const cz=(z0+z1)/2;quad(gR,[x0-o,y,z0-o],[x1+o,y,z0-o],[x1+o,y+rh,cz],[x0-o,y+rh,cz],[0,.8,-.6],[[0,0],[(x1-x0)/4,0],[(x1-x0)/4,1],[0,1]],col);
   quad(gR,[x1+o,y,z1+o],[x0-o,y,z1+o],[x0-o,y+rh,cz],[x1+o,y+rh,cz],[0,.8,.6],[[0,0],[(x1-x0)/4,0],[(x1-x0)/4,1],[0,1]],col);
   tri(Gp,[x0,y,z1],[x0,y,z0],[x0,y+rh,cz],[230,226,216,255]);tri(Gp,[x1,y,z0],[x1,y,z1],[x1,y+rh,cz],[230,226,216,255]);}
  else{const cx=(x0+x1)/2;quad(gR,[x0-o,y,z1+o],[x0-o,y,z0-o],[cx,y+rh,z0-o],[cx,y+rh,z1+o],[-.6,.8,0],[[0,0],[(z1-z0)/4,0],[(z1-z0)/4,1],[0,1]],col);
   quad(gR,[x1+o,y,z0-o],[x1+o,y,z1+o],[cx,y+rh,z1+o],[cx,y+rh,z0-o],[.6,.8,0],[[0,0],[(z1-z0)/4,0],[(z1-z0)/4,1],[0,1]],col);
   tri(Gp,[x0,y,z0],[x1,y,z0],[cx,y+rh,z0],[230,226,216,255]);tri(Gp,[x1,y,z1],[x0,y,z1],[cx,y+rh,z1],[230,226,216,255]);}};
 const WALLS=[[236,232,222,255],[214,206,190,255],[190,200,210,255],[226,214,178,255],[176,96,80,255],[205,212,196,255],[160,170,180,255],[240,240,236,255]];
 const house=(cx,cz,w,d,alongX)=>{const y=H(cx,cz),x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,h=rnd()<.6?3.2:5.8;boxP(Gp,x0,y,z0,x1,y+h,z1,pick(WALLS));gable(x0,z0,x1,z1,y+h,Math.min(alongX?d:w,9)*.4,alongX,pick(roofT));};
 // ---------------------------------------------------------------- farmsteads along the county roads
 // (a white farmhouse, a red barn with a gambrel roof, one to three silos, a long metal machine shed, a gravel yard and
 // a windbreak of trees on the north side)
 const gravelG=bk('back1:gravel');
 // a barn: footprint L long (along unit a) by W wide, red walls, a gambrel roof (steep lower slopes, shallow upper)
 const barn=(bx,bz,ax,az,L,W,wallC,roofC)=>{const y=H(bx,bz),yw=y+5.4,yb=yw+3.2,yr=yw+5.4,k=W*.3;
  const Pt=(u,v,yy)=>[bx+ax*u-az*v,yy,bz+az*u+ax*v];const nU=[ax,0,az],nV=[-az,0,ax];
  // walls
  for(const [u0,v0,u1,v1,n] of [[-L/2,W/2,L/2,W/2,nV],[L/2,-W/2,-L/2,-W/2,nV.map(q=>-q)]])quad(Gp,Pt(u0,v0,y),Pt(u1,v1,y),Pt(u1,v1,yw),Pt(u0,v0,yw),n,undefined,wallC);
  // the two gable ends: a pentagon each
  for(const sd of [-1,1]){const u=sd*L/2,n=nU.map(q=>q*sd),V=[[-W/2,y],[W/2,y],[W/2,yw],[k,yb],[0,yr],[-k,yb],[-W/2,yw]],c=[u,0,0];void c;
   for(let i=1;i+1<V.length;i++){const A=Pt(u,V[0][0],V[0][1]),Bq=Pt(u,V[i][0],V[i][1]),Cq=Pt(u,V[i+1][0],V[i+1][1]);if(sd>0)tri(Gp,A,Cq,Bq,wallC);else tri(Gp,A,Bq,Cq,wallC);void n;}}
  // the roof: lower and upper slopes on both sides, a little overhang
  const o=.5;for(const sd of [-1,1]){const v0=sd*(W/2+o),v1=sd*k,n=[-az*sd*.7,.7,ax*sd*.7];
   quad(gR,Pt(-L/2-o,v0,yw-.3),Pt(L/2+o,v0,yw-.3),Pt(L/2+o,v1,yb),Pt(-L/2-o,v1,yb),n,[[0,0],[L/4,0],[L/4,1],[0,1]],roofC);
   quad(gR,Pt(-L/2-o,v1,yb),Pt(L/2+o,v1,yb),Pt(L/2+o,0,yr),Pt(-L/2-o,0,yr),[n[0]*.4,.95,n[2]*.4],[[0,0],[L/4,0],[L/4,1],[0,1]],roofC);}};
 // a farmstead; (rx,rz) = the way to the road (a unit vector along x or z)
 const farm=(cx,cz,rx,rz)=>{const y=H(cx,cz),px=-rz,pz=rx;// p = along the road
  quad(gravelG,[cx-34,y-.06,cz+30],[cx+34,y-.06,cz+30],[cx+34,y-.06,cz-30],[cx-34,y-.06,cz-30],[0,1,0],[[0,0],[6,0],[6,6],[0,6]],[200,190,170,255]);
  // the drive out to the road
  strip(gravelG,[[cx+rx*28,cz+rz*28],[cx+rx*62,cz+rz*62]],4,-.05,[196,186,168,255],6,false);
  // the farmhouse near the road, the barn behind it, silos beside the barn, the machine shed off to one side
  house(cx+rx*16+px*14,cz+rz*16+pz*14,11,9,rz!==0);
  const L=20+rnd()*10,W=13+rnd()*5,bx=cx-rx*10-px*8,bz=cz-rz*10-pz*8;barn(bx,bz,-rx,-rz,L,W,rnd()<.82?[164,38,32,255]:[222,216,204,255],[78,74,70,255]);
  const ns=1+Math.floor(rnd()*3);for(let i=0;i<ns;i++){const sx=bx-px*(W/2+4.5+i*6.5)-rx*(L/2-5),sz=bz-pz*(W/2+4.5+i*6.5)-rz*(L/2-5),r=2.5+rnd()*1.1,h=12+rnd()*9;
   cyl(Gp,sx,y,sz,r,r,h,8,rnd()<.6?[210,212,214,255]:[110,132,156,255]);cyl(Gp,sx,y+h,sz,r,.3,r*.8,8,[176,180,184,255]);}
  if(rnd()<.7){const mx=cx+px*24-rx*4,mz=cz+pz*24-rz*4,ax=rz!==0;boxP(Gp,mx-(ax?9:6),y,mz-(ax?6:9),mx+(ax?9:6),y+4.6,mz+(ax?6:9),[176,182,186,255]);gable(mx-(ax?9:6),mz-(ax?6:9),mx+(ax?9:6),mz+(ax?6:9),y+4.6,1.6,ax,[150,156,160,255]);}
  // the windbreak: a row of trees on the yard's far side, a few round the house
  for(let t=-34;t<=34;t+=7+rnd()*3)tree(cx-rx*42+px*t,cz-rz*42+pz*t,1.1);
  for(let k2=0;k2<3;k2++)tree(cx+rx*22+jit(0,18),cz+rz*22+jit(0,18),1);};
 let farms=0;const MAPX={x0:-10500,x1:7000,z0:-13600,z1:4200};
 for(const [ax,az,bx,bz] of secRoads){if(!inR(MAPX,ax,az))continue;const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L;
  const n=rnd()<.25?0:1+Math.floor(rnd()*2.4);
  for(let k=0;k<n;k++){const t=120+rnd()*(L-240),sd=rnd()<.5?-1:1,px=ax+ux*t-uz*sd*62,pz=az+uz*t+ux*sd*62;
   if(!objOK(px,pz,60)||inTown(px,pz,180))continue;
   // the road is back across the offset: (uz*sd, -ux*sd) points from the farm to it
   farm(px,pz,uz*sd,-ux*sd);farms++;}
  // fence rows: trees along the road now and then
  if(rnd()<.2){const sd=rnd()<.5?-1:1,t0=rnd()*L*.5,t1=t0+L*(.2+rnd()*.4);for(let t=t0;t<Math.min(L,t1);t+=11+rnd()*6){const px=ax+ux*t-uz*sd*7,pz=az+uz*t+ux*sd*7;if(objOK(px,pz,0)&&!inTown(px,pz,60))crown(px,pz,2.6+rnd()*1.8,3+rnd()*1.5,leaf());}}}
 // ---------------------------------------------------------------- woodlots (a dark canopy with crowns over it)
 const canopyG=bk('back1:grass');
 for(let gx=MAPX.x0;gx<MAPX.x1;gx+=900)for(let gz=MAPX.z0;gz<MAPX.z1;gz+=900){const px=gx+rnd()*900,pz=gz+rnd()*900,hl=hilly(px,pz);
  if(rnd()>(hl?.62:.3))continue;const r=70+rnd()*(hl?220:130);if(!objOK(px,pz,r)||inTown(px,pz,r+80))continue;
  // the floor under the trees, dark
  const y=H(px,pz),seg=10;for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,ra=r*(.8+.2*Math.sin(i*2.3)),rb=r*(.8+.2*Math.sin((i+1)*2.3));
   tri(canopyG,[px,y-.04,pz],[px+Math.cos(b)*rb,y-.04,pz+Math.sin(b)*rb],[px+Math.cos(a)*ra,y-.04,pz+Math.sin(a)*ra],[70,96,60,255]);}
  const n=Math.min(46,Math.round(r*r/1100));for(let k=0;k<n;k++){const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*r*.86,tx=px+Math.cos(a)*d,tz=pz+Math.sin(a)*d;crown(tx,tz,7+rnd()*6,5+rnd()*3,leaf());}}
 // ---------------------------------------------------------------- the towns
 const streetG=bk('fwd1:asphalt'),lotG=bk('fwd1:asphalt'),fieldG=bk('fwd1:grass'),lawnG=bk('back2:grass');
 const KS=['brick','brickTan','cbrick','cbrick2','ky','stone','otr1','otr2'],TK=['glass','glassBlue','glassGreen','chiglass','blackglass','concrete','limestone','brownstone','terracotta'];
 for(const t of towns){if(!t.ok)continue;const {x:tx,z:tz,S}=t,R=S.r,y0=H(tx,tz);
  // the grid: blocks of ~80 m, streets out to the edge (the town thins out toward it)
  // the town's ground: lawns and yards over the fields
  for(let i=0;i<16;i++){const a0=i/16*Math.PI*2,a1=(i+1)/16*Math.PI*2,r0=R*1.04;tri(lawnG,[tx,y0-.08,tz],[tx+Math.cos(a1)*r0,H(tx+Math.cos(a1)*r0,tz+Math.sin(a1)*r0)-.08,tz+Math.sin(a1)*r0],[tx+Math.cos(a0)*r0,H(tx+Math.cos(a0)*r0,tz+Math.sin(a0)*r0)-.08,tz+Math.sin(a0)*r0],[214,226,190,255]);}
  const BL=t.size==='village'?70:80;const lines=[];for(let o=-Math.floor(R/BL)*BL;o<=R;o+=BL)lines.push(o);
  for(const o of lines){const half=Math.sqrt(Math.max(0,R*R-o*o))*.96;if(half<40)continue;
   strip(streetG,[[tx-half,tz+o],[tx+half,tz+o]],o===0?11:7.5,.02,gray(o===0?160:176),8,false);strip(streetG,[[tx+o,tz-half],[tx+o,tz+half]],o===0?11:7.5,.02,gray(o===0?160:176),8,false);}
  // main street: two- and three-storey brick fronts along the middle east-west street, both sides
  const ms=t.size==='village'?70:t.size==='town'?150:200;
  for(const sd of [-1,1])for(let a=-ms;a<ms;a+=9+rnd()*5){const w=7+rnd()*5,fl=2+Math.floor(rnd()*2),h=fl*3.6,k=pick(KS),F=FACADE[k]||[7,7],x0=tx+a,z0=tz+sd*(7.5),z1=z0+sd*(12+rnd()*6);
   walls(bk(k),x0,Math.min(z0,z1),x0+w,Math.max(z0,z1),y0,y0+h,F[0]*.85,F[1],[255,255,255,255],{top:true,topG:Gp});}
  // downtown towers (the cities)
  for(let i=0;i<S.tow;i++){const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*R*.24,cx=tx+Math.cos(a)*d,cz=tz+Math.sin(a)*d,w=16+rnd()*18,dd=16+rnd()*18,h=26+Math.pow(rnd(),1.6)*(t.name==='COLUMBUS'||t.name==='LOUISVILLE'?150:110),k=pick(TK),F=FACADE[k]||[8,8];
   walls(bk(k),cx-w/2,cz-dd/2,cx+w/2,cz+dd/2,y0,y0+h,F[0],F[1],[255,255,255,255],{top:true,topG:Gp});if(rnd()<.4)boxP(Gp,cx-w*.3,y0+h,cz-dd*.3,cx+w*.3,y0+h+3+rnd()*6,cz+dd*.3,gray(120));}
  // houses: on lots along the side streets, fewer toward the edge
  let nh=0;for(let tries=0;tries<S.house*3&&nh<S.house;tries++){const ox=jit(0,R),oz=jit(0,R),d=Math.hypot(ox,oz);if(d>R*.95||d<(t.size==='city'?R*.28:ms*.5))continue;if(rnd()>1.15-d/R)continue;
   // snap to a lot beside the nearest street
   const alongX=rnd()<.5,sx=Math.round(ox/BL)*BL,sz=Math.round(oz/BL)*BL;const px=alongX?tx+ox:tx+sx+(rnd()<.5?-1:1)*(13+rnd()*6),pz=alongX?tz+sz+(rnd()<.5?-1:1)*(13+rnd()*6):tz+oz;
   if(!objOK(px,pz,0)||Math.abs(pz-tz)<22&&Math.abs(px-tx)<ms+10)continue;house(px,pz,8+rnd()*5,8+rnd()*4,alongX);if(rnd()<.45)tree(px+jit(0,9),pz+jit(0,9),1);nh++;}
  // the water tower with the town's name, a church, a grain elevator on the edge, a school, a strip mall
  {const wx=tx+R*.18,wz=tz-R*.22,wy=H(wx,wz),th=32;for(const [lx,lz] of [[-2.5,-2.5],[2.5,-2.5],[2.5,2.5],[-2.5,2.5]])boxP(Gp,wx+lx-.3,wy,wz+lz-.3,wx+lx+.3,wy+th,wz+lz+.3,gray(170));
   cyl(Gp,wx,wy+th,wz,7,7,6,12,[226,230,232,255]);cyl(Gp,wx,wy+th+6,wz,7,1,3,12,[210,214,216,255]);cyl(Gp,wx,wy+th-2.5,wz,1.2,6.6,2.6,12,[216,220,222,255]);
   for(const [nx,nz] of [[0,1],[1,0],[0,-1],[-1,0]])sign(Gs,'ct:'+t.name,[wx+nx*7.05,wy+th+1.4,wz+nz*7.05],0,0,Math.min(12,1.1*t.name.length),2.6,[nx,0,nz]);}
  {const cx=tx-R*.3,cz=tz+R*.25,y=H(cx,cz);boxP(Gp,cx-7,y,cz-11,cx+7,y+8,cz+11,rnd()<.5?[236,232,222,255]:[150,70,56,255]);gable(cx-7,cz-11,cx+7,cz+11,y+8,5,false,[60,58,56,255]);
   boxP(Gp,cx-2.5,y,cz-14,cx+2.5,y+16,cz-9,[236,232,222,255]);quad(Gp,[cx-2.5,y+16,cz-14],[cx+2.5,y+16,cz-14],[cx,y+26,cz-11.5],[cx,y+26,cz-11.5],[0,.3,-1],undefined,[70,70,72,255]);
   quad(Gp,[cx+2.5,y+16,cz-9],[cx-2.5,y+16,cz-9],[cx,y+26,cz-11.5],[cx,y+26,cz-11.5],[0,.3,1],undefined,[70,70,72,255]);quad(Gp,[cx-2.5,y+16,cz-9],[cx-2.5,y+16,cz-14],[cx,y+26,cz-11.5],[cx,y+26,cz-11.5],[-1,.3,0],undefined,[60,60,62,255]);quad(Gp,[cx+2.5,y+16,cz-14],[cx+2.5,y+16,cz-9],[cx,y+26,cz-11.5],[cx,y+26,cz-11.5],[1,.3,0],undefined,[60,60,62,255]);}
  if(t.size!=='city'&&t.st!=='KY'&&t.st!=='MI'){const ex=tx+R*.92,ez=tz+R*.1,y=H(ex,ez);if(objOK(ex,ez,0)){for(let i=0;i<5;i++)cyl(Gp,ex+(i%3)*7.5,y,ez+Math.floor(i/3)*7.5,3.6,3.6,30,10,[214,210,200,255]);boxP(Gp,ex-3,y,ez-3,ex+3,y+42,ez+3,[200,196,188,255]);
   strip(gravelG,[[ex-120,ez+14],[ex+160,ez+14]],5,-.05,[150,140,128,255],5,false);}}
  {const sx=tx-R*.55,sz=tz-R*.4,y=H(sx,sz);if(objOK(sx,sz,0)){boxP(Gp,sx-30,y,sz-14,sx+30,y+7,sz+14,[196,170,140,255]);
   quad(fieldG,[sx-40,y-.03,sz+70],[sx+40,y-.03,sz+70],[sx+40,y-.03,sz+20],[sx-40,y-.03,sz+20],[0,1,0],[[0,0],[8,0],[8,5],[0,5]],[150,200,130,255]);}}
  if(t.size!=='village'){const mx=tx+R*.55,mz=tz+R*.35,y=H(mx,mz);if(objOK(mx,mz,0)){quad(lotG,[mx-60,y-.03,mz+30],[mx+60,y-.03,mz+30],[mx+60,y-.03,mz-30],[mx-60,y-.03,mz-30],[0,1,0],[[0,0],[12,0],[12,6],[0,6]],gray(150));
   walls(bk('shop'),mx-60,mz-30,mx+60,mz-12,y,y+7,8,7,[255,255,255,255],{top:true,topG:Gp});}}}
 // Lake Michigan's natural shore (chicago.js LAKE, east of the old breakwater): the dunes' sand
 const sandG=bk('back1:sand'),L=C.IND.CHI.WATER.find(w=>w.lake);
 if(L){const P0=L.pts;for(let i=0;i<P0.length;i++){const p=P0[i],q=P0[(i+1)%P0.length];if(p[0]<=-5040&&q[0]<=-5040||p[1]<-11800&&q[1]<-11800)continue;
   const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;// land side = right of the edge for this winding
   const side=wet(p[0]+(q[0]-p[0])/2+nx*20,p[1]+(q[1]-p[1])/2+nz*20)?-1:1;
   quad(sandG,[p[0],-.05,p[1]],[q[0],-.05,q[1]],[q[0]+nx*side*46,-.05,q[1]+nz*side*46],[p[0]+nx*side*46,-.05,p[1]+nz*side*46],[0,1,0],[[0,0],[l/8,0],[l/8,6],[0,6]],[236,222,186,255]);
   for(let t=0;t<l;t+=20)crown(p[0]+dx*t/l+nx*side*(60+rnd()*40),p[1]+dz*t/l+nz*side*(60+rnd()*40),3+rnd()*2,2+rnd(),[96,124,70,255],0);}}
 return {farms,towns:towns.filter(t=>t.ok).length};}

// a polyline smoothed into gentle curves (Chaikin, 3 passes) so the routes don't turn at sharp corners
function smooth(pts){let p=pts;for(let k=0;k<3;k++){const o=[p[0]];for(let i=0;i+1<p.length;i++){const [ax,az]=p[i],[bx,bz]=p[i+1];o.push([ax*.75+bx*.25,az*.75+bz*.25],[ax*.25+bx*.75,az*.25+bz*.75]);}o.push(p[p.length-1]);p=o;}return p;}
// the same line moved sideways by d (two carriageways of an interstate)
function offsetLine(p,d){return p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [q[0]-dz/l*d,q[1]+dx/l*d];});}
// the town a spot is nearest (for the place name when flying over the countryside), within 2.5 km
function nearTown(x,z){let best=null,bd=2500;for(const t of TOWNS){const d=Math.hypot(t[1][0]-x,t[1][1]-z);if(d<bd){bd=d;best=t;}}return best?{name:best[0][0]+best[0].slice(1).toLowerCase().replace(/ (\w)/g,(m,c)=>' '+c.toUpperCase()),st:best[3],d:bd}:null;}

// which state a countryside spot is in (places.js stateAt asks outside the halves): the real lines through the same
// latitude/longitude mapping as the towns; south of the Ohio (Madison, Louisville) = Kentucky
function lonOf(lat,x){let lo=-90,hi=-80;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(xOf(lat,m)<x)lo=m;else hi=m;}return (lo+hi)/2;}
function latOf(z){let lo=37,hi=43;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(zOf(m)>z)lo=m;else hi=m;}return (lo+hi)/2;}
function stateOf(x,z){const lat=latOf(z),lon=lonOf(lat,x);
 // the Ohio River: from Cincinnati (39.1) down past Madison (38.74) to Louisville (38.26) and on west
 const river=lon>-84.5?39.0:lon>-85.4?39.1-(-84.5-lon)*.42:lon>-85.8?38.72-(-85.4-lon)*1.15:38.26-(-85.8-lon)*.1;
 if(lat<river)return 'KY';if(lat>41.7&&lon>-87.5)return 'MI';if(lon<-87.53)return 'IL';if(lon>-84.81)return 'OH';return 'IN';}
Object.assign(exports,{stateOf,dress,HALVES,GAPS,OBJ_GAPS,TOWNS,ROUTES,RIVERS,LABELS,nearTown,zOf,xOf,smooth});
