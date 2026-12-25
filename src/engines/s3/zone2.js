// ZONE 2, "SHAMB VEGAS" (owner, Dec 24: "Neon casino city", 3 acts + boss). Our own maps, drawn with the city theme (cityArt.js).
//   Act 1  NEON STRIP      the street, loop 1, a slot cage, the plunger shaft to the rooftops, turning cards over a gap, the neon tube, the first
//                          flippers, bumper alley, loop 2, the sign
//   Act 2  PINBALL PALACE  a corkscrew ramp, the big table (flippers, bumpers, a slingshot plunger), roulette wheels over a pit, slots, the double
//                          loop, the mini-boss, the sign
//   Act 3  THE HOUSE       short and fast: downhill, loop, corkscrew, wheels, the last tube, then the slot machine that runs the city; the capsule
// A tiny track builder keeps the maps readable: B walks left to right (flat, ease, cliff) and remembers named places; machines and rings are put
// relative to those places. build(act) gives the terrain (once) and a fresh list of objects for every run, like zone 1.
const {Terrain,arc,ease}=require("src/engines/s3/terrain.js");
const R=112,BAND=24,FOOT=40,OV=.35,TH=28,H=2600,G=1500;
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const tubePoly=L=>{const up=[],dn=[];L.forEach(([x,y],i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;up.push([x-nx*TH,y-ny*TH]);dn.push([x+nx*TH,y+ny*TH]);});return [...up,...dn.reverse()];};
function footPoly(cx,fy,s){const cy=fy-R,RB=R+BAND,ac=Math.asin(Math.min(1,R/RB)),a0=s>0?ac:Math.PI-ac,a1=s>0?Math.PI*.17:Math.PI*.83,pts=[];for(let k=0;k<=12;k++){const a=a0+(a1-a0)*k/12;pts.push([cx+Math.cos(a)*RB,cy+Math.sin(a)*RB]);}
 const [tx,ty]=pts[pts.length-1],ex=tx+s*FOOT,qx=tx+s*FOOT*.12;for(let k=1;k<=10;k++){const u=k/10;pts.push([(1-u)*(1-u)*tx+2*(1-u)*u*qx+u*u*ex,(1-u)*(1-u)*ty+2*(1-u)*u*fy+u*u*fy]);}pts.push([ex,fy+4],[pts[0][0],fy+4]);return pts;}
function track(){const S=[[0,G]],B={x:0,y:G,S,at:{},loops:[],tubes:[],ledges:[],corks:[],o:[],signs:[],pits:[],arena:null,wet:[]};
 B.flat=n=>{B.x+=n;S.push([B.x,B.y]);return B;};B.ease=(n,dy)=>{S.push(...ease(B.x,B.y,B.x+n,B.y+dy).slice(1));B.x+=n;B.y+=dy;return B;};B.cliff=dy=>{B.y+=dy;S.push([B.x,B.y]);return B;};B.mark=k=>{B.at[k]=[B.x,B.y];return B;};
 B.loop=()=>{B.flat(R+BAND+70);B.loops.push([B.x,B.y]);return B.flat(R+BAND+90);};
 B.gy=x=>{for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i];if(x<=b[0]&&b[0]>a[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return B.y;};
 // things, by name
 const o=B.o;B.put=(type,x,y,more)=>{const q={type,x,y,...more};o.push(q);return q;};B.ring=(x,y)=>B.put('ring',x,y);B.row=(x,y,n,dx=24,dy=0)=>{for(let k=0;k<n;k++)B.ring(x+k*dx,y+k*dy);};B.land=(x,n,dx=30,up=24)=>{for(let k=0;k<n;k++)B.ring(x+k*dx,B.gy(x+k*dx)-up);};B.arch=(x,y,r,n=7)=>{for(let k=0;k<n;k++){const a=Math.PI+k/(n-1)*Math.PI;B.ring(x+Math.cos(a)*r,y+Math.sin(a)*r);}};
 B.mon=(x,y,item)=>B.put('monitor',x,y-16,{item});B.bad=(kind,x,y,m)=>B.put('badnik',x,y,{kind,...m});B.spring=(x,y,dir,color)=>B.put('spring',x,y-(dir==='up'?4:8),{dir,color});B.spikes=(x,y,w=64)=>B.put('spikes',x,y-8,{dir:'up',w,h:16});B.post=(x,y)=>B.put('starpost',x,y-24);
 B.bump=(x,y,look,r)=>B.put('bumper',x,y,{look,r});B.flip=(x,y,dir,len)=>B.put('flipper',x,y,{dir,len});B.plunge=(x,y,dir)=>B.put('plunger',x,y,{dir});B.wheel=(x,y,r,sp)=>B.put('wheel',x,y,{r,sp});B.slots=(x,y,out)=>B.put('slots',x,y,{out});
 B.card=(x,y,w,phase,look)=>B.put('platform',x,y+8,{move:'card',w,h:16,phase,look});B.plat=(x,y,w,m)=>B.put('platform',x,y+8,{w,h:16,...m});
 B.ledge=(x0,x1,y,kind='roof')=>B.ledges.push([x0,x1,y,kind]);B.tube=L=>{B.tubes.push(L);const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]);B.put('tube',(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,{w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)+120,dir:1,min:8,path:L});};
 B.cork=(x,y,turns)=>{B.corks.push({x0:x,y,turns});B.put('corkscrew',x,y,{x0:x,turns,turn:480,r:64});};B.sign=(kind,x,y,m)=>B.signs.push({type:'city-'+kind,x,y,...m});B.loopRings=()=>{for(const [cx,fy] of B.loops)for(let k=0;k<12;k++){const a=Math.PI/2+k/12*Math.PI*2;B.ring(cx+Math.cos(a)*(R-19),fy-R+Math.sin(a)*(R-19));}};
 // a pit with a pair of flippers across it: the drain below has a red spring back up
 B.pinpit=(w,deep=230)=>{const x=B.x,y=B.y;B.cliff(deep).flat(w).cliff(-deep);B.pits.push([x,x+w]);B.flip(x+2,y+20,1,w*.36);B.flip(x+w-2,y+20,-1,w*.36);B.spring(x+w/2,y+deep,'up','red');B.row(x+w/2-60,y+deep-24,2,24);return [x,x+w,y];};
 return B;}
// ================================================================ the maps
function act1(){const B=track();
 // the street, a rise under the first signs, the long slope into loop 1
 B.flat(620).ease(300,-90).mark('rise').flat(260).ease(620,270).mark('low').flat(140).loop().mark('after1').flat(420).ease(380,-180).mark('street').flat(560);
 B.row(220,G-24,6);B.arch(1010,G-150,80);B.bump(930,G-200,'chip');B.bump(1040,G-236,'star');B.bump(1150,G-200,'chip');B.land(1240,16,34);B.bad('charger',B.at.after1[0]+240,B.at.after1[1]-14,{dir:-1});B.row(B.at.after1[0]+60,B.at.after1[1]-24,6);
 {const [x,y]=B.at.street;B.slots(x+250,y-118);B.row(x+60,y-24,5);B.mon(x+440,y,'rings');}
 // the shaft: a plunger throws you up to the rooftops (or the spring beside it, if you would rather)
 B.mark('shaft');{const [x,y]=B.at.shaft;B.plunge(x-22,y-10,'up');B.spring(x-150,y,'up','red');B.bump(x-120,y-250,'dice');B.bump(x-190,y-330,'chip');B.row(x-22,y-110,5,0,-46);}
 B.cliff(-420).mark('roof').flat(720);{const [x,y]=B.at.roof;B.post(x+110,y);B.land(x+190,8,32);B.bad('charger',x+430,y-14,{dir:-1});B.bad('flyer',x+560,y-120,{w:12,h:12});}
 // turning cards over the alley; fall in and a red spring sends you back up
 B.mark('cards').cliff(300).flat(820).cliff(-300).mark('roof2');{const [x,y]=B.at.cards;const y2=y;[110,270,430,590,730].forEach((d,k)=>{B.card(x+d,y2-6-(k%2)*26,92,k*46);B.row(x+d-24,y2-52-(k%2)*26,3,24);});B.spring(x+798,y2+300,'up','red');B.row(x+120,y2+276,10,30);B.bad('shooter',x+440,y2+300-16);B.mon(x+60,y2+300,'lightning');B.pits.push([x,x+820]);}
 B.flat(420).mark('tubeIn');
 // the neon tube: in through the roof, down the inside of the tower, out onto the street
 {const [x,y]=B.at.tubeIn,g2=y+620;const L=[[x-60,y-TH],[x+110,y-TH],...ease(x+110,y-TH,x+420,y+190).slice(1),[x+560,y+190],...ease(x+560,y+190,x+900,y+430).slice(1),[x+1010,y+430],...ease(x+1010,y+430,x+1300,g2-TH).slice(1),[x+1460,g2-TH]];
  B.flat(1300).cliff(620).mark('low2').flat(160);B.tube(L);B.bump(x+300,y-160,'star');B.bump(x+430,y-220,'chip');B.bump(x+560,y-160,'star');B.arch(x+430,y-90,110,8);B.mon(x+900,y,'shoes');B.row(x+650,y-24,6);B.bad('flyer',x+1100,y-110,{w:12,h:12});}
 B.flat(260).loop().mark('after2').flat(380);{const [x,y]=B.at.after2;B.row(x+40,y-24,6);B.post(x+300,y);}
 // the first flippers, then bumper alley: a valley with bumpers over it
 {const [a,b,y]=B.pinpit(260);B.bump((a+b)/2,y-250,'star',20);B.bump(a+72,y-330,'chip');B.bump(b-72,y-330,'chip');B.arch((a+b)/2,y-120,84,7);}
 B.flat(420).mark('alley').ease(420,170).flat(520).ease(420,-170).mark('alleyEnd').flat(300);{const [x,y]=B.at.alley;B.bump(x+480,y-10,'dice');B.bump(x+680,y-60,'chip',22);B.bump(x+880,y-10,'dice');B.bump(x+580,y-150,'star');B.bump(x+780,y-150,'star');B.row(x+500,y+146,12,30);B.ledge(x+520,x+840,y-230,'float');B.row(x+560,y-254,8,32);B.mon(x+800,y-230,'star');B.bad('thrower',x+960,y+60);}
 {const [x,y]=B.at.alleyEnd;B.slots(x+140,y-118,'right');}
 B.ease(500,200).flat(120).loop().mark('last').flat(520).mark('end').flat(620);{const [x,y]=B.at.last;B.row(x+60,y-24,8);B.bad('charger',x+380,y-14,{dir:-1});}
 B.put('sign',B.at.end[0]+160,B.at.end[1]-24);B.loopRings();return {B,act:1,name:'NEON STRIP'};}
function act2(){const B=track();
 // a run-up into the corkscrew ramp over the low road
 B.flat(520).ease(420,120).flat(260).ease(340,-150).mark('ramp').cliff(190).flat(960).mark('rampEnd').cliff(-190).flat(380);{const [x,y]=B.at.ramp;B.cork(x-6,y,2);B.row(200,G-24,5);B.land(600,12,32);B.row(x+80,y+166,14,56);B.spring(x+900,y+190,'up','red');B.bad('charger',x+520,y+176,{dir:-1});B.mon(x+300,y+190,'fire');B.row(x+1010,y-24,8);}
 // the big table: three flipper pits in a row under a sky of bumpers
 B.mark('table');for(let k=0;k<3;k++){const [a,b,y]=B.pinpit(270,240);const m=(a+b)/2;B.bump(m,y-250-k*14,k%2?'dice':'star',22);B.bump(m-60,y-336-k*14,'chip');B.bump(m+60,y-336-k*14,'chip');B.arch(m,y-120,76,7);B.flat(k<2?190:300);}
 {const [x,y]=B.at.table;B.ledge(x+220,x+1180,y-470,'roof');B.row(x+280,y-494,20,42);B.mon(x+700,y-470,'life');B.mon(x+1090,y-470,'shoes');B.slots(x+500,y-588);}
 // a slingshot plunger over the drop, the lower hall, slots
 B.mark('sling');{const [x,y]=B.at.sling;B.post(x-190,y);B.plunge(x-26,y-10,'ur');B.row(x+60,y-150,7,46,-10);}
 B.cliff(260).flat(700).cliff(-260).mark('hall').flat(560);{const [x,y]=B.at.sling;B.spring(x+650,y+260,'up','red');B.row(x+80,y+236,12,40);B.bad('shooter',x+320,y+260-16);B.bad('charger',x+500,y+246,{dir:-1});const [hx,hy]=B.at.hall;B.slots(hx+200,hy-118);B.bad('flyer',hx+420,hy-130,{w:12,h:12});B.land(hx+280,8,28);}
 // roulette wheels over the pit
 B.mark('wheels').cliff(330).flat(760).cliff(-330).mark('over').flat(420);{const [x,y]=B.at.wheels;B.wheel(x+150,y+10,62,.034);B.wheel(x+390,y-40,62,.034);B.wheel(x+625,y+10,62,.034);for(const [a,b] of [[150,10],[390,-40],[625,10]])for(let k=0;k<8;k++){const q=k/8*Math.PI*2;B.ring(x+a+Math.cos(q)*36,y+b+Math.sin(q)*36);}B.spikes(x+250,y+330,96);B.spikes(x+500,y+330,96);B.spring(x+710,y+330,'up','red');B.spring(x+40,y+330,'up','red');B.pits.push([x,x+760]);const [ox,oy]=B.at.over;B.post(ox+120,oy);B.row(ox+200,oy-24,6);}
 // down through the tower in the tube, then the double loop
 {const [x,y]=[B.x,B.y],g2=y+430;const L=[[x-60,y-TH],[x+90,y-TH],...ease(x+90,y-TH,x+430,y+210).slice(1),[x+520,y+210],...ease(x+520,y+210,x+860,g2-TH).slice(1),[x+1010,g2-TH]];B.flat(860).cliff(430).flat(150);B.tube(L);B.mon(x+500,y,'lightning');B.row(x+200,y-24,8,34);B.bump(x+640,y-130,'dice');B.bad('flyer',x+720,y-140,{w:12,h:12});}
 B.flat(140).loop().loop().mark('after').flat(420);{const [x,y]=B.at.after;B.row(x+40,y-24,8);}
 // cards up to the balcony (rings and a shield), then the arena
 {const [x,y]=B.at.after;B.card(x+130,y-90,88,0);B.card(x+250,y-170,88,60);B.ledge(x+320,x+620,y-240,'float');B.row(x+350,y-264,9,28);B.mon(x+590,y-240,'bubble');}
 B.mark('pre').flat(260);B.post(B.at.pre[0]+80,B.y);B.mon(B.at.pre[0]+190,B.y,'rings');B.arena=[B.x,B.x+430];B.put('boss',B.x+215,B.y-170,{kind:'mini',x0:B.x,x1:B.x+430,gy:B.y});B.flat(430).mark('end').flat(620);B.put('sign',B.at.end[0]+190,B.at.end[1]-24);B.loopRings();return {B,act:2,name:'PINBALL PALACE'};}
function act3(){const B=track();
 B.flat(420).ease(260,-110).flat(180).ease(760,380).mark('low').flat(120).loop().mark('after').flat(300).ease(420,-300).mark('top').flat(300);{const [x,y]=B.at.low;B.row(180,G-24,5);B.mon(330,G,'shoes');B.land(900,16,36);B.bump(x-200,y-260,'star');B.bump(x-90,y-220,'chip');const [ax,ay]=B.at.after;B.row(ax+40,ay-24,6);B.bad('charger',ax+260,ay-14,{dir:-1});}
 // corkscrew over the fountains
 B.mark('ramp').cliff(200).flat(960).cliff(-200).flat(320);{const [x,y]=B.at.ramp;B.cork(x-6,y,2);B.row(x+90,y+176,14,56);B.spring(x+900,y+200,'up','red');B.bad('shooter',x+480,y+200-16);B.wet.push([x,x+960,y+140,y+200]);}
 // wheels and cards, high over the strip
 B.mark('wheels').cliff(340).flat(900).cliff(-340).mark('over').flat(340);{const [x,y]=B.at.wheels;B.wheel(x+150,y+10,62,.036);B.card(x+330,y-30,92,0);B.card(x+470,y-60,92,60);B.wheel(x+660,y-20,62,.036);B.row(x+306,y-78,3,24);B.row(x+446,y-108,3,24);B.spikes(x+300,y+340,96);B.spikes(x+560,y+340,96);B.spring(x+850,y+340,'up','red');B.spring(x+40,y+340,'up','red');B.pits.push([x,x+900]);const [ox,oy]=B.at.over;B.post(ox+110,oy);B.slots(ox+220,oy-118,'right');}
 // the last tube, dropping under the city
 {const [x,y]=[B.x,B.y],g2=y+520;const L=[[x-60,y-TH],[x+90,y-TH],...ease(x+90,y-TH,x+380,y+240).slice(1),[x+470,y+240],...ease(x+470,y+240,x+820,g2-TH).slice(1),[x+980,g2-TH]];B.flat(820).cliff(520).flat(160);B.tube(L);B.mon(x+400,y,'fire');B.row(x+140,y-24,7,34);B.bad('flyer',x+640,y-120,{w:12,h:12});}
 B.flat(160).loop().mark('run').flat(420);{const [x,y]=B.at.run;B.row(x+40,y-24,8);B.post(x+260,y);B.mon(x+360,y,'rings');}
 B.arena=[B.x,B.x+640];B.put('boss',B.x+320,B.y-176,{kind:'house',x0:B.x,x1:B.x+640,gy:B.y});B.flat(640).mark('end').flat(620);B.put('capsule',B.at.end[0]+240,B.at.end[1]);B.loopRings();return {B,act:3,name:'THE HOUSE'};}
// ================================================================ map -> terrain, scenery
const MAPS=[act1,act2,act3],built={};
function terrain(m){const {B}=m,W=Math.ceil(B.x/16)*16;const T=new Terrain(W,H);T.poly([...B.S,[W,B.y],[W,H],[0,H]]);for(const L of B.tubes)T.poly(tubePoly(L),'all','cut');
 for(const [cx,fy] of B.loops){const cy=fy-R;T.poly([...arc(cx,cy,R+BAND,-Math.PI/2-OV,Math.PI/2),...arc(cx,cy,R,Math.PI/2,-Math.PI/2-OV)],'a');T.poly([...arc(cx,cy,R+BAND,Math.PI/2,Math.PI*1.5+OV),...arc(cx,cy,R,Math.PI*1.5+OV,Math.PI/2)],'b');T.poly(footPoly(cx,fy,1),'a');T.poly(footPoly(cx,fy,-1),'b');}
 for(const [x0,x1,y] of B.ledges)T.poly(rect(x0,y,x1,y+16),'top');return {T:T.build(),W};}
function scenery(m,W){const {B}=m,out=[];let r=4099*m.act;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,near=(x,p)=>B.loops.some(([cx])=>Math.abs(x-cx)<R+BAND+FOOT+30+p)||B.pits.some(([a,b])=>x>a-30-p&&x<b+30+p)||B.arena&&x>B.arena[0]-60-p&&x<B.arena[1]+60+p||B.corks.some(c=>x>c.x0-90&&x<c.x0+1060);
 for(const [cx,fy] of B.loops)out.push({type:'loopfoot',cx,cy:fy-R,R,B:BAND,fy,side:1,poly:footPoly(cx,fy,1),over:true,x:cx,w:R+BAND+FOOT+20});
 for(const L of B.tubes){const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]);out.push({type:'hollow',pts:tubePoly(L),line:L,box:[Math.min(...xs),Math.min(...ys)-60,Math.max(...xs),Math.max(...ys)+60]});out.push({type:'city-tubefront',line:L,front:true,box:[Math.min(...xs),Math.min(...ys)-60,Math.max(...xs),Math.max(...ys)+60],x:xs[0],w:Math.max(...xs)-xs[0]});}
 for(const [a,b,y0,y1] of B.wet)out.push({type:'lake',x:a,y:y0,w:b-a,h:y1-y0});
 // tall signs and palms on flat ground, small things between them
 let k=0;for(let x=150;x<W-260;x+=230+rnd()*260){if(near(x,30)||Math.abs(B.gy(x+40)-B.gy(x-40))>4)continue;const y=B.gy(x),q=rnd();out.push(q<.34?{type:'palm',x,y:y+4,s:.9+rnd()*.3,flip:rnd()<.5,alt:rnd()<.4}:{type:'city-sign',x,y,n:k++%6});}
 for(let x=240;x<W-200;x+=80+rnd()*170){if(near(x,0)||Math.abs(B.gy(x+24)-B.gy(x-24))>4)continue;const q=rnd();out.push({type:q<.45?'bush':q<.75?'flower':'totem',x,y:B.gy(x)});}
 for(const [x0,x1,y,kind] of B.ledges)out.push({type:'land',x0,x1,y,x:x0,w:x1-x0,depth:kind==='roof'?34:26,front:true});for(const s of B.signs)out.push(s);return out;}
function buildZone2(act){const m=MAPS[act-1](),c=built[act]||(built[act]=terrain(m)),{B}=m;
 return {T:c.T,objs:B.o,switchers:B.loops.flatMap(([cx,fy])=>{const cy=fy-R;return [{x:cx,y0:cy-R-60,y1:cy-R*.3,left:'b',right:'a'},{x:cx+R+70,y0:cy-R,y1:fy+40,left:'a',right:'a'},{x:cx-R-70,y0:cy-R,y1:fy+40,left:'a',right:'a'}];}),decor:scenery(m,c.W),start:{x:120,y:G-19},bounds:{x0:0,x1:c.W,y0:0,y1:H-80},bottom:H-80,ref:G+40,zone:'SHAMB VEGAS',sub:m.name,theme:'city',act,B,marks:Object.entries(B.at).map(([k,[x]])=>[x,k])};}
Object.assign(exports,{buildZone2,buildZone2Act1:()=>buildZone2(1),buildZone2Act2:()=>buildZone2(2),buildZone2Act3:()=>buildZone2(3),G});
