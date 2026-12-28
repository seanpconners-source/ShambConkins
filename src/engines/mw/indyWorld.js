"use strict";
// City game: what the road north and Indianapolis look like (the map is mw/indy.js). Called by world.js buildWorld for
// the 'n' zone with its helpers (ctx), so it stays out of the Cincinnati code. Every big surface is a texture in TEX here
// (a GPT picture in assets/city/<slot> replaces it, slots in src/data/cityTextures.js).
const IND=require("src/engines/mw/indy.js");

// ---------------------------------------------------------------- textures (merged into world.js TEX)
function cv(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function speck(g,w,h,n,a,sz=2){for(let i=0;i<n;i++){const v=(Math.random()-.5)*a;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,sz,sz);}}
function win(g,x,y,w,h,frame='#f2f1ec',glass='#29323b'){g.fillStyle=frame;g.fillRect(x-5,y-5,w+10,h+10);g.fillStyle=glass;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,w*.45,h);g.fillStyle=frame;g.fillRect(x,y+h/2-3,w,6);}
function siding(g,w,h,col){g.fillStyle=col;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y+7,w,2);g.fillStyle='rgba(255,255,255,.09)';g.fillRect(0,y,w,1);}speck(g,w,h,(w*h/90)|0,.04);}
function brickFill(g,w,h,col,y0=0){g.fillStyle=col;g.fillRect(0,y0,w,h);for(let y=0;y<h;y+=8)for(let x=((y/8)%2)*11;x<w;x+=22){const v=(Math.random()-.5)*.18;g.fillStyle=v>0?`rgba(255,220,200,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(x,y0+y,21,7);}
 g.fillStyle='rgba(220,210,200,.35)';for(let y=7;y<h;y+=8)g.fillRect(0,y0+y,w,1);}
// a siding bay over a brick ground floor: n windows per floor upstairs, ground floor windows only if `low`
function sidingBay(w,h,n,col,low){const [c,g]=cv(w,h),fl=h/3;siding(g,w,fl*2,col);brickFill(g,w,fl,'#8e3b2c',fl*2);g.fillStyle='#efeae0';g.fillRect(0,fl*2-6,w,10);g.fillRect(0,0,w,10);
 const ww=Math.min(120,w/n*.46);for(let k=0;k<(low?3:2);k++)for(let i=0;i<n;i++){const x=w/n*(i+.5)-ww/2,y=k*fl+fl*.2;if(k===2){g.fillStyle='#ddd6c4';g.fillRect(x-6,y-10,ww+12,10);}win(g,x,y,ww,fl*.52);}return c;}
const TEX={
 // Home: blue-gray lap siding, white-trimmed double-hung windows (one copy = 7 m x 6.6 m = two floors)
 bluesiding(){const [c,g]=cv(512,484);g.fillStyle='#7d8b99';g.fillRect(0,0,512,484);for(let y=0;y<484;y+=11){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y+9,512,2);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(0,y,512,1);}
  speck(g,512,484,2500,.05);for(const x of [70,330])for(const y of [60,300])win(g,x,y,110,120);g.fillStyle='#f2f1ec';g.fillRect(0,0,512,8);return c;},
 // Unlimited Savory Systems: white ribbed metal panels, the blue stripe, white split-face block under it (9.5 m tall)
 ussmetal(){const [c,g]=cv(512,608);g.fillStyle='#eceeee';g.fillRect(0,0,512,430);for(let x=0;x<512;x+=16){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(x+11,0,5,430);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+9,0,2,430);}
  g.fillStyle='#2f5fb0';g.fillRect(0,428,512,18);g.fillStyle='#dcdedc';g.fillRect(0,446,512,162);for(let y=446;y<608;y+=13)for(let x=(y/13%2)*18;x<512;x+=36){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x,y,35,1.5);g.fillRect(x,y,1.5,13);}
  speck(g,512,162,6000,.12,2);g.fillStyle='#555';g.fillRect(250,150,26,16);return c;},
 // the other warehouses: tan tilt-up concrete panels with a darker band
 warehouse(){const [c,g]=cv(512,470);g.fillStyle='#cdbb98';g.fillRect(0,0,512,470);speck(g,512,470,7000,.07);for(let x=0;x<512;x+=128){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,0,3,470);}
  g.fillStyle='#a8916c';g.fillRect(0,40,512,18);g.fillStyle='#8a7656';g.fillRect(0,0,512,10);return c;},
 glassBlue(){const [c,g]=cv(512);const gr=g.createLinearGradient(0,0,512,512);gr.addColorStop(0,'#3b78b4');gr.addColorStop(.5,'#1f4f86');gr.addColorStop(1,'#5aa0d8');g.fillStyle=gr;g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=32){g.fillStyle='rgba(200,225,245,.55)';g.fillRect(0,y,512,3);}for(let x=0;x<512;x+=64){g.fillStyle='rgba(200,225,245,.35)';g.fillRect(x,0,2,512);}return c;},
 // farm country seen from the road: corn rows (summer green), soybeans, a mown verge
 corn(){const [c,g]=cv(512);g.fillStyle='#5b6e2c';g.fillRect(0,0,512,512);for(let x=0;x<512;x+=16){g.fillStyle='#3f5a1e';g.fillRect(x,0,7,512);g.fillStyle='rgba(180,200,90,.25)';g.fillRect(x+8,0,2,512);}speck(g,512,512,12000,.16,3);return c;},
 beans(){const [c,g]=cv(512);g.fillStyle='#6e8a3a';g.fillRect(0,0,512,512);for(let x=0;x<512;x+=12){g.fillStyle='#55702a';g.fillRect(x,0,5,512);}speck(g,512,512,10000,.14,3);return c;},
 // Solana at the Crossings (Street View): red-brick bays, sage-gray lap siding bays over a brick ground floor, white trim,
 // one floor = 3.27 m (three floors to the flat roof)
 solbrick(){const [c,g]=cv(256,597);brickFill(g,256,597,'#8e3b2c');const fl=597/3;
  g.fillStyle='#2a2420';g.fillRect(64,fl*2+18,128,fl-18);g.fillStyle='#e8e2d2';g.fillRect(56,fl*2+10,144,10);g.fillRect(56,fl*2+10,8,fl-10);g.fillRect(192,fl*2+10,8,fl-10);// the recessed entry
  for(let k=0;k<2;k++){const y=k*fl+44;g.fillStyle='#ddd6c4';g.fillRect(70,y-12,116,12);g.fillRect(74,y+fl*.56,108,8);win(g,82,y,92,fl*.56-4);}
  g.fillStyle='#efeae0';g.fillRect(0,0,256,10);return c;},
 solsiding(){return sidingBay(512,678,2,'#8f9a8c',true);},
 solsidingG(){return sidingBay(256,627,1,'#8f9a8c',false);},
 // Lake Clearwater (Street View): red-brick ground floor (tuck-under garages) + brick corner towers, gray lap siding on the
 // two floors above, white trim; 9.3 m to the eaves
 lcsiding(){const [c,g]=cv(512,476);const fl=476/3;siding(g,512,fl*2,'#8a8f93');
  brickFill(g,512,fl,'#904232',fl*2);g.fillStyle='#f1efe8';g.fillRect(0,fl*2-6,512,10);g.fillRect(0,0,512,8);
  for(let k=0;k<2;k++)for(const x of [52,214,376])win(g,x,k*fl+28,84,fl*.6);return c;},
 lcbrick(){const [c,g]=cv(256,595);brickFill(g,256,595,'#8a3e30');const fl=595/3;for(let k=0;k<2;k++){const y=k*fl+40;g.fillStyle='#e9e4d8';g.fillRect(72,y-10,112,10);g.fillRect(76,y+fl*.6,104,8);win(g,84,y,88,fl*.6-4);}
  g.fillStyle='#f1efe8';g.fillRect(0,0,256,8);return c;},
 lcgarage(){const [c,g]=cv(512,77);siding(g,512,77,'#8a8f93');g.fillStyle='#f1efe8';g.fillRect(0,0,512,4);return c;},
 gravel(){const [c,g]=cv(256);g.fillStyle='#c9c4ba';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=['#e8e4dc','#a8a298','#8e887e','#f4f1ea'][i%4];g.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*3,2+Math.random()*3);}return c;},
};
const FACADE={solbrick:[4.2,9.8],solsiding:[7.4,9.8],solsidingG:[4,9.8],lcsiding:[10,9.3],lcbrick:[4,9.3],lcgarage:[20,3],bluesiding:[7,6.6],ussmetal:[8,9.5],warehouse:[12,11],glassBlue:[7,8],corn:[8,8],beans:[8,8],gravel:[4,4]};
// sign labels (text atlas in world.js): [key, text, background, ink]
const LABELS=[['lm:uss','unlimited SAVORY SYSTEMS','#141a16','#e9dfc4'],['lm:indy','INDIANAPOLIS','#1c3e7a','#ffffff'],['lm:circle','MONUMENT CIRCLE','#22302a','#e8dcb8'],
 ['lm:fieldhouse','FIELDHOUSE','#7a1f1f','#ffe9a8'],['lm:union','UNION STATION','#3a2018','#f0e0c0'],['lm:statehouse','INDIANA STATEHOUSE','#22302a','#ffffff'],['lm:citymarket','CITY MARKET','#5a1f14','#ffe9a8'],['lm:lucas','STADIUM','#1d3f7a','#ffffff'],
 ['lm:whitestown','WHITESTOWN BUSINESS PARK','#1d5a2f','#ffffff'],['lm:cincy','CINCINNATI  20','#1d6b3a','#ffffff'],['lm:home','HOME','#3a2a20','#ffd27a'],['lm:solana','SOLANA','#3a2a24','#f3ead6'],['lm:lakeclear','LAKE CLEARWATER','#22323a','#f1efe8'],
 ...IND.EXITS.map(([,t],i)=>['hw:'+i,t,'#1d6b3a','#ffffff'])];

// polygon helpers: signed area (+ = clockwise on the map, x east / z south) and ear-clipping triangulation
// distance from a point to a segment / to any of some polylines
function segD(x,z,a,b){{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}}
function nearLine(x,z,ls,r){return ls.some(l=>{for(let i=0;i+1<l.length;i++)if(segD(x,z,l[i],l[i+1])<r)return true;return false;})}
function area(P){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;}
function earcut(P){const n=P.length,idx=[...Array(n).keys()],out=[];if(area(P)<0)idx.reverse();
 const cr=(a,b,c)=>(P[b][0]-P[a][0])*(P[c][1]-P[a][1])-(P[b][1]-P[a][1])*(P[c][0]-P[a][0]);
 const inT=(p,a,b,c)=>{const d1=cr(a,b,p),d2=cr(b,c,p),d3=cr(c,a,p);return d1>=0&&d2>=0&&d3>=0;};
 let guard=0;while(idx.length>3&&guard++<n*n){let cut=false;for(let i=0;i<idx.length;i++){const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length];
  if(cr(a,b,c)<=0)continue;if(idx.some(q=>q!==a&&q!==b&&q!==c&&inT(q,a,b,c)))continue;out.push([a,b,c]);idx.splice(i,1);cut=true;break;}if(!cut)break;}
 if(idx.length===3)out.push(idx.slice());return out;}
// ---------------------------------------------------------------- the dressing
function dress(x){const {snapG,rotG,bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,addBoard,tree,rnd,city,CURB,ads,T={}}=x,gray=v=>[v,v,v,255],W=[255,255,255,255];
 const ga=bk('asphalt'),gG=bk('grass');
 // ---- ground: grass everywhere north of Cincinnati's outskirts, asphalt under downtown Indy and every road out here
 grassAround(-6300,600,-4430,-1000);/* (to the box's edge: mw/country.js grows the fields beyond) */flat(gG,-6300,-1000,-1500,1600,-.03,10,gray(225));
 flat(ga,IND.IX0-22,IND.IZ0-22,IND.IX1+22,-1680,0,8);
 const inDT=(x,z)=>x>IND.IX0-22&&x<IND.IX1+22&&z>IND.IZ0-22&&z<-1680;
 for(const s of city.segs){const a=city.nodes[s.a],b=city.nodes[s.b];if(s.dir==='d'||inDT((a.x+b.x)/2,(a.z+b.z)/2))continue;const hw=s.hwy?9:6.5;/* curves: world.js draws them */
  if(s.dir==='ns')flat(ga,a.x-hw,Math.min(a.z,b.z)-hw,a.x+hw,Math.max(a.z,b.z)+hw,0,8);else flat(ga,Math.min(a.x,b.x)-hw,a.z-hw,Math.max(a.x,b.x)+hw,a.z+hw,0,8);
  if(s.hwy)hwyDress(s,a,b);}
 // lots of the suburban / park cells are lawn, not pavement
 for(const c of city.cells)if(c.town==='river'||c.town==='burbs'||c.town==='park')flat(gG,c.lot.x0,c.lot.z0,c.lot.x1,c.lot.z1,CURB+.006,10);
 // the White River behind the homes (and its wooded far bank)
 // rivers and lakes (polygons in indy.js WATER): the water a little below the banks, a muddy bank wall round the edge,
 // trees along the banks; the bridges are drawn over them
 for(const w of IND.WATER){const P=w.pts,y=w.y??-1.2;for(const [a,b,c] of earcut(P))quad(bk('water'),[P[a][0],y,P[a][1]],[P[b][0],y,P[b][1]],[P[c][0],y,P[c][1]],[P[c][0],y,P[c][1]],[0,1,0],[[P[a][0]/30,P[a][1]/30],[P[b][0]/30,P[b][1]/30],[P[c][0]/30,P[c][1]/30],[P[c][0]/30,P[c][1]/30]]);
  const ccw=area(P)>0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,n=ccw?[dz/l,0,-dx/l]:[-dz/l,0,dx/l];
   quad(bk('dirt')||bk('walk'),[p[0],0,p[1]],[q[0],0,q[1]],[q[0],y-.4,q[1]],[p[0],y-.4,p[1]],n.map(v=>-v),[[0,0],[l/4,0],[l/4,1],[0,1]],[120,104,84,255]);
   if(!w.bare)for(let t=0;t<l;t+=7+rnd()*8){const k=t/l,o=3+rnd()*9;const bx=p[0]+dx*k-n[0]*o,bz=p[1]+dz*k-n[2]*o;if(!IND.inWater(bx,bz)&&!IND.onRoad(bx,bz,8))tree(bx,bz,0);}}}
 for(const br of IND.BRIDGES){const {x0,x1,z0,z1}=br,alongX=x1-x0>z1-z0;flat(ga,x0,z0,x1,z1,.01,8);
  if(alongX){boxP(Gp,x0,-2.2,z0,x1,0,z1,gray(170));for(const z of [z0,z1-.4])boxP(Gp,x0,0,z,x1,1.1,z+.4,gray(196));}
  else{boxP(Gp,x0,-2.2,z0,x1,0,z1,gray(170));for(const x of [x0,x1-.4])boxP(Gp,x,0,z0,x+.4,1.1,z1,gray(196));}}

 // grass in bands with the rivers and lakes cut out exactly (trapezoids along their banks)
 function grassAround(X0,X1,Z0,Z1){const WB=IND.WATER.map(w=>({z0:Math.min(...w.pts.map(p=>p[1])),z1:Math.max(...w.pts.map(p=>p[1]))}));const y=-.03,col=gray(225);
  const ivs=z=>{const out=[];IND.WATER.forEach((w,i)=>{if(z<WB[i].z0||z>WB[i].z1)return;out.push(...IND.scan(w.pts,z));});return out.sort((a,b)=>a[0]-b[0]);};
  const tq=(xa0,xb0,xa1,xb1,za,zb)=>{if(xb0-xa0<.01&&xb1-xa1<.01)return;quad(gG,[xa1,y,zb],[xb1,y,zb],[xb0,y,za],[xa0,y,za],[0,1,0],[[xa1/10,zb/10],[xb1/10,zb/10],[xb0/10,za/10],[xa0/10,za/10]],col);};
  let z=Z0;while(z<Z1){const wet=WB.some(b=>b.z1>z&&b.z0<z+40);const st=wet?2:Math.min(40,Z1-z),zb=Math.min(Z1,z+st);
   if(!wet){flat(gG,X0,z,X1,zb,y,10,col);z=zb;continue;}
   const A=ivs(z+.001),Bv=ivs(zb-.001);
   if(A.length===Bv.length){let pa=X0,pb=X0;for(let i=0;i<A.length;i++){tq(pa,A[i][0],pb,Bv[i][0],z,zb);pa=A[i][1];pb=Bv[i][1];}tq(pa,X1,pb,X1,z,zb);}
   else{const M=[...A,...Bv].sort((a,b)=>a[0]-b[0]);let px=X0;for(const [a,b] of M){if(a>px)flat(gG,px,z,a,zb,y,10,col);px=Math.max(px,b);}if(px<X1)flat(gG,px,z,X1,zb,y,10,col);}
   z=zb;}
  // a mud bed under the water so any sliver between the grass and the bank shows a bank, not a hole
  for(const w of IND.WATER){const x0=Math.min(...w.pts.map(p=>p[0]))-4,x1=Math.max(...w.pts.map(p=>p[0]))+4,z0=Math.min(...w.pts.map(p=>p[1]))-4,z1=Math.max(...w.pts.map(p=>p[1]))+4;flat(bk('dirt'),x0,z0,x1,z1,(w.y??-1.2)-.5,6,[110,92,70,255]);}}
 // ---- I-74: shoulders, lane lines, rumble strips, the median barrier, fences, fields, farms, exits, overpasses, billboards
 function hwyDress(s,a,b){const Y=.025,mk=(x0,z0,x1,z1,c)=>quad(Gp,[x0,Y,z1],[x1,Y,z1],[x1,Y,z0],[x0,Y,z0],[0,1,0],undefined,c),white=[236,236,230,255],yel=[230,190,40,255];
  if(s.dir==='ns'){const z0=Math.min(a.z,b.z)+8,z1=Math.max(a.z,b.z)-8,x=a.x;boxP(Gp,x-.25,0,z0,x+.25,.8,z1,gray(185));// concrete median barrier
   for(const sx of [-1,1]){mk(x+sx*.5-.08,z0,x+sx*.5+.08,z1,yel);mk(x+sx*6-.08,z0,x+sx*6+.08,z1,white);for(let z=z0;z<z1;z+=12)mk(x+sx*3-.07,z,x+sx*3+.07,z+3,white);}}
  else{const x0=Math.min(a.x,b.x)+8,x1=Math.max(a.x,b.x)-8,z=a.z;boxP(Gp,x0,0,z-.25,x1,.8,z+.25,gray(185));
   for(const sz of [-1,1]){mk(x0,z+sz*.5-.08,x1,z+sz*.5+.08,yel);mk(x0,z+sz*6-.08,x1,z+sz*6+.08,white);for(let xx=x0;xx<x1;xx+=12)mk(xx,z+sz*3-.07,xx+3,z+sz*3+.07,white);}}}
 // the rural stretch of I-74 (indy.js I74: a polyline from Cincinnati's outskirts to Indy's), dressed along its length:
 // p = a point at distance s, its direction (tx,tz) and its right (nx,nz); 'side' sx = +1 right of the way to Indy, -1 left
 const PT=IND.I74,S0=650,S1=PT.len-220,off=(p,o)=>[p.x+p.nx*o,p.z+p.nz*o];
 // a flat quad on the ground from four corners (any order round it), wound like flat()
 const flatQ=(g,Q,y,sc,col)=>{let A=0;for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];A+=a[0]*b[1]-b[0]*a[1];}if(A>0)Q=[...Q].reverse();
  quad(g,[Q[0][0],y,Q[0][1]],[Q[1][0],y,Q[1][1]],[Q[2][0],y,Q[2][1]],[Q[3][0],y,Q[3][1]],[0,1,0],Q.map(q=>[q[0]/sc,q[1]/sc]),col||W);};
 // a thin wire between two points at height y (seen from both sides)
 const wire=(a,b,y)=>{quad(Gp,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+.03,b[1]],[a[0],y+.03,a[1]],[0,0,1],undefined,gray(150));quad(Gp,[b[0],y,b[1]],[a[0],y,a[1]],[a[0],y+.03,a[1]],[b[0],y+.03,b[1]],[0,0,-1],undefined,gray(150));};
 // SOUTH-EAST INDIANA'S HILLS (owner, Dec 25: "accurate topography... over the entire map"): rolling farm hills either side
 // from the Ohio line past Batesville and Greensburg (the Dearborn and Ripley County hills), flattening into the till plain
 // before Shelbyville; Indianapolis, I-65 and Chicago are flat for real. The highway's strip stays level (interstates are
 // graded); the hills rise beyond the fence, out of reach behind the edge walls, so only the scenery follows them.
 const HA=s=>{const f=s/PT.len,M=32;return f<.3?M*Math.max(0,(f-.22)/.08):f<.55?M:f<.68?M*(1-(f-.55)/.13):0;};
 const nzz=(x,z)=>Math.sin(x/173+Math.sin(z/311)*1.7)*.5+Math.sin(z/229-x/401)*.35+Math.sin((x+z)/97)*.15;
 // the towns at the exits (Dec 25: "fill in with what is actually in this area"): Harrison (Ohio side of the line),
 // Batesville, Greensburg, Shelbyville; each = [s0,s1,side,o0,o1] along the road, and the exit's own services strip
 // (gas, fast food, a motel) on the other side. The fields and the hills stand back from them.
 const TOWNS=[[.30,.355,-1,110,520,'Harrison'],[.505,.56,1,110,480,'Batesville'],[.615,.67,-1,110,560,'Greensburg'],[.745,.80,1,110,600,'Shelbyville'],[.86,.955,-1,110,640,'Indianapolis'],[.86,.955,1,110,640,'Indianapolis']].map(([a,b,sd,o0,o1,nm])=>({s0:a*PT.len,s1:b*PT.len,sd,o0,o1,nm}));
 const SERV=IND.EXITS.slice(1).map(([es],i)=>({s0:es-90,s1:es+120,sd:i%2?-1:1,o0:95,o1:240}));
 const inBox=(s,o,B)=>s>B.s0&&s<B.s1&&o*B.sd>B.o0&&o*B.sd<B.o1;
 const townK=(s,o)=>{let k=1;for(const B of [...TOWNS,...SERV]){if(o*B.sd<=0)continue;const ds=Math.max(B.s0-s,0,s-B.s1),dd=Math.max(B.o0-o*B.sd,0,o*B.sd-B.o1),d=Math.hypot(ds,dd);k=Math.min(k,Math.min(1,d/120));}return k;};
 // Perfect North (mw/skiHill.js + mw/ski.js) and its road: the farm hills step back from both
 const SK=require("src/engines/mw/skiHill.js"),PNR=IND.PATHS[1],pnD=(x,z)=>{const b=SK.BOX,dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1),r=PNR&&PNR.near(x,z);return Math.min(Math.hypot(dx,dz),r?r.d:1e9);};
 const pnK=(x,z)=>{const d=pnD(x,z);return d>160?1:Math.max(0,(d-30)/130);};
 const hillAt=(s,o,x,z)=>{const a=HA(s)*townK(s,o)*pnK(x,z);if(a<=0)return 0;const r=Math.max(0,Math.min(1,(Math.abs(o)-110)/220));return a*r*r*(3-2*r)*(.55+.45*nzz(x,z));};
 const lift=(m0,h)=>{if(!h)return;const m1=snapG();for(const [g,n1] of m1){const n0=m0.get(g)??0;for(let i=n0;i<n1;i+=3)g.P.a[i+1]+=h;}};
 {const HS0=Math.max(S0,PT.len*.22),HS1=PT.len*.68,DS=25,DO=40;
  for(const sx of [-1,1])for(let s=HS0;s<HS1;s+=DS)for(let o=100;o<900;o+=DO){
   const pa=PT.at(s),pb=PT.at(Math.min(HS1,s+DS)),sb=Math.min(HS1,s+DS),C=[[pa,s,o],[pa,s,o+DO],[pb,sb,o+DO],[pb,sb,o]].map(([p,ss,oo])=>{const q=off(p,oo*sx);return [q[0],hillAt(ss,oo,q[0],q[1]),q[1]];});
   let A=0;for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];A+=a[0]*b[2]-b[0]*a[2];}const Q=A>0?[...C].reverse():C;
   const ux=Q[2][0]-Q[0][0],uy=Q[2][1]-Q[0][1],uz=Q[2][2]-Q[0][2],vx=Q[3][0]-Q[1][0],vy=Q[3][1]-Q[1][1],vz=Q[3][2]-Q[1][2];let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];if(n[1]<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1;n=n.map(v=>v/l);
   const fld=((Math.floor(s/310)*7+Math.floor(o/430)*3+(sx>0?1:0))%5+5)%5,k=fld===4?'grass':fld%2?'beans':'corn';if(TOWNS.concat(SERV).some(B=>inBox(s+DS/2,(o+DO/2)*sx,B)))continue;/* the town's own ground */{const cx=(Q[0][0]+Q[2][0])/2,cz=(Q[0][2]+Q[2][2])/2;if(pnD(cx,cz)<22)continue;}
   quad(bk(k),Q[0],Q[1],Q[2],Q[3],n,Q.map(q=>[q[0]/8,q[2]/8]));
   // woods on the steeper slopes and in the hollows
   if(n[1]<.96&&rnd()<.65){const t=[(Q[0][0]+Q[2][0])/2,(Q[0][2]+Q[2][2])/2];tree(t[0]+rnd()*10-5,t[1]+rnd()*10-5,(Q[0][1]+Q[2][1])/2-.3);}}}
 for(const sx of [-1,1]){
  // the fence along the corridor's edge, 90 m out: posts every 4 m, two wires
  let last=null;for(let s=S0;s<S1;s+=4){const f=off(PT.at(s),90*sx);if(pnD(f[0],f[1])<9){last=null;continue;}boxP(Gp,f[0]-.06,0,f[1]-.06,f[0]+.06,1.3,f[1]+.06,[110,90,70,255]);if(last&&((s-S0)%20===0)){wire(last,f,.6);wire(last,f,1.1);}if((s-S0)%20===0)last=f;}
  // fields beyond it: corn and soybeans in strips along the road, a tree line between fields
  let s=S0;while(s<S1){const len=180+rnd()*260,k=rnd()<.6?'corn':'beans',e=Math.min(S1,s+len-6),a=PT.at(s),b=PT.at(e);
   if(!(HA(s)>0||HA(e)>0)&&!TOWNS.concat(SERV).some(B=>B.sd===sx&&e>B.s0-20&&s<B.s1+20))flatQ(bk(k),[off(a,91*sx),off(a,700*sx),off(b,700*sx),off(b,91*sx)],.015,8);
   if(rnd()<.7)for(let d=0;d<600;d+=14+rnd()*10){const t=off(PT.at(e+3),(100+d)*sx);tree(t[0],t[1],hillAt(e+3,100+d,t[0],t[1]));}
   s+=len;}
  // a few lone trees in the verge
  for(let s=S0;s<S1;s+=60+rnd()*140)if(rnd()<.4){const t=off(PT.at(s),(30+rnd()*50)*sx);if(pnD(t[0],t[1])>10)tree(t[0],t[1],0);}}
 // farmsteads: white house, red barn with a gambrel roof, silos, a grain bin (off the road on alternate sides)
 for(let s=S0+150,i=0;s<S1-150;s+=420+rnd()*260,i++){const sx=i%2?1:-1,o=140+rnd()*160;if(TOWNS.concat(SERV).some(B=>B.sd===sx&&s>B.s0-80&&s<B.s1+80))continue;const f=off(PT.at(s),sx*o),m0=snapG();if(pnD(f[0],f[1])<70)continue;farm(f[0],f[1],sx);lift(m0,hillAt(s,o,f[0],f[1]));}
 // the towns and the exit services (mw/fill.js), only on ground the town owns
 if(x.fill){const F=x.fill;const side=(px,pz)=>{let bd=1e18,bs=0;for(let i=0;i<PT.pts.length;i+=3){const q=PT.pts[i],d=(q[0]-px)**2+(q[1]-pz)**2;if(d<bd){bd=d;bs=PT.cum[i];}}if(bd>900*900)return null;const p=PT.at(bs);return {s:bs,o:((px-p.x)*p.nx+(pz-p.z)*p.nz)};};
  const box=B=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const ss of [B.s0,(B.s0+B.s1)/2,B.s1])for(const oo of [B.o0,B.o1]){const q=off(PT.at(ss),oo*B.sd);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);}return {x0,z0,x1,z1};};
  for(const B of TOWNS){const R=box(B);F.town(R,'suburb',(a0,b0,a1,b1)=>{for(const [px,pz] of [[a0,b0],[a1,b0],[a0,b1],[a1,b1]]){const q=side(px,pz);if(!q||!inBox(q.s,q.o,{...B,o0:B.o0+20}))return true;}return false;});
   // the old town square: a courthouse on the main street (Greensburg's has the famous tree growing out of its tower)
   const c=off(PT.at((B.s0+B.s1)/2),B.sd*(B.o0+B.o1)/2);walls(bk('brickTan'),c[0]-14,c[1]-14,c[0]+14,c[1]+14,0,14,8,7.2,W,{top:true,topG:Gp});walls(bk('stone'),c[0]-4,c[1]-4,c[0]+4,c[1]+4,14,26,8,8,W);blob(Gp,c[0],30,c[1],B.nm==='Greensburg'?4.2:2.4,B.nm==='Greensburg'?[70,120,50,255]:[90,96,100,255],1);}
  SERV.forEach((B,i)=>{const p=PT.at((B.s0+B.s1)/2),g=off(p,B.sd*150);F.gas(g[0],g[1],['fl:speedway','fl:marathon','fl:shell','fl:pilot'][i%4]);
   const q=off(PT.at(B.s0+40),B.sd*200);walls(bk('shop'),q[0]-9,q[1]-7,q[0]+9,q[1]+7,0,4.6,4.6,4.6,W,{top:true,topG:Gp});sign(Gs,['fl:wendys','fl:waffle','fl:steaknshake','fl:cracker'][i%4],[q[0],4.75,q[1]-7.1],0,0,10,1.1,[0,0,-1]);
   const m=off(PT.at(B.s1-30),B.sd*190);walls(bk('house'),m[0]-20,m[1]-6,m[0]+20,m[1]+6,0,6.2,8,7,W,{top:true,topG:Gp});sign(Gs,'fl:motel',[m[0],6.3,m[1]-6.1],0,0,12,1.2,[0,0,-1]);flat(ga,m[0]-22,m[1]-20,m[0]+22,m[1]-7,.02,8);});}
 // round Indianapolis (Dec 25): the south side's neighbourhoods below downtown (Fountain Square, Garfield Park, Beech Grove),
 // Whitestown's distribution warehouses west of I-65 and Zionsville's subdivisions north of Whitestown
 if(x.fill){const F=x.fill,keep=x.keep;flat(gG,-5300,-1460,-3000,-1000,-.032,10,gray(222));F.town({x0:-5300,z0:-1460,x1:-3000,z1:-1220},'urban',keep);F.town({x0:-5300,z0:-1220,x1:-3000,z1:-1000},'suburb',keep);
  F.yard({x0:-6900,z0:-3000,x1:-6260,z1:-2460},keep);F.town({x0:-6050,z0:-3560,x1:-5550,z1:-3060},'suburb',keep);}
 // overpasses: a county road bridge across the highway (deck, rails, piers outside the shoulders), square to the road
 for(const s of IND.OVERPASSES){const p=PT.at(s),yaw=Math.atan2(-p.nz,p.nx);// local x = across the highway
  obox(Gp,p.x,6.45,p.z,160,.45,5,yaw,gray(175));for(const sz of [-1,1]){const q=[p.x+p.tx*4.8*sz,p.z+p.tz*4.8*sz];obox(Gp,q[0],7.4,q[1],160,.5,.2,yaw,gray(195));}
  for(const o of [-12,12,-40,40])for(const sz of [-3,3]){const q=off(p,o);cyl(Gp,q[0]+p.tx*sz,0,q[1]+p.tz*sz,.7,.7,6,8,gray(165));}obox(Gp,p.x,5.45,p.z,160,.55,4,yaw,gray(150));
  {const a=off(p,-160),b=off(p,160),A=[a[0]-p.tx*5,a[1]-p.tz*5],B=[b[0]-p.tx*5,b[1]-p.tz*5],C=[b[0]+p.tx*5,b[1]+p.tz*5],D=[a[0]+p.tx*5,a[1]+p.tz*5];flatQ(ga,[A,B,C,D],6.92,8);}}
 // green highway signs on the right for drivers heading to Indy (facing them), one for the drive back
 const gsign=(s,key,side,w,h,y0)=>{const p=PT.at(s),dir=side>0?1:-1,q=off(p,13*side),n=[-p.tx*dir,0,-p.tz*dir],yaw=Math.atan2(-p.nz,p.nx);
  for(const o of [-w/2+.6,w/2-.6]){const c=[q[0]+p.nx*o,q[1]+p.nz*o];cyl(Gp,c[0],0,c[1],.12,.12,y0+h-.3,6,gray(150));}
  obox(Gp,q[0]+p.tx*.05*dir,y0+h/2,q[1]+p.tz*.05*dir,w/2+.4,h/2+.15,.05,yaw,[30,100,58,255]);sign(Gs,key,[q[0]-p.tx*.02*dir,y0+.15,q[1]-p.tz*.02*dir],0,0,w,h-.3,n);};
 IND.EXITS.forEach(([s],i)=>gsign(s,'hw:'+i,1,7.6,2.8,3.6));
 gsign(PT.len*.9,'lm:cincy',-1,6.6,2.1,3.8);
 // billboards in the fields, facing the drivers heading to Indy
 for(let i=0;i<8&&ads.length;i++){const p=PT.at(S0+250+i*(S1-S0-500)/8),side=i%2?1:-1,b=off(p,60*side);for(const o of [-3,3]){const c=[b[0]+p.nx*o,b[1]+p.nz*o];cyl(Gp,c[0],0,c[1],.25,.25,8,6,gray(90));}addBoard([b[0],8,b[1]],[-p.tx,0,-p.tz],12,6.75,ads[(i*3)%ads.length]);}
 // a water tower by Greensburg
 {const p=PT.at(IND.EXITS[2][0]+120),[wx,wz]=off(p,-150),m0=snapG();for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3]])cyl(Gp,wx+dx,0,wz+dz,.3,.3,22,6,gray(170));cyl(Gp,wx,22,wz,6,6,6,16,gray(214));blob(Gp,wx,28,wz,6,gray(214),.6);
  const n=[-p.tx,0,-p.tz];sign(Gs,'hw:2',[wx+n[0]*6.05,24.5,wz+n[2]*6.05],0,0,9,1.6,n);lift(m0,hillAt(IND.EXITS[2][0]+120,150,wx,wz));}
 function farm(fx,z,sx){const house=[238,236,228,255],red=[150,32,28,255],roof=[60,58,56,255];
  walls(bk('house'),fx-5,z-4,fx+5,z+4,0,6,8,7,W,{});gable(fx-5.4,z-4.4,fx+5.4,z+4.4,6,3,roof,true);
  const bx=fx+sx*30;boxP(Gp,bx-9,0,z-6,bx+9,6,z+6,red);gambrel(bx-9.4,z-6.4,bx+9.4,z+6.4,6,red,roof);boxP(Gp,bx-2,0,z+6,bx+2,4,z+6.1,[236,232,220,255]);
  for(const k of [0,1]){const sxp=bx+sx*(14+k*7);cyl(Gp,sxp,0,z-2,2.6,2.6,16+k*3,12,gray(200));blob(Gp,sxp,16+k*3,z-2,2.6,[120,124,128,255],.5);}
  cyl(Gp,bx-sx*16,0,z+10,4,4,6,14,gray(190));tri(Gp,[bx-sx*16-4,6,z+10],[bx-sx*16,8.5,z+10],[bx-sx*16+4,6,z+10],gray(170));
  for(let i=0;i<6;i++)tree(fx+(rnd()-.5)*40,z+12+rnd()*16,0);}
 function gable(x0,z0,x1,z1,y,h,col,alongX){if(alongX){const zm=(z0+z1)/2;quad(Gp,[x0,y,z1],[x1,y,z1],[x1,y+h,zm],[x0,y+h,zm],[0,.7,.7],undefined,col);quad(Gp,[x1,y,z0],[x0,y,z0],[x0,y+h,zm],[x1,y+h,zm],[0,.7,-.7],undefined,col);tri(Gp,[x0,y,z0],[x0,y,z1],[x0,y+h,zm],col);tri(Gp,[x1,y,z1],[x1,y,z0],[x1,y+h,zm],col);}
  else{const xm=(x0+x1)/2;quad(Gp,[x1,y,z0],[x1,y,z1],[xm,y+h,z1],[xm,y+h,z0],[.7,.7,0],undefined,col);quad(Gp,[x0,y,z1],[x0,y,z0],[xm,y+h,z0],[xm,y+h,z1],[-.7,.7,0],undefined,col);tri(Gp,[x0,y,z1],[x1,y,z1],[xm,y+h,z1],col);tri(Gp,[x1,y,z0],[x0,y,z0],[xm,y+h,z0],col);}}
 function gambrel(x0,z0,x1,z1,y,wall,roof){const zm=(z0+z1)/2,d=(z1-z0)/2;const P=[[0,0],[.28,2.6],[1,4.2]];// half profile: from the eave to the ridge
  for(const s of [-1,1]){for(let i=0;i<2;i++){const za=zm+s*d*(1-P[i][0]),zb=zm+s*d*(1-P[i+1][0]);quad(Gp,[x0,y+P[i][1],za],[x1,y+P[i][1],za],[x1,y+P[i+1][1],zb],[x0,y+P[i+1][1],zb],[0,.7,s*.7],undefined,roof);}}
  for(const xx of [x0,x1]){for(let i=0;i<2;i++)for(const s of [-1,1])tri(Gp,[xx,y+P[i][1],zm+s*d*(1-P[i][0])],[xx,y+P[i+1][1],zm+s*d*(1-P[i+1][0])],[xx,y+P[i][1],zm],wall);
   for(const s of [-1,1])tri(Gp,[xx,y+P[1][1],zm+s*d*(1-P[1][0])],[xx,y+P[2][1],zm],[xx,y+P[1][1],zm],wall);}}
 x.gable=gable;
 // ---- the "INDIANAPOLIS" welcome sign where I-74 comes into town
 {const p=PT.at(PT.len-140),q=off(p,16),yaw=Math.atan2(-p.nz,p.nx),n=[-p.tx,0,-p.tz];obox(Gp,q[0],1.6,q[1],5,1.6,.5,yaw,[120,110,100,255]);sign(Gs,'lm:indy',[q[0]+n[0]*.52,1.6,q[1]+n[2]*.52],0,0,9,1.4,n);}
 // ---- outside the playable Indy box: more city (plain boxes), houses north, warehouses round Whitestown, woods
 {const st=['brick','brickTan','concrete','stone','glass','glassBlue'];
  for(let gx=-26;gx<=8;gx++)for(let gz=-74;gz<=-47;gz++){const x0=gx*72-36+IND.SHIFT[0],z0=gz*84+IND.SHIFT[1],x1=x0+72,z1=z0+84;const cxm=(x0+x1)/2,czm=(z0+z1)/2;
   if(IND.inRegion(cxm,czm,46)||IND.inRegion(x0,z0,10)||IND.inRegion(x1,z1,10)||IND.inRegion(x0,z1,10)||IND.inRegion(x1,z0,10))continue;
   const d=Math.hypot(cxm-IND.MER,czm-IND.CIRCLE.z);if(d<900){const L={x0:x0+10.5,x1:x1-10.5,z0:z0+10.5,z1:z1-10.5},tall=d<600?(rnd()<.2?30+rnd()*50:10+rnd()*22):7+rnd()*10;const style=st[Math.floor(rnd()*st.length)];
    walls(bk(style),L.x0,L.z0,L.x1,L.z1,0,tall,...(x.FACADE[style]||[8,8]),[230+rnd()*25|0,225+rnd()*30|0,220+rnd()*35|0,255],{top:true,topG:bk('roof')});flat(bk('walk'),x0+6,z0+6,x1-6,z1-6,.15,4);flat(ga,x0,z0,x1,z1,.005,8);continue;}
   if(czm<-5100+IND.SHIFT[1]&&cxm>-2000+IND.SHIFT[0]){for(let k=0;k<3;k++)if(rnd()<.7){const hx=x0+8+rnd()*50,hz=z0+8+rnd()*60;walls(bk(rnd()<.5?'house':'bluesiding'),hx,hz,hx+11,hz+9,0,6,8,7,W,{});gable(hx-.4,hz-.4,hx+11.4,hz+9.4,6,2.6,[70,62,58,255],true);}
    for(let k=0;k<5;k++)tree(x0+rnd()*72,z0+rnd()*84,0);continue;}
   if(cxm<-1900+IND.SHIFT[0]&&rnd()<.6){walls(bk('warehouse'),x0+8,z0+10,x1-8,z1-10,0,11,12,11,W,{top:true,topG:bk('roof')});flat(ga,x0+2,z0+2,x1-2,z1-2,.005,8);continue;}
   for(let k=0;k<3;k++)tree(x0+rnd()*72,z0+rnd()*84,0);}}
 dressSites(x);}
// what stands on the landmark sites (both map zones): plazas (drives, woods, pools, signs...) and the extras of the
// buildings (roofs, porches, balconies, the plant's kit). Kentucky's Riverpointe uses it too.
function dressSites(x){const {snapG,rotG,bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,tree,rnd,city,CURB,T={}}=x,gray=v=>[v,v,v,255],W=[255,255,255,255];
 const ga=bk('asphalt'),gG=bk('grass');
 function gable(x0,z0,x1,z1,y,h,col,alongX){if(alongX){const zm=(z0+z1)/2;quad(Gp,[x0,y,z1],[x1,y,z1],[x1,y+h,zm],[x0,y+h,zm],[0,.7,.7],undefined,col);quad(Gp,[x1,y,z0],[x0,y,z0],[x0,y+h,zm],[x1,y+h,zm],[0,.7,-.7],undefined,col);tri(Gp,[x0,y,z0],[x0,y,z1],[x0,y+h,zm],col);tri(Gp,[x1,y,z1],[x1,y,z0],[x1,y+h,zm],col);}
  else{const xm=(x0+x1)/2;quad(Gp,[x1,y,z0],[x1,y,z1],[xm,y+h,z1],[xm,y+h,z0],[.7,.7,0],undefined,col);quad(Gp,[x0,y,z1],[x0,y,z0],[xm,y+h,z0],[xm,y+h,z1],[-.7,.7,0],undefined,col);tri(Gp,[x0,y,z1],[x1,y,z1],[xm,y+h,z1],col);tri(Gp,[x1,y,z0],[x0,y,z0],[xm,y+h,z0],col);}}
 function gambrel(x0,z0,x1,z1,y,wall,roof){const zm=(z0+z1)/2,d=(z1-z0)/2;const P=[[0,0],[.28,2.6],[1,4.2]];// half profile: from the eave to the ridge
  for(const s of [-1,1]){for(let i=0;i<2;i++){const za=zm+s*d*(1-P[i][0]),zb=zm+s*d*(1-P[i+1][0]);quad(Gp,[x0,y+P[i][1],za],[x1,y+P[i][1],za],[x1,y+P[i+1][1],zb],[x0,y+P[i+1][1],zb],[0,.7,s*.7],undefined,roof);}}
  for(const xx of [x0,x1]){for(let i=0;i<2;i++)for(const s of [-1,1])tri(Gp,[xx,y+P[i][1],zm+s*d*(1-P[i][0])],[xx,y+P[i+1][1],zm+s*d*(1-P[i+1][0])],[xx,y+P[i][1],zm],wall);
   for(const s of [-1,1])tri(Gp,[xx,y+P[1][1],zm+s*d*(1-P[1][0])],[xx,y+P[2][1],zm],[xx,y+P[1][1],zm],wall);}}
 // ---- Monument Circle: the ring road round it, the plaza, the Soldiers' and Sailors' Monument with its fountain pools
 for(const p of city.plazas){const s0=p.rot?snapG():null;if(p.kind==='drive')drive(p);if(p.kind==='circle')circle(p);if(p.kind==='circleDrive')circleDrive(p);if(p.kind==='ussyard')flat(ga,p.x0,p.z0,p.x1,p.z1,CURB+.012,8);if(p.kind==='pool')pool(p);if(p.kind==='woods')woods(p);if(p.kind==='ussfield')ussField(p);if(p.kind==='trailer')trailer(p);if(p.kind==='apron'||p.kind==='walkway')flat(bk('walk'),p.x0,p.z0,p.x1,p.z1,p.y??CURB+.014,4);if(p.kind==='infield')infield(p);if(p.kind==='pool2')pool2(p);if(p.kind==='sign')boxSign(p);if(s0)rotG(s0,p);}
 // a private drive / lane / parking aisle: an asphalt ribbon along a polyline (p.pts) p.w wide, round joins
 function drive(p){const y=CURB+.012+(p.lift||0),h=p.w/2,P=p.pts;for(let i=0;i+1<P.length;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*h,nz=dx/l*h;
   quad(ga,[ax-nx,y,az-nz],[bx-nx,y,bz-nz],[bx+nx,y,bz+nz],[ax+nx,y,az+nz],[0,1,0],[[(ax-nx)/8,(az-nz)/8],[(bx-nx)/8,(bz-nz)/8],[(bx+nx)/8,(bz+nz)/8],[(ax+nx)/8,(az+nz)/8]]);}
  for(const [x,z] of P)ring(ga,x,z,0,h,y-.001,W,16);
  if(p.stalls)for(const st of p.stalls)stalls(st,y);}
 // parking stalls along a line: {a:[x,z],b:[x,z],side:1|-1,d (depth)}: white stripes every 2.75 m
 function stalls(st,y){const [ax,az]=st.a,[bx,bz]=st.b,dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,nx=-uz*st.side,nz=ux*st.side,d=st.d||5.4;
  for(let t=0;t<=l;t+=2.75){const x=ax+ux*t,z=az+uz*t;quad(Gp,[x,y+.02,z],[x+ux*.12,y+.02,z+uz*.12],[x+ux*.12+nx*d,y+.02,z+uz*.12+nz*d],[x+nx*d,y+.02,z+nz*d],[0,1,0],undefined,[232,232,224,255]);}}
 function ring(g,cx,cz,r0,r1,y,col=W,n=48,s=8){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,P=(r,t)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];const p=[P(r1,a),P(r1,b),P(r0,b),P(r0,a)];quad(g,p[0],p[1],p[2],p[3],[0,1,0],p.map(q=>[q[0]/s,q[2]/s]),col);}}
 function circle(p){const y=CURB+.012,cx=p.x,cz=p.z;ring(ga,cx,cz,p.r,p.ring,y);ring(bk('plaza'),cx,cz,0,p.r,y+.01,W,48,6);
  // Market St and Meridian St run into the ring through the buildings
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=p.ring-1,b=84;if(dx)flat(ga,cx+dx*a<cx+dx*b?cx+dx*a:cx+dx*b,cz-6,cx+dx*a<cx+dx*b?cx+dx*b:cx+dx*a,cz+6,y,8);else flat(ga,cx-6,Math.min(cz+dz*a,cz+dz*b),cx+6,Math.max(cz+dz*a,cz+dz*b),y,8);}
  const st=[188,178,160,255],stD=[160,150,134,255];boxP(Gp,cx-11,y,cz-11,cx+11,y+1.2,cz+11,stD);boxP(Gp,cx-8,y+1.2,cz-8,cx+8,y+5,cz+8,st);boxP(Gp,cx-6,y+5,cz-6,cx+6,y+8,cz+6,stD);
  cyl(Gp,cx,y+8,cz,3.6,2.4,42,4,st,{cap:false});cyl(Gp,cx,y+50,cz,2.4,2.0,1.2,8,stD);cyl(Gp,cx,y+51.2,cz,.8,.5,4,8,[96,86,60,255]);blob(Gp,cx,y+56,cz,.9,[96,86,60,255]);
  for(const [dx,dz] of [[0,1],[0,-1]]){const fz=cz+dz*16;cyl(Gp,cx,y,fz,7,7,.6,20,stD);cyl(bk('water'),cx,y+.5,fz,6.4,6.4,.05,20,W);for(let i=0;i<5;i++)cyl(Gp,cx-4+i*2,y+.55,fz,.12,.05,1.6+rnd(),5,[220,235,245,255]);}
  for(const [dx,dz] of [[1,0],[-1,0]])boxP(Gp,cx+dx*13-1.5,y,cz-1.5,cx+dx*13+1.5,y+3.5,cz+1.5,[110,96,70,255]);
  sign(Gs,'lm:circle',[cx,y+1.3,cz+11.05],1,0,12,1.2,[0,0,1]);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;tree(cx+Math.cos(a)*(p.ring+4),cz+Math.sin(a)*(p.ring+4),y);}}
 // Home's circle drive: asphalt ring + the gravel island edged with rocks and railroad ties
 function circleDrive(p){const y=p.y??CURB+.02,rx=p.rx||p.r,rz=p.rz||p.r,ix=p.ix||p.ri,iz=p.iz||p.ri,n=36,E=(a,sx,sz,yy)=>[p.x+Math.cos(a)*sx,yy,p.z+Math.sin(a)*sz];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;const q=[E(a,rx,rz,y),E(b,rx,rz,y),E(b,ix,iz,y),E(a,ix,iz,y)];quad(ga,q[0],q[1],q[2],q[3],[0,1,0],q.map(v=>[v[0]/8,v[2]/8]));
   const c=[E(a,ix,iz,y+.02),E(b,ix,iz,y+.02),[p.x,y+.02,p.z],[p.x,y+.02,p.z]];quad(p.grass?gG:bk('gravel'),c[0],c[1],c[2],c[3],[0,1,0],c.map(v=>[v[0]/4,v[2]/4]));
   if(!p.grass&&i%2===0)obox(Gp,p.x+Math.cos(a)*ix,y+.15,p.z+Math.sin(a)*iz,.35,.2,.25,a,[178,172,160,255]);}}

 // a ball diamond: mown grass square, the dirt infield turned 45 deg, bases
 function infield(p){const y=p.y??CURB+.01,r=p.r;flat(gG,p.x-r,p.z-r,p.x+r,p.z+r,y,6);const d=r*.55,cx=p.x,cz=p.z+r*.3;
  quad(bk('dirt'),[cx,y+.01,cz+d],[cx+d,y+.01,cz],[cx,y+.01,cz-d],[cx-d,y+.01,cz],[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);
  for(const [dx,dz] of [[0,d],[d,0],[0,-d],[-d,0]])boxP(Gp,cx+dx*.86-.25,y,cz+dz*.86-.25,cx+dx*.86+.25,y+.08,cz+dz*.86+.25,[245,245,240,255]);
  for(const s of [-1,1])boxP(Gp,cx+s*r*.9,y,cz-r*.95,cx+s*r*.9+.1,y+3,cz-r*.95+.1,gray(120));}
 // Home's above-ground pool (blue oval wall, white top rail, water, a ladder)
 function pool(p){const n=28,y=p.y??CURB,h=1.25,P=(t,k,yy)=>[p.x+Math.cos(t)*p.rx*k,yy,p.z+Math.sin(t)*p.rz*k],blue=[70,130,190,255],wh=[236,240,240,255];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2,nn=[Math.cos(m)/p.rx,0,Math.sin(m)/p.rz],l=Math.hypot(nn[0],nn[2]),N=[nn[0]/l,0,nn[2]/l];
   quad(Gp,P(a,1,y),P(b,1,y),P(b,1,y+h),P(a,1,y+h),N,undefined,blue);
   quad(Gp,P(a,1.04,y+h),P(b,1.04,y+h),P(b,.97,y+h+.06),P(a,.97,y+h+.06),[0,1,0],undefined,wh);
   quad(bk('water'),P(a,.97,y+h-.15),P(b,.97,y+h-.15),[p.x,y+h-.15,p.z],[p.x,y+h-.15,p.z],[0,1,0],[[0,0],[1,0],[.5,1],[.5,1]],W);}
  const lx=p.x-p.rx*.2,lz=p.z+p.rz;for(const dx of [-.3,.3])boxP(Gp,lx+dx-.03,y,lz-.1,lx+dx+.03,y+h+.6,lz+.5,wh);for(let k=1;k<4;k++)boxP(Gp,lx-.3,y+k*.38,lz+.3,lx+.3,y+k*.38+.04,lz+.42,wh);}
 // Lake Clearwater's pool: concrete deck, the water, white coping, black aluminium fence round the deck, loungers
 function pool2(p){const y=CURB+.016;flat(bk('plaza'),p.x0,p.z0,p.x1,p.z1,y,4);boxP(Gp,p.px0-.3,y,p.pz0-.3,p.px1+.3,y+.06,p.pz1+.3,[236,236,230,255]);flat(bk('water'),p.px0,p.pz0,p.px1,p.pz1,y+.07,6);
  const bk2=[30,30,32,255];for(const [x0,z0,x1,z1] of [[p.x0,p.z0,p.x1,p.z0],[p.x0,p.z1,p.x1,p.z1],[p.x0,p.z0,p.x0,p.z1],[p.x1,p.z0,p.x1,p.z1]]){boxP(Gp,Math.min(x0,x1)-.03,y+1.1,Math.min(z0,z1)-.03,Math.max(x0,x1)+.03,y+1.16,Math.max(z0,z1)+.03,bk2);
   const len=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=len;t+=.3){const x=x0+(x1-x0)*t/len,z=z0+(z1-z0)*t/len;boxP(Gp,x-.02,y,z-.02,x+.02,y+1.1,z+.02,bk2);}}
  for(let i=0;i<5;i++)boxP(Gp,p.x0+1+i*2.2,y,p.z1-2.4,p.x0+2.6+i*2.2,y+.35,p.z1-.6,[250,250,248,255]);}
 // a low monument sign at a complex entrance (both faces)
 function boxSign(p){boxP(Gp,p.x-p.w/2-.2,0,p.z-.3,p.x+p.w/2+.2,1.5,p.z+.3,[96,72,60,255]);for(const s of [1,-1])sign(Gs,p.key,[p.x,.3,p.z+s*.31],s,0,p.w,.9,[0,0,s]);}
 // woods behind Home down to the river: tall trees, a few kept clear (the pool, the shed, the back of the house)
 // woods: a box, or a polygon (p.poly, world x/z) kept off drive polylines (p.avoid)
 function woods(p){if(p.poly){const xs=p.poly.map(q=>q[0]),zs=p.poly.map(q=>q[1]);p={...p,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};}
  const R=(a,b)=>a+rnd()*(b-a),n=p.dense?Math.min(320,Math.max(40,(p.poly?Math.abs(area(p.poly)):(p.x1-p.x0)*(p.z1-p.z0))/32)):70;let made=0;for(let i=0;i<n*4&&made<n;i++){const x=R(p.x0+2,p.x1-2),z=R(p.z0+2,p.z1-2);
  if(p.poly&&!IND.inPoly(p.poly,x,z))continue;if(p.avoid&&nearLine(x,z,p.avoid,8))continue;if(!p.poly)i+=3;made++;
  if(p.keep.some(([kx,kz,r])=>Math.hypot(x-kx,z-kz)<r)||IND.inWater(x,z)||IND.onRoad(x,z,8))continue;
  const y=CURB,ht=6+rnd()*5,g=[52+rnd()*28|0,92+rnd()*40|0,40+rnd()*20|0,255];cyl(Gp,x,y,z,.28,.2,ht,5,[78,62,48,255],{cap:false});blob(Gp,x,y+ht+.8,z,2.2+rnd()*1.2,g,1.2);blob(Gp,x+.8,y+ht+1.8,z-.5,1.6,g);}}
 // the field behind the plant (mown, darker strips), the trailers along the driveway
 function ussField(p){for(let z=p.z0;z<p.z1-1;z+=6)flat(gG,p.x0,z,p.x1,Math.min(z+3,p.z1),CURB+.016,10);}
 function trailer(p){const wh=[232,234,232,255],dk=[46,48,50,255];boxP(Gp,p.x0,1.25,p.z0,p.x1,4,p.z1,wh);boxP(Gp,p.x0+.05,.35,p.z1-3.6,p.x1-.05,1.25,p.z1-.6,dk);boxP(Gp,p.x0+.2,0,p.z0+1.2,p.x0+.4,1.25,p.z0+1.5,dk);boxP(Gp,p.x1-.4,0,p.z0+1.2,p.x1-.2,1.25,p.z0+1.5,dk);}
 // ---- landmark extras (by building)
 for(const b of city.blds){const s0=b.rot?snapG():null;const y1=(b.y0||0)+b.h,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
  if(b.lm==='statehouse'&&b.roof==='dome'){const cop=[96,150,124,255];cyl(Gp,cx,y1,cz,9,9,6,24,[214,206,190,255]);for(let i=0;i<8;i++){const a0=i/8*Math.PI/2,a1=(i+1)/8*Math.PI/2;cyl(Gp,cx,y1+6+Math.sin(a0)*10,cz,9*Math.cos(a0),9*Math.cos(a1),(Math.sin(a1)-Math.sin(a0))*10,24,cop,{cap:false});}
   cyl(Gp,cx,y1+16,cz,1.6,1.6,4,10,[214,206,190,255]);cyl(Gp,cx,y1+20,cz,1.8,.1,3,10,cop);sign(Gs,'lm:statehouse',[cx,3,b.z1+.08],1,0,14,1.6,[0,0,1]);
   for(let xx=b.x0+2;xx<b.x1-1;xx+=2.6)cyl(Gp,xx,0,b.z1+2,.45,.45,12,8,[226,220,206,255]);boxP(Gp,b.x0+1,12,b.z1,b.x1-1,14,b.z1+3,[214,206,190,255]);}
  if(b.lm==='union'&&b.roof==='clock'){const tx=b.x0+6,tz=b.z1-6;walls(bk('brick'),tx-4,tz-4,tx+4,tz+4,y1,y1+18,8,7.2,W,{});const top=[tx,y1+26,tz];for(const [p,q] of [[[tx-4.4,tz+4.4],[tx+4.4,tz+4.4]],[[tx+4.4,tz+4.4],[tx+4.4,tz-4.4]],[[tx+4.4,tz-4.4],[tx-4.4,tz-4.4]],[[tx-4.4,tz-4.4],[tx-4.4,tz+4.4]]])tri(Gp,[p[0],y1+18,p[1]],[q[0],y1+18,q[1]],top,[70,64,60,255]);
   for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]])cyl(Gp,tx+dx*4.05,y1+14,tz+dz*4.05,1.6,1.6,.05,16,[240,236,220,255]);sign(Gs,'lm:union',[cx,9,b.z1+.08],1,0,14,1.8,[0,0,1]);}
  if(b.roof==='barrel'){const alongX=b.x1-b.x0>b.z1-b.z0,n=12,rr=(alongX?b.z1-b.z0:b.x1-b.x0)/2,hh=b.lm==='lucas'?14:7,col=b.lm==='lucas'?[200,204,208,255]:[150,60,40,255];
   for(let i=0;i<n;i++){const a0=i/n*Math.PI,a1=(i+1)/n*Math.PI;const o0=-Math.cos(a0)*rr,o1=-Math.cos(a1)*rr,h0=Math.sin(a0)*hh,h1=Math.sin(a1)*hh;
    if(alongX)quad(Gp,[b.x0,y1+h0,cz+o0],[b.x1,y1+h0,cz+o0],[b.x1,y1+h1,cz+o1],[b.x0,y1+h1,cz+o1],[0,.8,-Math.cos((a0+a1)/2)],undefined,col);
    else quad(Gp,[cx+o0,y1+h0,b.z1],[cx+o0,y1+h0,b.z0],[cx+o1,y1+h1,b.z0],[cx+o1,y1+h1,b.z1],[-Math.cos((a0+a1)/2),.8,0],undefined,col);}
   if(b.lm==='fieldhouse')sign(Gs,'lm:fieldhouse',[cx,12,b.z1+.08],1,0,16,2.4,[0,0,1]);if(b.lm==='citymarket')sign(Gs,'lm:citymarket',[cx,6,b.z0-.08],-1,0,14,1.8,[0,0,-1]);if(b.lm==='lucas')sign(Gs,'lm:lucas',[cx,22,b.z0-.08],-1,0,20,3,[0,0,-1]);}
  if(b.roof==='masts')for(const dx of [-3,3])cyl(Gp,cx+dx,y1,cz,.5,.2,26,6,gray(220));
  if(b.roof==='hip'){const o=.5,top=b.lm==='indyhome'?2.6:b.lm==='indyhome-wing'?1.6:2.2,col=b.roofCol||(b.lm&&b.lm.startsWith('indyhome')?[62,64,68,255]:[78,66,60,255]);hip(b.x0-o,b.z0-o,b.x1+o,b.z1+o,y1,top,col);}
  if(b.roof==='gable')gable(b.x0-.3,b.z0-.3,b.x1+.3,b.z1+.3,y1,1.8,b.roofCol||[62,64,68,255],true);
   if(b.roof==='lcgable')lcRoof(b,y1);if(b.bay&&b.lm&&/^(solana|lake)/.test(b.lm))balconies(b);if(b.club)club(b,y1);
  if(b.porch)porch(b);if(b.lm==='indyhome-wing')wingDeck(b);if(b.lm==='uss')ussKit(b);if(s0)rotG(s0,b);}
 // Lake Clearwater: every bay its own roof = the cross gables seen from the air (brick towers hipped, siding bays gabled
 // to the front and back), brown shingles
 function lcRoof(b,y){const col=b.roofCol;if(b.bay==='b')hip(b.x0-.3,b.z0-.4,b.x1+.3,b.z1+.4,y,2.9,col);else gable(b.x0-.1,b.z0-.5,b.x1+.1,b.z1+.5,y,3.4,col,false);}
 // back balconies on the siding bays (Solana: over the woods; Lake Clearwater: over the river): floors 2 and 3
 function balconies(b){if(b.bay==='b')return;const back=b.front==='s'?'n':'s',fz=back==='n'?b.z0:b.z1,o=back==='n'?-1:1,d=1.7,wh=[244,243,238,255],fl=b.h/3;
  const n=b.x1-b.x0>6?2:1;for(let k=1;k<3;k++)for(let i=0;i<n;i++){const w=(b.x1-b.x0)/n,x0=b.x0+i*w+.4,x1=b.x0+(i+1)*w-.4,y=k*fl;
   const z0=Math.min(fz,fz+o*d),z1=Math.max(fz,fz+o*d);boxP(Gp,x0,y-.18,z0,x1,y,z1,[200,196,188,255]);const zr=fz+o*d;
   boxP(Gp,x0,y+1,Math.min(zr,zr-o*.06),x1,y+1.06,Math.max(zr,zr-o*.06),wh);for(let x=x0;x<=x1;x+=.15)boxP(Gp,x,y,zr-.03,x+.04,y+1,zr+.03,wh);for(const x of [x0,x1-.06])boxP(Gp,x,y,z0,x+.06,y+1.06,z1,wh);}}
 // Solana's clubhouse: the two-storey white-columned porch on the front, the cupola on the hip roof
 function club(b,y1){const z=b.z0,wh=[246,245,240,255],cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,d=3;boxP(Gp,cx-5,0,z-d,cx+5,.3,z,[200,196,188,255]);
  for(const x of [cx-4.8,cx-1.7,cx+1.4,cx+4.4])cyl(Gp,x+.2,.3,z-d+.3,.22,.22,6.4,10,wh);boxP(Gp,cx-5.2,3.4,z-d,cx+5.2,3.7,z,wh);
  for(let x=cx-4.6;x<cx+4.6;x+=.16)boxP(Gp,x,3.7,z-d+.02,x+.05,4.6,z-d+.08,wh);boxP(Gp,cx-5.4,6.7,z-d-.2,cx+5.4,7.1,z,wh);
  const yr=y1+2.2;boxP(Gp,cx-1.1,yr-.6,cz-1.1,cx+1.1,yr+1.2,cz+1.1,wh);hip(cx-1.4,cz-1.4,cx+1.4,cz+1.4,yr+1.2,1.1,b.roofCol);}
 function hip(x0,z0,x1,z1,y,h,col){const ins=Math.min(x1-x0,z1-z0)/2,r0=[x0+ins,z0+ins],r1=[x1-ins,z1-ins],t=(p)=>[p[0],y+h,p[1]];
  quad(Gp,[x0,y,z1],[x1,y,z1],t([r1[0],r1[1]]),t([r0[0],r1[1]]),[0,.7,.7],undefined,col);quad(Gp,[x1,y,z0],[x0,y,z0],t([r0[0],r0[1]]),t([r1[0],r0[1]]),[0,.7,-.7],undefined,col);
  quad(Gp,[x1,y,z1],[x1,y,z0],t([r1[0],r0[1]]),t([r1[0],r1[1]]),[.7,.7,0],undefined,col);quad(Gp,[x0,y,z0],[x0,y,z1],t([r0[0],r1[1]]),t([r0[0],r0[1]]),[-.7,.7,0],undefined,col);}
 // Home's covered front porch: white square columns, a low roof, the porch floor and steps, a swing
 function porch(b){const z=b.z1,d=2.8,wh=[244,243,238,255];boxP(Gp,b.x0-.2,0,z,b.x1+.2,.6,z+d,[150,120,96,255]);for(let i=0;i<3;i++)boxP(Gp,b.x0+3.2,0,z+d+i*.35,b.x0+5,.6-i*.2,z+d+(i+1)*.35,[200,196,188,255]);
  for(const xx of [b.x0+.1,b.x0+3,b.x0+5.4,b.x1-.4]){boxP(Gp,xx,.6,z+d-.45,xx+.32,3.1,z+d-.13,wh);boxP(Gp,xx-.08,.6,z+d-.53,xx+.4,1.2,z+d-.05,wh);}
  quad(Gp,[b.x0-.4,3.1,z+d+.3],[b.x1+.4,3.1,z+d+.3],[b.x1+.4,3.9,z],[b.x0-.4,3.9,z],[0,.8,.5],undefined,[62,64,68,255]);boxP(Gp,b.x0-.4,2.95,z+d,b.x1+.4,3.15,z+d+.3,wh);
  boxP(Gp,b.x1-2.8,1.4,z+.4,b.x1-.9,1.9,z+.9,[240,240,236,255]);}
 // the wing's deck with the white railing (Street View: left of the porch)
 function wingDeck(b){const z=b.z1,d=2.4,wh=[244,243,238,255];boxP(Gp,b.x0-1,0,z,b.x1,.55,z+d,[140,112,88,255]);boxP(Gp,b.x0-1,1.45,z+d-.08,b.x1,1.53,z+d,wh);for(let xx=b.x0-1;xx<b.x1;xx+=.16)boxP(Gp,xx,.55,z+d-.06,xx+.05,1.45,z+d-.02,wh);}
 // Unlimited Savory Systems: the office canopy + glass door, the monument sign, the dust collector + silo, picnic tables, AC units, wall packs, roof ladder
 function ussKit(b){const blue=[40,90,170,255],wh=[236,238,238,255],dk=[40,44,48,255];
  const dz=b.z1-28;boxP(Gp,b.x0-3,0,dz-3.5,b.x0,.15,dz+3.5,gray(200));boxP(Gp,b.x0-3.2,3.0,dz-3.6,b.x0,3.3,dz+3.6,wh);boxP(Gp,b.x0-3.25,2.85,dz-3.65,b.x0,3.0,dz+3.65,blue);for(const zz of [dz-1.1,dz+1.1])boxP(Gp,b.x0-.12,0,zz-.03,b.x0-.06,2.3,zz+.03,gray(160));
  boxP(Gp,b.x0-.1,.1,dz-.9,b.x0-.04,2.25,dz+.9,[90,120,140,255]);
  const sx=b.x0-16,sz=b.z1+20;flat(bk('plaza'),b.x0-2.6,dz-3.5,b.x0-.2,b.z1+3,CURB+.03,4);
  // the monument sign like the owner's photo: a black box, the real logo on both faces (else the drawn name)
  if(T.ussign){const G=bk('ussign'),y0=.15,y1=2,hw=1.3,t=.25;boxP(Gp,sx-t-.06,0,sz-hw-.06,sx+t+.06,y0,sz+hw+.06,[30,30,30,255]);boxP(Gp,sx-t,y0,sz-hw,sx+t,y1,sz+hw,[16,16,17,255]);
   for(const sd of [-1,1]){const x=sx+sd*(t+.005),dz=-sd;quad(G,[x,y0,sz-dz*hw],[x,y0,sz+dz*hw],[x,y1,sz+dz*hw],[x,y1,sz-dz*hw],[sd,0,0],[[0,1],[1,1],[1,0],[0,0]]);}}
  else{boxP(Gp,sx-.4,0,sz-2.2,sx+.4,1.7,sz+2.2,[22,26,24,255]);sign(Gs,'lm:uss',[sx-.41,.35,sz],0,1,4.2,1.2,[-1,0,0]);sign(Gs,'lm:uss',[sx+.41,.35,sz],0,-1,4.2,1.2,[1,0,0]);}
  
  const cx2=(b.x0+b.x1)/2,nz=b.z0;boxP(Gp,cx2-5,0,nz-6,cx2-1,4.5,nz-2,blue);cyl(Gp,cx2-3,4.5,nz-4,1,1,2.5,10,gray(210));for(const dx of [1.5,3.5]){cyl(Gp,cx2+dx,1.2,nz-4,.9,.9,4.5,12,gray(215));cyl(Gp,cx2+dx,0,nz-4,.3,.9,1.2,12,gray(200));}
  boxP(Gp,cx2-1,5.6,nz-4.3,cx2+6,6.1,nz-3.7,gray(200));boxP(Gp,cx2+5.5,5.6,nz-4.3,cx2+6,9.2,nz,gray(200));
  cyl(Gp,cx2+12,0,nz-5,2.4,2.4,7,14,blue);blob(Gp,cx2+12,7,nz-5,2.4,blue,.5);
  for(const zz of [b.z1-10,b.z1-14])boxP(Gp,b.x0-6,.72,zz-.9,b.x0-4.4,.78,zz+.9,[150,110,70,255]);
  for(let i=0;i<4;i++)boxP(Gp,b.x0-3.2,0,b.z1-40-i*3,b.x0-2,1.1,b.z1-38.8-i*3,gray(178));
  for(let zz=b.z0+8;zz<b.z1-4;zz+=16)boxP(Gp,b.x0-.35,6.2,zz,b.x0,6.6,zz+.5,dk);for(let xx=b.x0+8;xx<b.x1-4;xx+=16)boxP(Gp,xx,6.2,b.z1,xx+.5,6.6,b.z1+.35,dk);
  for(let y=.5;y<b.h+1.2;y+=.35)boxP(Gp,b.x1,y,cz0()-.4,b.x1+.08,y+.04,cz0()+.4,gray(190));function cz0(){return b.z0+14;}
  boxP(Gp,b.x1+2,0,b.z1-12,b.x1+8,1.8,b.z1-6,[110,80,60,255]);for(let i=0;i<3;i++)boxP(Gp,b.x1+.1,0,b.z0+40+i*8,b.x1+3.5,1.2,b.z0+43+i*8,gray(140));}}

Object.assign(exports,{TEX,FACADE,LABELS,dress,dressSites,earcut,area});
