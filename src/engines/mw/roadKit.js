// Road kit (Dec 25, owner: "roadsigns and traffic lights stop signs. All of it. I want it just like the real world... Bus
// stops. Street lights."). One painted sheet of US road signs (MUTCD shapes and colours, our own drawing; GPT can repaint it:
// slot 'rsign' in src/data/cityTextures.js) and dressRoads(), which puts up, for one map part:
//  - stop signs on every approach that stops (city.js n.stopSegs), with an ALL WAY plaque at all-way stops
//  - street lights along the blocks between the corner lights (BREAKABLE lamps, like the corner ones), and wooden utility
//    poles with a cobra-head light and the wires between them along streets that have no sidewalk
//  - speed limit signs, ONE WAY arrows and DO NOT ENTER at one-way blocks, SIGNAL AHEAD / STOP AHEAD warnings
//  - on the interstates: tall lights in the cities and at interchanges (rural interstates are dark, like the real ones),
//    route shields with the direction, speed limits, mile markers and guardrail on the curves
// Everything is plain geometry in the zone's buckets: the 'rsign' bucket (this sheet) and the plain colour bucket.
const C=require("src/engines/mw/city.js");

// the sheet: 1024 x 1024, cells of 128 px; SIGN[key] = [x,y,w,h] in px
const SHEET=1024,SIGN={},CELLS=[];let g=null;
// cells are listed once at load (the layout never depends on painting: a GPT sheet uses the same spots), painted on demand
function defineCells(){const cell=(key,w,h,draw)=>CELLS.push([key,w,h,draw]);
 const font=(px,w='bold')=>`${w} ${px}px "Highway Gothic","Arial Narrow",Arial,sans-serif`;
 const text=(t,x,y,px,col,maxW)=>{g.fillStyle=col;let f=px;g.font=font(f);while(maxW&&g.measureText(t).width>maxW&&f>8){f--;g.font=font(f);}g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);};
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
 const oct=(w,h,inset)=>{const r=w/2-inset,cx0=w/2,cy0=h/2;g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(cx0+Math.cos(a)*r/Math.cos(Math.PI/8),cy0+Math.sin(a)*r/Math.cos(Math.PI/8));}g.closePath();};
 const metal=(w,h,shape)=>{g.fillStyle='#8d9196';shape();g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;g.stroke();g.fillStyle='rgba(255,255,255,.08)';for(let y=4;y<h;y+=9)g.fillRect(0,y,w,2);};
 // STOP: red octagon, white border, white letters
 cell('stop',128,128,(w,h)=>{g.fillStyle='#fff';oct(w,h,4);g.fill();g.fillStyle='#c8102e';oct(w,h,10);g.fill();text('STOP',w/2,h/2+2,40,'#fff',w-30);});
 cell('stop-back',128,128,(w,h)=>metal(w,h,()=>oct(w,h,4)));
 cell('allway',128,48,(w,h)=>{g.fillStyle='#fff';rr(3,3,w-6,h-6,6);g.fill();g.strokeStyle='#c8102e';g.lineWidth=4;rr(7,7,w-14,h-14,4);g.stroke();text('ALL WAY',w/2,h/2+1,26,'#c8102e',w-24);});
 cell('rect-back',128,48,(w,h)=>metal(w,h,()=>rr(3,3,w-6,h-6,6)));
 // speed limits (white, black border)
 for(const v of [25,30,35,45,55,65,70]){cell('speed'+v,104,128,(w,h)=>{g.fillStyle='#fff';rr(3,3,w-6,h-6,8);g.fill();g.strokeStyle='#111';g.lineWidth=4;rr(8,8,w-16,h-16,6);g.stroke();
  text('SPEED',w/2,30,19,'#111',w-24);text('LIMIT',w/2,51,19,'#111',w-24);text(String(v),w/2,92,52,'#111',w-22);});}
 cell('tall-back',104,128,(w,h)=>metal(w,h,()=>rr(3,3,w-6,h-6,8)));
 // ONE WAY (black with a white arrow pointing right; flip the quad for left)
 cell('oneway',192,64,(w,h)=>{g.fillStyle='#fff';rr(2,2,w-4,h-4,5);g.fill();g.fillStyle='#111';rr(6,6,w-12,h-12,4);g.fill();g.fillStyle='#fff';
  g.beginPath();g.moveTo(16,h/2-9);g.lineTo(w-52,h/2-9);g.lineTo(w-52,h/2-20);g.lineTo(w-14,h/2);g.lineTo(w-52,h/2+20);g.lineTo(w-52,h/2+9);g.lineTo(16,h/2+9);g.closePath();g.fill();
  text('ONE WAY',(16+w-52)/2+4,h/2+1,15,'#111',w-90);});
 cell('wide-back',192,64,(w,h)=>metal(w,h,()=>rr(2,2,w-4,h-4,5)));
 // DO NOT ENTER (red disc, white bar)
 cell('noenter',128,128,(w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(w/2,h/2,w/2-3,0,7);g.fill();g.fillStyle='#c8102e';g.beginPath();g.arc(w/2,h/2,w/2-8,0,7);g.fill();g.fillStyle='#fff';g.fillRect(18,h/2-11,w-36,22);
  text('DO NOT',w/2,h/2-30,17,'#fff',w-40);text('ENTER',w/2,h/2+31,17,'#fff',w-40);});
 cell('round-back',128,128,(w,h)=>metal(w,h,()=>{g.beginPath();g.arc(w/2,h/2,w/2-3,0,7);}));
 // yellow diamonds: signal ahead, stop ahead, curve, pedestrian crossing
 const diamond=(w,h,draw)=>{g.fillStyle='#111';g.beginPath();g.moveTo(w/2,2);g.lineTo(w-2,h/2);g.lineTo(w/2,h-2);g.lineTo(2,h/2);g.closePath();g.fill();
  g.fillStyle='#f5c400';g.beginPath();g.moveTo(w/2,8);g.lineTo(w-8,h/2);g.lineTo(w/2,h-8);g.lineTo(8,h/2);g.closePath();g.fill();draw();};
 cell('sigahead',128,128,(w,h)=>diamond(w,h,()=>{g.fillStyle='#111';rr(w/2-13,h/2-32,26,64,5);g.fill();for(const [k,col] of [[-20,'#e22'],[0,'#fc0'],[20,'#2c5']]){g.fillStyle=col;g.beginPath();g.arc(w/2,h/2+k,8,0,7);g.fill();}}));
 cell('stopahead',128,128,(w,h)=>diamond(w,h,()=>{g.fillStyle='#c8102e';g.save();g.translate(w/2,h/2+8);g.scale(.32,.32);g.translate(-64,-64);oct(128,128,4);g.fill();g.restore();
  g.fillStyle='#111';g.beginPath();g.moveTo(w/2,h/2-42);g.lineTo(w/2+12,h/2-22);g.lineTo(w/2+4,h/2-22);g.lineTo(w/2+4,h/2-8);g.lineTo(w/2-4,h/2-8);g.lineTo(w/2-4,h/2-22);g.lineTo(w/2-12,h/2-22);g.closePath();g.fill();}));
 cell('curve',128,128,(w,h)=>diamond(w,h,()=>{g.strokeStyle='#111';g.lineWidth=10;g.beginPath();g.moveTo(w/2-10,h/2+34);g.lineTo(w/2-10,h/2);g.quadraticCurveTo(w/2-10,h/2-22,w/2+12,h/2-22);g.stroke();
  g.fillStyle='#111';g.beginPath();g.moveTo(w/2+30,h/2-22);g.lineTo(w/2+10,h/2-38);g.lineTo(w/2+10,h/2-6);g.closePath();g.fill();}));
 cell('pedx',128,128,(w,h)=>diamond(w,h,()=>{g.fillStyle='#111';g.beginPath();g.arc(w/2+2,h/2-30,8,0,7);g.fill();g.lineWidth=8;g.strokeStyle='#111';g.lineCap='round';g.beginPath();
  g.moveTo(w/2+1,h/2-18);g.lineTo(w/2-3,h/2+8);g.lineTo(w/2-16,h/2+30);g.moveTo(w/2-3,h/2+8);g.lineTo(w/2+12,h/2+30);g.moveTo(w/2,h/2-12);g.lineTo(w/2-16,h/2+2);g.moveTo(w/2,h/2-12);g.lineTo(w/2+16,h/2-2);g.stroke();}));
 cell('diamond-back',128,128,(w,h)=>metal(w,h,()=>{g.beginPath();g.moveTo(w/2,2);g.lineTo(w-2,h/2);g.lineTo(w/2,h-2);g.lineTo(2,h/2);g.closePath();}));
 // bus stop (blue, a bus), no parking
 cell('bus',96,128,(w,h)=>{g.fillStyle='#fff';rr(2,2,w-4,h-4,6);g.fill();g.fillStyle='#1d4f9c';rr(6,6,w-12,h-12,4);g.fill();g.fillStyle='#fff';rr(18,26,w-36,44,6);g.fill();g.fillStyle='#1d4f9c';g.fillRect(23,32,w-46,16);
  g.fillStyle='#fff';g.beginPath();g.arc(28,74,6,0,7);g.arc(w-28,74,6,0,7);g.fill();text('BUS',w/2,96,22,'#fff',w-20);text('STOP',w/2,114,15,'#fff',w-20);});
 cell('noparking',96,128,(w,h)=>{g.fillStyle='#fff';rr(2,2,w-4,h-4,6);g.fill();g.strokeStyle='#c8102e';g.lineWidth=3;rr(6,6,w-12,h-12,4);g.stroke();text('NO',w/2,28,20,'#c8102e',w-20);
  text('P',w/2,74,46,'#111');g.strokeStyle='#c8102e';g.lineWidth=6;g.beginPath();g.arc(w/2,72,28,0,7);g.stroke();g.beginPath();g.moveTo(w/2-20,52);g.lineTo(w/2+20,92);g.stroke();text('ANYTIME',w/2,113,13,'#111',w-16);});
 // interstate shields (blue, red cap, white numbers) and US route shields
 const shield=(w,h)=>{g.beginPath();g.moveTo(8,14);g.quadraticCurveTo(w/2,0,w-8,14);g.lineTo(w-6,h*.55);g.quadraticCurveTo(w-10,h*.86,w/2,h-4);g.quadraticCurveTo(10,h*.86,6,h*.55);g.closePath();};
 for(const n of ['71','74','75','65','90','94','275','465']){cell('i'+n,112,120,(w,h)=>{g.fillStyle='#fff';shield(w,h);g.fill();g.save();shield(w,h);g.clip();g.fillStyle='#1d4f9c';g.fillRect(0,h*.27,w,h);g.fillStyle='#c8102e';g.fillRect(0,0,w,h*.27);g.restore();
  g.strokeStyle='#fff';g.lineWidth=4;g.save();g.translate(w*.03,h*.03);g.scale(.94,.94);shield(w,h);g.stroke();g.restore();text('INTERSTATE',w/2,h*.15,12,'#fff',w-30);text(n,w/2,h*.6,n.length>2?40:52,'#fff',w-20);});}
 for(const n of ['50','52','27','41','421']){cell('us'+n,112,120,(w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.moveTo(10,10);g.lineTo(w-10,10);g.quadraticCurveTo(w-4,h*.3,w-14,h*.52);
  g.quadraticCurveTo(w-10,h*.85,w/2,h-8);g.quadraticCurveTo(10,h*.85,14,h*.52);g.quadraticCurveTo(4,h*.3,10,10);g.closePath();g.fill();text(n,w/2,h*.52,n.length>2?40:52,'#111',w-28);});}
 for(const d of ['NORTH','SOUTH','EAST','WEST'])cell(d,112,36,(w,h)=>{g.fillStyle='#fff';rr(2,2,w-4,h-4,4);g.fill();g.strokeStyle='#111';g.lineWidth=2;rr(5,5,w-10,h-10,3);g.stroke();text(d,w/2,h/2+1,20,'#111',w-16);});
 cell('dir-back',112,36,(w,h)=>metal(w,h,()=>rr(2,2,w-4,h-4,4)));
 cell('shield-back',112,120,(w,h)=>metal(w,h,()=>shield(w,h)));
 // green: mile marker (number drawn in), EXIT tab
 for(let m=0;m<10;m++)cell('mile'+m,48,96,(w,h)=>{g.fillStyle='#fff';rr(1,1,w-2,h-2,4);g.fill();g.fillStyle='#0b6b3a';rr(4,4,w-8,h-8,3);g.fill();text('MILE',w/2,20,11,'#fff',w-8);text(String(m),w/2,52,30,'#fff',w-8);text(String((m*3+1)%10),w/2,80,22,'#fff',w-8);});
 cell('exit',128,48,(w,h)=>{g.fillStyle='#fff';rr(2,2,w-4,h-4,5);g.fill();g.fillStyle='#0b6b3a';rr(5,5,w-10,h-10,4);g.fill();text('EXIT',w/2,h/2+1,26,'#fff',w-20);});
 cell('yield',128,112,(w,h)=>{g.fillStyle='#c8102e';g.beginPath();g.moveTo(2,4);g.lineTo(w-2,4);g.lineTo(w/2,h-2);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(22,15);g.lineTo(w-22,15);g.lineTo(w/2,h-24);g.closePath();g.fill();text('YIELD',w/2,38,20,'#c8102e',w-60);});}
defineCells();{let cx=0,cy=0,rowH=0;for(const [key,w,h] of CELLS){if(cx+w>SHEET){cx=0;cy+=rowH;rowH=0;}SIGN[key]=[cx,cy,w,h];cx+=w;rowH=Math.max(rowH,h);}}
function paintSheet(){const c=document.createElement('canvas');c.width=c.height=SHEET;g=c.getContext('2d');g.clearRect(0,0,SHEET,SHEET);
 for(const [key,w,h,draw] of CELLS){const [x,y]=SIGN[key];g.save();g.translate(x,y);draw(w,h);g.restore();}const out=c;g=null;return out;}

// ---------------------------------------------------------------- dressing
// ctx = {city, zone, rs (geo for the sheet), Gp (plain colour geo), quad, obox, cyl, breaks, lampPos, rnd, inZone}
function dressRoads(ctx){const {city,rs,Gp,quad,obox,cyl,breaks,lampPos,rnd}=ctx;const R2=C.ROAD/2,WALK=C.WALK,grey=v=>[v,v,v,255];
 const uv=key=>{const r=SIGN[key];if(!r)return null;const [x,y,w,h]=r;return [[x/SHEET,(y+h)/SHEET],[(x+w)/SHEET,(y+h)/SHEET],[(x+w)/SHEET,y/SHEET],[x/SHEET,y/SHEET]];};
 // one sign face: centre (x,y,z), facing (fx,fz) (towards whoever reads it), size w x h; back = the grey metal cell
 const face=(key,back,x,y,z,fx,fz,w,h,flip)=>{const t=uv(key);if(!t)return;const rx=fz,rz=-fx;// right, seen from in front
  const P=[[x-rx*w/2,y-h/2,z-rz*w/2],[x+rx*w/2,y-h/2,z+rz*w/2],[x+rx*w/2,y+h/2,z+rz*w/2],[x-rx*w/2,y+h/2,z-rz*w/2]];const T=flip?[t[1],t[0],t[3],t[2]]:t;
  quad(rs,P[0],P[1],P[2],P[3],[fx,0,fz],T);const b=uv(back);if(b){const o=.012;const Q=P.map(p=>[p[0]-fx*o,p[1],p[2]-fz*o]);quad(rs,Q[1],Q[0],Q[3],Q[2],[-fx,0,-fz],[b[1],b[0],b[3],b[2]]);}};
 const post=(x,z,top)=>cyl(Gp,x,0,z,.035,.035,top,5,grey(150),{cap:true});
 const onWalk=(x,z)=>C.surfaceAt(city,x,z)==='walk';
 const nodes=city.nodes,segs=city.allSegs||city.segs,mine=city.segs;/* ids index allSegs; a map part lists only its own blocks */
 // ---- stop signs: on the right of each approach that stops, just back from the corner, facing the cars
 for(const n of nodes){if(!n.stopSegs||(city.nodeOk&&!city.nodeOk(n)))continue;
  for(const id of n.stopSegs){const sg=segs[id];if(sg.hwy)continue;const o=nodes[sg.a===n.id?sg.b:sg.a];const L=Math.hypot(o.x-n.x,o.z-n.z)||1,ux=(o.x-n.x)/L,uz=(o.z-n.z)/L;
   // the oncoming lane: arriving from o towards n (one-way blocks only stop the lane that comes this way)
   if(sg.oneway){const fromA=sg.oneway==='ab';if((fromA&&sg.b!==n.id)||(!fromA&&sg.a!==n.id))continue;}
   const rx=uz,rz=-ux;// the arriving driver's right
   const x=n.x+ux*(R2+WALK*.35+3.6)+rx*(R2+WALK*.4),z=n.z+uz*(R2+WALK*.35+3.6)+rz*(R2+WALK*.4);
   post(x,z,2.6);face('stop','stop-back',x,2.4,z,ux,uz,.76,.76);if(n.ctl==='stop')face('allway','rect-back',x,1.86,z,ux,uz,.46,.17);
   // STOP AHEAD warning down the block when it is long
   if(L>180&&rnd()<.6){const d=Math.min(L*.5,90),wx=n.x+ux*d+rx*(R2+WALK*.4),wz=n.z+uz*d+rz*(R2+WALK*.4);if(onWalk(wx,wz)||!ctx.walkOnly){post(wx,wz,2.5);face('stopahead','diamond-back',wx,2.2,wz,ux,uz,.75,.75);}}}}
 // ---- along the blocks: street lights between the corners, speed limits, one-way signs, signal-ahead warnings
 const quiet=(x,z)=>C.quietAt?C.quietAt(x,z):false;
 for(const sg of mine){if(sg.hwy||sg.bridge||sg.curve)continue;const A=nodes[sg.a],B=nodes[sg.b];if(ctx.inZone&&!ctx.inZone((A.x+B.x)/2,(A.z+B.z)/2))continue;
  const L=Math.hypot(B.x-A.x,B.z-A.z);if(L<30)continue;const ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,rx=uz,rz=-ux;const q=quiet((A.x+B.x)/2,(A.z+B.z)/2);
  const curbO=R2+WALK*.4,hasWalk=onWalk(A.x+ux*L*.5+rx*curbO,A.z+uz*L*.5+rz*curbO)||onWalk(A.x+ux*L*.5-rx*curbO,A.z+uz*L*.5-rz*curbO);
  if(hasWalk){// metal street lights every ~34 m, alternating sides (the corners already have theirs)
   const n=Math.floor((L-24)/34);for(let i=1;i<=n;i++){const t=12+i*(L-24)/(n+1),sd=i%2?1:-1,x=A.x+ux*t+rx*sd*(R2+WALK*.42),z=A.z+uz*t+rz*sd*(R2+WALK*.42);
    if(!onWalk(x,z))continue;const ax=-rx*sd*1.6,az=-rz*sd*1.6;breaks.push({k:'lamp',x,z,ax,az,li:lampPos.length});lampPos.push([x+ax,5,z+az]);}}
  else{// wooden utility poles on one side: a cobra-head light every other pole and three wires between them
   const side=(sg.id%2)?1:-1,o=R2+2.2,n=Math.max(1,Math.floor(L/42));let prev=null;
   for(let i=0;i<=n;i++){const t=i*L/n,x=A.x+ux*t+rx*side*o,z=A.z+uz*t+rz*side*o;if(C.surfaceAt(city,x,z)==='road'){prev=null;continue;}
    cyl(Gp,x,0,z,.14,.11,9,6,[104,82,62,255],{cap:true});obox(Gp,x,8.6,z,rz*1.0+.06,.07,rx*1.0+.06,0,[96,76,58,255]);// pole + cross arm
    if(i%2===0){const ax=-rx*side*1.9,az=-rz*side*1.9;obox(Gp,x+ax/2,7.6,z+az/2,Math.abs(ax)/2+.04,.05,Math.abs(az)/2+.04,0,grey(130));lampPos.push([x+ax,7.4,z+az]);
     obox(ctx.lampHead||Gp,x+ax,7.45,z+az,.32+Math.abs(rz)*.0,.07,.32,0,[255,255,255,255]);}
    if(prev)for(const k of [-.8,0,.8]){const sag=.35;// a wire = two thin quads with a dip in the middle
     const m=[(prev[0]+x)/2+rz*k,8.55-sag,(prev[1]+z)/2-rx*k];const p0=[prev[0]+rz*k,8.55,prev[1]-rx*k],p1=[x+rz*k,8.55,z-rx*k];
     for(const [P,Q] of [[p0,m],[m,p1]]){quad(Gp,P,Q,[Q[0],Q[1]+.025,Q[2]],[P[0],P[1]+.025,P[2]],[0,1,0],undefined,grey(38));quad(Gp,Q,P,[P[0],P[1]+.025,P[2]],[Q[0],Q[1]+.025,Q[2]],[0,-1,0],undefined,grey(38));}}
    prev=[x,z];}}
  // speed limit, on the right going each way, a little past the start of every third block
  if(sg.id%3===0&&L>90)for(const dir of [1,-1]){if(sg.oneway&&((sg.oneway==='ab')!==(dir===1)))continue;const P0=dir>0?A:B,dx=ux*dir,dz=uz*dir,qx=-dz,qz=dx,t=22;
   const x=P0.x+dx*t+qx*(R2+(hasWalk?WALK*.4:1.4)),z=P0.z+dz*t+qz*(R2+(hasWalk?WALK*.4:1.4));if(hasWalk&&!onWalk(x,z))continue;
   const v=q?25:(L>220?35:25);post(x,z,2.6);face('speed'+v,'tall-back',x,2.1,z,-dx,-dz,.6,.75);}
  // one-way blocks: ONE WAY arrows at both ends (pointing the way the traffic goes), DO NOT ENTER facing the wrong way in
  if(sg.oneway&&hasWalk){const go=sg.oneway==='ab'?[ux,uz]:[-ux,-uz],into=sg.oneway==='ab'?B:A,from=sg.oneway==='ab'?A:B;
   for(const [N,sd] of [[from,1],[from,-1]]){const x=N.x+go[0]*(R2+6)+go[1]*sd*(R2+WALK*.4),z=N.z+go[1]*(R2+6)-go[0]*sd*(R2+WALK*.4);if(!onWalk(x,z))continue;
    // seen from the cross street: the arrow points along go; face the cross street (perpendicular)
    const fx=-go[1]*sd,fz=go[0]*sd;post(x,z,3.2);face('oneway','wide-back',x,2.9,z,fx,fz,.9,.3,sd<0);}
   const x=into.x-go[0]*(R2+6)+go[1]*(R2+WALK*.4),z=into.z-go[1]*(R2+6)-go[0]*(R2+WALK*.4);if(onWalk(x,z)){post(x,z,2.5);face('noenter','round-back',x,2.1,z,go[0],go[1],.75,.75);}}
  // a light at the far end you can't see yet: SIGNAL AHEAD on long quiet blocks
  if(q&&L>200)for(const [P0,P1] of [[A,B],[B,A]]){if(P1.ctl!=='signal')continue;const dx=(P1.x-P0.x)/L,dz=(P1.z-P0.z)/L,qx=-dz,qz=dx,x=P0.x+dx*L*.4+qx*(R2+1.6),z=P0.z+dz*L*.4+qz*(R2+1.6);
   if(C.surfaceAt(city,x,z)==='road')continue;post(x,z,2.5);face('sigahead','diamond-back',x,2.2,z,-dx,-dz,.75,.75);}}
 // ---- interstates: route shields, speed limits, mile markers; tall lights in the cities and at the interchanges
 const ROUTE={'I-71':'71','I-74':'74','I-75':'75','I-65':'65','I-90':'90','I-94':'94','Dan Ryan Expy':'94','I-275':'275','I-465':'465'};
 const urban=(x,z)=>ctx.urbanHwy?ctx.urbanHwy(x,z):true;
 const hw=[];for(const sg of mine){if(!sg.hwy||sg.bridge)continue;const A=nodes[sg.a],B=nodes[sg.b];if(ctx.inZone&&!ctx.inZone((A.x+B.x)/2,(A.z+B.z)/2))continue;hw.push(sg);}
 const byRoute=new Map();for(const sg of hw){const k=sg.name||'';if(!byRoute.has(k))byRoute.set(k,[]);byRoute.get(k).push(sg);}
 for(const [name,list] of byRoute){const num=ROUTE[name];let acc=0,lastLight=-1e9,lastSign=-1e9,lastMile=-1e9;
  for(const sg of list){const A=nodes[sg.a],B=nodes[sg.b],L=Math.hypot(B.x-A.x,B.z-A.z);if(L<1)continue;const ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,rx=-uz,rz=ux;/* right of A->B */
   for(let t=0;t<L;t+=6){const x=A.x+ux*t,z=A.z+uz*t,s=acc+t;
    // lights: a pole on each side every 64 m (the cities only)
    if(s-lastLight>=64&&urban(x,z)){lastLight=s;for(const sd of [1,-1]){const px=x+rx*sd*10.6,pz=z+rz*sd*10.6;if(C.surfaceAt(city,px,pz)==='road')continue;
      cyl(Gp,px,0,pz,.16,.11,12,6,grey(150),{cap:true});const ax=-rx*sd*2.4,az=-rz*sd*2.4;obox(Gp,px+ax/2,11.8,pz+az/2,Math.abs(ax)/2+.05,.05,Math.abs(az)/2+.05,0,grey(140));
      if(ctx.lampHead)obox(ctx.lampHead,px+ax,11.7,pz+az,.36,.08,.36,0,[255,255,255,255]);lampPos.push([px+ax,11.6,pz+az]);}}
    // route shield + direction and a speed limit, on the right of each carriageway every ~520 m
    if(num&&s-lastSign>=520){lastSign=s;for(const sd of [1,-1]){const px=x+rx*sd*11.4,pz=z+rz*sd*11.4;if(C.surfaceAt(city,px,pz)==='road')continue;
      const fx=-ux*sd,fz=-uz*sd;// facing the drivers coming towards it on that side
      const dirW=Math.abs(ux)>Math.abs(uz)?((ux*sd>0)?'EAST':'WEST'):((uz*sd>0)?'SOUTH':'NORTH');
      cyl(Gp,px-fz*.5,0,pz+fx*.5,.05,.05,3.6,5,grey(150),{cap:true});cyl(Gp,px+fz*.5,0,pz-fx*.5,.05,.05,3.6,5,grey(150),{cap:true});
      face(dirW,'dir-back',px,3.35,pz,fx,fz,1.0,.32);face('i'+num,'shield-back',px,2.6,pz,fx,fz,1.0,1.07);
      const sx=px-fx*60,sz=pz-fz*60;if(C.surfaceAt(city,sx,sz)!=='road'){post(sx,sz,3);face('speed'+(urban(x,z)?55:70),'tall-back',sx,2.35,sz,fx,fz,.9,1.1);}}}
    // mile markers: small green posts on the right every 300 m
    if(s-lastMile>=300){lastMile=s;const m=Math.floor(s/300)%10;for(const sd of [1,-1]){const px=x+rx*sd*10.2,pz=z+rz*sd*10.2;if(C.surfaceAt(city,px,pz)==='road')continue;post(px,pz,1.5);face('mile'+m,null,px,1.25,pz,-ux*sd,-uz*sd,.3,.6);}}}
   acc+=L;}}
 return {count:Object.keys(SIGN).length};}

Object.assign(exports,{paintSheet,dressRoads,SIGN,SHEET});
