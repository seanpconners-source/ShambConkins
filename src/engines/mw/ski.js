"use strict";
// City game: skiing and tubing at PERFECT NORTH SLOPES (Dec 25, owner: "add perfect north ski slopes where it actually would
// be ish"). mw/skiHill.js is the hill (shape, lifts, trees); this file draws it (dress, in the zone 'n' world), moves a
// skier or a snow tube (step: cars.js hands MODELS skis/tube here, like boats), and runs the resort (makeSki): the rental
// shop at the lodge (lift ticket + skis, the tubing hill), the five chairlifts you ride by stopping at a lift's loading
// line, the carpet at the tubing hill, tricks off the terrain park's kickers, and a timed slalom down the Front Side.
// Skiing: the slope pulls you down the fall line, the skis carve (turning the skis turns your speed with them), skidding
// across your path bleeds speed, BRAKE = snowplough, DRIFT = a hockey stop, GAS = skate / pole on the flat; off the snow the
// skis grab. A tree at speed throws you off (like a bike).
const S=require("src/engines/mw/skiHill.js");
const TR=require("src/engines/mw/terrain.js");
const G=9.81;
const ground=(x,z)=>TR.terrainAt(x,z);
// ---------------------------------------------------------------- the scenery
const LABELS=[['pn:sign','PERFECT NORTH SLOPES','#0d3f7a','#ffffff'],['pn:lodge','PERFECT NORTH · MAIN LODGE','#0d3f7a','#ffffff'],['pn:rent','RENTALS · LIFT TICKETS','#b8262c','#ffffff'],
 ['pn:north','NORTH SIDE','#1d5d2a','#ffffff'],['pn:front','FRONT SIDE','#1d5d2a','#ffffff'],['pn:south','SOUTH SIDE','#1d5d2a','#ffffff'],['pn:tube','SNOW TUBING · 25 LANES','#2463b0','#ffffff'],
 ['pn:park','TERRAIN PARK','#111111','#ffd23c'],['pn:slalom','SLALOM · START','#b8262c','#ffffff'],['pn:winter','MAKING WINTER','#0d3f7a','#bfe6ff']];
function dress(x){const {bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,mover,lampPos,lampHead}=x,rnd=x.rnd,gray=v=>[v,v,v,255],W=[255,255,255,255];
 const gs=bk('snow'),hh=(px,pz)=>S.skiH(px,pz,false);
 // the snow over the hill: an 8 m grid that follows the ground (the woods past the edges are snowy too)
 const D=8,X0=S.BOX.x0-80,X1=S.BOX.x1+80,Z0=S.ZB-40,Z1=S.ZBACK;
 for(let xx=X0;xx<X1;xx+=D)for(let zz=Z0;zz<Z1;zz+=D){const a=[xx,hh(xx,zz)+.03,zz],b=[xx+D,hh(xx+D,zz)+.03,zz],c=[xx+D,hh(xx+D,zz+D)+.03,zz+D],d=[xx,hh(xx,zz+D)+.03,zz+D];
  const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];if(n[1]<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1;n=n.map(v=>v/l);
  quad(gs,a,d,c,b,n,[[a[0]/10,a[2]/10],[d[0]/10,d[2]/10],[c[0]/10,c[2]/10],[b[0]/10,b[2]/10]]);}
 // snowy pines: a short trunk, two tiers of needles, snow on the tips
 const cone=(cx,y,cz,r,h,col,n=6)=>{for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,p0=[cx+Math.cos(a0)*r,y,cz+Math.sin(a0)*r],p1=[cx+Math.cos(a1)*r,y,cz+Math.sin(a1)*r];tri(Gp,p1,p0,[cx,y+h,cz],col);}};
 for(const [tx,tz,k] of S.TREES){const y=hh(tx,tz),g=[30+(k*30|0),62+(k*24|0),40,255];cyl(Gp,tx,y,tz,.18*k,.14*k,1.2*k,4,[78,58,44,255],{cap:false});
  cone(tx,y+1*k,tz,2.1*k,3.6*k,g);cone(tx,y+3.2*k,tz,1.5*k,3*k,g);cone(tx,y+5*k,tz,.75*k,1.6*k,[236,240,244,255],5);}
 // the five chairlifts: towers, the haul rope both ways, the stations, the chairs going round (world movers)
 for(const L of S.LIFTS){const len=L.z1-L.z0,nT=Math.max(3,Math.round(len/42));const tz=[];for(let i=0;i<=nT;i++)tz.push(L.z0+8+(len-16)*i/nT);
  for(const z of tz){const y=ground(L.x,z);cyl(Gp,L.x,y,z,.34,.28,8.6,8,[86,90,96,255]);obox(Gp,L.x,y+8.6,z,1.9,.14,.16,0,[70,74,80,255]);for(const s of [-1,1])cyl(Gp,L.x+s*1.5,y+8.2,z,.22,.22,.3,8,gray(40));}
  for(const s of [-1,1]){const xx=L.x+s*1.5;for(let i=0;i+1<tz.length;i++){const z0=tz[i],z1=tz[i+1],y0=ground(L.x,z0)+8.45,y1=ground(L.x,z1)+8.45,m=(y0+y1)/2-.5;// a little sag halfway
     for(const [za,ya,zb,yb] of [[z0,y0,(z0+z1)/2,m],[(z0+z1)/2,m,z1,y1]]){quad(Gp,[xx,ya,za],[xx,yb,zb],[xx,yb+.07,zb],[xx,ya+.07,za],[1,0,0],undefined,gray(30));quad(Gp,[xx,ya,za],[xx,ya+.07,za],[xx,yb+.07,zb],[xx,yb,zb],[-1,0,0],undefined,gray(30));}}}
  for(const [z,top] of [[L.z0,false],[L.z1,true]]){const y=ground(L.x,z);boxP(Gp,L.x-.4,y,z-.4,L.x+.4,y+7.6,z+.4,gray(90));cyl(Gp,L.x,y+7.6,z,2.1,2.1,.35,16,[60,64,70,255]);
   if(!top){walls(bk('bluesiding'),L.x+2.6,z-9,L.x+8,z-1,0,3.6,4,3.6,W,{top:true,topG:Gp});}else boxP(Gp,L.x+2.6,y,z+1,L.x+6.5,y+3.2,z+6,[120,60,50,255]);
   if(!top){const yb=ground(L.x,z-4);boxP(Gp,L.x-4.5,yb,z-4.2,L.x-.5,yb+.05,z-3.6,[40,90,200,255]);}}// the blue loading line
  mover('chair',g=>{const C=[34,38,44,255],SEAT=[38,72,150,255];obox(g,0,-1.25,0,.04,1.2,.04,0,C);obox(g,0,-2.45,0,1.15,.05,.3,0,SEAT);obox(g,0,-2.05,-.3,1.15,.4,.04,0,SEAT);obox(g,0,-2.9,.42,1.1,.03,.05,0,C);obox(g,0,-1.6,.45,1.12,.03,.03,0,C);},
   {path:[[L.x-1.5,L.z0],[L.x-1.5,L.z1],[L.x+1.5,L.z1],[L.x+1.5,L.z0]],y:8.4,speed:2.6,cars:Math.floor((2*len+6)/26),gap:26,off:(L.x*7)%100,ground:true});}
 // carpet lifts (the learning area) and the tubing hill: 25 lanes split by snow berms, its carpet at the side
 for(const [cx,z0,z1] of S.CARPETS)for(let z=z0;z<z1;z+=6){const ya=ground(cx,z),yb=ground(cx,Math.min(z1,z+6));quad(Gp,[cx-.6,ya+.12,z],[cx-.6,yb+.12,Math.min(z1,z+6)],[cx+.6,yb+.12,Math.min(z1,z+6)],[cx+.6,ya+.12,z],[0,1,0],undefined,gray(36));}
 {const T=S.TUBING,w=(T.x1-T.x0)/T.lanes;for(let i=0;i<=T.lanes;i++){const bx=T.x0+i*w;for(let z=T.z0;z<T.z1;z+=10){const y0=hh(bx,z),y1=hh(bx,z+10);quad(Gp,[bx-.35,y0+.03,z],[bx,y0+.55,z],[bx,y1+.55,z+10],[bx-.35,y1+.03,z+10],[-.8,.6,0],undefined,gray(246));quad(Gp,[bx,y0+.55,z],[bx+.35,y0+.03,z],[bx+.35,y1+.03,z+10],[bx,y1+.55,z+10],[.8,.6,0],undefined,gray(232));}}
  for(let z=T.z0;z<T.z1;z+=6){const ya=hh(T.x1+4,z),yb=hh(T.x1+4,z+6);quad(Gp,[T.x1+3.4,ya+.12,z],[T.x1+3.4,yb+.12,z+6],[T.x1+4.6,yb+.12,z+6],[T.x1+4.6,ya+.12,z],[0,1,0],undefined,gray(36));}
  {const y=hh(T.x0+30,T.z1+6);boxP(Gp,T.x0+20,y,T.z1+3,T.x0+50,y+2.6,T.z1+8,[200,60,40,255]);sign(Gs,'pn:tube',[T.x0+35,y+2.7,T.z1+2.95],0,0,16,1.4,[0,0,-1]);}}
 // the terrain park: the kickers (snow wedges whose lips match skiHill's), rails and boxes, its sign
 for(const [kx,kz,w,r,l] of S.KICKERS){const y=k=>hh(kx,k);const N=6;for(let i=0;i<N;i++){const za=kz+l*i/N,zb=kz+l*(i+1)/N,ua=1-(za-kz)/l,ub=1-(zb-kz)/l,ha=r*ua*ua,hb=r*ub*ub;
   quad(gs,[kx-w/2,y(za)+ha+.04,za],[kx+w/2,y(za)+ha+.04,za],[kx+w/2,y(zb)+hb+.04,zb],[kx-w/2,y(zb)+hb+.04,zb],[0,.95,-.3],[[0,0],[1,0],[1,.6],[0,.6]]);
   for(const s of [-1,1])quad(gs,[kx+s*w/2,y(za)+.03,za],[kx+s*w/2,y(zb)+.03,zb],[kx+s*w/2,y(zb)+hb+.04,zb],[kx+s*w/2,y(za)+ha+.04,za],[s,0,0],[[0,0],[.6,0],[.6,.3],[0,.3]]);}
  quad(gs,[kx+w/2,y(kz)+.03,kz],[kx-w/2,y(kz)+.03,kz],[kx-w/2,y(kz)+r+.04,kz],[kx+w/2,y(kz)+r+.04,kz],[0,0,-1],[[0,0],[1,0],[1,.3],[0,.3]]);}
 for(const [rx,rz] of [[-1912,-800],[-1955,-735],[-1915,-660]]){const y0=ground(rx,rz),y1=ground(rx,rz-14);for(let k=0;k<7;k++){const z=rz-k*2,y=y0+(y1-y0)*k/7;boxP(Gp,rx-.05,y+.55,z-1,rx+.05,y+.65,z+1,gray(200));}cyl(Gp,rx,y0,rz,.06,.06,.6,4,gray(60));cyl(Gp,rx,y1,rz-14,.06,.06,.6,4,gray(60));}
 {const y=ground(-1935,-850);cyl(Gp,-1942,y,-852,.12,.12,3.4,6,gray(40));cyl(Gp,-1928,y,-852,.12,.12,3.4,6,gray(40));sign(Gs,'pn:park',[-1935,y+2.4,-852.1],0,0,13,1,[0,0,-1]);}
 // the slalom gates (red / blue), the start hut and its banner
 S.SLALOM.forEach(([gx,gz],i)=>{const y=ground(gx,gz),c=i%2?[40,90,210,255]:[210,40,40,255];for(const s of [-1.6,1.6])cyl(Gp,gx+s,y,gz,.04,.04,1.9,5,c);boxP(Gp,gx-1.6,y+1.25,gz-.02,gx+1.6,y+1.8,gz+.02,c);});
 {const [gx,gz]=S.SLALOM[0],y=ground(gx,gz+12);boxP(Gp,gx-4,y,gz+10,gx+4,y+2.6,gz+14,[200,40,40,255]);sign(Gs,'pn:slalom',[gx,y+2.7,gz+9.95],0,0,9,1.1,[0,0,-1]);}
 // the area signs at the base
 for(const [k,xx] of [['pn:north',-2200],['pn:front',-2000],['pn:south',-1760]]){const z=S.ZB-14,y=0;cyl(Gp,xx-3.4,y,z,.1,.1,3,6,gray(60));cyl(Gp,xx+3.4,y,z,.1,.1,3,6,gray(60));sign(Gs,k,[xx,y+2,z-.05],0,0,7.6,1,[0,0,-1]);}
 // night skiing: light towers up the runs (the lamps light up after dark), snow guns along them
 for(const L of S.LIFTS)for(const s of [-1,1])for(let z=L.z0+30;z<L.z1-10;z+=64){const lx=L.x+s*(s<0?40:30),y=ground(lx,z);if(S.inWoods(lx,z)||S.treeNear(lx,z,3))continue;cyl(Gp,lx,y,z,.14,.12,11,6,gray(70));boxP(Gp,lx-.9,y+10.6,z-.3,lx+.9,y+11.2,z+.3,gray(50));
  if(lampHead)boxP(lampHead,lx-.8,y+10.5,z-.25,lx+.8,y+10.62,z+.25,W);if(lampPos&&rnd()<.5)lampPos.push([lx,y+10.4,z]);
  if(rnd()<.35){const gx=lx+s*3,gy=ground(gx,z+8);cyl(Gp,gx,gy,z+8,.08,.08,2.2,5,gray(80));obox(Gp,gx,gy+2.4,z+8,.35,.35,.6,0,[40,90,180,255]);}}
 // the lodge at the foot of the Front Side: two storeys of timber and glass under a big green roof, the deck facing the hill;
 // the rental shop beside it; the lot with its lights and cars; the sign at the gate
 {const Lg=S.LODGE,R=S.RENTAL;walls(bk('siding'),Lg.x0,Lg.z0,Lg.x1,Lg.z1,0,8,6,7,[176,128,88,255]);boxP(Gp,Lg.x0-.3,0,Lg.z0-.3,Lg.x1+.3,1,Lg.z1+.3,[96,92,88,255]);/* timber siding on a stone base */const rc=[46,84,62,255];
  quad(Gp,[Lg.x0-1.2,8,Lg.z0-1.2],[Lg.x1+1.2,8,Lg.z0-1.2],[Lg.x1+1.2,13.2,(Lg.z0+Lg.z1)/2],[Lg.x0-1.2,13.2,(Lg.z0+Lg.z1)/2],[0,.8,-.6],undefined,rc);quad(Gp,[Lg.x1+1.2,8,Lg.z1+1.2],[Lg.x0-1.2,8,Lg.z1+1.2],[Lg.x0-1.2,13.2,(Lg.z0+Lg.z1)/2],[Lg.x1+1.2,13.2,(Lg.z0+Lg.z1)/2],[0,.8,.6],undefined,rc);
  for(const [xx,n] of [[Lg.x0-1.2,-1],[Lg.x1+1.2,1]])tri(Gp,[xx,8,n<0?Lg.z1+1.2:Lg.z0-1.2],[xx,8,n<0?Lg.z0-1.2:Lg.z1+1.2],[xx,13.2,(Lg.z0+Lg.z1)/2],[120,92,64,255]);
  boxP(Gp,Lg.x0+2,.2,Lg.z1,Lg.x1-2,.5,Lg.z1+6,[120,90,66,255]);for(let xx=Lg.x0+2;xx<=Lg.x1-2;xx+=4)cyl(Gp,xx,.5,Lg.z1+6,.06,.06,1,4,[90,70,50,255]);
  for(let xx=Lg.x0+5;xx<Lg.x1-4;xx+=7){boxP(Gp,xx-.6,.5,Lg.z1+2.6,xx+.6,1.25,Lg.z1+3.8,[100,76,56,255]);cyl(Gp,xx,1.25,Lg.z1+3.2,.04,.04,1.4,4,gray(200));cone(xx,2.5,Lg.z1+3.2,1.3,.6,[200,40,40,255]);}
  boxP(Gp,Lg.x0+3,1,Lg.z1-.02,Lg.x1-3,6.6,Lg.z1+.04,[60,90,110,255]);sign(Gs,'pn:lodge',[(Lg.x0+Lg.x1)/2,8.1,Lg.z0-1.25],0,0,26,1.6,[0,0,-1]);
  walls(bk('bluesiding'),R.x0,R.z0,R.x1,R.z1,0,4.6,4,3.6,W,{top:true,topG:Gp});sign(Gs,'pn:rent',[(R.x0+R.x1)/2,4.7,R.z1+.05],0,0,16,1.2,[0,0,1]);
  for(let k=0;k<6;k++){const rx=R.x0+3+k*4;boxP(Gp,rx-.05,0,R.z1+2,rx+.05,1.6,R.z1+2.2,gray(70));}
  const T=S.LOT;flat(bk('asphalt'),T.x0,T.z0,T.x1,T.z1,.02,8,gray(230));for(let xx=T.x0+6;xx<T.x1-6;xx+=2.8)for(const zz of [T.z0+6,T.z0+24,T.z0+42])boxP(Gp,xx,.03,zz,xx+.12,.05,zz+5.2,W);
  if(x.fill)for(let xx=T.x0+7;xx<T.x1-7;xx+=2.8)for(const zz of [T.z0+8.6,T.z0+26.6,T.z0+44.6])if(rnd()<.55)x.fill.car(xx+1.4,zz,false);
  for(let xx=T.x0+20;xx<T.x1;xx+=50)for(const zz of [T.z0+15,T.z0+33]){cyl(Gp,xx,0,zz,.12,.1,9,6,gray(80));boxP(Gp,xx-.6,8.6,zz-.4,xx+.6,9.1,zz+.4,gray(60));if(lampHead)boxP(lampHead,xx-.5,8.5,zz-.35,xx+.5,8.6,zz+.35,W);if(lampPos)lampPos.push([xx,8.4,zz]);}
  {const gx=-1940,gz=-1118;boxP(Gp,gx-7,0,gz-.5,gx+7,3.2,gz+.5,[60,46,36,255]);sign(Gs,'pn:sign',[gx,1.6,gz-.55],0,0,12.5,1.3,[0,0,-1]);sign(Gs,'pn:winter',[gx,.5,gz-.55],0,0,8,.8,[0,0,-1]);}}}
// ---------------------------------------------------------------- moving on snow
const onSnow=(x,z)=>S.onSnow(x,z)||(x>S.TUBING.x0-2&&x<S.TUBING.x1+6&&z>S.TUBING.z0-30&&z<S.TUBING.z1+4);
// c = the skier / tube (a cars.js car with M.ski); inp {thr, steer, hb}. Sets c.bump on a crash (midwest throws you off)
function step(c,dt,inp){const M=c.M;c.t=(c.t||0)+dt;c.brakeLit=false;
 if(c.lift)return liftStep(c,dt,inp);
 const tube=M.ski==='tube',snow=onSnow(c.x,c.z),g0=ground(c.x,c.z);
 let vx=c.vx,vz=c.vz;const sp0=Math.hypot(vx,vz);
 if(!c.air){const n=TR.normalAt(c.x,c.z);vx+=G*n[1]*n[0]*dt;vz+=G*n[1]*n[2]*dt;}
 // the skis: turn them with the stick (a tube just spins slowly); carve the velocity round to where they point
 const steer=-(inp.steer||0);if(c.air)c.yaw+=steer*5*dt;else c.yaw+=steer*(tube?.8:(1.5+.9*Math.min(1,sp0/6)))*dt;
 c.spinAir=c.air?(c.spinAir||0)+steer*5*dt:0;
 const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);let sp=Math.hypot(vx,vz);
 if(!c.air&&sp>.2&&!tube){const vf=vx*fx+vz*fz,dir=vf>=0?1:-1,hx=fx*dir,hz=fz*dir,ang=Math.atan2(vx*hz-vz*hx,vx*hx+vz*hz);// the angle from the path to the skis
  const carve=Math.min(Math.abs(ang),(snow?3.4:1.2)*dt)*Math.sign(ang);const ca=Math.cos(carve),sa=Math.sin(carve);[vx,vz]=[vx*ca-vz*sa,vx*sa+vz*ca];// swing the path toward the skis
  const left=Math.abs(ang)-Math.abs(carve);if(left>.05){const dec=(snow?4.2:9)*Math.min(1,Math.sin(Math.min(left,Math.PI/2)));sp=Math.hypot(vx,vz);const k=Math.max(0,sp-dec*dt)/(sp||1);vx*=k;vz*=k;c.skid=Math.min(1,left);}else c.skid=0;}
 // friction, air, the brakes, poling on the flat
 sp=Math.hypot(vx,vz);let dec=(snow?.35:5)+sp*sp*.007;if(inp.thr<0){dec+=tube?1.2:2.8;c.brakeLit=true;}if(inp.hb&&!tube){dec+=7.5;c.skid=1;}
 if(c.air)dec=sp*sp*.004;if(sp>0){const k=Math.max(0,sp-dec*dt)/sp;vx*=k;vz*=k;}
 if(inp.thr>0&&!c.air&&!tube){const s2=vx*fx+vz*fz;if(s2<5){vx+=fx*1.9*dt;vz+=fz*1.9*dt;}}
 if(tube&&!c.air){const s2=Math.hypot(vx,vz);if(s2>.3){c.yaw+=.6*dt;}}// a tube turns slowly round as it slides
 c.vx=vx;c.vz=vz;const nx=c.x+vx*dt,nz=c.z+vz*dt;
 // trees: a trunk in the way stops you; fast = you're thrown off
 const t=S.treeNear(nx,nz,.7+(M.Wd||.5)*.5);if(t){const hard=Math.hypot(vx,vz);c.vx*=-.15;c.vz*=-.15;c.bump=hard>5.5?hard*1.6:0;return;}
 c.x=nx;c.z=nz;
 // the ground under you: follow it, or fly when it drops away faster than you'd fall (the kickers' lips)
 const gN=ground(c.x,c.z);
 if(c.air){c.vy-=G*dt;c.y+=c.vy*dt;c.airT=(c.airT||0)+dt;if(c.y<=gN){c.y=gN;c.air=false;land(c);}}
 else{const need=(gN-c.y)/dt;if(sp>4&&need<(c.vy||0)-G*dt-1.5){c.air=true;c.airT=0;c.vy=c.vy||0;c.spinAir=0;c.y+=c.vy*dt;}else{c.vy=need*.6+(c.vy||0)*.4;c.y=gN;}}
 // lean into turns, tip with the slope
 const n2=TR.normalAt(c.x,c.z);c.pitch=c.air?(c.pitch||0)*.95:-(n2[0]*fx+n2[2]*fz)*1;c.roll=(c.roll||0)+((tube?0:steer*.32*Math.min(1,sp/8))-(c.roll||0))*Math.min(1,dt*6);
 c.spin=(c.spin||0)+sp*dt;c.vf=c.vx*fx+c.vz*fz;void g0;}
// a landing: the trick you did in the air, or a wipeout when it's very hard or very crooked
function land(c){const spin=Math.abs(c.spinAir||0),air=c.airT||0,sp=Math.hypot(c.vx,c.vz),fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);
 const back=sp>3&&(c.vx*fx+c.vz*fz)/sp<-.5;c.spinAir=0;
 const turns=Math.round(spin/Math.PI)*180;
 if(c.vy<-11||(sp>4&&!back&&Math.abs(((c.vx*fz-c.vz*fx)/sp))>.85&&turns%360!==0&&c.M.ski!=='tube')){c.bump=Math.max(9,-c.vy*1.2);c.trick=null;return;}
 if(air>.45)c.trick={air,turns,back};c.vy=0;}
// riding a chairlift (or the tubing carpet): along the line to the top, then off onto the snow
function liftStep(c,dt,inp){const L=c.lift,speed=(L.carpet?3.2:8)*(inp.thr>0?3:1);L.s+=speed*dt;const len=L.z1-L.z0;
 c.x=L.x;c.z=L.z0+Math.min(len,L.s);c.yaw=0;c.vx=0;c.vz=0;c.pitch=0;c.roll=0;c.y=ground(c.x,c.z)+(L.carpet?.12:4.75);
 if(L.s>=len){c.lift=null;c.x=L.carpet?S.TUBING.x0+(Math.floor(Math.random()*S.TUBING.lanes)+.5)*(S.TUBING.x1-S.TUBING.x0)/S.TUBING.lanes:L.x-5;c.z=L.carpet?L.z1-1:L.z1+8;c.y=ground(c.x,c.z);c.yaw=Math.PI;c.vx=0;c.vz=-1.2;c.done=L;}}
// the loading spot of each lift (stop on the blue line) and of the tubing carpet
const LOADS=[...S.LIFTS.map(L=>({x:L.x-1.5,z0:L.z0,z1:L.z1-6,ax:L.x-2.5,az:L.z0-3.9,name:L.name})),{x:S.TUBING.x1+4,z0:S.TUBING.z0,z1:S.TUBING.z1,ax:S.TUBING.x1+4,az:S.TUBING.z0-2,name:'the tubing carpet',carpet:true,tube:true}];
// ---------------------------------------------------------------- the resort: rentals, lifts, tricks, the slalom
const PRICE={skis:54,tube:25};
function makeSki(env){const {K,traffic,ST,say,big,cash,SFX,player,store}=env;const out={};
 const rentals=[];const add=(kind,x,z,yaw)=>{const c=K.makeCar(kind,x,z,yaw,kind==='tube'?[40,110,220]:[[210,40,40],[30,80,200],[240,200,30],[30,30,34],[240,240,240]][rentals.length%5]);c.parked=true;c.keep=true;c.rent={price:PRICE[kind],marina:'Perfect North Slopes'};rentals.push(c);traffic.parked.push(c);};
 for(let k=0;k<6;k++)add('skis',S.RENTAL.x0+3+k*4,S.RENTAL.z1+3.4,Math.PI);
 for(let k=0;k<4;k++)add('tube',S.TUBING.x1-3-k*3.2,S.TUBING.z0-9,0);
 out.rentals=rentals;let hinted=false,race=null;const st=store.stats||(store.stats={});
 out.step=function(dt){const p=player();if(!p)return;const c=ST.mode==='car'&&ST.car&&ST.car.M.ski?ST.car:null;
  const nearLodge=Math.hypot(p.x-(S.RENTAL.x0+S.RENTAL.x1)/2,p.z-S.RENTAL.z1)<40;
  if(ST.mode==='foot'&&nearLodge&&!hinted){hinted=true;say(`Perfect North Slopes: skis + lift ticket $${PRICE.skis} (the rack by the rental shop) · snow tube $${PRICE.tube} (the tubing hill). Ride a lift: stop on its blue line.`,5.5);}if(!nearLodge&&ST.mode==='foot')hinted=false;
  if(!c)return;
  // a lift: stop (or crawl) on a loading line and the chair scoops you up
  if(!c.lift){const sp=Math.hypot(c.vx,c.vz);for(const L of LOADS){if(!!L.tube!==(c.M.ski==='tube'))continue;if(sp<3&&Math.abs(c.x-L.ax)<3.2&&Math.abs(c.z-L.az)<3.2){c.lift={x:L.x,z0:L.az+3,z1:L.z1,s:0,carpet:!!L.carpet};SFX.pick&&SFX.pick();say(`On ${L.name}. GAS = hurry up.`,2.6);env.clip&&env.clip(L.carpet?'idle':'sit');break;}}}
  if(c.done){const L=c.done;c.done=null;env.clip&&env.clip(c.M.ski==='tube'?'sit':'ski');say(L.carpet?'Top of the tubing hill: pick a lane and let go.':'Top of the hill. Pick a run: North Side, Front Side, South Side, the terrain park.',3.2);}
  // tricks: pay out a landed trick off the kickers (a spin, big air)
  if(c.trick){const T=c.trick;c.trick=null;const name=T.turns>=180?(T.back?'SWITCH ':'')+T.turns:(T.air>1.2?'BIG AIR':'AIR');const pay=Math.round(10+T.air*20+(T.turns/180)*25);cash(pay,name);big(name+'!','#7ad8ff',1.4);st.skiTricks=(st.skiTricks||0)+1;}
  if(c.bump){ /* midwest throws you off */ }
  // the slalom: through the start banner at the top of the Front Side; every gate in order; a missed gate costs 3 s
  const G0=S.SLALOM[0];
  if(!race&&c.M.ski==='skis'&&!c.lift&&Math.abs(c.x-G0[0])<6&&c.z<G0[1]+8&&c.z>G0[1]+2&&c.vz<-1){race={t:0,next:0,miss:0};big('SLALOM: GO!','#ff5050',1.2);SFX.pick&&SFX.pick();}
  if(race){race.t+=dt;const g=S.SLALOM[race.next];if(c.z<g[1]){if(Math.abs(c.x-g[0])>1.9){race.miss++;say('Missed gate! +3 s',1.2);}race.next++;
    if(race.next>=S.SLALOM.length){const tt=race.t+race.miss*3,medal=tt<24?'GOLD':tt<29?'SILVER':tt<36?'BRONZE':null,pay=medal==='GOLD'?150:medal==='SILVER'?90:medal==='BRONZE'?50:0;
     const best=st.slalomBest||null;if(!best||tt<best)st.slalomBest=+tt.toFixed(2);big(medal?`${medal}! ${tt.toFixed(2)} s`:`${tt.toFixed(2)} s`,medal==='GOLD'?'#ffd23c':'#ffffff',2.4);if(pay)cash(pay,'Slalom');say(`Slalom ${tt.toFixed(2)} s${race.miss?` (${race.miss} missed)`:''} · best ${st.slalomBest} s. Gold under 24 s.`,4);race=null;}}
   else if(race.t>90||c.z>G0[1]+40){race=null;}}
  out.race=race;};
 out.hud=function(){return race?`SLALOM ${race.t.toFixed(1)} s · gate ${race.next+1}/${S.SLALOM.length}${race.miss?` · +${race.miss*3}s`:''}`:null;};
 return out;}
try{require("src/engines/mw/cars.js").skiStep=step;}catch(e){}
Object.assign(exports,{LABELS,dress,step,land,liftStep,makeSki,PRICE,LOADS,onSnow});
