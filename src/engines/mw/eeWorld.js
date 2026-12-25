"use strict";
// City game: the East End's look (mw/eastEnd.js has the layout): the river road, the Purple People Bridge, Sawyer Point,
// the wooded bluffs, Columbia-Tusculum, Lunken Airport, the Little Miami, Coney Island (Sunlite Pool, Moonlite Gardens,
// Lake Como, the Giant Wheel), Riverbend, Belterra Park's oval, the houses up Sutton Rd and the childhood home. Everything
// is built flat; mw/terrain.js drapes the hill parts over the ground afterwards (world.js), so nothing here adds heights.
const EE=require("src/engines/mw/eastEnd.js");
const TR=require("src/engines/mw/terrain.js");
function dress(x){const {bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,tree,rnd,city,CURB,spin,mover}=x,gray=v=>[v,v,v,255],W=[255,255,255,255];
 const ga=bk('asphalt'),gG=bk('grass'),gw=bk('water'),gc=bk('walk'),gk=bk('walk'),gd=bk('dirt'),gpool=bk('pool');const {X,Z,ZK}=EE;
 const R=(a,b)=>a+rnd()*(b-a);
 // ---- ground. The river road's asphalt, the East End's streets, the sidewalk along the river side
 for(const s of city.segs){const a=city.nodes[s.a],b=city.nodes[s.b],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(!(EE.inside(mx,mz)||mx>292&&mz>300&&mz<346))continue;const hw=6.5;
  if(s.dir==='ns')flat(ga,a.x-hw,Math.min(a.z,b.z)-hw,a.x+hw,Math.max(a.z,b.z)+hw,0,8);else flat(ga,Math.min(a.x,b.x)-hw,a.z-hw,Math.max(a.x,b.x)+hw,a.z+hw,0,8);}
 flat(gk,330,342.5,EE.LM.x0-2,346.5,CURB,4);walls(gk,330,342.5,EE.LM.x0-2,346.5,0,CURB,4,4,gray(150));// the riverwalk
 flat(gk,EE.LM.x1+2,342.5,X.end,346.5,CURB,4);walls(gk,EE.LM.x1+2,342.5,X.end,346.5,0,CURB,4,4,gray(150));
 // the hills: one green sheet for the bluffs, the plateau and Kentucky's side; darker where it's woods
 flat(gG,700,-900,EE.LM.x0-6,330,-.02,10,[150,190,130,255]);flat(gG,330,196,700,330,-.02,10,gray(235));
 flat(gG,EE.LM.x1+6,-760,4900,330,-.02,10,[170,205,150,255]);flat(gG,1300,610,4900,1500,-.02,12,[120,160,110,255]);
 flat(gG,EE.LM.x1,346,4900,680,-.02,10,gray(230));// the flats by the river (Coney, Riverbend, Belterra lawns under their own pieces)
 // the water east of the old river quad (world.js draws x -1400..1400) + the Little Miami + the bent river past it
 const WY=-3.8+1.2;flat(gw,1400,340,EE.LM.x0,616,WY,30);flat(gw,EE.LM.x0,-760,EE.LM.x1,700,WY,30);flat(gw,EE.LM.x0,674,4950,980,WY,30);
 const bank=(a,b,n,col=gray(170))=>quad(gc,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],-5,b[1]],[a[0],-5,a[1]],n,[[0,0],[Math.hypot(b[0]-a[0],b[1]-a[1])/2,0],[Math.hypot(b[0]-a[0],b[1]-a[1])/2,1.5],[0,1.5]],col);
 bank([1400,346],[EE.LM.x0,346],[0,0,1]);bank([EE.LM.x0,610],[1400,610],[0,0,-1]);bank([EE.LM.x1,680],[4950,680],[0,0,1]);
 bank([EE.LM.x0,-760],[EE.LM.x0,346],[1,0,0]);bank([EE.LM.x1,680],[EE.LM.x1,-760],[-1,0,0]);
 // ---- the Purple People Bridge (the 1872 L&N bridge, walkers only): purple trusses either side of a plank deck
 {const P=EE.PPB,hw=P.w/2,purple=[112,52,150,255],n=40;for(let i=0;i<n;i++){const za=P.z0+(P.z1-P.z0)*i/n,zb=P.z0+(P.z1-P.z0)*(i+1)/n,ya=EE.deckAt(P.x,za+.01),yb=EE.deckAt(P.x,zb-.01);
   quad(bk('plank'),[P.x-hw,ya,za],[P.x+hw,ya,za],[P.x+hw,yb,zb],[P.x-hw,yb,zb],[0,1,0],[[0,za/3],[2,za/3],[2,zb/3],[0,zb/3]]);
   for(const sx of [-1,1]){const xx=P.x+sx*(hw+.3);boxP(Gp,xx-.2,ya,za,xx+.2,ya+.5,zb,purple);boxP(Gp,xx-.2,ya+7,za,xx+.2,ya+7.4,zb,purple);
    if(i%2===0){obox(Gp,xx,ya+3.7,za,.18,3.7,.18,0,purple);}const zm=(za+zb)/2;obox(Gp,xx,ya+3.7,zm,.12,.12,(zb-za)*.75,Math.atan2(7,(zb-za)),purple);}
   if(i%2===0)boxP(Gp,P.x-hw-.3,ya+7,za-.15,P.x+hw+.3,ya+7.3,za+.15,purple);}
  for(const pz of [400,470,540])boxP(Gp,P.x-hw-1.2,-5,pz-3,P.x+hw+1.2,EE.deckAt(P.x,pz)-.4,pz+3,[176,150,118,255]);
  sign(Gs,'ee:ppb',[P.x,EE.deckAt(P.x,P.z0+8)+7.6,P.z0+8],-1,0,8,1.1,[0,0,-1]);sign(Gs,'ee:ppb',[P.x,EE.deckAt(P.x,P.z1-8)+7.6,P.z1-8],1,0,8,1.1,[0,0,1]);}
 // ---- Sawyer Point: lawns, paths, the Serpentine Wall's concrete steps down to the water, a pavilion
 {const y=CURB+.01;for(let xx=340;xx<690;xx+=45)flat(gc,xx,226,xx+3,326,y,4);flat(gc,330,282,700,286,y,4);
  for(let k=0;k<4;k++)boxP(gc,330,-1.2-k*1.1,346+k*1.8,1090,-.8-k*1.1,348+k*1.8,gray(200));
  sign(Gs,'ee:sawyer',[360,y+.3,329.6],-1,0,7,.9,[0,0,-1]);boxP(Gp,356,y,329.2,364,y+.3,329.6,gray(90));
  for(let i=0;i<24;i++)tree(R(340,590),R(212,322));/* the east half is Brew Ha Ha's grounds */require("src/engines/mw/brewHaHa.js").dress({Gp,Gs,boxP,cyl,quad,sign,flat,bk,TR});boxP(Gp,560,y,250,580,y+.2,266,gray(210));for(const [px,pz] of [[561,251],[579,251],[561,265],[579,265]])cyl(Gp,px,y,pz,.25,.25,3.4,8,W);boxP(Gp,558,3.6,248,582,4,268,[150,40,40,255]);}
 // ---- the bluffs: woods up the hillsides (clumps, cheaper than single trees), houses along the top (Mt Adams / Mt Lookout)
 const woods=(x0,z0,x1,z1,n,{houses=0}={})=>{for(let i=0;i<n;i++){const xx=R(x0,x1),zz=R(z0,z1);if(EE.onRoad(xx,zz,9)||EE.inWater(xx,zz))continue;const h=TR.terrainAt(xx,zz);if(h<2&&zz<300&&houses===0)continue;
   const g=[46+rnd()*26|0,88+rnd()*36|0,38+rnd()*18|0,255],ht=6+rnd()*6;cyl(Gp,xx,0,zz,.35,.25,ht*.6,4,[78,62,48,255],{cap:false});blob(Gp,xx,ht,zz,3+rnd()*2.2,g,1.1);}
  for(let i=0;i<houses;i++){const xx=R(x0,x1),zz=R(z0,z1),h=TR.terrainAt(xx,zz);if(h<30)continue;const w=9+rnd()*4,d=9+rnd()*3;walls(bk(rnd()<.5?'house':'brickTan'),xx,zz,xx+w,zz+d,0,6+rnd()*4,8,7,W,{top:true});}};
 woods(700,-120,X.delta-10,316,520);woods(X.delta,-200,X.wilmer,Z.strafer-6,220);woods(1900,-560,EE.LM.x0-8,-240,320);woods(330,-450,700,200,160,{houses:50});woods(700,-600,1500,-140,60,{houses:70});
 woods(EE.LM.x1+8,-500,X.sutton-30,240,520);woods(X.sutton,-520,4860,-440,160);woods(X.four+26,-520,4860,240,150);woods(1300,650,4900,1400,700);
 // ---- lawns: front yards along the strip by Kellogg, the back yards in the middle of Columbia-Tusculum's blocks
 for(const c of city.cells){if(c.cal)flat(gG,c.lot.x0,c.lot.z0,c.lot.x1,c.lot.z1-5,CURB+.006,10,gray(235));if(c.ctus){const L=c.lot;flat(gG,L.x0+15,L.z0,L.x1-15,L.z1,CURB+.006,10,gray(230));for(let i=0;i<6;i++)tree(R(L.x0+18,L.x1-18),R(L.z0+4,L.z1-4));}}
 // ---- Columbia-Tusculum: the painted ladies (city.js blocks, roofs + porches by indyWorld's dressSites), its sign
 sign(Gs,'ee:ctus',[X.delta-8,1.4,ZK-9],-1,0,10,1,[0,0,-1]);boxP(Gp,X.delta-13.2,0,ZK-9.4,X.delta-2.8,1.4,ZK-9,[96,72,60,255]);
 // ---- Lunken Airport: the field (mown grass, the runways), the apron, small planes, a windsock, the deco terminal's tower
 {const L=EE.LUNKEN;flat(gG,X.wilmer+6,-240,L.x1,248,.01,12,[178,208,150,255]);
  for(const [x0,z0,x1,z1] of [[2000,-60,3380,-28],[2100,200,3300,228],[2200,-200,2232,150]])flat(ga,x0,z0,x1,z1,.03,8,gray(150));
  for(let xx=2010;xx<3370;xx+=24)flat(gk,xx,-45,xx+12,-43,.05,4,W);flat(ga,1995,190,2400,245,.03,8,gray(170));
  const plane=(px,pz,yaw,col)=>{const c=Math.cos(yaw),s=Math.sin(yaw),P2=(a,b)=>[px+a*c+b*s,pz-a*s+b*c];const [cx2,cz2]=P2(0,0);obox(Gp,cx2,1.2,cz2,.6,.6,4,yaw,W);
   const [wx,wz]=P2(0,.6);obox(Gp,wx,1.3,wz,5.2,.08,.9,yaw,col);const [tx,tz]=P2(0,-3.6);obox(Gp,tx,2,tz,.08,.8,.5,yaw,col);obox(Gp,tx,1.4,tz,1.6,.06,.4,yaw,col);const [nx,nz]=P2(0,4.1);obox(Gp,nx,1.2,nz,.25,.25,.15,yaw,gray(60));
   for(const sx of [-1,1]){const [lx,lz]=P2(sx*1.4,.4);cyl(Gp,lx,0,lz,.18,.18,.36,8,gray(40));}};
  plane(2030,215,0.3,[200,40,40,255]);plane(2080,222,-.2,[40,80,180,255]);plane(2140,212,1.2,[240,200,40,255]);plane(2290,205,2.6,[40,140,80,255]);
  cyl(Gp,1960,0,246,.1,.1,7,6,gray(200));obox(Gp,1961.4,6.6,246,1.4,.3,.3,0,[240,120,30,255]);
  const t=L.terminal;boxP(Gp,t.x0+30,15,t.z0-6,t.x0+50,17,t.z0+2,gray(70));boxP(bk('glass'),t.x0+32,17,t.z0-4,t.x0+48,19.6,t.z0,W);boxP(Gp,t.x0+31,19.6,t.z0-5,t.x0+49,20.2,t.z0+1,gray(70));
  sign(Gs,'ee:lunken',[(t.x0+t.x1)/2,6.4,t.z1+.08],1,0,18,1.8,[0,0,1]);
  // the fence along Kellogg (chain link: posts + a see-through top rail)
  for(let xx=X.wilmer+8;xx<L.x1;xx+=6)cyl(Gp,xx,0,249,.05,.05,2.4,4,gray(150));boxP(Gp,X.wilmer+8,2.3,248.95,L.x1,2.4,249.05,gray(150));}
 // ---- Kellogg's bridge over the Little Miami (a low concrete span, piers in the water)
 {const x0=EE.LM.x0-2,x1=EE.LM.x1+2;boxP(Gp,x0,-1.2,ZK-9,x1,0,ZK+9,gray(170));for(const zz of [ZK-9.2,ZK+8.8])boxP(Gp,x0,0,zz,x1,1,zz+.4,gray(200));
  for(const xx of [x0+22,x1-22])boxP(Gp,xx-1.2,-5,ZK-7,xx+1.2,-1.2,ZK+7,gray(160));}
 // ---- CONEY ISLAND (classic): the lot, the gate, the fence, Sunlite Pool, Moonlite Gardens, Lake Como, the midway
 {const C=EE.CONEY,y=CURB;flat(ga,3540,350,3700,436,.01,8,gray(200));for(let xx=3548;xx<3696;xx+=3)flat(gk,xx,372,xx+.15,382,.02,4,W),flat(gk,xx,400,xx+.15,410,.02,4,W);
  flat(gc,C.x0,C.z0,C.x1,C.z1,y,4);// the park's paths (lawns and the pool deck on top)
  flat(gG,3700,520,3940,668,y+.01,10,gray(240));flat(gG,3540,560,3700,668,y+.01,10,gray(240));
  // the fence (white posts + rails) and the gate arch with its sign
  const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/3));for(let i=0;i<=n;i++){const xx=x0+(x1-x0)*i/n,zz=z0+(z1-z0)*i/n;cyl(Gp,xx,0,zz,.06,.06,1.3,4,W);}
   if(Math.abs(x1-x0)>Math.abs(z1-z0))boxP(Gp,x0,1.1,z0-.04,x1,1.22,z0+.04,W);else boxP(Gp,x0-.04,1.1,z0,x0+.04,1.22,z1,W);};
  rail(C.x0,C.z0,C.gate.x0,C.z0);rail(C.gate.x1,C.z0,C.x1,C.z0);rail(C.x0,C.z0,C.x0,C.z1);rail(C.x1,C.z0,C.x1,C.z1);
  const g=C.gate,red=[190,30,40,255];for(const xx of [g.x0,g.x1]){boxP(Gp,xx-1,0,g.z-1,xx+1,8,g.z+1,red);}boxP(Gp,g.x0-1,8,g.z-1.2,g.x1+1,10,g.z+1.2,red);
  sign(Gs,'ee:coney',[(g.x0+g.x1)/2,8.2,g.z-1.25],-1,0,26,1.6,[0,0,-1]);sign(Gs,'ee:coney',[(g.x0+g.x1)/2,8.2,g.z+1.25],1,0,26,1.6,[0,0,1]);
  for(let k=0;k<6;k++){const xx=g.x0+6+k*9;boxP(Gp,xx-1.2,0,g.z+1,xx+1.2,1.1,g.z+1.6,gray(120));}// turnstiles
  // Sunlite Pool: the deck, the pool (you wade: city.js lowers the ground), the slides and the diving boards, chairs
  const S=EE.SUNLITE;flat(gc,S.x0-6,S.z0-8,S.x1+10,S.z1+8,y+.02,4,[236,232,220,255]);
  quad(gpool,[S.x0,-1.35,S.z1],[S.x1,-1.35,S.z1],[S.x1,-1.35,S.z0],[S.x0,-1.35,S.z0],[0,1,0],[[0,0],[12,0],[12,6],[0,6]],[160,200,220,255]);
  quad(gpool,[S.x0,.06,S.z1],[S.x1,.06,S.z1],[S.x1,.06,S.z0],[S.x0,.06,S.z0],[0,1,0],[[0,0],[12,0],[12,6],[0,6]]);
  sign(Gs,'ee:sunlite',[(S.x0+S.x1)/2,4.4,S.z0-10.9],-1,0,16,1.8,[0,0,-1]);
  {const tx=S.x1+5,tz=(S.z0+S.z1)/2;boxP(Gp,tx-2,0,tz-3,tx+2,9,tz+3,[60,120,190,255]);for(const s of [-1,1]){const pts=[];for(let k=0;k<=14;k++){const u=k/14;pts.push([tx-2-u*16,9-u*8.6,tz+s*(2+Math.sin(u*Math.PI*2)*3)]);}
    for(let k=0;k<14;k++){const a=pts[k],b=pts[k+1];obox(Gp,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.7,.35,Math.hypot(b[0]-a[0],b[2]-a[2])/2+.2,Math.atan2(b[0]-a[0],b[2]-a[2]),s>0?[240,200,40,255]:[230,80,60,255]);}}}
  for(const zz of [S.z0+10,S.z0+22])boxP(Gp,S.x0-2,.8,zz-.4,S.x0+4,.95,zz+.4,W);
  for(let i=0;i<16;i++){const xx=R(S.x0,S.x1),zz=rnd()<.5?S.z0-5:S.z1+5;boxP(Gp,xx,y+.02,zz-.5,xx+1.8,y+.35,zz+.5,[[220,60,60,255],[60,120,220,255],[250,210,60,255]][i%3]);}
  for(const [lx,lz] of [[S.x0+30,S.z0-3],[S.x1-30,S.z1+3]]){boxP(Gp,lx-.6,0,lz-.6,lx+.6,2.4,lz+.6,W);boxP(Gp,lx-.8,2.4,lz-.8,lx+.8,2.6,lz+.8,[200,40,40,255]);}
  // Moonlite Gardens: the open-air ballroom (a wood floor under a white roof on columns, strings of lights)
  {const x0=3712,x1=3764,z0=452,z1=502;flat(bk('plank'),x0,z0,x1,z1,y+.06,3);for(let xx=x0;xx<=x1;xx+=6.5)for(const zz of [z0,z1])cyl(Gp,xx,y,zz,.3,.3,6,8,W);
   for(let zz=z0;zz<=z1;zz+=6.25)for(const xx of [x0,x1])cyl(Gp,xx,y,zz,.3,.3,6,8,W);boxP(Gp,x0-1,6,z0-1,x1+1,6.6,z1+1,W);
   for(let k=0;k<4;k++){const zz=z0+6+k*11;for(let xx=x0+2;xx<x1;xx+=3)blob(Gp,xx,5.4-Math.sin((xx-x0)/(x1-x0)*Math.PI)*.8,zz,.16,[255,230,150,255]);}
   sign(Gs,'ee:moonlite',[(x0+x1)/2,6.7,z0-1.05],-1,0,18,1.6,[0,0,-1]);}
  // Lake Como: the water (a 'river' box in eastEnd.js), the boat dock, the island
  {const L=EE.COMO;flat(gw,L.x0,L.z0,L.x1,L.z1,-.4,20,[150,200,210,255]);for(const [a,b,n] of [[[L.x0,L.z0],[L.x1,L.z0],[0,0,1]],[[L.x1,L.z1],[L.x0,L.z1],[0,0,-1]],[[L.x0,L.z1],[L.x0,L.z0],[1,0,0]],[[L.x1,L.z0],[L.x1,L.z1],[-1,0,0]]])quad(gc,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],-.5,b[1]],[a[0],-.5,a[1]],n,undefined,gray(190));
   flat(bk('plank'),3618,L.z0-1,3642,L.z0+6,.2,3);blob(Gp,3660,-.6,630,9,[90,140,80,255],.3);tree(3660,630,.6);tree(3664,626,.6);
   sign(Gs,'ee:como',[3630,1.6,L.z0-1.2],-1,0,12,1,[0,0,-1]);
   mover&&mover('swanboat',g=>{boxP(g,-1,0,-1.6,1,.6,1.6,W);boxP(g,-.3,.6,1.1,.3,1.9,1.4,W);boxP(g,-.25,1.7,1.4,.25,1.95,1.9,[240,160,40,255]);boxP(g,-.9,.6,-1.4,.9,.9,-.6,[240,200,60,255]);},
    {path:[[3585,600],[3675,600],[3680,650],[3585,652]],cars:5,gap:26,speed:1.3,off:0,y:-.2});}
  // the midway: the Giant Wheel (turns), the carousel's roof (its floor turns: midwest.js), booths with striped awnings
  {const w=EE.WHEEL;for(const s of [-1,1])for(const dx of [-6,6])obox(Gp,w.x+dx/2,w.y/2,w.z+s*2.4,.35,w.y/2+.6,.35,0,gray(220));boxP(Gp,w.x-.5,w.y-.5,w.z-2.8,w.x+.5,w.y+.5,w.z+2.8,gray(220));
   spin&&spin('coneywheel',g=>{const n=32,Rr=w.r,col=[220,40,50,255];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,A=[Math.cos(a)*Rr,Math.sin(a)*Rr],B=[Math.cos(b)*Rr,Math.sin(b)*Rr];
     for(const zz of [-1.1,1.1])quad(g,[A[0],A[1],zz],[B[0],B[1],zz],[B[0]*.96,B[1]*.96,zz],[A[0]*.96,A[1]*.96,zz],[0,0,Math.sign(zz)],undefined,col);
     if(i%2===0){obox(g,A[0]/2,A[1]/2,0,.08,Rr/2,.08,0,W);const ga2=Math.atan2(A[1],A[0])-Math.PI/2;void ga2;boxP(g,A[0]-1,A[1]-1.8,-.9,A[0]+1,A[1]-.2,.9,[[40,90,200,255],[240,200,40,255],[40,160,90,255]][i/2%3|0]);}}},{x:w.x,y:w.y,z:w.z,yaw:0,w:.08,a0:0});
   sign(Gs,'ee:wheel',[w.x,1.2,w.z+3.2],1,0,8,1,[0,0,1]);
   const cx=3760,cz=560;cyl(Gp,cx,y,cz,.5,.5,6,8,gray(230));cyl(Gp,cx,y+5.6,cz,10.5,.6,2.6,16,[200,40,40,255]);cyl(Gp,cx,y+5.4,cz,10.4,10.4,.4,16,[240,220,170,255]);sign(Gs,'ee:carousel',[cx,8.6,cz-5],-1,0,7,.9,[0,0,-1]);
   // the Scrambler + Dodgem pavilion + booths
   cyl(Gp,3810,y,612,9,9,.3,16,[60,60,70,255]);sign(Gs,'ee:scrambler',[3810,3.2,603],-1,0,7,.9,[0,0,-1]);
   boxP(Gp,3870,y,620,3920,y+.2,656,[90,90,96,255]);for(const [xx,zz] of [[3870,620],[3920,620],[3870,656],[3920,656]])cyl(Gp,xx,y,zz,.3,.3,5,8,W);boxP(Gp,3868,5,618,3922,5.5,658,[30,30,30,255]);sign(Gs,'ee:dodgem',[3895,5.6,617.9],-1,0,12,1.2,[0,0,-1]);
   for(let k=0;k<8;k++){const xx=3712+k*20,zz=516;boxP(Gp,xx,y,zz,xx+8,y+3,zz+5,[236,228,210,255]);for(let j=0;j<4;j++)boxP(Gp,xx+j*2,y+3,zz-1,xx+j*2+2,y+3.4,zz+5,j%2?W:[190,30,40,255]);}
   sign(Gs,'ee:midway',[3790,5,515],-1,0,14,1.3,[0,0,-1]);}
 }
 // ---- RIVERBEND: the lot, the pavilion (seats under a big white roof), the stage, the lawn behind
 {const RB=EE.RIVERBEND,y=CURB;flat(ga,RB.x0,350,RB.x1,430,.01,8,gray(200));flat(gG,RB.lawn.x0,RB.lawn.z0,RB.lawn.x1,RB.lawn.z1,y+.01,10,[150,200,120,255]);
  const P=RB.pav;for(let k=0;k<10;k++){const zz=P.z0+k*7;boxP(Gp,P.x0+6,0,zz,P.x1-6,.4+k*.35,zz+6,gray(150-k*4));}
  for(const xx of [P.x0+2,P.x1-2])for(const zz of [P.z0+4,P.z1-2])cyl(Gp,xx,0,zz,.6,.6,16,8,W);
  quad(Gp,[P.x0-6,13,P.z0-8],[P.x1+6,13,P.z0-8],[P.x1+6,17,P.z1+6],[P.x0-6,17,P.z1+6],[0,-1,0],undefined,W);quad(Gp,[P.x0-6,13.2,P.z0-8],[P.x0-6,17.2,P.z1+6],[P.x1+6,17.2,P.z1+6],[P.x1+6,13.2,P.z0-8],[0,1,0],undefined,gray(235));
  const S=RB.stage;boxP(Gp,S.x0,0,S.z0,S.x1,1.4,S.z1,[30,30,34,255]);boxP(Gp,S.x0,1.4,S.z1-2,S.x1,12,S.z1,[20,20,24,255]);for(const xx of [S.x0+4,S.x1-4])boxP(Gp,xx-1.5,1.4,S.z0+1,xx+1.5,6,S.z0+3,[16,16,18,255]);
  sign(Gs,'ee:riverbend',[(RB.x0+RB.x1)/2,4.2,441.9],-1,0,20,1.7,[0,0,-1]);}
 // ---- BELTERRA PARK: the dirt oval and its white rails, the infield lake + tote board, the grandstand, the gaming hall
 {const T=EE.TRACK,B=EE.BELTERRA,y=CURB;flat(ga,4180,350,4360,402,.01,8,gray(200));flat(gG,4170,436,4780,672,y,10,[150,205,130,255]);
  const n=96;for(let i=0;i<n;i++){const s0=EE.TRACK_L*i/n,s1=EE.TRACK_L*(i+1)/n;const a0=EE.trackAt(s0,-T.w/2),a1=EE.trackAt(s1,-T.w/2),b0=EE.trackAt(s0,T.w/2),b1=EE.trackAt(s1,T.w/2);
   quad(gd,[a0[0],y+.03,a0[1]],[b0[0],y+.03,b0[1]],[b1[0],y+.03,b1[1]],[a1[0],y+.03,a1[1]],[0,1,0],[[0,s0/4],[4,s0/4],[4,s1/4],[0,s1/4]],[200,160,120,255]);
   for(const off of [-T.w/2-.6,T.w/2+.6]){const p0=EE.trackAt(s0,off),p1=EE.trackAt(s1,off);const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);obox(Gp,(p0[0]+p1[0])/2,y+1.05,(p0[1]+p1[1])/2,.06,.06,L/2,Math.atan2(p1[0]-p0[0],p1[1]-p0[1]),W);cyl(Gp,p0[0],y,p0[1],.07,.07,1.05,4,W);}}
  flat(gw,T.cx-60,T.cz-22,T.cx+60,T.cz+22,y+.03,20,[120,180,200,255]);// the infield pond
  {const tx=T.cx,tz=T.cz+34;boxP(Gp,tx-14,0,tz-1,tx+14,7,tz+1,[20,20,24,255]);sign(Gs,'ee:tote',[tx,7.2,tz-1.05],-1,0,14,1.5,[0,0,-1]);}
  // the finish line post (in front of the grandstand) and the starting gate (green stalls at the head of the stretch)
  {const [fx,fz]=EE.trackAt(EE.TRACK_L-5,-T.w/2-1.6);cyl(Gp,fx,y,fz,.15,.15,4,6,W);blob(Gp,fx,4.2,fz,.5,[220,40,40,255],.6);
   const [gx,gz]=EE.trackAt(10,0);for(let k=0;k<9;k++)boxP(Gp,gx-1,y,gz-8+k*2,gx+1,y+3.2,gz-7.9+k*2,[40,120,60,255]);boxP(Gp,gx-1.2,y+3.2,gz-8.2,gx+1.2,y+3.6,gz+8.2,[40,120,60,255]);}
  const st=B.stand;for(let k=0;k<8;k++){const zz=st.z1-1-k*3.6;boxP(Gp,st.x0,0,zz-3.6,st.x1,1.6+k*1.4,zz,gray(176-k*6));}quad(Gp,[st.x0-2,16,st.z1+4],[st.x1+2,16,st.z1+4],[st.x1+2,15,st.z0-2],[st.x0-2,15,st.z0-2],[0,-1,0],undefined,gray(220));
  for(let xx=st.x0;xx<=st.x1;xx+=26)cyl(Gp,xx,0,st.z1+3,.35,.35,16,6,gray(200));
  sign(Gs,'ee:belterra',[(B.hall.x0+B.hall.x1)/2,9,B.hall.z0-.08],-1,0,22,2.2,[0,0,-1]);sign(Gs,'ee:belterra',[(st.x0+st.x1)/2,16.4,st.z1+4.1],1,0,30,2.4,[0,0,1]);}
 // ---- the plateau: driveways, mailboxes and yard trees for the houses up the hill; the town signs
 for(const b of city.blds){if(!b.hill)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;let road=null;
  if(b.face==='w')road=[[b.x0,cz-1.6],[b.x0-(b.x0-(Math.round(b.x0/10)*10))+0,cz]];void road;
  const rx=b.face==='w'?b.x0:b.face==='e'?b.x1:cx,rz=b.face==='n'?b.z0:b.face==='s'?b.z1:cz,dirx=b.face==='w'?-1:b.face==='e'?1:0,dirz=b.face==='n'?-1:b.face==='s'?1:0;
  // the house itself (mw/fill.js home), then the drive from its garage to the road (found by stepping until on a road)
  let ga=dirx?cz+1:cx+1;if(b.own&&x.fill){const h=x.fill.home(b,b.face,{kind:b.kind,k:b.style,roof:b.roofCol,gside:b.gside});if(h.gw1>h.gw0)ga=(h.gw0+h.gw1)/2;}
  let len=0;for(;len<44;len+=1)if(EE.onRoad(rx+dirx*len,rz+dirz*len,6))break;
  const dw=b.own?2.9:1.6;if(dirx)flat(gc,Math.min(rx,rx+dirx*len),ga-dw,Math.max(rx,rx+dirx*len),ga+dw,.06,4,gray(206));else flat(gc,ga-dw,Math.min(rz,rz+dirz*len),ga+dw,Math.max(rz,rz+dirz*len),.06,4,gray(206));
  const mx=rx+dirx*(len-2)+(dirz?(ga>cx?-4.5:4.5):0),mz=rz+dirz*(len-2)+(dirx?(ga>cz?-4.5:4.5):0);cyl(Gp,mx,0,mz,.05,.05,1.1,4,gray(60));boxP(Gp,mx-.25,1.1,mz-.15,mx+.25,1.4,mz+.15,gray(40));
  // a car in the drive now and then, a tree or two out front, the big trees of the back yard
  if(b.own&&rnd()<.55){const t=len*.45,px=dirx?rx+dirx*t:ga,pz=dirz?rz+dirz*t:ga;x.fill.car(px,pz,!!dirx);}
  if(rnd()<.8)tree(cx+R(-12,12)*(dirx?0:1)+dirx*(len*.5),cz+R(-12,12)*(dirz?0:1)+dirz*(len*.5),.05);
  for(let k=0;k<3;k++)if(rnd()<.75)x.fill.tree(cx-dirx*(12+rnd()*20)+(dirz?R(-12,12):0),cz-dirz*(12+rnd()*20)+(dirx?R(-12,12):0),1.7+rnd()*1.3);}
 for(const [k,xx,zz,n] of [['ee:anderson',X.sutton+9,ZK-12,[0,0,1]],['ee:california',X.lmE+20,ZK-9,[0,0,1]]]){boxP(Gp,xx-5.2,0,zz-.3,xx+5.2,1.4,zz+.3,[96,72,60,255]);sign(Gs,k,[xx,.3,zz+.31],1,0,10,.9,n);}
 // ---- THE CHILDHOOD HOME (owner's photos): roof with three dormers on the front, the tall brick chimney at the south end,
 // the white portico + steps, the circle drive and its lantern post, the big tree, mown stripes, woods behind
 {const H=EE.HOME,m=H.main,brick=[196,140,112,255],trim=[244,242,236,255],slate=[60,60,64,255];
  // lawn with mowing stripes (alternating shades), then the drive
  for(let zz=H.z0;zz<H.z1;zz+=4)flat(gG,m.x1+1,zz,H.x1,Math.min(zz+2,H.z1),.04,10,(zz/4)%2?[160,210,130,255]:[140,195,115,255]);
  flat(gG,H.x0,H.z0,m.x0-1,H.z1,.03,10,[140,190,120,255]);
  const ci=H.circle,ring=36;for(let i=0;i<ring;i++){const a=i/ring*Math.PI*2,b=(i+1)/ring*Math.PI*2,p=(r,t)=>[ci.x+Math.cos(t)*ci.rx*r,ci.z+Math.sin(t)*ci.rz*r];
   const A0=p(1.25,a),A1=p(1.25,b),B0=p(.8,a),B1=p(.8,b);quad(gc,[A0[0],.07,A0[1]],[A1[0],.07,A1[1]],[B1[0],.07,B1[1]],[B0[0],.07,B0[1]],[0,1,0],undefined,gray(214));}
  for(const zz of [ci.z-ci.rz*1.05,ci.z+ci.rz*1.05]){flat(gc,ci.x,zz-1.6,X.gwen-6,zz+1.6,.07,4,gray(214));}
  flat(gc,m.x1,H.door.z-1.4,ci.x-ci.rx*1.1,H.door.z+1.4,.07,4,gray(220));// the walk from the drive to the portico
  // lantern post (double lantern) in the middle of the circle
  {const lx=4466.1,lz=-278;cyl(Gp,lx,0,lz,.12,.1,2.6,8,gray(30));boxP(Gp,lx-.7,2.6,lz-.06,lx+.7,2.7,lz+.06,gray(30));for(const s of [-1,1]){boxP(Gp,lx+s*.7-.18,2.2,lz-.18,lx+s*.7+.18,2.62,lz+.18,[255,230,170,255]);boxP(Gp,lx+s*.7-.22,2.62,lz-.22,lx+s*.7+.22,2.72,lz+.22,gray(30));}}
  // the roof: a side-gabled slate roof along the house (ridge north-south), three dormers on the front (east) slope
  const y1=7.4,ov=.4,rh=4.2,xm=(m.x0+m.x1)/2;
  quad(Gp,[m.x1+ov,y1,m.z1+ov],[m.x1+ov,y1,m.z0-ov],[xm,y1+rh,m.z0-ov],[xm,y1+rh,m.z1+ov],[.7,.7,0],undefined,slate);quad(Gp,[m.x0-ov,y1,m.z0-ov],[m.x0-ov,y1,m.z1+ov],[xm,y1+rh,m.z1+ov],[xm,y1+rh,m.z0-ov],[-.7,.7,0],undefined,slate);
  for(const zz of [m.z0-ov,m.z1+ov])tri(Gp,[m.x0-ov,y1,zz],[m.x1+ov,y1,zz],[xm,y1+rh,zz],zz<m.z0?trim:trim);
  for(const k of [0,1,2]){const dz=m.z0+3.2+k*(m.z1-m.z0-6.4)/2,dx0=m.x1-2.6,dx1=m.x1+.2;walls(bk('cbrick2'),dx0,dz-1,dx1,dz+1,y1+.6,y1+2.6,2,2,trim,{});
   boxP(Gp,dx1-.02,y1+1,dz-.6,dx1+.04,y1+2.3,dz+.6,[40,52,64,255]);quad(Gp,[dx1+.2,y1+2.6,dz+1.2],[dx1+.2,y1+2.6,dz-1.2],[dx0,y1+3.6,dz-1.2],[dx0,y1+3.6,dz+1.2],[.7,.7,0],undefined,slate);
   tri(Gp,[dx1+.2,y1+2.6,dz-1.2],[dx1+.2,y1+2.6,dz+1.2],[dx1+.2,y1+3.4,dz],trim);}
  // the chimney: tall brick, on the south gable end, above the ridge
  boxP(Gp,xm-1,0,m.z0-1.3,xm+1,y1+rh+1.6,m.z0+.2,brick);boxP(Gp,xm-1.15,y1+rh+1.4,m.z0-1.45,xm+1.15,y1+rh+1.8,m.z0+.35,gray(80));
  // the portico: four white columns, a pediment, the steps, the front door
  {const px0=m.x1,px1=m.x1+2.8,pz0=H.door.z-2.6,pz1=H.door.z+2.6;for(let k=0;k<4;k++){const zz=pz0+.3+k*(pz1-pz0-.6)/3;cyl(Gp,px1-.4,.9,zz,.22,.2,5.6,10,trim);}
   boxP(Gp,px0,6.5,pz0-.2,px1,7,pz1+.2,trim);tri(Gp,[px1,7,pz0-.2],[px1,7,pz1+.2],[px1,8.4,(pz0+pz1)/2],trim);quad(Gp,[px0,7,pz1+.2],[px1,7,pz1+.2],[px1,8.4,(pz0+pz1)/2],[px0,8.6,(pz0+pz1)/2],[0,.7,.7],undefined,slate);quad(Gp,[px1,7,pz0-.2],[px0,7,pz0-.2],[px0,8.6,(pz0+pz1)/2],[px1,8.4,(pz0+pz1)/2],[0,.7,-.7],undefined,slate);
   for(let k=0;k<3;k++)boxP(Gp,px0,0,pz0+.4,px1+.6+(2-k)*.5,.3*(k+1),pz1-.4,[226,222,214,255]);boxP(Gp,px0,.9,pz0,px1,1,pz1,trim);
   boxP(Gp,m.x1-.02,1,H.door.z-.65,m.x1+.06,3.4,H.door.z+.65,[30,50,40,255]);boxP(Gp,m.x1-.04,3.4,H.door.z-.9,m.x1+.08,4.1,H.door.z+.9,trim);}
  // the wing: white trim + two windows on its front (its hip roof: dressSites); the back ell's porch steps
  for(const zz of [H.wing.z0+2.4,H.wing.z1-2.4])boxP(Gp,H.wing.x1-.02,1,zz-.8,H.wing.x1+.06,2.8,zz+.8,[40,52,64,255]);
  boxP(Gp,H.ell.x0-2,0,H.ell.z0+2,H.ell.x0,.5,H.ell.z0+5,gray(200));
  // the big spreading tree out front, shrubs along the house, the woods behind (west and north)
  {const tx=4462,tz=-251;cyl(Gp,tx,0,tz,.7,.5,5,8,[86,66,50,255]);for(const [ox,oz,r,hh] of [[0,0,6.5,8.5],[3,2,4.5,7.6],[-3,-2,4.8,7.8],[1,-4,4,9.6],[-2,4,4.2,9]])blob(Gp,tx+ox,hh,tz+oz,r,[60,110,50,255],.75);}
  for(let zz=m.z0+.6;zz<m.z1;zz+=1.6)if(Math.abs(zz-H.door.z)>3)blob(Gp,m.x1+1.2,.6,zz,.75,[50,100,50,255],.8);
  for(let i=0;i<70;i++){const xx=R(H.x0-40,m.x0-6),zz=R(H.z0-40,H.z1);if(Math.abs(xx-(H.shed.x0+3.5))<8&&Math.abs(zz-(H.shed.z0+3.5))<8)continue;const ht=8+rnd()*6,g=[46+rnd()*26|0,90+rnd()*36|0,38+rnd()*16|0,255];cyl(Gp,xx,0,zz,.32,.22,ht,5,[78,62,48,255],{cap:false});blob(Gp,xx,ht+.6,zz,2.6+rnd()*1.4,g,1.2);}
  for(let i=0;i<40;i++){const xx=R(m.x0-10,H.x1),zz=R(H.z0-40,H.z0+2);const ht=8+rnd()*6,g=[46+rnd()*26|0,90+rnd()*36|0,38+rnd()*16|0,255];cyl(Gp,xx,0,zz,.32,.22,ht,5,[78,62,48,255],{cap:false});blob(Gp,xx,ht+.6,zz,2.6+rnd()*1.4,g,1.2);}}
}
Object.assign(exports,{dress});
