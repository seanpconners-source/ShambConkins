"use strict";
// City game: the big map (Dec 24, owner: "a map when clicking on the compass with each area and you can switch between
// states. waypoints. points of interest"). Drawn as vectors straight from the map data (roads, water, parks, buildings) at
// whatever zoom you're at; the base is cached until the view moves. drawMap() = the base + the live layer (you, the
// waypoint, the GPS line, blips). Coordinates: world metres (x east, z south); view = {cx, cz, k (screen px per metre)}.
const PL=require("src/engines/mw/places.js");
function makeMap(CITY,city){
 const IND=CITY.IND,CHI=IND.CHI,base={cv:null,key:''};
 const parks=city.cells.filter(c=>['park','grant','millennium','lpzoo','oakbeach','buckingham'].includes(c.lm)||c.town==='grant'||c.town==='lincolnpark'&&c.lm);
 const water=[...(IND.WATER||[]),...(CHI.WATER||[])];
 function drawBase(g,v,w,h){const k=v.k,X=x=>(x-v.cx)*k+w/2,Z=z=>(z-v.cz)*k+h/2,x0=v.cx-w/2/k,x1=v.cx+w/2/k,z0=v.cz-h/2/k,z1=v.cz+h/2/k;
  const R=(a,b,c,d)=>{if(c<x0||a>x1||d<z0||b>z1)return;g.fillRect(X(a),Z(b),(c-a)*k,(d-b)*k);};
  const poly=P=>{g.beginPath();P.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.closePath();g.fill();};
  // land: farm country, the towns' paved cores, the walkable areas a touch lighter
  g.fillStyle='#4b5e3f';g.fillRect(0,0,w,h);
  g.fillStyle='#55684a';for(const r of IND.REGIONS)if(!r.hwy)R(r.x0,r.z0,r.x1,r.z1);
  g.fillStyle='#6b6e72';const C0=CITY.CINCY;R(C0.x0,C0.z0,C0.x1,612);R(IND.IX0-22,IND.IZ0-22,IND.IX1+22,-1680);
  for(const c of city.cells){if(c.noSlab||!c.walk)continue;if(c.town==='river'||c.town==='burbs'||c.town==='park'||c.town==='farm')continue;R(c.walk.x0,c.walk.z0,c.walk.x1,c.walk.z1);}
  g.fillStyle='#4f8a42';for(const c of parks)R(c.x0,c.z0,c.x1,c.z1);
  // water
  g.fillStyle='#2f6f9e';R(-3000,CITY.RIVER.z0,3000,CITY.RIVER.z1);const L=CITY.LICKING;if(L)R(L.x0,CITY.RIVER.z1,L.x1,1022);for(const wt of water)poly(wt.pts);
  // buildings once you're close enough to see them
  if(k>.22){g.fillStyle=k>.6?'#a4a6aa':'#8e9094';for(const b of city.blds){if(b.y0||b.hidden)continue;if(b.rot)poly(IND.rectPts(b));else R(b.x0,b.z0,b.x1,b.z1);}}
  // roads: highways wide and gold, streets white; names along the big ones when zoomed in
  const seg=(s,wd,col)=>{const a=city.nodes[s.a],b=city.nodes[s.b];if(Math.max(a.x,b.x)<x0-50||Math.min(a.x,b.x)>x1+50||Math.max(a.z,b.z)<z0-50||Math.min(a.z,b.z)>z1+50)return;
   g.strokeStyle=col;g.lineWidth=wd;g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(b.x),Z(b.z));g.stroke();};
  g.lineCap='round';
  // the countryside (mw/country.js): its rivers, its highways (thin, under the game's own roads) and its towns
  {const CT=require("src/engines/mw/country.js"),line=(pts,wd,col)=>{g.strokeStyle=col;g.lineWidth=wd;g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke();};
   g.lineCap='round';g.lineJoin='round';for(const [,wd,pts] of CT.RIVERS)line(CT.smooth(pts),Math.max(1.2,wd*k),'#2f6f9e');
   for(const t of CT.TOWNS){const r=t[2]==='city'?620:t[2]==='town'?330:170;g.fillStyle='rgba(120,124,130,.55)';g.beginPath();g.arc(X(t[1][0]),Z(t[1][1]),Math.max(2,r*k),0,Math.PI*2);g.fill();}
   for(const [,ln,pts] of CT.ROUTES)line(CT.smooth(pts),Math.max(ln>1?1.6:1,(ln>1?20:9)*k),ln>1?'#c8a24a':'#b9b4a8');
   g.textAlign='center';g.textBaseline='middle';for(const t of CT.TOWNS){if(t[2]==='village'&&k<.09)continue;const [x,z]=t[1];if(x<x0-300||x>x1+300||z<z0-300||z>z1+300)continue;
    const fs=t[2]==='city'?Math.max(12,Math.min(22,k*60)):Math.max(9,Math.min(15,k*40));g.font=`900 ${fs|0}px "Arial Black",Arial,sans-serif`;g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.fillStyle=t[2]==='city'?'#fff2c8':'#e8e8e0';
    const nm=t[0].charAt(0)+t[0].slice(1).toLowerCase().replace(/ (\w)/g,(m,c)=>' '+c.toUpperCase()).replace(/\. (\w)/g,(m,c)=>'. '+c.toUpperCase());g.strokeText(nm,X(x),Z(z));g.fillText(nm,X(x),Z(z));}}
  for(const s of city.segs)if(!s.hwy)seg(s,Math.max(1.2,12*k),'#2d2f33');
  for(const s of city.segs)if(!s.hwy)seg(s,Math.max(.8,9*k),'#e8e6e0');
  for(const s of city.segs)if(s.hwy)seg(s,Math.max(3.4,18*k),'#3a2c10');
  for(const s of city.segs)if(s.hwy)seg(s,Math.max(2.2,14*k),'#f0b429');
  if(k>.55){g.font=`bold ${Math.min(13,7+k*5)|0}px sans-serif`;g.fillStyle='#1a1a1a';g.textAlign='center';g.textBaseline='middle';const done=new Set();
   for(const s of city.segs){if(!s.name||s.hwy||done.has(s.name+((city.nodes[s.a].x/400|0)+','+(city.nodes[s.a].z/400|0))))continue;const a=city.nodes[s.a],b=city.nodes[s.b],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
    if(mx<x0||mx>x1||mz<z0||mz>z1||s.len*k<g.measureText(s.name).width+10)continue;done.add(s.name+((a.x/400|0)+','+(a.z/400|0)));
    g.save();g.translate(X(mx),Z(mz));let ang=Math.atan2(b.z-a.z,b.x-a.x);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;g.rotate(ang);g.fillText(s.name,0,0);g.restore();}}
  // area names
  g.textAlign='center';g.textBaseline='middle';
  for(const [name,x,z,sz] of PL.AREAS){if(x<x0-200||x>x1+200||z<z0-200||z>z1+200)continue;if(sz===2&&k<.12||sz===3&&k<.05)continue;if(sz===1&&k>1.2)continue;
   const fs=sz===1?Math.max(16,Math.min(34,k*90)):sz===2?Math.max(11,Math.min(18,k*40)):11;g.font=`${sz===3?'italic ':''}900 ${fs|0}px "Arial Black",Arial,sans-serif`;
   g.lineWidth=sz===1?5:3;g.strokeStyle='rgba(0,0,0,.75)';g.fillStyle=sz===1?'#fff2c8':sz===2?'#ffffff':'#f6e3a0';g.strokeText(name,X(x),Z(z));g.fillText(name,X(x),Z(z));}
  // the state lines: Ohio/Indiana on I-74, Illinois on I-90 (dashed)
  g.setLineDash([8,6]);g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.moveTo(X(IND.OH_IN),Z(-2100));g.lineTo(X(IND.OH_IN),Z(-430));g.stroke();
  g.beginPath();g.moveTo(X(PL.IL_LINE),Z(-8830));g.lineTo(X(PL.IL_LINE),Z(-8030));g.stroke();g.setLineDash([]);}
 // the base layer, redrawn only when the view moves
 function baseLayer(v,w,h,dpr){const key=[v.cx|0,v.cz|0,v.k.toFixed(4),w,h,dpr].join(',');if(base.key===key)return base.cv;
  if(!base.cv)base.cv=document.createElement('canvas');const cv=base.cv;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);drawBase(g,v,w,h);base.key=key;return cv;}
 // one service/landmark icon
 // blips (mw/mapIcons.js: drawn pictograms, or the map-<kind> pictures once they're in)
 const MI=require("src/engines/mw/mapIcons.js"),pics={};
 function icon(g,x,y,kind,r=9,opt){MI.drawBlip(g,x,y,kind,r,pics,opt);}
 return {drawBase,baseLayer,icon,pics};}
Object.assign(exports,{makeMap});
