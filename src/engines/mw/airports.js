"use strict";
// City game: the airports (Dec 25, owner: "Add planes and airports too. Accurate locations. Make them perfect"). Data only
// (no requires: indy.js, terrain.js, eastEnd.js read it); mw/airWorld.js dresses them, mw/flight.js flies over them.
// Each one sits where the real one is relative to its city, on the condensed map (the fields themselves at about 1/4.5 of
// the real runway lengths, real widths, so a 737 is 737-sized):
//  CVG  Cincinnati/Northern Kentucky International, Hebron KY: on the Boone County upland south-west of Covington across
//       the hills (a plateau 46 m above the river), reached by I-71/75 + I-275 from Covington. Runways 18R/36L, 18C/36C,
//       18L/36R north-south and 9/27 east-west (crossing 18C), the terminal with Concourses A and B as islands midfield
//       between 18C and 18L, the tower, the DHL hub (between 18R and 18C) and the Amazon Air hub on the south side.
//  LUK  Lunken (Cincinnati Municipal), the Little Miami valley in the East End: the terminal at the south-west corner by
//       Kellogg, 3R/21L along the Little Miami (NNE) and 7/25 (ENE) on the north side, the P&G hangar on the north side.
//  IND  Indianapolis International, south-west of downtown Indy, I-70: parallels 5L/23R (north) and 5R/23L (south), the
//       crosswind 14/32, the Col. H. Weir Cook midfield terminal between the parallels, the tower, the FedEx hub, the
//       solar farm at the approach end of 5R.
//  GYY  Gary/Chicago International, Gary IN: between I-90 and the lakeshore west of Gary Works, 12/30 (WNW-ESE) along the
//       lake, 2/20 crossing it, the terminal + UPS ramp on the south side, Clark Rd off I-90.
// Runway {id:'18C/36C', a:[x,z] = the end you land on for the first number, b:[x,z] = the other end, w:width}: a->b is
// the first number's heading (north = -z, east = +x).
const hd=deg=>[Math.sin(deg*Math.PI/180),-Math.cos(deg*Math.PI/180)];
const rw=(id,cx,cz,deg,len,w)=>{const [dx,dz]=hd(deg),h=len/2;return {id,a:[cx-dx*h,cz-dz*h],b:[cx+dx*h,cz+dz*h],w,deg,len};};
const rwAB=(id,a,b,w)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return {id,a,b,w,len,deg:(Math.atan2(dx,-dz)*180/Math.PI+360)%360};};
// a gate / ramp spot: [x,z,yaw (the nose's heading, game yaw: 0 = facing +z), model, livery]
const AIRLINES={delta:{body:[245,246,248],tail:[18,40,92],belly:[18,40,92],name:'Delta'},american:{body:[200,205,210],tail:[34,74,160],belly:[150,155,160],name:'American'},
 united:{body:[242,243,246],tail:[20,46,110],belly:[60,90,150],name:'United'},southwest:{body:[38,80,170],tail:[210,40,40],belly:[240,180,40],name:'Southwest'},
 allegiant:{body:[248,248,248],tail:[240,130,30],belly:[20,80,160],name:'Allegiant'},frontier:{body:[250,250,250],tail:[20,110,60],belly:[20,110,60],name:'Frontier'},
 breeze:{body:[250,250,252],tail:[30,60,120],belly:[90,170,220],name:'Breeze'},dhl:{body:[250,204,0],tail:[212,5,17],belly:[212,5,17],name:'DHL'},
 amazon:{body:[232,234,236],tail:[30,52,82],belly:[30,52,82],name:'Amazon Air'},fedex:{body:[250,250,252],tail:[77,20,140],belly:[120,120,130],name:'FedEx'},
 ups:{body:[96,62,36],tail:[96,62,36],belly:[255,181,0],name:'UPS'},atlas:{body:[248,248,248],tail:[20,40,90],belly:[160,160,170],name:'Atlas'},
 pg:{body:[240,240,242],tail:[20,60,140],belly:[60,60,66],name:'P&G'},biz:{body:[244,244,246],tail:[60,60,70],belly:[120,120,128],name:''},
 cessna:{body:[246,246,246],tail:[200,30,30],belly:[200,30,30],name:''}};
const AIRPORTS={
 cvg:{id:'cvg',code:'CVG',name:'Cincinnati/Northern Kentucky International Airport',short:'CVG Airport',place:'CVG Airport · Hebron, KY',zone:'c',h:46,door:[-780,1100],
  box:{x0:-1460,x1:-440,z0:940,z1:1935},
  runways:[rwAB('18R/36L',[-1330,1120],[-1330,1660],45),rwAB('18C/36C',[-1000,1010],[-1000,1745],45),rwAB('18L/36R',[-560,1060],[-560,1737],45),rwAB('9/27',[-1418,1720],[-627,1720],45)],
  // buildings [x0,z0,x1,z1,height,kind,label]
  blds:[[-850,1110,-710,1182,18,'terminal','CVG · TERMINAL'],[-892,1240,-678,1262,9,'concourse','CONCOURSE A'],[-906,1395,-664,1423,10,'concourse','CONCOURSE B'],
   [-905,1030,-796,1094,14,'garage','PARKING'],[-1250,1400,-1060,1560,22,'cargo','DHL'],[-1230,1850,-760,1905,24,'cargo','AMAZON AIR'],
   [-690,1110,-640,1150,8,'fire','ARFF STATION 1'],[-1420,980,-1360,1040,10,'hangar',''],[-1340,980,-1280,1040,10,'hangar','']],
  tower:{x:-660,z:1185,h:72},tanks:[[-1400,1080],[-1380,1080],[-1400,1100],[-1380,1100]],
  aprons:[[-930,1100,-640,1460],[-1260,1560,-1050,1655],[-1240,1765,-750,1845],[-1430,1045,-1260,1075]],
  gates:(()=>{const g=[],L=['delta','american','united','southwest','allegiant','frontier','breeze','delta','american','southwest','united','delta','allegiant','frontier','delta','american','southwest','united','breeze','delta'];let k=0;
   for(let x=-865;x<=-705;x+=40){g.push([x,1240-22,0,'jet',L[k++%L.length]]);g.push([x,1262+22,Math.PI,'jet',L[k++%L.length]]);}
   for(let x=-880;x<=-690;x+=48){g.push([x,1395-22,0,'jet',L[k++%L.length]]);g.push([x,1423+22,Math.PI,'jet',L[k++%L.length]]);}
   for(let x=-1225;x<=-1085;x+=56)g.push([x,1560+30,Math.PI,'cargo','dhl']);
   for(let x=-1205;x<=-780;x+=70)g.push([x,1850-30,0,'cargo',x<-1100?'atlas':'amazon']);return g;})(),
  roads:{NS:[['Terminal Dr',-780,960,1105],['DHL Rd',-1170,960,1395],['Donaldson Hwy',-470,960,1915]],EW:[['Airport Blvd',960,-1170,-470],['Amazon Way',1915,-1250,-470],['',1105,-780,-780],['',1395,-1170,-1170]]},
  // I-71/75 south out of Covington, then I-275 west round the hills to the airport's front door
  path:{name:'I-71/75 · I-275',pts:[[-72,780,0],[-80,880,90],[-240,975,160],[-470,960,0]],local:false},
  traffic:{every:38,kinds:['jet','jet','cargo','jet']}},
 luk:{id:'luk',code:'LUK',name:'Lunken Airport',short:'Lunken Airport',place:'Lunken Airport',zone:'c',h:null,door:[1950,304],
  box:{x0:1886,x1:3440,z0:-250,z1:248},
  runways:[rwAB('3R/21L',[3228,140],[3418,-189],34),rwAB('7/25',[2860,-110],[3186,-229],30)],
  blds:[[2200,-262,2330,-215,11,'hangar','P&G'],[2060,-262,2160,-222,9,'hangar',''],[1950,-262,2040,-228,8,'hangar',''],[2360,-250,2430,-222,7,'fbo','LUNKEN FBO']],
  tower:{x:2470,z:-238,h:24},tanks:[],
  aprons:[[1890,-215,2480,-80]],
  gates:[[1960,-160,Math.PI/2,'cessna','cessna',150],[1990,-160,Math.PI/2,'cessna','cessna',150],[2020,-160,Math.PI/2,'cessna','cessna',150],[2050,-160,Math.PI/2,'cessna','cessna',150],
   [2080,215,-Math.PI/2,'cessna','cessna',150],[2120,218,-Math.PI/2,'cessna','cessna',150],[2240,-190,Math.PI,'bizjet','pg'],[2290,-190,Math.PI,'bizjet','pg'],[2400,-170,Math.PI,'bizjet','biz']],
  traffic:{every:55,kinds:['cessna','cessna','bizjet']}},
 ind:{id:'ind',code:'IND',name:'Indianapolis International Airport',short:'IND Airport',place:'Indianapolis International Airport',zone:'n',h:null,door:[-5040,-1532],
  box:{x0:-5610,x1:-4640,z0:-1925,z1:-1015},
  runways:[rw('5L/23R',-5213,-1563,45,760,45),rw('5R/23L',-4987,-1337,45,677,45),rw('14/32',-5398,-1632,135,493,45)],
  blds:[],obl:[{x:-5100,z:-1450,len:190,dep:44,yaw:Math.PI/4,h:20,kind:'terminal',label:'COL. H. WEIR COOK TERMINAL'},{x:-4885,z:-1215,len:170,dep:60,yaw:Math.PI/4,h:20,kind:'cargo',label:'FEDEX'},
   {x:-5164,z:-1457,len:70,dep:40,yaw:Math.PI/4,h:16,kind:'garage',label:'PARKING'}],
  tower:{x:-5025,z:-1585,h:100},tanks:[[-4760,-1105],[-4740,-1105],[-4760,-1085]],
  aprons:[],oaprons:[{x:-5048,z:-1398,len:200,dep:70,yaw:Math.PI/4},{x:-4842,z:-1172,len:180,dep:60,yaw:Math.PI/4}],
  gates:(()=>{const g=[],L=['southwest','american','delta','united','southwest','allegiant'];const [dx,dz]=hd(45),[px,pz]=hd(135);
   for(let i=0;i<6;i++){const t=(i-2.5)*32,x=-5100+dx*t+px*(22+21),z=-1450+dz*t+pz*(22+21);g.push([x,z,Math.atan2(-px,-pz),'jet',L[i]]);}
   for(let i=0;i<3;i++){const t=(i-1)*52,x=-4885+dx*t+px*(30+30),z=-1215+dz*t+pz*(30+30);g.push([x,z,Math.atan2(-px,-pz),'cargo','fedex']);}return g;})(),
  solar:{x0:-5420,x1:-5230,z0:-1080,z1:-1022},
  roads:{NS:[['',-5040,-1530,-1530]],EW:[['',-1530,-5040,-5040]]},
  path:{name:'I-70',pts:[[-4430,-1830,0],[-4560,-1790,140],[-4760,-1680,160],[-4900,-1590,120],[-5040,-1530,0]],local:false},
  traffic:{every:48,kinds:['jet','jet','cargo']}},
 gyy:{id:'gyy',code:'GYY',name:'Gary/Chicago International Airport',short:'Gary/Chicago Airport',place:'Gary/Chicago Airport · Gary, IN',zone:'k',h:null,door:[-7420,-8448],
  box:{x0:-7495,x1:-6900,z0:-8800,z1:-8400},
  runways:[rw('12/30',-7212,-8610,120,600,45),rw('2/20',-7422,-8640,20,245,30)],
  blds:[[-7400,-8466,-7322,-8430,9,'terminal','GARY/CHICAGO'],[-7312,-8466,-7244,-8430,11,'cargo','UPS'],[-7230,-8470,-7190,-8432,10,'hangar','']],
  tower:{x:-7180,z:-8452,h:30},tanks:[],
  aprons:[[-7395,-8560,-7250,-8468]],
  gates:[[-7370,-8492,0,'cargo','ups'],[-7310,-8492,0,'cargo','ups'],[-7266,-8484,0,'bizjet','biz']],
  roads:{NS:[['Clark Rd',-7420,-8445,-8390]],EW:[['',-8445,-7420,-7420]]},
  traffic:{every:80,kinds:['cargo','bizjet','cessna']}}};
const LIST=Object.values(AIRPORTS);
// the playable box round each airport (indy.js adds them to REGIONS)
const REGIONS=LIST.map(a=>({...a.box,name:a.short}));
const inBox=(a,x,z,m=0)=>x>a.box.x0-m&&x<a.box.x1+m&&z>a.box.z0-m&&z<a.box.z1+m;
const airportAt=(x,z,m=0)=>LIST.find(a=>inBox(a,x,z,m))||null;
// the ground under CVG: a plateau (terrain.js uses PADS: inside = flat at h, fading out over `b` metres)
const PADS=[{...AIRPORTS.cvg.box,h:AIRPORTS.cvg.h,b:90}];
// a point on a runway? -> {a: airport, r: runway, along (m from a), off (m to the side)}
function runwayAt(x,z,m=0){for(const ap of LIST){if(!inBox(ap,x,z,40))continue;for(const r of ap.runways){const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],L=r.len,ux=dx/L,uz=dz/L,px=x-r.a[0],pz=z-r.a[1],al=px*ux+pz*uz,off=-px*uz+pz*ux;
  if(al>-m-8&&al<L+m+8&&Math.abs(off)<r.w/2+m)return {a:ap,r,along:al,off};}}return null;}
// collision boxes: the buildings, the tower, the fuel tanks; a turned building (IND's) as strips along its length
function obCorners(o){const c=Math.cos(o.yaw),s=Math.sin(o.yaw),ax=[s,c],ay=[c,-s],P=(u,v)=>[o.x+ax[0]*u+ay[0]*v,o.z+ax[1]*u+ay[1]*v];return [P(o.len/2,o.dep/2),P(o.len/2,-o.dep/2),P(-o.len/2,-o.dep/2),P(-o.len/2,o.dep/2)];}
function solids(){const box=[];for(const ap of LIST){for(const b of ap.blds)box.push({x0:b[0],z0:b[1],x1:b[2],z1:b[3],top:b[4],kind:'bldg'});
  for(const o of ap.obl||[]){const n=Math.ceil(o.len/12),c=Math.cos(o.yaw),s=Math.sin(o.yaw);for(let i=0;i<n;i++){const u=-o.len/2+(i+.5)*o.len/n,cx=o.x+s*u,cz=o.z+c*u,hx=Math.abs(c)*o.dep/2+Math.abs(s)*o.len/n/2,hz=Math.abs(s)*o.dep/2+Math.abs(c)*o.len/n/2;box.push({x0:cx-hx*.8,x1:cx+hx*.8,z0:cz-hz*.8,z1:cz+hz*.8,top:o.h,kind:'bldg'});}}
  if(ap.tower){const t=ap.tower;box.push({x0:t.x-3,x1:t.x+3,z0:t.z-3,z1:t.z+3,top:t.h+6,kind:'bldg'});}
  for(const [x,z] of ap.tanks||[])box.push({x0:x-7,x1:x+7,z0:z-7,z1:z+7,top:9,kind:'bldg'});}return box;}
Object.assign(exports,{solids,obCorners,AIRPORTS,LIST,AIRLINES,REGIONS,PADS,inBox,airportAt,runwayAt,hd,rw,rwAB});
