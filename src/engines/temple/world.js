// LEGENDS OF THE HIDDEN TEMPLE: the whole temple as one set (owner, Dec 27: "as close to the real show as possible... the framing of the shots and
// cuts... this side view of the temple at the end"). On TV it was one long open front, two storeys of six rooms between painted plaster walls under
// broken crowns, Olmec on his steps at the RIGHT end with the stairs and the gate next to him, and the camera went along to the LEFT with the runner.
// So here: real walls, floors and ladders between the rooms, and a camera anywhere in it.
//   const WD=makeWorld(G,{SET,P,RM,S});  WD.draw(x,W,H,T,cam,{relicKind,...})  cam = {x,y,k} = the middle of the picture in temple units, px per unit
//   cameras: WD.room(W,H,i) WD.gate(W,H) WD.all(W,H,i) (the side view) WD.follow(W,H,T) (the run's own camera)  WD.rect(W,H,cam,i) = a room on the screen
// Column 0 stands at the right (temple.js MIR): the rooms downstairs are drawn as they are, those upstairs mirrored.
const {RW,RH,FL,COLS,ROWS,MIR,CROSS,OPP,EXIT}=require('src/engines/temple/temple.js');
const {block,wall,glyph,leaf,frond,lin,rad,rng,rough,cv,GREEN}=require('src/engines/temple/set.js');
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const GAP=30,PX=RW+GAP,PY=RH+GAP,TW=COLS*PX-GAP,TH=ROWS*PY-GAP,GND=(ROWS-1)*PY+FL+4,UP=FL+4,OX=TW+520,X1=TW+780,KX=TW+372;
const leftOf=i=>(COLS-1-i%COLS)*PX,rowOf=i=>Math.floor(i/COLS),wx=(i,x)=>leftOf(i)+(MIR(i)?x:RW-x),wy=(i,y)=>rowOf(i)*PY+y;
const mixCam=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),k:Math.exp(lerp(Math.log(a.k),Math.log(b.k),k))});
const PL={tan:['#cfa06a','#93673c','#4a2d17'],rust:['#bb6440','#7d3823','#36140b'],stone:['#a9a08f','#6c665b','#322d27'],teal:['#74aa9a','#416f65','#1b3430'],plum:['#8a6a8e','#553c5c','#251828'],ochre:['#d8ab58','#9c7130','#4c3212']};
// a piece of painted, broken plaster: P = its outline
function plaster(g,P,c,{seed=1,line=true}={}){const [L,M,D]=PL[c],r=rng(seed),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),u=Math.min(...ys),v=Math.max(...ys),path=()=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();};
 g.save();path();g.fillStyle=lin(g,a,u,b,v,[[0,L],[.45,M],[1,D]]);g.fill();g.clip();rough(g,a,u,b-a,v-u,1.5);for(let i=0;i<(b-a)*(v-u)/5200;i++){g.fillStyle=`rgba(${r()<.5?'30,18,10':'240,215,170'},${.05+r()*.1})`;g.beginPath();g.ellipse(lerp(a,b,r()),lerp(u,v,r()),14+r()*40,8+r()*24,r()*3,0,7);g.fill();}g.strokeStyle='rgba(20,10,4,.42)';g.lineWidth=1.6;for(let i=0;i<(b-a)/90;i++){let x=lerp(a,b,r()),y=lerp(u,v,r());g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){x+=(r()-.5)*40;y+=10+r()*22;g.lineTo(x,y);}g.stroke();}g.restore();if(line){path();g.lineWidth=3;g.strokeStyle='rgba(18,9,4,.85)';g.stroke();}}
// a stepped border like the ones painted on the walls
function steps(g,x,y,n,s,col,dir=1){g.strokeStyle=col;g.lineWidth=s*.42;g.lineJoin='miter';g.beginPath();g.moveTo(x,y);for(let i=0;i<n;i++){g.lineTo(x+dir*s*(i*2+1),y+(i%2?0:-s));g.lineTo(x+dir*s*(i*2+2),y+(i%2?0:-s));if(i<n-1)g.lineTo(x+dir*s*(i*2+2),y+(i%2?-s:0));}g.stroke();}
function makeWorld(G,{SET,P,RM,S}){
 const t=()=>G.T,keep=SET.keep,tall=(W,H)=>W<H*1.05;
 // ---- cameras. A phone held upright sees the room across its width and the storey above or below; sideways the rooms left and right
 function room(W,H,i,z=1){const T=tall(W,H),k=(T?Math.min(W/(RW+22),H*.46/RH):Math.min((H-20)/(RH+16),W*.8/RW))*z,cy=T?(MIR(i)?.52:.41):.5;return {x:leftOf(i)+RW/2,y:rowOf(i)*PY+RH/2+(.5-cy)*H/k,k};}
 function gate(W,H){const T=tall(W,H),k=T?Math.min(W/650,H/980):H/690;return T?{x:TW+345,y:GND-265+H*.03/k,k}:{x:Math.min(TW+330,X1+30-W/k/2),y:GND-268,k};}
 // the side view: all of it when the screen is wide, else as much as the height gives, round room i (-1 = Olmec's end)
 function all(W,H,i=null,zoom=1){const full=X1+90,k=(tall(W,H)?Math.max(W/full,H*.44/(TH+250)):Math.max(W/full,H*.62/(TH+250)))*zoom,half=W/k/2,c=i==null?(X1-40)/2:i<0?X1+30-half:wx(i,RW/2);return {x:W/k>=full?(X1-40)/2:clamp(c,-60+half,X1+40-half),y:TH/2-52+(tall(W,H)?H*.03/k:0),k};}
 const rect=(W,H,c,i)=>{const k=c.k;return {X:W/2+(leftOf(i)-c.x)*k,Y:H/2+(rowOf(i)*PY-c.y)*k,w:RW*k,h:RH*k,mir:!MIR(i)};};
 // the two ways in, on the screen: [stairs door, arch]
 const doors=(W,H,c)=>[[TW-24,UP-150,150,150],[TW+52,GND-132,150,136]].map(([a,b,w,h])=>({X:W/2+(a-c.x)*c.k,Y:H/2+(b-c.y)*c.k,w:w*c.k,h:h*c.k}));
 // where the runner is, in temple units
 function runner(T){const g=T.g;if(T.state==='gate'||g.room<0){const on=g.to!=null,k=on?clamp(g.inT/1.2,0,1):0;return !on?{x:TW+318,y:GND,pose:'ready',dir:-1,a:1}:g.to===0?up(k):{x:lerp(TW+318,TW+122,ez(k)),y:GND,pose:'run',dir:-1,a:1-clamp((k-.84)/.16,0,1)};}
  if(T.state==='cross'){const {from,to,side}=T.cross,k=clamp(T.sT/CROSS[side],0,1),a=[wx(from,g.x),wy(from,FL)];if(to<0)return {x:lerp(a[0],TW+58,k),y:a[1],pose:'run',dir:1,a:1};const b=[wx(to,EXIT[OPP[side]].ax+(OPP[side]==='L'?18:OPP[side]==='R'?-18:0)),wy(to,FL)];
   if(side==='L'||side==='R')return {x:lerp(a[0],b[0],k),y:a[1],pose:'run',dir:b[0]<a[0]?-1:1,a:1};return {x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],side==='U'?ez(k):k*k),pose:side==='U'?'climb':'fall',dir:-1,a:1};}
  return {x:wx(g.room,g.x),y:wy(g.room,g.y),inRoom:true};}
 // up the outside stairs: k 0..1 from the ground to the door of the Ledges
 const SX0=TW+296,SX1=TW+60;
 function up(k){k=clamp(k,0,1);const f=.12,s=.78;if(k<f)return {x:lerp(TW+318,SX0,k/f),y:GND,pose:'run',dir:-1,a:1};if(k<s){const e=(k-f)/(s-f);return {x:lerp(SX0,SX1,e),y:lerp(GND,UP,e),pose:'run',dir:-1,a:1};}return {x:lerp(SX1,TW-20,(k-s)/(1-s)),y:UP,pose:'run',dir:-1,a:1};}
 // out of the temple with the artifact: down to Kirk
 function outAt(T){const e=clamp((t()-(S.overT??t()))/1.5,0,1),upper=T.cross?.from===0;if(e>=1)return {x:KX-48,y:GND,pose:'cheer',dir:1,a:1};if(upper){const q=up(1-e);return {...q,dir:1,x:e>.84?lerp(SX0,KX-48,(e-.84)/.16):q.x};}return {x:lerp(TW+122,KX-48,e),y:GND,pose:'run',dir:1,a:clamp(e*6,0,1)};}
 // the run's own camera
 function follow(W,H,T){const g=T.g;let c;
  if(T.over&&S.overT!=null){const e=t()-S.overT,last=T.cross?.from??0;if(!T.won)return mixCam(g.room>=0?room(W,H,g.room):gate(W,H),all(W,H,g.room>=0?g.room:-1),ez(e/1.6));return mixCam(room(W,H,last),gate(W,H),ez(e/.8));}
  if(T.state==='gate'||g.room<0){const a=gate(W,H);c=g.to!=null?mixCam(a,room(W,H,g.to),ez((g.inT-.35)/.9)):a;}
  else if(T.state==='cross')c=T.cross.to<0?mixCam(room(W,H,T.cross.from),gate(W,H),.35*ez(T.sT/CROSS[T.cross.side])):mixCam(room(W,H,T.cross.from),room(W,H,T.cross.to),ez(T.sT/CROSS[T.cross.side]));
  else c=room(W,H,g.room,T.state==='guard'?1+.06*ez(T.sT*2):1);
  // the artifact in their hands: close, then the whole temple with every door flying open
  if(T.hold>0){const n=100-T.hold,q=runner(T);if(n<34)return {x:lerp(c.x,q.x,.75),y:lerp(c.y,q.y-60,.6),k:c.k*(1.55+n*.004)};if(n<92)return all(W,H,g.room,1+(n-34)*.0014);}
  return c;}
 // ---- the building, in pieces painted once
 const vines=(g,x,y,n,r,s=1)=>{for(let i=0;i<n;i++)leaf(g,x+(r()-.5)*70*s,y+r()*16,(16+r()*22)*s,PI*(.25+r()*.5),GREEN[i%3]);},trail=(g,x,y,l,r)=>{g.strokeStyle='#2c4a1c';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);const e=x+(r()-.5)*40;g.quadraticCurveTo(x+(r()-.5)*50,y+l*.5,e,y+l);g.stroke();for(let i=1;i<l/13;i++)leaf(g,lerp(x,e,i*13/l)+(r()-.5)*8,y+i*13,9+r()*9,PI*(r()<.5?.15:.85)+(r()-.5)*.6,GREEN[i%3]);};
 const pillar=n=>keep('w:pillar'+n,()=>cv(GAP*2,(RH+4)*2,g=>{g.scale(2,2);const r=rng(41+n);plaster(g,[[0,0],[GAP,0],[GAP,RH+4],[0,RH+4]],['rust','tan','stone','ochre'][n],{seed:41+n,line:false});g.fillStyle=n%2?'#8e2b1c':'#c23c26';for(let i=0;i<4;i++){g.fillRect(9,22+i*72,12,30);g.fillRect(5,34+i*72,20,6);}g.fillStyle=lin(g,0,0,GAP,0,[[0,'rgba(0,0,0,.6)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.6)']]);g.fillRect(0,0,GAP,RH+4);if(n<2)trail(g,14,-4,80+n*60,r);}));
 const slab=n=>keep('w:slab'+n,()=>cv(PX*2,GAP*2+60,g=>{g.scale(2,2);const r=rng(142+n);plaster(g,[[0,0],[PX,0],[PX,GAP],[0,GAP]],['tan','stone','rust'][n],{seed:142+n,line:false});for(let i=0;i<13;i++)steps(g,8+i*36,GAP*.62,2,8,i%2?'rgba(140,34,20,.8)':'rgba(38,84,76,.8)');g.fillStyle='rgba(255,235,190,.3)';g.fillRect(0,0,PX,3);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,GAP-6,PX,6);for(let i=0;i<4;i++)if(r()<.7)vines(g,30+r()*(PX-60),GAP-2,3,r,.8);}));
 // the broken crowns over the six columns, each one its own (0 = next to Olmec). 490 x 260, the floor of the roof at y 246
 const crown=c=>keep('w:crown'+c,()=>cv(980,540,g=>{g.scale(2,2);g.translate(10,246);const r=rng(200+c);const W0=PX;
  const base=(h,col)=>plaster(g,[[-10,8],[-10,-h],[60,-h-8],[120,-h+4],[210,-h-10],[300,-h+2],[390,-h-8],[W0+10,-h],[W0+10,8]],col,{seed:210+c});
  if(c===0){base(34,'tan');plaster(g,[[150,-20],[150,-120],[176,-120],[176,-158],[206,-158],[206,-188],[300,-188],[300,-158],[330,-158],[330,-120],[356,-120],[356,-20]],'rust',{seed:221});g.fillStyle='#0a0503';g.beginPath();g.roundRect(222,-128,62,98,[30,30,0,0]);g.fill();g.fillStyle=rad(g,253,-70,4,66,[[0,'rgba(255,190,90,.9)'],[1,'rgba(255,120,30,0)']]);g.fillRect(222,-128,62,98);for(const e of [0,1])steps(g,e?346:160,-104,2,9,'#e0b04a',e?-1:1);vines(g,160,-30,5,r);trail(g,340,-120,90,r);}
  else if(c===1){base(30,'stone');g.strokeStyle='#6a4a26';g.lineWidth=7;for(let i=0;i<6;i++){g.beginPath();g.moveTo(20+i*86,-28);g.lineTo(20+i*86,-92);g.stroke();}g.strokeStyle='#b48a52';g.lineWidth=4;for(const h of [-88,-62]){g.beginPath();for(let i=0;i<5;i++){g.moveTo(20+i*86,h);g.quadraticCurveTo(63+i*86,h+16,106+i*86,h);}g.stroke();}trail(g,192,-70,60,r);vines(g,380,-34,6,r);}
  else if(c===2){plaster(g,[[-10,8],[-10,-86],[40,-86],[40,-128],[150,-136],[164,-150],[330,-144],[340,-118],[420,-120],[420,-70],[W0+10,-66],[W0+10,8]],'ochre',{seed:223});for(let i=0;i<9;i++){const x=66+(i%5)*76+(i>4?34:0),y=i>4?-52:-104;g.fillStyle='#1a0d05';g.fillRect(x,y,30,30);g.fillStyle=`rgba(255,226,150,${.35+.4*r()})`;g.fillRect(x+4,y+4,22,22);}steps(g,20,-18,12,9,'#9c2c1c');vines(g,60,-132,5,r);trail(g,410,-100,80,r);}
  else if(c===3){plaster(g,[[-10,8],[-10,-60],[70,-60],[70,-112],[128,-112],[128,-160],[176,-160],[176,-206],[214,-206],[214,-236],[266,-236],[266,-206],[304,-206],[304,-160],[352,-160],[352,-112],[410,-112],[410,-60],[W0+10,-60],[W0+10,8]],'tan',{seed:224});g.strokeStyle='#b8301e';g.lineWidth=13;g.lineJoin='miter';for(const o of [0,34]){g.beginPath();g.moveTo(110+o,-104);g.lineTo(240,-14-o*.4);g.lineTo(370-o,-104);g.stroke();}g.fillStyle='#120804';g.beginPath();g.arc(240,-168,27,0,7);g.fill();g.fillStyle='#e8b83e';g.beginPath();g.arc(240,-168,22,0,7);g.fill();g.fillStyle='#8a5a12';for(let i=0;i<8;i++){const a=i*PI/4;g.beginPath();g.arc(240+Math.cos(a)*15,-168+Math.sin(a)*15,3,0,7);g.fill();}idol(g,36,-58,1);idol(g,436,-58,1);vines(g,140,-116,5,r);vines(g,350,-116,5,r);}
  else if(c===4){base(46,'plum');g.save();g.translate(150,-40);g.rotate(-.34);plaster(g,[[-22,20],[-22,-130],[22,-138],[22,20]],'rust',{seed:225});g.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<5;i++)g.fillRect(-22,-116+i*28,44,5);g.restore();g.fillStyle='#120a14';for(let i=0;i<4;i++){g.beginPath();g.arc(270+i*46,-22,12,0,7);g.fill();}vines(g,300,-48,7,r);trail(g,430,-46,70,r);}
  else{base(40,'stone');for(let i=0;i<3;i++){const x=90+i*140;plaster(g,[[x-26,-30],[x-22,-140],[x-34,-140],[x-34,-160],[x+34,-160],[x+34,-140],[x+22,-140],[x+26,-30]],['teal','ochre','teal'][i],{seed:226+i});}vines(g,230,-160,4,r);trail(g,370,-140,100,r);trail(g,70,-150,60,r);}}));
 const idol=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);plaster(g,[[-30,2],[-34,-54],[-20,-70],[20,-70],[34,-54],[30,2]],'stone',{seed:9});g.fillStyle='#b8301e';g.fillRect(-6,-68,12,24);g.fillStyle='#140c08';for(const e of [-1,1]){g.beginPath();g.ellipse(e*13,-38,8,5,0,0,7);g.fill();}g.fillRect(-14,-14,28,6);g.fillStyle='#8c8272';g.beginPath();g.moveTo(-5,-36);g.lineTo(5,-36);g.lineTo(9,-20);g.lineTo(-9,-20);g.fill();g.restore();};
 // right of the rooms: the stairs up to the Ledges, the arch into the Cave of Sighs, the wall of rock with Olmec on his steps. Painted in u = x - TW
 const seat=()=>keep('w:seat',()=>cv(860*1.4,1000*1.4,g=>{g.scale(1.4,1.4);g.translate(30,300);const r=rng(44);
  // the rock and the jungle behind him
  g.fillStyle=rad(g,520,240,60,470,[[0,'#4a4438'],[.55,'#26231c'],[1,'rgba(12,14,10,0)']]);g.fillRect(170,-300,680,900);for(let i=0;i<26;i++)block(g,290+r()*440,-60+r()*470,70+r()*70,46+r()*40,i%3?'dark':'gray',r,{moss:.8});g.fillStyle='rgba(8,12,8,.45)';g.fillRect(250,-120,560,720);for(let i=0;i<20;i++){const e=i%2?1:-1;frond(g,520+e*(210+r()*110),40+r()*430,80+r()*90,e>0?-PI*(.15+r()*.5):PI*(1.15+r()*.4),GREEN[i%3],r);}for(let i=0;i<9;i++)trail(g,300+i*56,-110+r()*40,120+r()*160,r);
  // his steps
  for(let i=0;i<4;i++){const y=GND-104+i*26,w=190+i*30;for(let x=520-w;x<520+w-4;x+=2*w/6)block(g,x,y,2*w/6,26,i%2?'gray':'sand',r,{moss:.35});g.fillStyle='rgba(255,240,205,.25)';g.fillRect(520-w,y,2*w,3);}
  // the tower wall behind the stairs
  plaster(g,[[-30,GND+6],[-30,-60],[60,-66],[76,-34],[118,-30],[128,80],[166,96],[176,230],[214,250],[222,GND+6]],'tan',{seed:230});steps(g,4,-22,5,9,'#a83020');for(let i=0;i<3;i++)glyph(g,64,20+i*62,44,i+2,'rgba(60,20,8,.55)');
  // the door at the top
  g.fillStyle='#7c2a1a';g.fillRect(-26,UP-134,86,134);g.fillStyle='#0a0503';g.fillRect(-18,UP-124,70,124);
  // the stairs, from the side
  const n=11,x0=296,x1=60,sw=(x0-x1)/n,sh=(GND-UP)/n;plaster(g,[[-30,UP],[60,UP],...Array.from({length:n},(_,i)=>[[x1+i*sw,UP+i*sh],[x1+(i+1)*sw,UP+i*sh],[x1+(i+1)*sw,UP+(i+1)*sh]]).flat(),[296,GND+6],[-30,GND+6]],'rust',{seed:231});for(let i=0;i<n;i++){g.fillStyle='#d6b27a';g.fillRect(x1+i*sw,UP+i*sh-1,sw+3,6);}g.fillStyle='#d6b27a';g.fillRect(-30,UP-1,94,6);
  // the arch
  g.fillStyle='#d6b27a';g.beginPath();g.roundRect(66,GND-126,122,130,[61,61,0,0]);g.fill();for(let i=0;i<7;i++){const a=PI+i*PI/6;g.strokeStyle='rgba(60,24,10,.7)';g.lineWidth=2;g.beginPath();g.moveTo(127+Math.cos(a)*50,GND-65+Math.sin(a)*50);g.lineTo(127+Math.cos(a)*61,GND-65+Math.sin(a)*61);g.stroke();}g.fillStyle='#050302';g.beginPath();g.roundRect(76,GND-116,102,120,[51,51,0,0]);g.fill();
  for(const [x,y,m] of [[20,-62,6],[150,92,5],[210,250,4],[250,GND-40,4],[330,GND-6,7],[720,GND-4,8],[770,GND-10,7]])vines(g,x,y,m,r,1.2);trail(g,-6,UP+4,120,r);trail(g,196,250,120,r);}));
 const FLR=900,ground=()=>keep('w:ground',()=>cv(FLR,260,g=>{const r=rng(45);g.fillStyle=lin(g,0,0,0,260,[[0,'#6e5438'],[.25,'#8a6a45'],[.7,'#5a4128'],[1,'#33241a']]);g.fillRect(0,0,FLR,260);rough(g,0,0,FLR,260,1.4);for(let i=0;i<60;i++){g.fillStyle=`rgba(${r()<.5?'30,18,8':'235,205,160'},${.05+r()*.08})`;g.beginPath();g.ellipse(r()*FLR,30+r()*220,20+r()*70,4+r()*10,0,0,7);g.fill();}g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,FLR,9);for(let i=0;i<30;i++){g.fillStyle=['#7a6a58','#5a4c3e','#94826a'][i%3];g.beginPath();g.ellipse(r()*FLR,14+r()*18,6+r()*16,4+r()*7,0,0,7);g.fill();}}));
 const bush=n=>keep('w:bush'+n,()=>cv(300,170,g=>{const r=rng(75+n);for(let i=0;i<9;i++)frond(g,150+(r()-.5)*90,166,60+r()*76,-PI*(.12+.76*(i+.5)/9),GREEN[(i+n)%3],r);for(let i=0;i<6;i++)leaf(g,150+(r()-.5)*150,164,34+r()*26,-PI*(.2+r()*.6),GREEN[i%3]);if(n){g.fillStyle=['#e8582a','#d0307a'][n%2];for(let i=0;i<5;i++){g.beginPath();g.ellipse(80+r()*140,60+r()*60,5,15,(r()-.5),0,7);g.fill();}}}));
 // the studio behind it: black-green leaves in blue and purple light
 const sky=(W,H)=>keep(`bg:wj:${Math.round(W)}x${Math.round(H)}`,()=>cv(Math.round(W*1.3),Math.round(H*1.1),g=>{const w=W*1.3,h=H*1.1,r=rng(8),u=Math.max(W,H)*.09;g.fillStyle=lin(g,0,0,0,h,[[0,'#04080c'],[.5,'#0c1a20'],[1,'#0a100c']]);g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle=rad(g,w*(.1+i*.2),h*(.3+.2*(i%2)),4,w*.2,[[0,['rgba(60,90,200,.38)','rgba(120,60,170,.34)','rgba(40,140,120,.34)'][i%3]],[1,'rgba(0,0,0,0)']]);g.fillRect(0,0,w,h);}for(let i=0;i<120;i++){const c=[['#16321f','#0c2014','#050d08'],['#1b2f42','#101f2c','#060c12'],['#2c2440','#1b162a','#0a0812']][i%3];leaf(g,r()*w,r()*h*.9,u*(.6+r()*.9),PI*(.2+r()*.6),c);}g.strokeStyle='rgba(20,40,24,.9)';for(let i=0;i<14;i++){g.lineWidth=2+r()*4;const x=r()*w;g.beginPath();g.moveTo(x,-5);g.quadraticCurveTo(x+(r()-.5)*90,h*.3,x+(r()-.5)*60,h*(.3+r()*.4));g.stroke();}g.fillStyle='rgba(2,4,6,.3)';g.fillRect(0,0,w,h);}));
 // ---- rooms nobody is in: painted into a small picture of their own, again only when something in them changed
 const shots=new Map();let budget=0;
 function still(T,i,q,o){const R=T.rooms[i],sig=[T.key,R.id,R.solved,R.n,T.hasRelic,o.relicKind,T.half&&T.halfAt===i&&T.who===1,Object.values(R.ex).map(e=>e.open?1:e.wall?2:0).join(''),R.o.filter(v=>v.gone).length].join('|'),b=q>.62?1.1:.55;let c=shots.get(i);if(!c)shots.set(i,c={cv:null,sig:'',b:0});if((c.sig!==sig||c.b!==b)&&(budget-->0||!c.cv)){const w=Math.round(RW*b),h=Math.round(RH*b);if(!c.cv||c.cv.width!==w)c.cv=cv(w,h,()=>{});const g=c.cv.getContext('2d');g.setTransform(b,0,0,b,0,0);G.flipped=!MIR(i);RM.room(g,T,i,{...o,runner:false});G.flipped=false;c.sig=sig;c.b=b;}return c.cv;}
 // cam -> the picture. o = {team,ids,relicKind,kirk (pose),pal (pose),gate 0..1 (how far the bars are down),lit,glow,people (false = the set alone)}
 function draw(g,W,H,T,c,o={}){budget=o.budget??2;const k=c.k,X=u=>W/2+(u-c.x)*k,Y=u=>H/2+(u-c.y)*k,see=(a,b,u,v)=>X(b)>0&&X(a)<W&&Y(v)>0&&Y(u)<H,team=o.team,ids=o.ids||[];
  const J=sky(W,H),pan=clamp(c.x/X1,0,1);g.drawImage(J,-W*.3*pan,-H*.1*clamp((c.y+100)/TH,0,1),W*1.3,H*1.1);
  g.save();g.translate(W/2,H/2);g.scale(k,k);g.translate(-c.x,-c.y);
  // floor
  const a0=c.x-W/k/2,b0=c.x+W/k/2;if(Y(GND)<H){const e0=c.y+H/k/2;for(let x=Math.floor(a0/FLR)*FLR;x<b0;x+=FLR)g.drawImage(ground(),x,GND,FLR+1,260);if(e0>GND+258){g.fillStyle='#33241a';g.fillRect(a0,GND+258,b0-a0,e0-GND);}g.fillStyle=lin(g,0,GND,0,GND+420,[[0,'rgba(0,0,0,0)'],[1,'rgba(4,3,2,.85)']]);g.fillRect(a0,GND,b0-a0,Math.max(0,e0-GND));}
  for(let q=0;q<COLS;q++){const x=(COLS-1-q)*PX;if(see(x-10,x+PX+20,-250,20))g.drawImage(crown(q),x-10-(GAP/2),-246-GAP+6,490,270);}
  g.fillStyle='#0d0906';g.fillRect(-GAP,-GAP,TW+GAP*2,TH+GAP*2+4-46);
  // the rooms
  const cur=T.g.room,live=T.state!=='cross'&&T.state!=='gate'&&o.people!==false?cur:-1,lit=T.hasRelic||o.lit;
  for(let i=0;i<COLS*ROWS;i++){const x=leftOf(i),y=rowOf(i)*PY;if(!see(x,x+RW,y,y+RH))continue;g.save();g.translate(x,y);const mir=!MIR(i);if(mir){g.translate(RW,0);g.scale(-1,1);}if(i===live){G.flipped=mir;RM.room(g,T,i,{team,ids,relicKind:o.relicKind,runner:true});G.flipped=false;}else{g.drawImage(still(T,i,k*Math.min(2,G.s.dpr||1),{team,ids,relicKind:o.relicKind}),0,0,RW,RH);const f=T.state==='cross'?ez(T.sT/CROSS[T.cross.side]):0,dim=lit?.05:T.state==='cross'&&i===T.cross.to?.4*(1-f):T.state==='cross'&&i===T.cross.from?.4*f:o.dim??.4;if(dim>.01){g.fillStyle=`rgba(5,4,10,${dim})`;g.fillRect(0,0,RW,RH);}}g.restore();}
  // walls between them, with the ways through
  const hole=(a,b,u,v)=>{g.fillStyle='#070504';g.fillRect(a,u,b-a,v-u);};
  for(let r=0;r<ROWS;r++)for(let q=0;q<=COLS;q++){const x=q*PX-GAP,y=r*PY;if(!see(x,x+GAP,y,y+RH))continue;g.drawImage(pillar((q+r*2)%4),x,y-2,GAP,RH+4);const c1=COLS-1-q,i=r*COLS+c1,e=q<COLS&&q>0?T.rooms[i].ex[MIR(i)?'L':'R']:q===COLS?{open:true}:null;if(e&&(e.open||!e.wall)){hole(x-1,x+GAP+1,y+FL-104,y+FL);if(e.open){g.fillStyle=`rgba(255,180,80,${.5+.12*Math.sin(t()*5+q)})`;g.fillRect(x-1,y+FL-104,GAP+2,104);}g.fillStyle='#6a5236';g.fillRect(x-1,y+FL,GAP+2,8);}}
  for(let r=0;r<=ROWS;r++)for(let q=0;q<COLS;q++){const x=q*PX-GAP/2,y=r*PY-GAP;if(r===ROWS||!see(x-GAP,x+PX,y,y+GAP+30))continue;g.drawImage(slab((q+r)%3),0,0,PX*2,GAP*2+(r?0:0),x-(q?0:GAP/2),y,PX+(q?0:GAP/2)+(q===COLS-1?GAP/2:0),GAP);if(r>0){const i=r*COLS+COLS-1-q,e=T.rooms[i].ex.U;if(e&&(e.open||!e.wall)){const u=wx(i,EXIT.U.x);hole(u-29,u+29,y-1,y+GAP+1);if(e.open){g.fillStyle='rgba(255,180,80,.45)';g.fillRect(u-29,y-1,58,GAP+2);}g.strokeStyle='#8a5e30';g.lineWidth=4;for(const d of [-14,14]){g.beginPath();g.moveTo(u+d,y-2);g.lineTo(u+d,y+GAP+2);g.stroke();}}}}
  // Olmec's end
  if(see(TW-30,X1+60,-300,GND+60)){g.drawImage(seat(),TW-30,-300,860,1000);SET.olmec(g,OX,GND-104-196,392,{open:S.jaw,glow:S.talk==='o'?1:.7,shake:S.quake?3:0});
   g.fillStyle=`rgba(255,180,80,${.3+.1*Math.sin(t()*4)})`;g.fillRect(TW-18,UP-124,70,124);g.fillStyle=rad(g,TW+127,GND-40,6,80,[[0,'rgba(255,140,50,.5)'],[1,'rgba(255,120,30,0)']]);g.fillRect(TW+76,GND-116,102,120);
   for(const [x,y,s] of [[TW+92,UP-60,1.1],[TW+262,GND-150,1.2],[TW+744,GND-70,1.6]])SET.torch(g,x,y,s,x);
   const d=o.gate??1;if(d<1){for(const [a,b,v,h,rr] of [[-18,52,UP,124,0],[76,178,GND,120,51]]){g.save();g.beginPath();g.roundRect(TW+a,v-h,b-a,h+4,[rr,rr,0,0]);g.clip();g.strokeStyle='#12242e';g.lineWidth=9;const bars=()=>{for(let u=a+8;u<b;u+=16){g.beginPath();g.moveTo(TW+u,v-h-6+d*(h+8));g.lineTo(TW+u,v+6);g.stroke();}for(let q=0;q<4;q++){g.beginPath();g.moveTo(TW+a,v-h+22+q*30+d*(h+8));g.lineTo(TW+b,v-h+22+q*30+d*(h+8));g.stroke();}};bars();g.strokeStyle='#5f8aa0';g.lineWidth=5;bars();g.restore();}}
   // fog on his steps, in whatever light he likes
   g.save();g.globalCompositeOperation='screen';for(let i=0;i<7;i++){const x=OX-230+i*76+18*Math.sin(t()*.5+i*2),y=GND-22+8*Math.sin(t()*.7+i);g.fillStyle=rad(g,x,y,4,120,[[0,`rgba(${i%2?'220,120,170':'160,110,190'},${.2+.05*Math.sin(t()+i)})`],[1,'rgba(120,60,120,0)']]);g.fillRect(x-120,y-70,240,140);}g.restore();}
  // plants along the foot of the walls, so nobody trips over the edge
  for(let i=0;i<13;i++){const x=i*PX*.5-90+((i*97)%60);if(x>TW-160)break;if(i%4!==2&&see(x-110,x+110,GND-40,GND+90))g.drawImage(bush(i%3),x-80,GND-16,176,100);}
  // people outside
  if(o.kirk&&see(KX-140,KX+190,GND-160,GND+20)){P.host(g,KX+18,GND+6,1.1,{pose:o.kirk,ph:t()*.6,dir:-1,mood:o.sad?'sad':'silly'});const pal=T.who===1?ids[0]:ids[1];if(o.pal!=null&&pal)P.person(g,KX+84,GND+6,1.04,{team,id:pal,pose:o.sad?'sad':o.pal,ph:t()*.7,dir:-1,mood:o.sad?'sad':T.who===1&&!T.hasRelic?'normal':'win'});}
  // the runner between two rooms, on the stairs, on the way out
  if(o.people!==false){const q=T.over&&T.won?outAt(T):runner(T);if(q&&!q.inRoom&&(q.a??1)>.02){const h=P.person(g,q.x,q.y+4,.98,{team,id:ids[T.who],pose:q.pose,ph:q.pose==='climb'?t()*2.2:q.pose==='cheer'?t()*.7:t()*2.4,dir:q.dir||1,mood:T.hasRelic?'win':'normal',alpha:q.a??1});if(T.hasRelic)RM.relic(g,o.relicKind,h.hand[0],h.hand[1]-8,40,{glow:.6});}}
  g.restore();}
 return {draw,room,gate,all,follow,rect,doors,runner,mixCam,tall,GND,UP,TW,TH,X1,OX,KX,wx,wy,PX,PY,forget:()=>shots.clear()};}
Object.assign(exports,{makeWorld,plaster,steps});
