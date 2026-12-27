// Open-world city game: cars. Low-poly bodies built in code (side profile extruded across the width: a lower body and a
// narrower glass cabin), a paint mesh (tinted per car) and a trim mesh (glass, lights, bumpers, arches: never tinted),
// wheels drawn separately so they spin and steer. Models: sedan, hatch, pickup, van, cruiser (police), taxi, muscle.
// Physics: arcade 2D (XZ) bicycle model: forward speed + sideways slip that the tyres eat at `grip` per second (the
// handbrake lets it slide = drifts), yaw rate from speed x steer / wheelbase. Hits: oriented box against the city's
// boxes (SAT, push out, bounce, damage) and car against car (impulse by mass). Pure maths except buildCarMeshes.
const W=require("src/engines/mw/world.js");
const {heightAt}=require("src/engines/mw/city.js");

const MODELS={// L, Wd, H (cabin top), wheel radius, wheelbase, mass, acc m/s², top m/s, grip, steer max rad, brake
 sedan:{L:4.7,Wd:1.86,H:1.45,wr:.34,wb:2.8,mass:1400,acc:7.5,top:44,grip:8.5,steer:.62,brake:16,name:'Sedan',hp:900},
 hatch:{L:4.0,Wd:1.78,H:1.5,wr:.32,wb:2.5,mass:1100,acc:7.2,top:40,grip:9,steer:.66,brake:16,name:'Hatchback',hp:800},
 muscle:{L:4.9,Wd:1.95,H:1.3,wr:.36,wb:2.9,mass:1600,acc:10,top:56,grip:7.4,steer:.58,brake:15,name:'Muscle car',hp:1000},
 pickup:{L:5.4,Wd:2.0,H:1.85,wr:.4,wb:3.3,mass:2100,acc:6.5,top:40,grip:7.5,steer:.58,brake:14,name:'Pickup',hp:1300},
 van:{L:5.2,Wd:2.0,H:2.2,wr:.36,wb:3.2,mass:2300,acc:5.8,top:36,grip:7,steer:.58,brake:13,name:'Van',hp:1400},
 cruiser:{L:4.9,Wd:1.9,H:1.47,wr:.35,wb:2.9,mass:1700,acc:9.5,top:52,grip:9,steer:.62,brake:17,name:'Police cruiser',hp:1300},
 taxi:{L:4.8,Wd:1.86,H:1.47,wr:.34,wb:2.8,mass:1450,acc:7.4,top:44,grip:8.5,steer:.62,brake:16,name:'Taxi',hp:900},
 // the big ones (Dec 24): city buses, ambulances, fire trucks, box trucks and semis on the interstate, the SWAT truck
 bus:{L:12.2,Wd:2.5,H:3.1,wr:.5,wb:7,mass:12000,acc:3.2,top:26,grip:6,steer:.5,brake:9,name:'City bus',hp:4000},
 ambulance:{L:5.6,Wd:2.05,H:2.6,wr:.38,wb:3.4,mass:3500,acc:6.5,top:42,grip:7.5,steer:.56,brake:13,name:'Ambulance',hp:1800},
 firetruck:{L:8.6,Wd:2.3,H:3,wr:.42,wb:4.8,mass:14000,acc:3.8,top:34,grip:6.5,steer:.5,brake:9,name:'Fire truck',hp:5000},
 truck:{L:6.2,Wd:2.3,H:3,wr:.42,wb:3.8,mass:7000,acc:4.2,top:32,grip:6.5,steer:.52,brake:10,name:'Box truck',hp:2600},
 semi:{L:12.4,Wd:2.4,H:3.6,wr:.45,wb:8,mass:16000,acc:3.4,top:33,grip:6,steer:.45,brake:8,name:'Semi truck',hp:5000},
 // two wheels (Dec 24, owner: "Bikes and motorcycles"): a bike-share bicycle and a motorcycle. two = which frame to draw, ww = tyre width,
 // seat = where the rider sits [height, along]; they lean into turns (stepCar)
 bike:{L:1.8,Wd:.6,H:1.05,wr:.34,wb:1.08,mass:95,acc:3.4,top:9.5,grip:9,steer:.72,brake:9,name:'Bicycle',hp:150,two:'bike',ww:.05,seat:[.36,-.28]},
 moto:{L:2.15,Wd:.8,H:1.15,wr:.32,wb:1.45,mass:230,acc:10,top:60,grip:9.6,steer:.62,brake:15,name:'Motorcycle',hp:320,two:'moto',moto:true,ww:.13,seat:[.22,-.22]},
 // boats (Dec 24, owner: "Boats!! Jetskis. Pontoon."): they ride only on water (mw/boats.js steps them), plane at speed,
 // lean or heel into turns; drag = how fast they slow, side = how fast the hull stops sliding sideways, turn = rad/s at speed
 jetski:{L:3.0,Wd:1.15,H:1.1,wr:.3,wb:2,mass:360,acc:9,top:25,grip:9,steer:.6,brake:6,name:'Jet ski',hp:400,boat:'jetski',moto:true,drag:.003,side:1.6,turn:1.9,seat:[.42,-.35]},
 pontoon:{L:7.4,Wd:2.6,H:2.3,wr:.3,wb:5,mass:1600,acc:2.8,top:12,grip:9,steer:.6,brake:4,name:'Pontoon boat',hp:1200,boat:'pontoon',drag:.012,side:2.4,turn:.7,seat:[.38,1.2],seatX:-.75},
 speedboat:{L:6.3,Wd:2.3,H:1.5,wr:.3,wb:4,mass:1200,acc:7,top:31,grip:9,steer:.6,brake:5,name:'Speedboat',hp:1000,boat:'speed',drag:.0018,side:2,turn:1.15,seat:[.42,.2],seatX:.45},
 // on the snow at Perfect North (mw/ski.js steps them): a pair of skis you stand on, a snow tube you sit in
 skis:{L:1.75,Wd:.55,H:1.75,wr:.05,wb:1.6,mass:80,acc:0,top:30,grip:9,steer:.6,brake:6,name:'Skis',hp:400,ski:'skis',seat:[.06,-.05],seatX:0},
 tube:{L:1.35,Wd:1.35,H:.9,wr:.05,wb:1,mass:60,acc:0,top:24,grip:9,steer:.6,brake:4,name:'Snow tube',hp:400,ski:'tube',seat:[.12,-.1],seatX:0},
 // planes (mw/flight.js flies + draws them): L/Wd = the box they bump on the ground (Wd = about half the wing span)
 cessna:{L:8.3,Wd:5.6,H:2.75,wr:.28,wb:2,mass:1100,acc:0,top:64,grip:9,steer:.6,brake:4,name:'Cessna 172',hp:700,plane:'cessna',seat:[1.3,.8],seatX:.3},
 bizjet:{L:30.4,Wd:15,H:7.8,wr:.42,wb:11,mass:24000,acc:0,top:150,grip:9,steer:.6,brake:5,name:'Gulfstream G650',hp:2600,plane:'bizjet',seat:[2.4,11],seatX:.5},
 jet:{L:39.5,Wd:18,H:12.5,wr:.55,wb:15.6,mass:62000,acc:0,top:160,grip:9,steer:.6,brake:5,name:'Boeing 737-800',hp:4200,plane:'jet',seat:[3.6,16],seatX:.6},
 cargo:{L:54.9,Wd:24,H:15.8,wr:.6,wb:22.8,mass:160000,acc:0,top:150,grip:9,steer:.6,brake:5,name:'Boeing 767 Freighter',hp:5200,plane:'cargo',seat:[4.8,22.5],seatX:.7},
 swat:{L:6.2,Wd:2.3,H:3,wr:.42,wb:3.8,mass:8000,acc:6.2,top:40,grip:7,steer:.55,brake:12,name:'SWAT truck',hp:4500}};
const PAINTS=[[178,28,30],[24,44,96],[226,226,222],[30,30,32],[120,124,130],[40,100,60],[196,160,40],[90,30,90],[200,90,30],[60,120,170],[150,20,60],[230,200,150],[20,90,100]];
const TRAFFIC=['sedan','sedan','hatch','hatch','pickup','van','sedan','muscle','taxi','hatch','sedan','pickup','moto','bike'];

// ---------------------------------------------------------------- meshes
function profile(M,kind){const L=M.L,h=L/2;
 if(kind==='van')return {low:[[-h+.1,.3],[h-.15,.3],[h,.55],[h-.05,1.0],[h-.7,1.3],[-h+.05,1.3],[-h,.55]],cab:[[h-.7,1.3],[h-1.35,M.H],[-h+.15,M.H],[-h+.05,1.3]]};
 if(kind==='pickup')return {low:[[-h+.1,.38],[h-.15,.38],[h,.62],[h-.05,1.0],[h-1.25,1.12],[-h+.02,1.12],[-h,.6]],cab:[[h-1.25,1.12],[h-1.75,M.H],[-.25,M.H],[-.2,1.12]],bed:true};
 if(kind==='hatch')return {low:[[-h+.1,.28],[h-.15,.28],[h,.5],[h-.08,.78],[h-.95,.95],[-h+.12,.98],[-h,.55]],cab:[[h-.95,.95],[h-1.6,M.H],[-h+.45,M.H],[-h+.12,.98]]};
 if(kind==='muscle')return {low:[[-h+.15,.3],[h-.15,.3],[h,.52],[h-.05,.8],[h-1.5,.92],[-h+.9,.95],[-h+.05,.9],[-h,.55]],cab:[[h-1.5,.92],[h-2.15,M.H],[-h+1.55,M.H],[-h+.95,.95]]};
 return {low:[[-h+.12,.28],[h-.12,.28],[h,.52],[h-.08,.78],[h-1.15,.95],[-h+.75,.98],[-h+.04,.9],[-h,.52]],cab:[[h-1.15,.95],[h-1.9,M.H],[-h+1.3,M.H],[-h+.7,.98]]};}
// extrude a convex (z,y) polygon between x=-hw..hw; sides get `sideCol`, the rim edges `edgeCol(i)` into geometry g/g2
function extrude(gs,poly,hw,colSide,colEdge,top){const n=poly.length,[gSide,gEdge]=gs;
 for(const s of [-1,1]){const pts=poly.map(([z,y])=>[s*hw,y,z]);for(let i=1;i+1<n;i++){const a=pts[0],b=pts[i],c=pts[i+1];if(s>0)W.tri(gSide,a,c,b,colSide);else W.tri(gSide,a,b,c,colSide);}}
 for(let i=0;i<n;i++){const [z0,y0]=poly[i],[z1,y1]=poly[(i+1)%n],dz=z1-z0,dy=y1-y0,l=Math.hypot(dz,dy)||1,nrm=[0,-dz/l,dy/l];
  const [g,col]=colEdge(i,nrm);W.quad(g,[-hw*(top?.98:1),y0,z0],[hw*(top?.98:1),y0,z0],[hw,y1,z1],[-hw,y1,z1],[0,nrm[1],nrm[2]].map((v,k)=>k===0?0:v),undefined,col);}}
// the two-wheelers' frames: paint = the frame/tank (tinted per bike), trim = seat, bars, fork, engine (+X = left, +Z = forward)
function twoMesh(R,M){const paint=W.geo(),trim=W.geo(),dec=W.geo(),P=[255,255,255,255],DK=[26,26,28,255],CH=[176,178,182,255],h=M.wb/2,r=M.wr;
 const tube=(g,a,b,t,col)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(2,Math.ceil(l/(t*1.5)));for(let i=0;i<=n;i++){const k=i/n;W.obox(g,a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,t,t,t,0,col);}};/* a tube = a row of little blocks (obox can't pitch) */
 if(M.two==='bike'){const bb=[0,r*.9,-.05],st=[0,r+.62,-.32],ht=[0,r+.58,h-.22],hb=[0,r+.38,h-.17];
  tube(paint,bb,st,.025,P);tube(paint,bb,ht,.028,P);tube(paint,st,ht,.024,P);tube(paint,bb,[0,r,-h],.02,P);tube(paint,st,[0,r,-h],.018,P);
  tube(trim,ht,[0,r,h],.018,CH);W.obox(trim,0,r+.72,-.32,.07,.03,.13,0,DK);W.obox(trim,0,r+.66,h-.24,.28,.018,.02,0,DK);W.obox(trim,0,r*.9,-.05,.05,.07,.07,0,CH);
  W.obox(paint,0,r+.42,h-.02,.13,.06,.11,0,P);/* the front basket of a share bike */W.obox(trim,0,r+.22,-h+.05,.03,.02,.28,0,CH);}
 else{W.obox(paint,0,r+.48,.18,.17,.13,.32,0,P);/* tank */W.obox(trim,0,r+.42,-.32,.15,.06,.34,0,DK);/* seat */W.obox(trim,0,r+.12,0,.16,.17,.3,0,[60,60,64,255]);/* engine */
  W.obox(trim,.2,r-.05,-.35,.04,.04,.4,0,CH);tube(trim,[0,r+.62,h-.16],[0,r,h],.03,CH);W.obox(trim,0,r+.72,h-.2,.36,.02,.02,0,DK);W.obox(paint,0,r+.62,h-.08,.14,.1,.07,0,P);/* headlight cowl */
  W.obox(paint,0,r+.32,-h+.05,.11,.04,.32,0,P);/* tail */W.obox(trim,0,r+.26,-h-.08,.06,.03,.02,0,[200,20,20,255]);W.obox(trim,0,r+.62,h-.02,.06,.05,.02,0,[255,250,220,255]);}
 return {paint:W.bake(R,paint),trim:W.bake(R,trim),dec:W.bake(R,dec),M};}
// the boats' hulls: paint = the hull colour (tinted per boat), trim = deck, seats, glass, motor, rails (+X = left, +Z = forward)
function boatMesh(R,M){const paint=W.geo(),trim=W.geo(),dec=W.geo(),P=[255,255,255,255],DK=[34,34,38,255],CH=[186,188,192,255],WH=[236,234,226,255],GL=[60,80,100,255];
 if(M.boat==='jetski'){extrude([paint,paint],[[-1.45,.1],[1.15,.1],[1.5,.42],[1.15,.62],[-1.45,.62],[-1.5,.3]],.56,P,()=>[paint,P]);
  W.obox(trim,0,.74,-.45,.26,.12,.62,0,DK);W.obox(trim,0,.86,.55,.06,.24,.06,0,CH);W.obox(trim,0,1.08,.5,.42,.035,.05,0,DK);W.obox(trim,0,.66,.95,.3,.06,.22,0,WH);W.obox(trim,0,.2,-1.45,.2,.08,.05,0,DK);}
 else if(M.boat==='pontoon'){const h=M.L/2;for(const s of [-1,1])W.obox(trim,s*.92,.25,0,.28,.25,h,0,CH);W.obox(paint,0,.62,0,1.28,.08,h-.1,0,P);W.obox(trim,0,.71,0,1.22,.01,h-.2,0,[150,130,110,255]);
  for(const s of [-1,1]){W.obox(paint,s*1.25,1.15,0,.03,.45,h-.4,0,P);W.obox(trim,s*1.05,.95,-.8,.22,.2,1.8,0,WH);for(const z of [-h+.6,-.4,1.6])W.obox(trim,s*1.15,1.95,z,.03,.6,.03,0,CH);}
  W.obox(paint,0,1.15,-h+.45,1.25,.45,.03,0,P);W.obox(trim,0,2.55,-.4,1.2,.03,2.2,0,[30,70,110,255]);W.obox(trim,-.75,1.1,1.25,.32,.4,.35,0,WH);W.obox(trim,-.75,1.55,1.45,.3,.1,.03,0,GL);W.obox(trim,0,.6,-h-.15,.18,.35,.18,0,DK);}
 else{extrude([paint,paint],[[-3.05,.05],[2.4,.05],[3.15,.55],[2.95,1.0],[-3.05,1.0],[-3.1,.5]],1.12,P,(i,n)=>n[1]>.9?[trim,WH]:[paint,P]);
  W.obox(trim,0,1.35,1.0,1.0,.3,.04,0,GL);W.obox(trim,.45,1.15,-.1,.32,.18,.3,0,WH);W.obox(trim,-.45,1.15,-.1,.32,.18,.3,0,WH);W.obox(trim,0,1.15,-1.9,.95,.18,.4,0,WH);
  W.obox(trim,0,.95,-3.2,.22,.4,.22,0,DK);W.obox(trim,.45,1.45,.5,.15,.12,.05,0,DK);}
 return {paint:W.bake(R,paint),trim:W.bake(R,trim),dec:W.bake(R,dec),M};}
// skis (two narrow boards with turned-up tips + poles' baskets) and a snow tube (a ring)
function skiMesh(R,M){const paint=W.geo(),trim=W.geo(),dec=W.geo(),P=[255,255,255,255],DK=[30,30,34,255];
 if(M.ski==='skis'){for(const s of [-1,1]){W.obox(paint,s*.13,.03,0,.045,.018,.8,0,P);W.obox(paint,s*.13,.07,.84,.045,.03,.06,0,P);W.obox(trim,s*.13,.09,-.05,.06,.05,.16,0,DK);}}
 else{const n=12;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=.5;W.obox(paint,Math.cos(a)*r,.18,Math.sin(a)*r,.2,.18,.15,-a,P);}W.obox(trim,0,.06,0,.32,.04,.32,0,DK);for(const s of [-1,1])W.obox(trim,s*.72,.3,0,.03,.03,.12,0,DK);}
 return {paint:W.bake(R,paint),trim:W.bake(R,trim),dec:W.bake(R,dec),M};}
function buildCarMeshes(R,atlasAt){
 const out={};const WHITE=[255,255,255,255],GLASS=[34,44,56,255],DARK=[28,28,30,255],CHROME=[170,172,176,255];
 for(const [kind,M] of Object.entries(MODELS)){if(M.plane)continue;/* mw/flight.js */if(M.two){out[kind]=twoMesh(R,M);continue;}if(M.boat){out[kind]=boatMesh(R,M);continue;}if(M.ski){out[kind]=skiMesh(R,M);continue;}const pf=profile(M,kind==='cruiser'||kind==='taxi'?'sedan':kind),paint=W.geo(),trim=W.geo(),dec=W.geo(),hw=M.Wd/2;
  // lower body: sides paint, edges: bottom dark, nose/tail bumpers dark lower edge, rest paint
  extrude([paint,paint],pf.low,hw,WHITE,(i,n)=>{const [z0,y0]=pf.low[i];if(n[1]<-.7)return [trim,DARK];return [paint,WHITE];});
  // cabin: glass all round, roof paint
  const cw=hw*.88;extrude([trim,trim],pf.cab,cw,GLASS,(i,n)=>n[1]>.9?[paint,WHITE]:[trim,GLASS],true);
  // pillars (paint stripes on the cabin sides) and a roof edge
  const ys=pf.cab.map(p=>p[1]),ylo=Math.min(...ys),yhi=Math.max(...ys);for(const s of [-1,1]){const zmid=(pf.cab[1][0]+pf.cab[2][0])/2;W.obox(paint,s*(cw+.005),(ylo+yhi)/2,zmid,.012,(yhi-ylo)/2,.07,0,WHITE);}
  const L=M.L,h=L/2,fy=pf.low[2][1];
  // lights, grille, plates, bumpers
  for(const s of [-1,1]){W.quad(trim,[s*hw*.78,fy-.05,h+.005],[s*hw*.42,fy-.05,h+.005],[s*hw*.42,fy+.13,h-.01],[s*hw*.78,fy+.13,h-.01],[0,0,1],undefined,[255,250,220,255]);
   W.quad(trim,[s*hw*.45,fy,-h-.005],[s*hw*.85,fy,-h-.005],[s*hw*.85,fy+.16,-h+.01],[s*hw*.45,fy+.16,-h+.01],[0,0,-1],undefined,[200,20,20,255]);}
  W.quad(trim,[-hw*.36,fy-.08,h+.006],[hw*.36,fy-.08,h+.006],[hw*.36,fy+.1,h-.006],[-hw*.36,fy+.1,h-.006],[0,0,1],undefined,[40,40,44,255]);
  W.obox(trim,0,.36,h-.02,hw+.02,.1,.06,0,DARK);W.obox(trim,0,.36,-h+.02,hw+.02,.1,.06,0,DARK);
  W.quad(trim,[.25,.42,-h-.07],[-.25,.42,-h-.07],[-.25,.58,-h-.07],[.25,.58,-h-.07],[0,0,-1],undefined,[230,230,210,255]);
  // wheel arches
  for(const zz of [M.wb/2,-M.wb/2])for(const s of [-1,1])W.quad(trim,[s*(hw+.004),.12,zz-M.wr-.08].map((v,k)=>v),[s*(hw+.004),.12,zz+M.wr+.08],[s*(hw+.004),M.wr*2+.12,zz+M.wr+.02],[s*(hw+.004),M.wr*2+.12,zz-M.wr-.02],[s,0,0],undefined,[18,18,18,255]);
  // side mirrors, door handles
  for(const s of [-1,1]){W.obox(paint,s*(hw+.1),ylo+.08,pf.cab[0][0]-.15,.1,.05,.08,0,WHITE);W.obox(trim,s*(hw+.01),fy+.05,0,.01,.02,.1,0,CHROME);}
  if(pf.bed){const z1=pf.cab[3][0]-.05,z0=-h+.05,yb=pf.low[4][1];for(const s of [-1,1])W.obox(paint,s*(hw-.05),yb+.25,(z0+z1)/2,.05,.25,(z1-z0)/2,0,WHITE);W.obox(paint,0,yb+.25,z0,hw,.25,.05,0,WHITE);W.obox(trim,0,yb+.02,(z0+z1)/2,hw-.1,.02,(z1-z0)/2,0,DARK);}
  if(kind==='cruiser'){for(const s of [-1,1]){W.quad(trim,[s*(hw+.006),.42,-M.wb/2+.4].map(v=>v),[s*(hw+.006),.42,M.wb/2-.45],[s*(hw+.006),.82,M.wb/2-.45],[s*(hw+.006),.82,-M.wb/2+.4],[s,0,0],undefined,[22,26,48,255]);
    const r=atlasAt['lm:police'];if(r){const [u0,v0,u1,v1]=r,zA=-M.wb/2+.5,zB=M.wb/2-.55,x=s*(hw+.012);const uv=s>0?[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]:[[u0,v1],[u1,v1],[u1,v0],[u0,v0]];
     if(s>0)W.quad(dec,[x,.45,zA],[x,.45,zB],[x,.78,zB],[x,.78,zA],[1,0,0],[[u1,v1],[u0,v1],[u0,v0],[u1,v0]]);else W.quad(dec,[x,.45,zB],[x,.45,zA],[x,.78,zA],[x,.78,zB],[-1,0,0],[[u1,v1],[u0,v1],[u0,v0],[u1,v0]]);}}
   W.obox(trim,0,M.H+.09,-.1,hw*.7,.08,.18,0,[40,40,44,255]);}
  if(kind==='taxi'){const r=atlasAt['lm:taxi'];W.obox(trim,0,M.H+.14,-.2,.45,.13,.16,0,[242,194,29,255]);if(r){const [u0,v0,u1,v1]=r;for(const s of [-1,1]){const z=-.2+s*.165;
    W.quad(dec,[-s*.42,M.H+.03,z],[s*.42,M.H+.03,z],[s*.42,M.H+.25,z],[-s*.42,M.H+.25,z],[0,0,s],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);}}}
  out[kind]={paint:W.bake(R,paint),trim:W.bake(R,trim),dec:W.bake(R,dec),M};}
 // wheel: tyre + hub, axis = X, radius 1 width 1 (scaled per car)
 const wg=W.geo(),n=12;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2;const P=(t,x,r)=>[x,Math.cos(t)*r,Math.sin(t)*r];
  W.quad(wg,P(a,-.5,1),P(a,.5,1),P(b,.5,1),P(b,-.5,1),[0,Math.cos(m),Math.sin(m)],undefined,[26,26,26,255]);
  for(const s of [-1,1]){const x=s*.5;W.tri(wg,[x,0,0],...(s>0?[P(a,x,.62),P(b,x,.62)]:[P(b,x,.62),P(a,x,.62)]),[170,172,176,255]);
   W.quad(wg,...(s>0?[P(a,x,.62),P(a,x,1),P(b,x,1),P(b,x,.62)]:[P(b,x,.62),P(b,x,1),P(a,x,1),P(a,x,.62)]),[s,0,0],undefined,[30,30,30,255]);}}
 out.wheel=W.bake(R,wg);
 // police lightbar bulbs (unlit, drawn red/blue) and the brake/head glow
 const lb=W.geo();W.obox(lb,-.35,0,0,.3,.07,.17,0,[255,255,255,255]);out.lbL=W.bake(R,lb);const lb2=W.geo();W.obox(lb2,.35,0,0,.3,.07,.17,0,[255,255,255,255]);out.lbR=W.bake(R,lb2);
 return out;}

// ---------------------------------------------------------------- real models (rgsdev's CC0 vehicles pack, tools/city/build-cars.py)
// each kind picks one of its models by car id; the drawn boxes above stay as the fallback when the file is missing
const VARIANTS={sedan:['Sedan','Sedan','SUV'],hatch:['Hatchback'],muscle:['Muscle','Muscle_2','Sports','Roadster'],pickup:['Pickup'],van:['Van'],
 cruiser:['Police_Sedan','Police_SUV','Police_Muscle','Police_Sports'],taxi:['Taxi'],
 bus:['Bus'],ambulance:['Ambulance'],firetruck:['Firetruck'],truck:['Truck'],semi:['Truck_with_trailer'],swat:['Truck']};
function parseCarLib(u8){const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);if(String.fromCharCode(u8[0],u8[1],u8[2],u8[3])!=='CAR1')throw new Error('not a car file');
 const jl=dv.getUint32(4,true),meta=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+jl))),base=8+jl,buf=u8.buffer.slice(u8.byteOffset+base,u8.byteOffset+u8.byteLength);
 return {meta,f:new Float32Array(buf,0,meta.verts*7),c:new Uint8Array(buf,0,meta.verts*28),ib:new Uint32Array(buf,meta.ib,meta.indices)};}
// one index range of the file -> its own compact mesh
function rangeMesh(R,lib,rg){if(!rg||!rg[1])return null;const [first,count]=rg,map=new Map(),P=[],N=[],C=[],U=lib.uv?[]:null,I=new Uint32Array(count);
 for(let k=0;k<count;k++){const v=lib.ib[first+k];let j=map.get(v);if(j==null){j=map.size;map.set(v,j);const o=v*7;P.push(lib.f[o],lib.f[o+1],lib.f[o+2]);N.push(lib.f[o+3],lib.f[o+4],lib.f[o+5]);const q=v*28+24;C.push(lib.c[q],lib.c[q+1],lib.c[q+2],lib.c[q+3]);if(U)U.push(lib.uv[v*2],lib.uv[v*2+1]);}I[k]=j;}
 return R.mesh({pos:new Float32Array(P),nrm:new Float32Array(N),col:new Uint8Array(C),...(U?{uv:new Float32Array(U)}:{}),idx:map.size>65535?I:new Uint16Array(I)});}
// CAR PICTURES (Dec 24, owner: "great car models... custom textures for all"): one picture per model, 1024 x 1024, laid out
// as four straight-on views of that model (CAR_SHEET): the SIDE (front of the car to the RIGHT; both sides use it), the
// TOP (front to the right, the car's left side up), the FRONT and the REAR. Each face of the model takes the view it faces
// most. Body panels are painted WHITE so the game can tint each car its own colour; police/taxi/ambulance/fire/bus models
// carry their real livery colours (not tinted). Templates: tools/city/car-templates.py -> docs/art-for-gpt/city-cars/.
const CAR_SHEET={side:[0,0,1,.4],top:[0,.42,.62,1],front:[.64,.42,1,.71],rear:[.64,.71,1,1]};
const CAR_ART=[...new Set(Object.values(VARIANTS).flat())];
function sheetUV(meta,x,y,z,nx,ny,nz){const L=meta.L,Wd=meta.W,H=meta.H,ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),cl=v=>Math.max(0,Math.min(1,v));
 const u0=cl(z/L+.5),xs=cl(x/Wd+.5),yh=cl(y/H);let r,u,v;
 if(ax>=ay&&ax>=az){r=CAR_SHEET.side;u=u0;v=1-yh;}else if(ay>=az){r=CAR_SHEET.top;u=u0;v=1-xs;}else if(nz>0){r=CAR_SHEET.front;u=xs;v=1-yh;}else{r=CAR_SHEET.rear;u=1-xs;v=1-yh;}
 return [r[0]+(r[2]-r[0])*u,r[1]+(r[3]-r[1])*v];}
// a range as its own triangles with sheet UVs (faces don't share corners: each takes its own view); white = no colours
function sheetMesh(R,lib,[first,count],meta,white){if(!count)return null;const P=new Float32Array(count*3),N=new Float32Array(count*3),U=new Float32Array(count*2),C=white?null:new Uint8Array(count*4);
 for(let t=0;t<count;t+=3){const vs=[lib.ib[first+t],lib.ib[first+t+1],lib.ib[first+t+2]];const a=vs.map(v=>[lib.f[v*7],lib.f[v*7+1],lib.f[v*7+2]]);
  const e1=[a[1][0]-a[0][0],a[1][1]-a[0][1],a[1][2]-a[0][2]],e2=[a[2][0]-a[0][0],a[2][1]-a[0][1],a[2][2]-a[0][2]],fn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  for(let k=0;k<3;k++){const v=vs[k],o=v*7,j=t+k;P.set(a[k],j*3);N.set([lib.f[o+3],lib.f[o+4],lib.f[o+5]],j*3);U.set(sheetUV(meta,a[k][0],a[k][1],a[k][2],fn[0],fn[1],fn[2]),j*2);if(C){const q=v*28+24;C.set([lib.c[q],lib.c[q+1],lib.c[q+2],lib.c[q+3]],j*4);}}}
 return R.mesh({pos:P,nrm:N,uv:U,col:C||undefined});}
// give the models that have a picture their textured meshes (arts: {Model: canvas|image})
function texModels(R,lib,models,arts){for(const [name,img] of Object.entries(arts||{})){const mm=models[name];if(!mm||!img)continue;const m=mm.meta;
 mm.tex=R.texture(img,{mips:true});if(m.livery)mm.trimT=sheetMesh(R,lib,m.trim,m,true);else mm.paintT=sheetMesh(R,lib,m.paint,m,true);}}
// THE CABIN of a model, read off its glass (Dec 26, owner: drivers sat in the back seat or with their head through the roof):
// beltline (lowest side glass), roof (highest glass), windshield top + bottom (the front-most glass high and low), the
// glass's width. The driver sits from these (seatOf), so every model puts its driver behind its own windshield.
function cabinOf(lib,m){if(!m.glass||!m.glass[1])return null;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;const V=[];
 for(let k=0;k<m.glass[1];k++){const v=lib.ib[m.glass[0]+k],o=v*7,x=lib.f[o],y=lib.f[o+1],z=lib.f[o+2];V.push([x,y,z]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
 const hy=y1-(y1-y0)*.18,ly=y0+(y1-y0)*.25;let zt=-1e9,zw=-1e9,zh=1e9;for(const [x,y,z] of V){if(y>=hy&&z>zt)zt=z;if(y>=hy&&z<zh)zh=z;if(y<=ly&&z>zw)zw=z;}
 // side glass's bottom at the driver's spot (a windshield or a tall front can reach lower than the side windows)
 // (the driver's side only: a bus's door glass on the other side reaches near the floor)
 let yb=1e9;for(const [x,y,z] of V)if(z<zt-.1&&z>zt-1.6&&x>(x0+x1)/2+(x1-x0)*.3&&y<yb)yb=y;if(yb>1e8)yb=y0;
 return {x0,x1,y0:yb,y1,z0,z1,zt:zt>-1e8?zt:z1,zw:zw>-1e8?zw:z1,zh:zh<1e8?zh:z0};}
// the panel gaps of a model made in code (carGen seamsOf): a 512 x 128 picture laid over its paint (white = no change);
// mipmaps fade the lines out with distance
function detailTex(R,m){if(!m.seams||typeof document==='undefined')return null;const W=512,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,W,H);
 g.lineCap='round';for(const [u0,v0,u1,v1,k=1] of m.seams.lines){g.beginPath();g.moveTo(u0*W,v0*H);g.lineTo(u1*W,v1*H);g.strokeStyle=`rgba(0,0,0,${.14*k})`;g.lineWidth=3.4;g.stroke();g.strokeStyle=`rgba(0,0,0,${.66*k})`;g.lineWidth=1.3;g.stroke();}
 return R.texture(cv,{mips:true});}
// lo / lo2 = the same models made simpler (mw/carGen.js lod 1 / 2): drawn for cars further away
function buildModelMeshes(R,lib,lo,lo2){const out={};const want=new Set(Object.values(VARIANTS).flat());
 const parts=(L,m)=>({paint:rangeMesh(R,L,m.paint),trim:rangeMesh(R,L,m.trim),glass:m.glass?rangeMesh(R,L,m.glass):null,wheel:rangeMesh(R,L,m.wheel),head:rangeMesh(R,L,m.head),tail:rangeMesh(R,L,m.tail)});
 for(const [name,m] of Object.entries(lib.meta.models)){if(!want.has(name))continue;m.cab=cabinOf(lib,m);out[name]={meta:m,...parts(lib,m),detail:detailTex(R,m)};const lm=lo&&lo.meta.models[name];if(lm)out[name].lo=parts(lo,lm);const l2=lo2&&lo2.meta.models[name];if(l2)out[name].lo2=parts(lo2,l2);}return out;}
// which model a car wears, and the scale that fits it to the car's physics size (mirrors stick out ~.11 m a side)
function carModel(c,models){if(!models)return null;const v=VARIANTS[c.kind];if(!v)return null;const mm=models[v[c.id%v.length]];if(!mm)return null;
 const m=mm.meta,sz=c.M.L/m.L;return {mm,sx:(c.M.Wd+.22)/m.W,sy:sz,sz};}

// ---------------------------------------------------------------- physics
let NEXT=1;
function makeCar(kind,x,z,yaw,paint){const M=MODELS[kind];return {id:NEXT++,kind,M,x,z,y:M.boat&&exports.waterY?(exports.waterY(x,z)??heightAt(x,z)):heightAt(x,z),yaw,vx:0,vz:0,w:0,steer:0,spin:0,health:M.hp,paint:paint||PAINTS[0],
 vf:0,vs:0,skid:0,hit:0,pitch:0,roll:0,fire:0,dead:false,driver:null,brakeLit:false,siren:false};}
// fwd = the way the car faces; rgt = the model's +X axis (the car's LEFT side)
const fwd=c=>[Math.sin(c.yaw),Math.cos(c.yaw)],rgt=c=>[Math.cos(c.yaw),-Math.sin(c.yaw)];
// inp {thr -1..1, steer -1..1 (positive = right), hb}
// AIR (Dec 24, stunt jumps): the car follows the ground until the ground falls away faster than gravity would pull it
// (the lip of a ramp, a drop) = airborne: no grip, no throttle, gravity on vy; landing reports c.landed = the speed it hit at
const M2={top:0,acc:0,brake:0};// the car's model numbers with its mods (engine, brakes, turbo) on top
function stepAir(c,dt,vf){const gy=heightAt(c.x,c.z),G=9.81;
 if(c.air){c.vy-=G*dt;c.y+=c.vy*dt;c.airT+=dt;const sp=Math.hypot(c.vx,c.vz);c.pitch+=(Math.max(-.6,Math.min(.6,-Math.atan2(c.vy,sp+1)*.7))-c.pitch)*Math.min(1,dt*3);
  if(c.y<=gy){c.landed=Math.max(c.landed||0,-c.vy);c.y=gy;c.air=false;c.vy=0;c.vyG=0;}return;}
 const vyG=(gy-c.y)/Math.max(dt,1e-3),pv=c.vyG||0;
 if((pv>1.2&&Math.abs(vf)>6&&vyG<pv-G*dt*2)||gy<c.y-.4){c.air=true;c.airT=0;c.vy=Math.max(0,Math.min(pv,16));c.y+=c.vy*dt;return;}
 c.y=gy;c.vyG=vyG;const L=c.M.L*.45,[fx,fz]=fwd(c),slope=(heightAt(c.x+fx*L,c.z+fz*L)-heightAt(c.x-fx*L,c.z-fz*L))/(2*L);c.pitch+=(-Math.atan(slope)-c.pitch)*Math.min(1,dt*10);}
function stepCar(c,dt,inp){if(c.M.plane&&exports.planeStep)return exports.planeStep(c,dt,inp);if(c.M.boat&&exports.boatStep)return exports.boatStep(c,dt,inp);if(c.M.ski&&exports.skiStep)return exports.skiStep(c,dt,inp);const M=c.M,[fx,fz]=fwd(c),[rx,rz]=rgt(c);let vf=c.vx*fx+c.vz*fz,vs=c.vx*rx+c.vz*rz;
 if(c.air){c.x+=c.vx*dt;c.z+=c.vz*dt;c.yaw+=c.w*dt*.6;c.spin+=vf/M.wr*dt;stepAir(c,dt,vf);c.vf=vf;c.vs=vs;c.brakeLit=false;return;}
 const MD=c.mods||{},mk=1+.12*(MD.engine|0)+(MD.turbo?.15:0);M2.top=M.top*(1+.06*(MD.engine|0)+(MD.turbo?.06:0));M2.acc=M.acc*mk;M2.brake=M.brake*(1+.2*(MD.brakes|0));
 // velocity lives in the world: the body turns under it and the tyres pull it round at `grip` per second (the handbrake
 // lets go of the rear = the car slides out = a drift)
 const thr=c.dead?0:inp.thr||0,hb=!!inp.hb;c.brakeLit=false;
 if(thr>0){if(vf<-.6){vf=Math.min(0,vf+M2.brake*thr*dt);c.brakeLit=true;}else vf+=M2.acc*thr*Math.max(0,1-Math.max(0,vf)/M2.top)*(vf<4?1.25:1)*dt;}
 else if(thr<0){if(vf>.6){vf=Math.max(0,vf+M2.brake*thr*dt);c.brakeLit=true;}else vf=Math.max(-M2.top*.3,vf+M2.acc*.6*thr*dt);}
 else{const d=(.9+.0016*vf*vf)*dt;vf=Math.abs(vf)<=d?0:vf-Math.sign(vf)*d;}
 if(hb){const d=4*dt;vf=Math.abs(vf)<=d?0:vf-Math.sign(vf)*d;c.brakeLit=true;}
 const grip=(hb?1.1:(Math.abs(vs)>5?M.grip*.5:M.grip))*(c.gripK||1);/* gripK < 1 on wet roads */const kept=Math.exp(-grip*dt);vf+=Math.abs(vs)*(1-kept)*.25*Math.sign(vf||1);vs*=kept;
 // model +X is the car's LEFT (it faces +Z, Y up), so a turn to the right lowers yaw: steer input + = right
 // the wheel angle the input asks for shrinks with speed (a real driver needs little lock on the highway), more on two
 // wheels (a bike steers by leaning); the wheel follows the hand quickly at low speed, more calmly at speed
 const vk=Math.abs(vf),lock=M.steer/(1+vk/(M.two?18:30)+(M.two?(vk/40)**2:0));const target=-(inp.steer||0)*lock;const back=Math.abs(target)<Math.abs(c.steer)-.002||target*c.steer<0;/* letting go / turning the other way: the wheel snaps back like a real one's caster (owner, Dec 26: cars kept turning after the finger lifted) */
 c.steer+=(target-c.steer)*Math.min(1,dt*(back?18:vk<8?10:6));
 const sp=Math.abs(vf),maxW=sp<1?9:(hb?34:20)/sp;let wT=vf*Math.tan(c.steer)/M.wb;wT=Math.max(-maxW,Math.min(maxW,wT));if(hb&&sp>6)wT*=1.6;
 c.w+=(wT-c.w)*Math.min(1,dt*(hb?4:Math.abs(wT)<Math.abs(c.w)?16:10));c.yaw+=c.w*dt;
 c.vx=fx*vf+rx*vs;c.vz=fz*vf+rz*vs;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vf=vf;c.vs=vs;c.skid=Math.abs(vs)+(hb&&sp>3?3:0);
 c.spin+=vf/M.wr*dt;stepAir(c,dt,vf);
 if(M.two){const lean=-Math.atan2(c.w*vf,9.8)*.85;c.roll+=(lean-c.roll)*Math.min(1,dt*5);c.roll=Math.max(-.6,Math.min(.6,c.roll));}/* two wheels lean into the turn */
 else{c.roll+=((c.w*vf*.01)-c.roll)*Math.min(1,dt*6);c.roll=Math.max(-.07,Math.min(.07,c.roll));}
 if(c.hit>0)c.hit-=dt;}
// OBB corners (for drawing debug / overlap)
function obb(c,pad=0){const [fx,fz]=fwd(c),[rx,rz]=rgt(c),hl=c.M.L/2+pad,hw=c.M.Wd/2+pad;return {cx:c.x,cz:c.z,ax:[[fx,fz],[rx,rz]],h:[hl,hw]};}
function projO(o,nx,nz){return Math.abs(o.h[0]*(o.ax[0][0]*nx+o.ax[0][1]*nz))+Math.abs(o.h[1]*(o.ax[1][0]*nx+o.ax[1][1]*nz));}
// car against an axis-aligned box: returns {nx,nz,d} push for the car or null
function vsBox(c,b){const o=obb(c),axes=[[1,0],[0,1],o.ax[0],o.ax[1]],bx=(b.x0+b.x1)/2,bz=(b.z0+b.z1)/2,bhx=(b.x1-b.x0)/2,bhz=(b.z1-b.z0)/2;let best=null;
 for(const [nx,nz] of axes){const ra=projO(o,nx,nz),rb=Math.abs(bhx*nx)+Math.abs(bhz*nz),dist=(c.x-bx)*nx+(c.z-bz)*nz,ov=ra+rb-Math.abs(dist);if(ov<=0)return null;if(!best||ov<best.d)best={nx:nx*Math.sign(dist||1),nz:nz*Math.sign(dist||1),d:ov};}return best;}
function vsCircle(c,x,z,r){const o=obb(c),dx=x-c.x,dz=z-c.z,lf=dx*o.ax[0][0]+dz*o.ax[0][1],lr=dx*o.ax[1][0]+dz*o.ax[1][1];
 const cf=Math.max(-o.h[0],Math.min(o.h[0],lf)),cr=Math.max(-o.h[1],Math.min(o.h[1],lr)),px=c.x+o.ax[0][0]*cf+o.ax[1][0]*cr,pz=c.z+o.ax[0][1]*cf+o.ax[1][1]*cr,ex=px-x,ez=pz-z,d=Math.hypot(ex,ez);
 if(d>=r)return null;if(d<1e-4)return {nx:-dx/(Math.hypot(dx,dz)||1),nz:-dz/(Math.hypot(dx,dz)||1),d:r};return {nx:ex/d,nz:ez/d,d:r-d};}
function vsCar(a,b){const oa=obb(a),ob=obb(b),axes=[oa.ax[0],oa.ax[1],ob.ax[0],ob.ax[1]];let best=null;
 for(const [nx,nz] of axes){const dist=(a.x-b.x)*nx+(a.z-b.z)*nz,ov=projO(oa,nx,nz)+projO(ob,nx,nz)-Math.abs(dist);if(ov<=0)return null;if(!best||ov<best.d)best={nx:nx*Math.sign(dist||1),nz:nz*Math.sign(dist||1),d:ov};}return best;}
// push out + bounce; returns the impact speed (m/s into the wall) for damage/sound
// DENTS (Dec 24, owner: "cars should deform and fall apart as they get destroyed"): a hard hit pushes the body in where it
// was hit: up to 6 dents per car [x,y,z (car metres: +X = the car's left, +Z forward), radius, depth], merged when a hit
// lands on an old dent. Drawn by the mesh shader (render.js uDent), so every car crumples on its own with no mesh copies.
function dent(c,dx,dz,sev){if(!c||!c.M||c.M.two||c.M.boat||c.M.ski||c.M.plane||sev<3.2)return;const [fx,fz]=fwd(c),M=c.M,l=Math.hypot(dx,dz)||1;let lx=(dx*fz-dz*fx)/l,lz=(dx*fx+dz*fz)/l;
 const t=Math.min((M.Wd/2)/Math.max(1e-3,Math.abs(lx)),(M.L/2)/Math.max(1e-3,Math.abs(lz))),x=lx*t,z=lz*t,y=M.H*.5,depth=Math.min(.42,.05+(sev-3.2)*.028),r=Math.min(1.25,.55+sev*.035);
 const D=c.dents||(c.dents=[]);let hit=null;for(const q of D)if(Math.hypot(q[0]-x,q[2]-z)<.6){hit=q;break;}
 if(hit){hit[4]=Math.min(.55,hit[4]+depth*.55);hit[3]=Math.max(hit[3],r);}else{D.push([x,y,z,r,depth,lx,lz]);if(D.length>6){D.sort((a,b)=>b[4]-a[4]);D.length=6;}}
 c.dentV=(c.dentV||0)+1;c.dmg=(c.dmg||0)+sev;c.lastHit={lx,lz,sev,t:0};
 if(lz>.6&&sev>9)c.headBroken=Math.min(2,(c.headBroken||0)+1);if(lz<-.6&&sev>9)c.tailBroken=Math.min(2,(c.tailBroken||0)+1);}
function resolveStatic(c,h,e=.25){c.x+=h.nx*h.d;c.z+=h.nz*h.d;const vn=c.vx*h.nx+c.vz*h.nz;if(vn>=0)return 0;if(-vn>3.2)dent(c,-h.nx,-h.nz,-vn);
 c.vx-=(1+e)*vn*h.nx;c.vz-=(1+e)*vn*h.nz;c.vx*=.92;c.vz*=.92;// scrape
 const [fx,fz]=fwd(c);c.w+=(fx*h.nz-fz*h.nx)*vn*.06;return -vn;}
function resolveCars(a,b,h,e=.3){const ma=a.M.mass*(a.parked?3:1),mb=b.M.mass*(b.parked?3:1),t=ma+mb;a.x+=h.nx*h.d*mb/t;a.z+=h.nz*h.d*mb/t;b.x-=h.nx*h.d*ma/t;b.z-=h.nz*h.d*ma/t;{const rv=(a.vx-b.vx)*h.nx+(a.vz-b.vz)*h.nz;if(rv<-3.2){dent(a,-h.nx,-h.nz,-rv*mb/t*1.6);dent(b,h.nx,h.nz,-rv*ma/t*1.6);}}
 const rv=(a.vx-b.vx)*h.nx+(a.vz-b.vz)*h.nz;if(rv>=0)return 0;const j=-(1+e)*rv/(1/ma+1/mb);
 a.vx+=j*h.nx/ma;a.vz+=j*h.nz/ma;b.vx-=j*h.nx/mb;b.vz-=j*h.nz/mb;const [fx,fz]=fwd(b);b.w-=(fx*h.nz-fz*h.nx)*rv*.05;return -rv;}
function collideWorld(c,city){if(c.M.plane)return exports.planeCollide?exports.planeCollide(c,city):0;if(c.M.boat)return c.bump||0;if(c.M.ski){const b=c.bump||0;c.bump=0;if(c.lift)return 0;if(b)return b;}/* boats meet the shore in mw/boats.js */let hard=0;const near=city.index.near(c.x,c.z,4);for(const b of near){if(b.top<-.5&&c.y>.5||c.air&&c.y>b.top+.1)continue;if(b.kind==='ramp'&&(c.air||c.vx*b.fx+c.vz*b.fz>0))continue;/* a ramp's back only stops cars coming from behind */const h=vsBox(c,b);if(h)hard=Math.max(hard,resolveStatic(c,b.kind==='edge'||b.kind==='river'?{...h}:h));}
 for(const ci of city.solid.circ){if(Math.abs(ci.x-c.x)>12||Math.abs(ci.z-c.z)>12)continue;const h=vsCircle(c,ci.x,ci.z,ci.r);if(h)hard=Math.max(hard,resolveStatic(c,h));}
 return hard;}
// model matrix (column-major): yaw, roll about forward, then translate
function carMatrix(c,o=new Float32Array(16)){const cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),cr=Math.cos(c.roll),sr=Math.sin(c.roll),p=c.pitch||0,cp=Math.cos(p),sp=Math.sin(p);
 // R = Ry(yaw) * Rx(pitch) * Rz(roll); roll about the car's forward axis (Z), pitch about its side axis (X: + = nose down)
 const A=[cr,sr,0, -sr,cr,0, 0,0,1],X=[1,0,0, 0,cp,sp, 0,-sp,cp],Y=[cy,0,-sy, 0,1,0, sy,0,cy];
 const mul=(P,Q)=>{const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++){let t=0;for(let k=0;k<3;k++)t+=P[k*3+j]*Q[i*3+k];r[i*3+j]=t;}return r;};
 const R=mul(Y,mul(X,A));o[0]=R[0];o[1]=R[1];o[2]=R[2];o[3]=0;o[4]=R[3];o[5]=R[4];o[6]=R[5];o[7]=0;o[8]=R[6];o[9]=R[7];o[10]=R[8];o[11]=0;o[12]=c.x;o[13]=c.y;o[14]=c.z;o[15]=1;return o;}
// wheel matrix inside the car: position (x,y,z car space), steer yaw, spin about X, scale (width, radius)
function wheelMatrix(car,lx,ly,lz,steer,spin,w,r,o=new Float32Array(16)){const cs=Math.cos(steer),ss=Math.sin(steer),cp=Math.cos(spin),sp=Math.sin(spin);
 // local = Ry(steer) * Rx(spin) * S(w,r,r)
 const L=[cs*w,0,-ss*w,0, ss*sp*r,cp*r,cs*sp*r,0, ss*cp*r,-sp*r,cs*cp*r,0, lx,ly,lz,1];const Cm=carMatrix(car);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=Cm[k*4+j]*L[i*4+k];o[i*4+j]=s;}return o;}
Object.assign(exports,{CAR_SHEET,CAR_ART,sheetUV,texModels,dent,VARIANTS,parseCarLib,buildModelMeshes,carModel,MODELS,PAINTS,TRAFFIC,buildCarMeshes,makeCar,stepCar,vsBox,vsCircle,vsCar,resolveStatic,resolveCars,collideWorld,carMatrix,wheelMatrix,fwd,rgt,obb});
