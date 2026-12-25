// Filling the land between the places (Dec 25, owner: "get rid of dead areas. Empty areas between main locations need to be
// filled in with what is actually in this area in real life. Farms, neighborhoods, all of it"). Scenery only (outside the
// playable streets, behind the highway fences): no collision, no traffic. One builder, a few real-world kinds of land:
//  'urban'   = Cincinnati's older hillside neighbourhoods (Walnut Hills, Price Hill, Northside, Covington): a tight street
//              grid, two- and three-storey brick and siding houses on narrow lots, gable roofs, corner stores and a church
//              now and then, street trees, lamp posts, cars along the curbs; steep blocks stay wooded (the hills are)
//  'suburb'  = Norwood/Kenwood/Blue Ash/Mason, Indy's and Shelbyville's outskirts: wider blocks, ranch and two-storey
//              houses set back behind lawns, garages, driveways with a car, a tree or two each
//  'woods'   = wooded hillside
// plus strip() = a strip mall / big box / gas station / fast food row with its parking lot (interchanges, arterials) and
// office() = an office park (Blue Ash). x = the world builder's helpers (world.js passes them, like the zone dressings).
const TR=require("src/engines/mw/terrain.js");

const HOUSE_K=['house','siding','cbrick','cbrick2','otr1','otr2','otr3','otr4','painted1','painted2','painted3','painted4','brick','brickTan','ky','bellevue','bellevue2'];
const URBAN_K=['otr1','otr2','otr3','otr4','brick','brickTan','ky','bellevue','bellevue2','house','siding','painted1','painted3','cbrick'];
const SUB_K=['house','house','siding','cbrick','cbrick2','brickTan','painted1','painted2','painted3','painted4','house'];
const CAR_COL=[[200,200,205],[30,30,34],[150,20,24],[40,70,140],[230,230,232],[90,95,100],[60,110,70],[170,150,110],[20,40,80]];

function makeFill(x){const {bk,Gp,quad,walls,flat,boxP,obox,cyl,blob,stand,rnd,FACADE}=x;const rig=x.rigAt||((px,pz,f)=>f());const grey=v=>[v,v,v,255];
 const gA=bk('asphalt'),gW=bk('walk'),gG=bk('grass'),gR=bk('roof'),gC=bk('concrete');
 const pick=a=>a[Math.floor(rnd()*a.length)];
 // a tree: trunk + two crowns (cheap); the woods use one crown
 const crown=(px,y,pz,r,c,h=1.05)=>{const c2=[c[0]*.8|0,c[1]*.8|0,c[2]*.8|0,255],a=rnd()*1.6,P=[0,1,2,3].map(i=>[px+Math.cos(a+i*Math.PI/2)*r,y,pz+Math.sin(a+i*Math.PI/2)*r]),T=[px,y+r*h,pz],B=[px,y-r*.7,pz];
  for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4];x.tri(Gp,T,q,p,c);x.tri(Gp,B,p,q,c2);}};
 const trunk=(px,pz,top,w=.15)=>walls(Gp,px-w,pz-w,px+w,pz+w,0,top,1,1,[80,61,45,255]);
 const tree=(px,pz,s=1)=>rig(px,pz,()=>{trunk(px,pz,2.4*s,.13*s);const c=[56+rnd()*34|0,96+rnd()*44|0,42+rnd()*22|0,255];crown(px,3.3*s,pz,(1.7+rnd()*.7)*s,c);crown(px+.5*s,4.1*s,pz-.3*s,1.1*s,c,1.2);});
 // a woods tree seen from a distance: one squashed octahedron crown on a stub (10 triangles; the hillsides hold thousands)
 const wood=(px,pz)=>rig(px,pz,()=>{const r=2.6+rnd()*2,y=1.6+r*.9,c=[44+rnd()*30|0,80+rnd()*42|0,36+rnd()*20|0,255],c2=[c[0]*.8|0,c[1]*.8|0,c[2]*.8|0,255],a=rnd()*1.6;
  const P=[0,1,2,3].map(i=>[px+Math.cos(a+i*Math.PI/2)*r,y,pz+Math.sin(a+i*Math.PI/2)*r]),T=[px,y+r*1.05,pz],B=[px,y-r*.7,pz];
  for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4];x.tri(Gp,T,q,p,c);x.tri(Gp,B,p,q,c2);}trunk(px,pz,y-r*.5);});
 // a parked car: body + glasshouse, any of the usual colours (yaw 0 = along x)
 const car=(px,pz,alongX)=>rig(px,pz,()=>{const c=pick(CAR_COL),L=4.4,Wd=1.8;const hx=alongX?L/2:Wd/2,hz=alongX?Wd/2:L/2;boxP(Gp,px-hx,.28,pz-hz,px+hx,.95,pz+hz,[c[0],c[1],c[2],255]);
  const gx=alongX?1.1:Wd/2-.08,gz=alongX?Wd/2-.08:1.1;boxP(Gp,px-gx,.95,pz-gz,px+gx,1.45,pz+gz,[38,44,52,255]);boxP(Gp,px-hx+.25,0,pz-hz+.25,px+hx-.25,.3,pz+hz-.25,grey(22));});
 // a gable roof over x0..x1 z0..z1 at height y, the ridge along z (alongZ) or along x
 const gable=(x0,z0,x1,z1,y,rh,alongZ,col)=>{const o=.35;if(alongZ){const cx=(x0+x1)/2;quad(gR,[x0-o,y,z1+o],[x0-o,y,z0-o],[cx,y+rh,z0-o],[cx,y+rh,z1+o],[-.6,.8,0],[[0,0],[(z1-z0)/4,0],[(z1-z0)/4,1],[0,1]],col);
   quad(gR,[x1+o,y,z0-o],[x1+o,y,z1+o],[cx,y+rh,z1+o],[cx,y+rh,z0-o],[.6,.8,0],[[0,0],[(z1-z0)/4,0],[(z1-z0)/4,1],[0,1]],col);
   for(const [z,n] of [[z0,-1],[z1,1]])quad(Gp,[n<0?x1:x0,y,z],[n<0?x0:x1,y,z],[cx,y+rh,z],[cx,y+rh,z],[0,0,n],undefined,[236,232,222,255]);}
  else{const cz=(z0+z1)/2;quad(gR,[x0-o,y,z0-o],[x1+o,y,z0-o],[x1+o,y+rh,cz],[x0-o,y+rh,cz],[0,.8,-.6],[[0,0],[(x1-x0)/4,0],[(x1-x0)/4,1],[0,1]],col);
   quad(gR,[x1+o,y,z1+o],[x0-o,y,z1+o],[x0-o,y+rh,cz],[x1+o,y+rh,cz],[0,.8,.6],[[0,0],[(x1-x0)/4,0],[(x1-x0)/4,1],[0,1]],col);
   for(const [xx,n] of [[x0,-1],[x1,1]])quad(Gp,[xx,y,n<0?z0:z1],[xx,y,n<0?z1:z0],[xx,y+rh,cz],[xx,y+rh,cz],[n,0,0],undefined,[236,232,222,255]);}};
 const ROOFS=[[88,84,80],[60,58,56],[120,72,58],[70,82,96],[110,100,90],[48,52,48]];
 // a house: walls in one of the facade pictures, a gable roof (ridge front-to-back), sometimes a porch and a chimney
 const house=(x0,z0,x1,z1,floors,k,face,opts={})=>{stand(x0,z0,x1,z1,()=>{const F=FACADE[k]||[7,7],h=floors*3.1,tint=opts.tint||[255,255,255,255];
   walls(bk(k),x0,z0,x1,z1,0,h,F[0]*.85,F[1],tint);const r=pick(ROOFS),rc=[r[0],r[1],r[2],255];
   if(opts.flat){boxP(Gp,x0-.25,h,z0-.25,x1+.25,h+.5,z1+.25,grey(70));}else gable(x0,z0,x1,z1,h,Math.min(3.4,((face==='n'||face==='s')?(x1-x0):(z1-z0))*.42),face==='n'||face==='s',rc);
   if(opts.porch){const d=2.2;if(face==='n')boxP(Gp,x0+.4,0,z0-d,x1-.4,.5,z0,grey(170)),boxP(Gp,x0+.3,2.6,z0-d-.1,x1-.3,2.8,z0,grey(230));
    if(face==='s')boxP(Gp,x0+.4,0,z1,x1-.4,.5,z1+d,grey(170)),boxP(Gp,x0+.3,2.6,z1,x1-.3,2.8,z1+d+.1,grey(230));
    if(face==='w')boxP(Gp,x0-d,0,z0+.4,x0,.5,z1-.4,grey(170)),boxP(Gp,x0-d-.1,2.6,z0+.3,x0,2.8,z1-.3,grey(230));
    if(face==='e')boxP(Gp,x1,0,z0+.4,x1+d,.5,z1-.4,grey(170)),boxP(Gp,x1,2.6,z0+.3,x1+d+.1,2.8,z1-.3,grey(230));}
   if(opts.chimney){const cx=x0+(x1-x0)*.25,cz=z0+(z1-z0)*.7;boxP(Gp,cx-.4,h,cz-.4,cx+.4,h+3.2,cz+.4,[140,70,52,255]);}
   if(opts.garage){const g=opts.garage;walls(bk('garage'),g[0],g[1],g[2],g[3],0,3,3,3,[255,255,255,255],{top:true,topG:Gp});}},bk('stone'));};
 // a suburban home like the hilltop streets above Kellogg Ave (Dec 25: "it doesn't look like the neighborhood"): the 1950s-80s
 // kinds those streets are made of: a brick RANCH (one storey, long, low hip roof, two-car garage at one end), a two-storey
 // COLONIAL (side-gabled, a garage wing, a small portico), a SPLIT-LEVEL (a two-storey half beside a one-storey half) and a
 // CAPE COD (steep roof, two dormers). b = {x0,z0,x1,z1} footprint (house + garage), face = the side toward the street,
 // kind/k/gl = picked by the caller (seeded); everything stands level on the slope (stand)
 const hip=(x0,z0,x1,z1,y,rh,col)=>{const o=.4;x0-=o;z0-=o;x1+=o;z1+=o;const w=x1-x0,d=z1-z0;
  if(w>=d){const r0=x0+d/2,r1=x1-d/2,cz=(z0+z1)/2;quad(gR,[x0,y,z0],[x1,y,z0],[r1,y+rh,cz],[r0,y+rh,cz],[0,.8,-.6],[[0,0],[w/4,0],[w/4,1],[0,1]],col);quad(gR,[x1,y,z1],[x0,y,z1],[r0,y+rh,cz],[r1,y+rh,cz],[0,.8,.6],[[0,0],[w/4,0],[w/4,1],[0,1]],col);
   x.tri(gR,[x0,y,z1],[x0,y,z0],[r0,y+rh,cz],col);x.tri(gR,[x1,y,z0],[x1,y,z1],[r1,y+rh,cz],col);}
  else{const r0=z0+w/2,r1=z1-w/2,cx=(x0+x1)/2;quad(gR,[x0,y,z1],[x0,y,z0],[cx,y+rh,r0],[cx,y+rh,r1],[-.6,.8,0],[[0,0],[d/4,0],[d/4,1],[0,1]],col);quad(gR,[x1,y,z0],[x1,y,z1],[cx,y+rh,r1],[cx,y+rh,r0],[.6,.8,0],[[0,0],[d/4,0],[d/4,1],[0,1]],col);
   x.tri(gR,[x0,y,z0],[x1,y,z0],[cx,y+rh,r0],col);x.tri(gR,[x1,y,z1],[x0,y,z1],[cx,y+rh,r1],col);}};
 const SHUT=[[30,36,32],[24,30,44],[60,36,30],[34,34,36],[240,240,236]];
 const home=(b,face,o={})=>{const kind=o.kind||pick(['ranch','ranch','colonial','split','cape']),k=o.k||pick(['cbrick','brickTan','brick','house','cbrick2','siding']),rc=o.roof||[...pick(ROOFS),255];
  const along=face==='n'||face==='s',W0=along?b.x0:b.z0,W1=along?b.x1:b.z1,D0=along?b.z0:b.x0,D1=along?b.z1:b.x0+(b.x1-b.x0);
  // garage on one end (o.gside -1 = low end, +1 = high end), 6.6 m wide
  const gs=o.gside||(rnd()<.5?-1:1),GW=kind==='cape'?0:6.6,gw0=gs<0?W0:W1-GW,gw1=gs<0?W0+GW:W1,hw0=gs<0?W0+GW:W0,hw1=gs<0?W1:W1-GW;
  const R=(a0,a1,c0,c1)=>along?[a0,c0,a1,c1]:[c0,a0,c1,a1];// along-the-street a, depth c -> x0,z0,x1,z1
  const front=face==='n'?D0:face==='s'?D1:face==='w'?D0:D1,fs=face==='n'||face==='w'?-1:1;// the front line and outward sign along depth
  stand(b.x0,b.z0,b.x1,b.z1,()=>{const F=FACADE[k]||[7,6.8],tint=[255,255,255,255];
   const main=R(hw0,hw1,D0,D1),H=kind==='ranch'?3.1:kind==='cape'?3.2:6.2;
   if(kind==='split'){const mid=(hw0+hw1)/2,lo=gs<0?R(hw0,mid,D0,D1):R(mid,hw1,D0,D1),hi=gs<0?R(mid,hw1,D0,D1):R(hw0,mid,D0,D1);
    walls(bk(k),lo[0],lo[1],lo[2],lo[3],0,3.6,F[0]*.85,F[1],tint);hip(lo[0],lo[1],lo[2],lo[3],3.6,1.6,rc);walls(bk(k),hi[0],hi[1],hi[2],hi[3],0,6.0,F[0]*.85,F[1],tint);hip(hi[0],hi[1],hi[2],hi[3],6.0,1.9,rc);}
   else{walls(bk(k),main[0],main[1],main[2],main[3],0,H,F[0]*.85,F[1],tint);
    if(kind==='ranch')hip(main[0],main[1],main[2],main[3],H,1.7,rc);
    else if(kind==='colonial')gable(main[0],main[1],main[2],main[3],H,2.6,!along,rc);
    else{gable(main[0],main[1],main[2],main[3],H,4.2,!along,rc);// cape: steep roof, two dormers on the front slope
     for(const t of [.3,.7]){const a=hw0+(hw1-hw0)*t,c=front-fs*1.6,dd=R(a-.9,a+.9,Math.min(c,c+fs*.4),Math.max(c,c+fs*.4));walls(bk('cbrick2'),dd[0],dd[1],dd[2],dd[3],H+1,H+2.6,2,2,[250,250,246,255]);
      gable(dd[0]-(along?0:.6),dd[1]-(along?.6:0),dd[2]+(along?0:.6),dd[3]+(along?.6:0),H+2.6,.8,along,rc);}}}
   // the garage: its door (picture) facing the street, a lower roof
   if(GW){const g=R(gw0,gw1,front===D0?D0:D0+(D1-D0)*.2,front===D0?D1-(D1-D0)*.2:D1);walls(bk('garage'),g[0],g[1],g[2],g[3],0,3,3.3,3,tint);hip(g[0],g[1],g[2],g[3],3,1.3,rc);}
   // front door + stoop (or a portico on a colonial), shutters beside the windows' columns, bushes along the front
   const dA=(hw0+hw1)/2+(kind==='ranch'?(gs<0?-1:1)*(hw1-hw0)*.18:0),fx=along?dA:front,fz=along?front:dA,nx=along?0:fs,nz=along?fs:0;
   const P=(a,c,y)=>along?[a,y,c]:[c,y,a];const bx=(a0,a1,c0,c1,y0,y1,col)=>{const q=R(a0,a1,Math.min(c0,c1),Math.max(c0,c1));boxP(Gp,q[0],y0,q[1],q[2],y1,q[3],col);};
   bx(dA-.55,dA+.55,front,front+fs*.08,0,2.2,[110,40,36,255]);bx(dA-.75,dA+.75,front+fs*.08,front+fs*.1,2.2,2.5,[244,242,236,255]);
   bx(dA-1.4,dA+1.4,front,front+fs*1.6,0,.35,grey(200));
   if(kind==='colonial'){bx(dA-1.5,dA+1.5,front,front+fs*1.8,2.9,3.15,[244,242,236,255]);for(const s2 of [-1,1])x.cyl(Gp,...P(dA+s2*1.25,front+fs*1.6,.35),.12,.12,2.55,8,[244,242,236,255]);}
   const sc=[...pick(SHUT),255],nW=Math.max(2,Math.round((hw1-hw0)/2.9));for(let i=0;i<nW;i++){const a=hw0+(hw1-hw0)*(i+.5)/nW;if(Math.abs(a-dA)<1.3)continue;for(const fl of (H>4?[0,1]:[0])){const y0=1+fl*3.1;
    for(const s2 of [-1,1])bx(a+s2*.75-.2,a+s2*.75+.2,front,front+fs*.06,y0,y0+1.5,sc);}}
   for(let a=hw0+.6;a<hw1-.4;a+=1.3)if(Math.abs(a-dA)>1.6)x.blob(Gp,...P(a,front+fs*.9,.55),.62,[44+rnd()*20|0,92+rnd()*30|0,44,255],.85);
   if(o.chimney!==false&&kind!=='split'&&rnd()<.6){const a=gs<0?hw1-1:hw0+1,c=(D0+D1)/2;bx(a-.7,a+.7,c-.7,c+.7,0,(kind==='ranch'?H+2.6:H+(kind==='cape'?5:3.8)),[150,82,62,255]);}},bk('stone'));
  return {kind,gs,gw0,gw1,front,fs,along};};
 // the facade picture's shop band on a corner store (flat roof, two floors)
 const store=(x0,z0,x1,z1,floors)=>stand(x0,z0,x1,z1,()=>{walls(bk('shop'),x0,z0,x1,z1,0,4.4,FACADE.shop?FACADE.shop[0]:4.6,4.6,[255,255,255,255]);walls(bk(pick(['brick','otr2','ky','brickTan'])),x0,z0,x1,z1,4.4,4.4+(floors-1)*3.2,7,7.2,[255,255,255,255],{top:true,topG:Gp});
  boxP(Gp,x0-.2,4.4+(floors-1)*3.2,z0-.2,x1+.2,4.4+(floors-1)*3.2+.6,z1+.2,grey(80));},bk('stone'));
 // a church: nave + steeple
 const church=(x0,z0,x1,z1)=>stand(x0,z0,x1,z1,()=>{const k=pick(['brick','stone','brickTan']);walls(bk(k),x0,z0,x1,z1,0,9,8,8,[255,255,255,255]);gable(x0,z0,x1,z1,9,5,(z1-z0)>(x1-x0),[60,58,56,255]);
  const sx=(z1-z0)>(x1-x0)?(x0+x1)/2:x0+3,sz=(z1-z0)>(x1-x0)?z0+3:(z0+z1)/2;walls(bk(k),sx-2.2,sz-2.2,sx+2.2,sz+2.2,0,20,8,8,[255,255,255,255]);
  for(const [a,b,c] of [[[sx-2.4,20,sz-2.4],[sx+2.4,20,sz-2.4],[sx,30,sz]],[[sx+2.4,20,sz-2.4],[sx+2.4,20,sz+2.4],[sx,30,sz]],[[sx+2.4,20,sz+2.4],[sx-2.4,20,sz+2.4],[sx,30,sz]],[[sx-2.4,20,sz+2.4],[sx-2.4,20,sz-2.4],[sx,30,sz]]])x.tri(Gp,a,b,c,[58,62,60,255]);},bk('stone'));
 const lamp=(px,pz,ax,az)=>rig(px,pz,()=>{cyl(Gp,px,0,pz,.09,.07,6,5,grey(60),{cap:false});obox(Gp,px+ax/2,5.9,pz+az/2,Math.abs(ax)/2+.04,.04,Math.abs(az)/2+.04,0,grey(60));if(x.lampHead){obox(x.lampHead,px+ax,5.8,pz+az,.25,.06,.25,0,[255,255,255,255]);}if(x.lampPos&&rnd()<.35)x.lampPos.push([px+ax,5.8+(TR.terrainAt(px,pz)||0),pz+az]);});
 const slope=(x0,z0,x1,z1)=>{const f=TR.footprint(x0,z0,x1,z1);return f.hi-f.lo;};

 // ---- a neighbourhood over a rectangle: kind 'urban' | 'suburb'; skip(x0,z0,x1,z1) = keep out (playable land, highways)
 function town(R,kind,skip){const urb=kind==='urban',BX=urb?62:92,BZ=urb?44:66,ST=urb?4:4.5,WK=urb?2.2:1.6;
  const gx0=Math.floor(R.x0/BX)*BX,gz0=Math.floor(R.z0/BZ)*BZ;
  for(let bx=gx0;bx<R.x1;bx+=BX)for(let bz=gz0;bz<R.z1;bz+=BZ){const x0=Math.max(bx,R.x0),x1=Math.min(bx+BX,R.x1),z0=Math.max(bz,R.z0),z1=Math.min(bz+BZ,R.z1);if(x1-x0<20||z1-z0<16)continue;
   if(skip&&skip(x0-ST,z0-ST,x1+ST,z1+ST))continue;const sl=slope(x0,z0,x1,z1);
   // the street on the block's west and north edges (each block lays two, so the grid closes), the curbs' walks
   const full=x0===bx&&z0===bz;
   if(sl<(urb?9:7)){flat(gA,x0-ST,z0-ST,x1+ST,z0+ST,-.01,8);flat(gA,x0-ST,z0-ST,x0+ST,z1+ST,-.01,8);if(x1<bx+BX||!R.closed)flat(gA,x1-ST,z0-ST,x1+ST,z1+ST,-.01,8);if(z1<bz+BZ||!R.closed)flat(gA,x0-ST,z1-ST,x1+ST,z1+ST,-.01,8);}
   const ix0=x0+ST,ix1=x1-ST,iz0=z0+ST,iz1=z1-ST;if(ix1-ix0<10||iz1-iz0<10)continue;
   if(sl>=(urb?9:7)){// a steep block: woods (Cincinnati's hillsides are wooded), a house now and then on the high side
    flat(gG,ix0,iz0,ix1,iz1,.01,10,[200,215,190,255]);const n=Math.round((ix1-ix0)*(iz1-iz0)/150);for(let k=0;k<n;k++)wood(ix0+rnd()*(ix1-ix0),iz0+rnd()*(iz1-iz0));continue;}
   flat(gW,ix0,iz0,ix1,iz1,.12,6);flat(gG,ix0+WK,iz0+WK,ix1-WK,iz1-WK,.14,10,urb?[225,230,215,255]:[240,245,230,255]);
   // lots along the two long sides, houses facing the streets
   const along=(ix1-ix0)>=(iz1-iz0),L=along?ix1-ix0:iz1-iz0,D=along?iz1-iz0:ix1-ix0;const lotW=urb?7.5+rnd()*1.5:18+rnd()*5,n=Math.max(1,Math.floor((L-2)/lotW)),lw=(L-2)/n;
   for(const side of [0,1]){const face=along?(side?'s':'n'):(side?'e':'w');
    for(let i=0;i<n;i++){const a=(along?ix0:iz0)+1+i*lw;const cornerShop=urb&&(i===0||i===n-1)&&rnd()<.18,isChurch=urb&&!cornerShop&&i===Math.floor(n/2)&&rnd()<.05&&lw*3<L;
     if(isChurch){const w2=Math.min(lw*3,24),dd=Math.min(D/2-2,26);const p0=a,p1=a+w2;const q0=side?(along?iz1:ix1)-WK-dd:(along?iz0:ix0)+WK,q1=q0+dd;if(along)church(p0,q0,p1,q1);else church(q0,p0,q1,p1);i+=2;continue;}
     const hw=urb?Math.min(lw-1,6.5+rnd()*1.2):Math.min(lw-6,10+rnd()*4),hd=urb?Math.min(D/2-4,10+rnd()*4):Math.min(D/2-12,8+rnd()*3),set=urb?(cornerShop?.3:1.2+rnd()*1.5):8+rnd()*4;
     const p0=a+(lw-hw)/2,p1=p0+hw;const f0=side?(along?iz1:ix1)-WK-set-hd:(along?iz0:ix0)+WK+set,f1=f0+hd;
     const b=along?[p0,f0,p1,f1]:[f0,p0,f1,p1];
     if(cornerShop){store(b[0],b[1],b[2],b[3],2);continue;}
     const k=urb?pick(URBAN_K):pick(SUB_K),floors=urb?(rnd()<.6?2:3):(rnd()<.55?1:2);
     let garage=null;if(!urb){const gw=6.5;garage=along?(i%2?[p1,f0+1,p1+gw,f0+1+6.5]:[p0-gw,f0+1,p0,f0+1+6.5]):(i%2?[f0+1,p1,f0+7.5,p1+gw]:[f0+1,p0-gw,f0+7.5,p0]);
      // the driveway from the garage to the street, and a car on it most of the time
      const gx=(garage[0]+garage[2])/2,gz=(garage[1]+garage[3])/2;const sx=along?gx:(side?ix1:ix0),sz=along?(side?iz1:iz0):gz;
      if(along)flat(gC,gx-1.6,Math.min(gz,sz),gx+1.6,Math.max(gz,sz),.16,6);else flat(gC,Math.min(gx,sx),gz-1.6,Math.max(gx,sx),gz+1.6,.16,6);
      if(rnd()<.7){const cx=along?gx:(gx+sx)/2,cz=along?(gz+sz)/2:gz;car(cx,cz,!along);}}
     house(b[0],b[1],b[2],b[3],floors,k,face,{porch:rnd()<(urb?.35:.45),chimney:rnd()<.25,garage});
     // a tree in the yard, cars along the curb in town
     if(rnd()<(urb?.35:.8)){const tx=along?a+rnd()*lw:(side?ix1-WK-1.5:ix0+WK+1.5),tz=along?(side?iz1-WK-1.5:iz0+WK+1.5):a+rnd()*lw;tree(tx,tz,urb?.9:1.1);}
     if(urb&&rnd()<.35){const cx=along?a+lw/2:(side?ix1+1.2:ix0-1.2),cz=along?(side?iz1+1.2:iz0-1.2):a+lw/2;car(cx,cz,along);}}}
   // lamp posts on two corners
   if(urb){lamp(ix0+.6,iz0+.6,1.2,0);lamp(ix1-.6,iz1-.6,-1.2,0);}}}
 // ---- woods over a rectangle (trees every ~10 m, jittered)
 function woods(R,skip,step=11){for(let px=R.x0;px<R.x1;px+=step)for(let pz=R.z0;pz<R.z1;pz+=step){if(skip&&skip(px-4,pz-4,px+4,pz+4))continue;wood(px+rnd()*step*.8,pz+rnd()*step*.8);}
  flat(gG,R.x0,R.z0,R.x1,R.z1,-.015,10,[190,205,180,255]);}
 // ---- a strip mall + parking lot facing a road: (x0,z0,x1,z1) = the lot incl. the building at the back; face = side the road is on
 function strip(R,face,names){const {x0,z0,x1,z1}=R;flat(gA,x0,z0,x1,z1,.02,8,grey(220));const deep=16,alongX=face==='n'||face==='s';
  const b=face==='n'?[x0+2,z1-deep,x1-2,z1-1]:face==='s'?[x0+2,z0+1,x1-2,z0+deep]:face==='w'?[x1-deep,z0+2,x1-1,z1-2]:[x0+1,z0+2,x0+deep,z1-2];
  stand(b[0],b[1],b[2],b[3],()=>{walls(bk('shop'),b[0],b[1],b[2],b[3],0,5.2,4.6,5.2,[255,255,255,255]);boxP(Gp,b[0]-.3,5.2,b[1]-.3,b[2]+.3,6.6,b[3]+.3,[218,210,190,255]);
   // the sign band with the shops' names (one sign per name across the front)
   if(x.sign&&names&&names.length){const n=names.length,fx=face==='n'?0:face==='s'?0:face==='w'?-1:1,fz=face==='n'?-1:face==='s'?1:0;
    for(let i=0;i<n;i++){const t=(i+.5)/n,px=alongX?b[0]+(b[2]-b[0])*t:(fx<0?b[0]-.35:b[2]+.35),pz=alongX?(fz<0?b[1]-.35:b[3]+.35):b[1]+(b[3]-b[1])*t;x.sign(names[i],[px,5.35,pz],0,0,Math.min(9,(alongX?b[2]-b[0]:b[3]-b[1])/n-1),1.1,[fx,0,fz]);}}},bk('stone'));
  // parking stripes + light poles + a few cars
  const lx0=alongX?x0+4:(face==='w'?x0+2:x0+deep+2),lx1=alongX?x1-4:(face==='w'?x1-deep-2:x1-2),lz0=alongX?(face==='n'?z0+2:z0+deep+2):z0+4,lz1=alongX?(face==='n'?z1-deep-2:z1-2):z1-4;
  for(let px=lx0;px<lx1;px+=2.8)for(const pz of [lz0+3,lz1-3])if(lz1-lz0>10){quad(Gp,[px,.05,pz-2.5],[px+.12,.05,pz-2.5],[px+.12,.05,pz+2.5],[px,.05,pz+2.5],[0,1,0],undefined,[235,235,225,255]);if(rnd()<.3)car(px+1.4,pz,false);}
  for(const [px,pz] of [[(lx0+lx1)/2,(lz0+lz1)/2]]){cyl(Gp,px,0,pz,.15,.12,10,5,grey(150),{cap:false});if(x.lampHead)obox(x.lampHead,px,9.9,pz,.6,.08,.3,0,[255,255,255,255]);}}
 // ---- an office park building (glass, a few floors) on a lawn with its lot
 function office(cx,cz,w,d,floors){flat(gG,cx-w/2-12,cz-d/2-12,cx+w/2+12,cz+d/2+30,.01,10);flat(gA,cx-w/2-8,cz+d/2+4,cx+w/2+8,cz+d/2+26,.02,8,grey(220));
  stand(cx-w/2,cz-d/2,cx+w/2,cz+d/2,()=>walls(bk(pick(['glass','glassGreen','concrete'])),cx-w/2,cz-d/2,cx+w/2,cz+d/2,0,floors*3.8,7,8,[255,255,255,255],{top:true,topG:Gp}),bk('stone'));
  for(let px=cx-w/2-6;px<cx+w/2+6;px+=3)if(rnd()<.45)car(px,cz+d/2+10+(rnd()<.5?0:9),false);}
 // ---- a gas station (canopy, pumps, a little store) and a fast-food stand: what you see at every interchange
 function gas(cx,cz,name){flat(gC,cx-18,cz-14,cx+18,cz+14,.02,6);for(const px of [cx-9,cx+9])for(const pz of [cz-5,cz+5])cyl(Gp,px,0,pz,.25,.25,5,6,grey(220));
  boxP(Gp,cx-12,5,cz-8,cx+12,6.2,cz+8,[236,236,236,255]);boxP(Gp,cx-12.1,5.6,cz-8.1,cx+12.1,6.2,cz+8.1,[200,40,40,255]);for(const px of [cx-5,cx,cx+5])boxP(Gp,px-.5,0,cz-.4,px+.5,1.6,cz+.4,grey(90));
  walls(bk('shop'),cx-8,cz+9,cx+8,cz+14,0,4,4.6,4.6,[255,255,255,255],{top:true,topG:Gp});if(x.sign&&name){x.sign(name,[cx,6.25,cz-8.2],0,0,10,1,[0,0,-1]);}
  cyl(Gp,cx+16,0,cz-12,.25,.25,12,6,grey(120));boxP(Gp,cx+14,10,cz-12.3,cx+18,13,cz-11.7,[200,40,40,255]);}
 // ---- an industrial yard (Queensgate): warehouses in rows, a rail yard of parallel tracks with box cars, trucks at the docks
 function yard(R,skip){const {x0,z0,x1,z1}=R;flat(gC,x0,z0,x1,z1,-.012,8,grey(205));
  for(let px=x0+10;px<x1-40;px+=70)for(let pz=z0+10;pz<z1-30;pz+=58){const w=40+rnd()*20,d=28+rnd()*14;if(skip&&skip(px-6,pz-6,px+w+6,pz+d+6))continue;
   const hh=7+rnd()*7,kk=pick(['concrete','concrete','brick','brickTan','stone']),tint=pick([[230,226,215,255],[200,210,222,255],[236,220,196,255],[214,214,214,255]]);
   stand(px,pz,px+w,pz+d,()=>{walls(bk(kk),px,pz,px+w,pz+d,0,hh,9,8,tint);boxP(Gp,px-.3,hh,pz-.3,px+w+.3,hh+.45,pz+d+.3,grey(78));/* the roof (tar, a parapet) */
    for(let k=0;k<3;k++){const rx=px+4+rnd()*(w-8),rz=pz+4+rnd()*(d-8);boxP(Gp,rx-1.2,hh+.45,rz-.8,rx+1.2,hh+1.8,rz+.8,grey(150));}/* rooftop units */
    for(let k=0;k*8+11<w;k++)boxP(Gp,px+4+k*8,0,pz+d,px+7.5+k*8,4.2,pz+d+.1,grey(70));},bk('stone'));
   if(rnd()<.6){const tx=px+6+rnd()*(w-12);boxP(Gp,tx-1.2,1,pz+d+2,tx+1.2,4,pz+d+14,grey(225));boxP(Gp,tx-1.2,.5,pz+d+14.5,tx+1.2,3.2,pz+d+18,[180,30,30,255]);}}
  // the rail yard along the south edge: six tracks of ties and two rails, box cars on some
  for(let k=0;k<6;k++){const tz=z1-12-k*4.2;if(skip&&skip(x0,tz-2,x1,tz+2))continue;for(let px=x0;px<x1;px+=1.2)boxP(Gp,px,0,tz-1.3,px+.3,.12,tz+1.3,[92,72,56,255]);for(const o of [-.72,.72])boxP(Gp,x0,.12,tz+o-.05,x1,.24,tz+o+.05,grey(120));
   for(let px=x0+10;px<x1-20;px+=17)if(rnd()<.45){const c=pick([[120,40,30],[40,60,90],[150,110,40],[60,60,60],[30,80,50]]);boxP(Gp,px,.9,tz-1.5,px+15,4.4,tz+1.5,[c[0],c[1],c[2],255]);}}}
 // ---- a regional mall: a big low building with anchor stores, a sea of parking all round
 function mall(R,face){const {x0,z0,x1,z1}=R;flat(gA,x0,z0,x1,z1,.02,8,grey(215));const bx0=x0+30,bx1=x1-30,bz0=z0+30,bz1=z1-30;
  stand(bx0,bz0,bx1,bz1,()=>{walls(bk('concrete'),bx0,bz0,bx1,bz1,0,11,9,8,[240,232,218,255],{top:true,topG:Gp});walls(bk('glass'),(bx0+bx1)/2-12,bz0-1,(bx0+bx1)/2+12,bz1+1,0,14,7,8,[255,255,255,255],{top:true,topG:Gp});
   if(x.sign){const fx=face==='w'?-1:face==='e'?1:0,fz=face==='n'?-1:face==='s'?1:0;x.sign('fl:mall',[fx<0?bx0-.4:fx>0?bx1+.4:(bx0+bx1)/2,8,fz<0?bz0-.4:fz>0?bz1+.4:(bz0+bz1)/2],0,0,24,2.2,[fx,0,fz]);}},bk('stone'));
  for(let px=x0+6;px<x1-6;px+=2.9)for(const pz of [z0+8,z0+20,z1-8,z1-20]){if(rnd()<.42)car(px,pz,false);}
  for(let px=x0+12;px<x1;px+=40)for(const pz of [z0+14,z1-14]){cyl(Gp,px,0,pz,.15,.12,10,5,grey(150),{cap:false});if(x.lampHead)obox(x.lampHead,px,9.9,pz,.5,.08,.3,0,[255,255,255,255]);}}
 return {town,woods,strip,office,gas,house,tree,wood,car,church,store,yard,mall,home,hip};}

// shop signs of the fill (real local chains and kinds of business, our own plain lettering)
const LABELS=[['fl:kroger','KROGER','#0f3c8c','#ffffff'],['fl:skyline','SKYLINE CHILI','#1d4f9b','#f2b51d'],['fl:goldstar','GOLD STAR CHILI','#c8102e','#ffd23a'],['fl:larosas','LaROSA\'S PIZZERIA','#0b5a2a','#ffffff'],
 ['fl:graeters','GRAETER\'S','#3a1a10','#f6d7b0'],['fl:udf','UNITED DAIRY FARMERS','#c8102e','#ffffff'],['fl:frischs','FRISCH\'S BIG BOY','#c8102e','#ffffff'],['fl:speedway','SPEEDWAY','#c8102e','#ffffff'],['fl:marathon','MARATHON','#1d3f8a','#ffffff'],
 ['fl:shell','SHELL','#ffd200','#c8102e'],['fl:walgreens','WALGREENS','#e31837','#ffffff'],['fl:cvs','CVS PHARMACY','#cc0000','#ffffff'],['fl:dollar','DOLLAR GENERAL','#ffd200','#111111'],['fl:meijer','MEIJER','#d7182a','#ffffff'],
 ['fl:hardware','HARDWARE','#2a2a2a','#ff8a2a'],['fl:bank','FIFTH THIRD BANK','#0e3a24','#ffffff'],['fl:dentist','FAMILY DENTISTRY','#ffffff','#1a5a8a'],['fl:nails','NAILS','#2a0a1e','#ff9ad8'],['fl:liquor','BEER · WINE · LOTTO','#1a1a1a','#ffd23a'],
 ['fl:pizza','PIZZA · SUBS','#1a1a1a','#ff5a3a'],['fl:laundry','LAUNDROMAT','#1a3a5a','#ffffff'],['fl:barber','BARBER SHOP','#ffffff','#c8102e'],['fl:tavern','TAVERN','#3a1a10','#ffcf6a'],['fl:mattress','MATTRESS STORE','#1a2a5a','#ffffff'],
 ['fl:wendys','WENDY\'S','#c8102e','#ffffff'],['fl:waffle','WAFFLE HOUSE','#ffd200','#111111'],['fl:steaknshake','STEAK \'N SHAKE','#111111','#ffffff'],['fl:cracker','CRACKER BARREL','#5a3a10','#ffd23a'],
 ['fl:motel','MOTEL · VACANCY','#2a0a14','#ff4a6a'],['fl:pilot','TRUCK STOP · DIESEL','#c8102e','#ffd23a'],['fl:mall','KENWOOD TOWNE CENTRE','#2a2a2a','#ffffff'],['fl:office','OFFICE SPACE FOR LEASE','#ffffff','#1a3a5a'],
 ['fl:target','TARGET','#ffffff','#cc0000'],['fl:bestbuy','BEST BUY','#003b64','#fff200'],['fl:homedepot','HOME IMPROVEMENT','#f96302','#ffffff'],['fl:church','CHURCH · ALL WELCOME','#ffffff','#3a2a20']];
const STRIP_SETS=[['fl:kroger','fl:walgreens','fl:nails','fl:pizza'],['fl:dollar','fl:laundry','fl:barber','fl:liquor'],['fl:skyline','fl:udf','fl:cvs','fl:dentist'],['fl:goldstar','fl:larosas','fl:mattress','fl:bank'],
 ['fl:target','fl:bestbuy','fl:graeters'],['fl:meijer','fl:homedepot'],['fl:frischs','fl:tavern','fl:hardware','fl:nails']];
Object.assign(exports,{makeFill,HOUSE_K,LABELS,STRIP_SETS});
