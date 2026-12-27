// LEGENDS OF THE HIDDEN TEMPLE: the whole temple as one set (owner, Dec 27: "as close to the real show as possible... the framing of the shots and
// cuts... this side view of the temple at the end"). On TV the temple was an open front, two and a half storeys of rooms next to and above each
// other, with a camera that went along with the runner. So here: 4 x 3 rooms with real walls, floors and ladders between them, the stepped roof on
// top, the gate with Olmec, the stairs and Kirk at the left, the moat in front, and a camera anywhere in it.
//   const WD=makeWorld(G,{SET,P,RM,S});  WD.draw(x,W,H,T,cam,{relicKind,...})  cam = {x,y,k} = the middle of the picture in temple units, px per unit
//   cameras: WD.room(W,H,i) WD.gate(W,H) WD.all(W,H,i) (the side view) WD.follow(W,H,T) (the run's own camera)  WD.rect(W,H,cam,i) = a room on the screen
// The middle storey stands mirrored (temple.js MIR), so a ladder comes up exactly through the hatch above it.
const {RW,RH,FL,COLS,ROWS,MIR,CROSS,OPP,EXIT}=require('src/engines/temple/temple.js');
const {TEAM}=require('src/engines/temple/people.js');
const {block,wall,glyph,leaf,frond,jungle,lin,rad,rng,cv,GREEN}=require('src/engines/temple/set.js');
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const GAP=30,PX=RW+GAP,PY=RH+GAP,TW=COLS*PX-GAP,TH=ROWS*PY-GAP,GND=2*PY+FL+4,UP=PY+FL,X0=-600;
const colOf=i=>i%COLS,rowOf=i=>Math.floor(i/COLS),wx=(i,x)=>colOf(i)*PX+(MIR(i)?RW-x:x),wy=(i,y)=>rowOf(i)*PY+y;
const mixCam=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),k:Math.exp(lerp(Math.log(a.k),Math.log(b.k),k))});
function makeWorld(G,{SET,P,RM,S}){
 const t=()=>G.T,keep=SET.keep;
 // ---- cameras. A phone held upright sees the room across its width and the storeys above and below; sideways the rooms left and right
 const tall=(W,H)=>W<H*1.05;
 function room(W,H,i,z=1){const T=tall(W,H),k=(T?Math.min(W/(RW+22),H*.46/RH):Math.min((H-30)/(RH+14),W*.8/RW))*z,cy=T?.405:.5;return {x:colOf(i)*PX+RW/2,y:rowOf(i)*PY+RH/2+(.5-cy)*H/k-(T?0:4/k),k};}
 function gate(W,H){const T=tall(W,H);if(T){const k=Math.min(W/600,H/900);return {x:-285,y:Math.max(650,1010-H*.62/k*.5),k};}const k=H/640;return {x:Math.max(-285,-600+W/k*.42),y:690,k};}
 // the side view: all of it when the screen is wide, else as much as the height gives, round room i
 function all(W,H,i=null,zoom=1){const full=TW-X0+90,k=(tall(W,H)?Math.max(W/full,H*.5/(TH+330)):Math.min(W/full,H/(TH+350)))*zoom,half=W/k/2,c=i==null?(TW+X0)/2:i<0?X0+half-40:wx(i,RW/2);return {x:W/k>=full?(TW+X0)/2:clamp(c,X0-60+half,TW+70-half),y:TH/2-70+(tall(W,H)?H*.02/k:0),k};}
 const rect=(W,H,c,i)=>{const k=c.k,X=W/2+(colOf(i)*PX-c.x)*k,Y=H/2+(rowOf(i)*PY-c.y)*k;return {X,Y,w:RW*k,h:RH*k,mir:MIR(i)};};
 // where the runner is, in temple units
 function runner(T){const g=T.g;if(T.state==='gate'||g.room<0){const k=g.to?clamp(g.inT/1.2,0,1):0;return g.to===COLS?up(k):g.to?{x:lerp(-395,-150,ez(k)),y:GND,pose:'run',a:1-clamp((k-.82)/.18,0,1)}:{x:-395,y:GND,pose:'ready',a:1};}
  if(T.state==='cross'){const {from,to,side}=T.cross,k=clamp(T.sT/CROSS[side],0,1),a=[wx(from,g.x),wy(from,FL)];if(to<0){return {x:lerp(a[0],-60,k),y:a[1],pose:'run',dir:-1,a:1};}const b=[wx(to,EXIT[OPP[side]].ax+(OPP[side]==='L'?18:OPP[side]==='R'?-18:0)),wy(to,FL)];
   if(side==='L'||side==='R')return {x:lerp(a[0],b[0],k),y:a[1],pose:'run',dir:b[0]<a[0]?-1:1,a:1};return {x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],side==='U'?ez(k):k*k),pose:side==='U'?'climb':'fall',dir:1,a:1};}
  return {x:wx(g.room,g.x),y:wy(g.room,g.y),inRoom:true};}
 // up the outside stairs: k 0..1 from the ground to the door of the Ledges
 function up(k){k=clamp(k,0,1);const f=.3,s=.72;if(k<f)return {x:lerp(-395,-372,k/f),y:GND,pose:'run',a:1};if(k<s){const e=(k-f)/(s-f);return {x:lerp(-372,-112,e),y:lerp(GND,UP,e),pose:'run',a:1};}return {x:lerp(-112,-10,(k-s)/(1-s)),y:UP,pose:'run',a:1};}
 // the run's own camera
 function follow(W,H,T){const g=T.g;let c;
  if(T.over&&S.overT!=null){const e=t()-S.overT,last=T.cross?.from??COLS,z=all(W,H,-1);return T.won?mixCam(room(W,H,last),z,ez(e/1.1)):all(W,H,T.g.room>=0?T.g.room:-1);}
  if(T.state==='gate'||g.room<0){const a=gate(W,H);c=g.to?mixCam(a,room(W,H,g.to),ez((g.inT-.35)/.9)):a;}
  else if(T.state==='cross')c=T.cross.to<0?room(W,H,T.cross.from):mixCam(room(W,H,T.cross.from),room(W,H,T.cross.to),ez(T.sT/CROSS[T.cross.side]));
  else c=room(W,H,g.room,T.state==='guard'?1+.05*ez(T.sT*2):1);
  if(T.hold>0){const n=100-T.hold,q=runner(T);if(n<34)return {x:lerp(c.x,q.x,.75),y:lerp(c.y,q.y-60,.6),k:c.k*(1.55+n*.004)};if(n<92)return all(W,H,g.room,1+(n-34)*.0014);}
  return c;}
 // ---- the building, in pieces painted once
 const vines=(g,x,y,n,r,s=1)=>{for(let i=0;i<n;i++)leaf(g,x+(r()-.5)*70*s,y+r()*16,(18+r()*26)*s,PI*(.25+r()*.5),GREEN[i%3]);};
 const pillar=()=>keep('w:pillar',()=>cv(GAP*2,RH*2,g=>{g.scale(2,2);const r=rng(41);for(let i=0;i<6;i++)block(g,0,i*50,GAP,50,i%2?'gray':'dark',r,{moss:.4});g.fillStyle=lin(g,0,0,GAP,0,[[0,'rgba(0,0,0,.5)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']]);g.fillRect(0,0,GAP,RH);}));
 const slab=()=>keep('w:slab',()=>cv(PX*2,GAP*2,g=>{g.scale(2,2);const r=rng(42);for(let i=0;i<8;i++)block(g,i*PX/8,0,PX/8,GAP,i%3?'gray':'sand',r,{moss:.5});g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,GAP-8,PX,8);}));
 const roof=()=>keep('w:roof',()=>cv((TW+120)*.8,330*.8,g=>{g.scale(.8,.8);g.translate(60,300);const r=rng(43);[[-46,TW+46,-34,64],[120,TW-120,-92,60],[380,TW-380,-150,60]].forEach(([a,b,y,h],i)=>{wall(g,a,y,b-a,h-2,{c:i%2?'sand':'gray',bh:30,seed:60+i,moss:.6});g.fillStyle='#8a6426';g.fillRect(a-6,y,b-a+12,7);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(a,y+h-8,b-a,8);for(let x=a+60;x<b-40;x+=170)glyph(g,x,y+34,30,Math.round(x)%9,'rgba(0,0,0,.45)');});
   wall(g,TW/2-190,-262,380,112,{c:'dark',bh:28,seed:66,moss:.5});g.fillStyle='#0a0704';g.beginPath();g.roundRect(TW/2-52,-232,104,82,[40,40,0,0]);g.fill();g.fillStyle=rad(g,TW/2,-180,4,70,[[0,'rgba(255,170,60,.8)'],[1,'rgba(255,120,30,0)']]);g.fillRect(TW/2-52,-232,104,82);g.fillStyle='#8a6426';g.fillRect(TW/2-204,-270,408,10);for(let x=-20;x<TW;x+=150+r()*120)vines(g,x,-32+r()*4,5,r,1.2);for(let x=150;x<TW-140;x+=190+r()*160)vines(g,x,-92,4,r,1);for(let x=400;x<TW-390;x+=200+r()*170)vines(g,x,-150,4,r,1);}));
 // left of the rooms: a tower with Olmec in it, the stairs up to the Ledges, the arch into the Cave of Sighs
 const tower=()=>keep('w:tower',()=>cv(620,980,g=>{g.translate(600,40);const r=rng(44);wall(g,-590,20,592,GND-20,{c:'gray',bh:44,seed:70,moss:.5});g.fillStyle=lin(g,-590,0,0,0,[[0,'rgba(0,0,0,.4)'],[.2,'rgba(0,0,0,0)'],[.85,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.4)']]);g.fillRect(-590,20,592,GND-20);
   for(const [a,b,y] of [[-600,4,2],[-540,-60,-36]]){wall(g,a,y,b-a,40,{c:'sand',bh:22,seed:73+y,moss:.6});g.fillStyle='#8a6426';g.fillRect(a,y,b-a,6);}
   // the niche
   g.fillStyle='#8a6426';g.fillRect(-466,86,352,392);g.fillStyle='#0a0705';g.fillRect(-454,98,328,376);for(let i=0;i<4;i++)for(const e of [-520,-62])glyph(g,e,120+i*92,46,i+(e>-200?4:0),'rgba(0,0,0,.42)');
   // the stairs, from the side
   const n=11,x0=-380,x1=-112,sw=(x1-x0)/n,sh=(GND-UP)/n;for(let i=0;i<n;i++){const x=x0+i*sw,y=GND-(i+1)*sh;block(g,x,y,-x+2,sh+1,i%2?'sand':'gray',r,{moss:.2});}g.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<n;i++)g.fillRect(x0+i*sw,GND-(i+1)*sh+sh-5,-(x0+i*sw)+2,5);for(let i=0;i<n;i++){g.fillStyle='rgba(255,240,200,.28)';g.fillRect(x0+i*sw,GND-(i+1)*sh,sw+2,4);}
   // the arch
   g.fillStyle='#8a6426';g.beginPath();g.roundRect(-212,GND-128,124,130,[62,62,0,0]);g.fill();g.fillStyle='#050302';g.beginPath();g.roundRect(-202,GND-118,104,120,[52,52,0,0]);g.fill();g.fillStyle=rad(g,-150,GND-30,6,80,[[0,'rgba(255,140,50,.45)'],[1,'rgba(255,120,30,0)']]);g.beginPath();g.roundRect(-202,GND-118,104,120,[52,52,0,0]);g.fill();
   for(const [x,y,m] of [[-560,16,6],[-420,12,5],[-120,14,6],[-30,10,4],[-470,480,4],[-110,482,4],[-600,300,4]])vines(g,x,y,m,r,1.3);}));
 const ground=()=>keep('w:ground',()=>cv(700,210,g=>{const r=rng(45);wall(g,0,34,700,90,{c:'gray',bh:44,seed:80,moss:.7});for(let i=0;i<10;i++)block(g,i*70,0,70,38,i%2?'sand':'gray',r,{moss:.4});g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,34,700,6);for(let i=0;i<9;i++)leaf(g,r()*700,20+r()*20,20+r()*24,PI*(.2+r()*.6),GREEN[i%3]);}));
 const sky=(W,H)=>keep(`bg:wj:${Math.round(W)}x${Math.round(H)}`,()=>cv(Math.round(W*1.3),Math.round(H*1.12),g=>{jungle(g,W*1.3,H*1.12,{seed:8,floor:.96});g.fillStyle=lin(g,0,0,0,H*1.12,[[0,'rgba(4,14,16,.35)'],[1,'rgba(2,8,8,.6)']]);g.fillRect(0,0,W*1.3,H*1.12);}));
 // ---- rooms nobody is in: painted into a small picture of their own, again only when something in them changed
 const shots=new Map();let budget=0;
 function still(T,i,q,o){const R=T.rooms[i],sig=[T.seedKey,R.id,R.solved,R.n,T.hasRelic,o.relicKind,T.half&&T.halfAt===i&&T.who===1,Object.values(R.ex).map(e=>e.open?1:e.wall?2:0).join(''),R.o.filter(v=>v.gone).length].join('|'),b=q>.62?1.1:.5;let c=shots.get(i);if(!c)shots.set(i,c={cv:null,sig:'',b:0});if((c.sig!==sig||c.b!==b)&&(budget-->0||!c.cv)){const w=Math.round(RW*b),h=Math.round(RH*b);if(!c.cv||c.cv.width!==w)c.cv=cv(w,h,()=>{});const g=c.cv.getContext('2d');g.setTransform(b,0,0,b,0,0);RM.room(g,T,i,{...o,runner:false});c.sig=sig;c.b=b;}return c.cv;}
 // cam -> the picture. o = {team,ids,relicKind,kirk (pose),pal (pose),gate 0..1 (how far the bars are down),lit}
 function draw(g,W,H,T,c,o={}){budget=2;const k=c.k,X=u=>W/2+(u-c.x)*k,Y=u=>H/2+(u-c.y)*k,see=(a,b,u,v)=>X(b)>0&&X(a)<W&&Y(v)>0&&Y(u)<H,team=o.team,ids=o.ids||[];
  const J=sky(W,H),pan=clamp((c.x-X0)/(TW-X0),0,1);g.drawImage(J,-W*.3*pan,-H*.12*clamp((c.y+100)/TH,0,1),W*1.3,H*1.12);
  g.save();g.translate(W/2,H/2);g.scale(k,k);g.translate(-c.x,-c.y);
  if(see(-60,TW+60,-300,30))g.drawImage(roof(),-60,-300,TW+120,330);
  g.fillStyle='#14100c';g.fillRect(-GAP,-GAP,TW+GAP*2,TH+GAP*2+20);
  // the rooms
  const cur=T.g.room,live=T.state!=='cross'&&T.state!=='gate'?cur:-1,lit=T.hasRelic||o.lit;
  for(let i=0;i<COLS*ROWS;i++){const x=colOf(i)*PX,y=rowOf(i)*PY;if(!see(x,x+RW,y,y+RH))continue;g.save();g.translate(x,y);if(MIR(i)){g.translate(RW,0);g.scale(-1,1);}if(i===live||i===o.live)RM.room(g,T,i,{team,ids,relicKind:o.relicKind,runner:i===live});else{g.drawImage(still(T,i,k*(G.x.getTransform?Math.min(2,G.s.dpr||1):1),{team,ids,relicKind:o.relicKind}),0,0,RW,RH);const dim=lit?.06:T.state==='cross'&&(i===T.cross.to||i===T.cross.from)?.45*(i===T.cross.to?1-ez(T.sT/CROSS[T.cross.side]):ez(T.sT/CROSS[T.cross.side])):.45;if(dim>.01){g.fillStyle=`rgba(5,4,10,${dim})`;g.fillRect(0,0,RW,RH);}}g.restore();}
  // walls between them, with the ways through
  const glow=(a,b,u,v)=>{g.fillStyle='#070504';g.fillRect(a,u,b-a,v-u);};
  for(let r=0;r<ROWS;r++)for(let q=0;q<=COLS;q++){const x=q*PX-GAP,y=r*PY;if(!see(x,x+GAP,y,y+RH))continue;g.drawImage(pillar(),x,y,GAP,RH);const i=r*COLS+q-1,e=q>0&&q<COLS?T.rooms[i].ex[MIR(i)?'L':'R']:q===0&&r>0?{open:true}:null;if(e&&(e.open||!e.wall)){glow(x-1,x+GAP+1,y+FL-104,y+FL);if(e.open){g.fillStyle=`rgba(255,180,80,${.5+.12*Math.sin(t()*5+q)})`;g.fillRect(x-1,y+FL-104,GAP+2,104);}g.fillStyle='#6a5236';g.fillRect(x-1,y+FL,GAP+2,8);}}
  for(let r=0;r<=ROWS;r++)for(let q=0;q<COLS;q++){const x=q*PX-GAP/2,y=r*PY-GAP;if(!see(x-GAP,x+PX,y,y+GAP))continue;g.drawImage(slab(),x-(q?0:GAP/2),y,PX+(q?0:GAP/2)+(q===COLS-1?GAP/2:0),GAP);if(r>0&&r<ROWS){const i=r*COLS+q,e=T.rooms[i].ex.U;if(e&&(e.open||!e.wall)){const u=wx(i,EXIT.U.x);glow(u-29,u+29,y-1,y+GAP+1);if(e.open){g.fillStyle='rgba(255,180,80,.45)';g.fillRect(u-29,y-1,58,GAP+2);g.strokeStyle='#8a5e30';g.lineWidth=4;for(const d of [-14,14]){g.beginPath();g.moveTo(u+d,y-2);g.lineTo(u+d,y+GAP+2);g.stroke();}}}}}
  // outside, left
  if(see(-600,0,-60,GND+60)){g.drawImage(tower(),-600,-40,620,980);SET.olmec(g,-290,288,352,{open:S.jaw,glow:S.talk==='o'?1:.55});for(const x of [-528,-52])SET.torch(g,x,560,1.5,x);SET.torch(g,-236,GND-130,1.2,3);
   // the door of the Ledges at the top of the stairs
   g.fillStyle='#d8a432';g.fillRect(-46,UP-122,52,122);g.fillStyle='#0a0603';g.fillRect(-38,UP-114,40,114);g.fillStyle=`rgba(255,180,80,${.35+.1*Math.sin(t()*4)})`;g.fillRect(-38,UP-114,40,114);
   const d=o.gate??1;if(d<1){g.save();g.beginPath();g.rect(-38,UP-114,40,114);g.roundRect(-202,GND-118,104,120,[52,52,0,0]);g.clip();g.strokeStyle='#8a5a26';g.lineWidth=7;for(const [a,b,v] of [[-38,2,UP],[-202,-98,GND]]){for(let u=a+6;u<b;u+=17){g.beginPath();g.moveTo(u,v-126+d*130);g.lineTo(u,v+6);g.stroke();}for(let q=0;q<4;q++){g.beginPath();g.moveTo(a,v-100+q*30+d*130);g.lineTo(b,v-100+q*30+d*130);g.stroke();}}g.restore();}}
  // the ground and the water of the moat in front
  if(Y(TH+260)>0&&Y(GND)<H){for(let x=-1300;x<TW+900;x+=700)if(see(x,x+700,GND,GND+210)){if(x<-20||true)g.drawImage(ground(),x,Math.max(GND,GND)+(x>=0-1&&x<TW?46:x+700>0&&x<0?0:0),700,210);}
   const w0=GND+150,a=c.x-W/k,b=c.x+W/k;g.fillStyle=lin(g,0,w0,0,w0+420,[[0,'#1b8790'],[.3,'#0c5560'],[1,'#04262e']]);g.fillRect(a,w0,b-a,2000);g.strokeStyle='rgba(220,255,250,.35)';g.lineWidth=2.5;for(let j=0;j<6;j++){g.beginPath();for(let x=a;x<=b;x+=26)g.lineTo(x,w0+4+j*j*13+3*Math.sin(x*.03+t()*2+j*2));g.stroke();}}
  // people outside
  if(o.kirk&&see(-640,-300,GND-160,GND+20)){P.host(g,-566,GND+4,1.08,{pose:o.kirk,ph:t()*.6,dir:1,mood:o.sad?'sad':'silly'});if(o.pal!=null&&ids[1-T.who]&&!(T.who===1))P.person(g,-506,GND+4,1.02,{team,id:ids[1-T.who],pose:o.pal,ph:t()*.7,dir:1,mood:o.sad?'sad':'win'});if(T.who===1&&o.pal!=null)P.person(g,-506,GND+4,1.02,{team,id:ids[0],pose:o.sad?'sad':'clap',ph:t()*.7,dir:1,mood:o.sad?'sad':'normal'});}
  // the runner between two rooms, on the stairs, on the way out
  const q=T.over&&T.won?outAt(T):runner(T);if(q&&!q.inRoom&&(q.a??1)>.02){const h=P.person(g,q.x,q.y+4,.98,{team,id:ids[T.who],pose:q.pose,ph:q.pose==='climb'?t()*2.2:q.pose==='cheer'?t()*.7:t()*2.4,dir:q.dir||1,mood:T.hasRelic?'win':'normal',alpha:q.a??1});if(T.hasRelic)RM.relic(g,o.relicKind,h.hand[0],h.hand[1]-8,40,{glow:.6});}
  g.restore();}
 // out of the temple with the artifact: down to Kirk
 function outAt(T){const e=clamp((t()-(S.overT??t()))/1.5,0,1),upper=T.cross?.from===COLS;if(e>=1)return {x:-440,y:GND,pose:'cheer',dir:-1,a:1};if(upper){const q=up(1-e);return {...q,dir:-1,x:e>.72?lerp(-372,-440,(e-.72)/.28):q.x};}return {x:lerp(-120,-440,e),y:GND,pose:'run',dir:-1,a:clamp(e*6,0,1)};}
 return {draw,room,gate,all,follow,rect,runner,mixCam,tall,GND,UP,X0,TW,TH,wx,wy,PX,PY,forget:()=>shots.clear()};}
Object.assign(exports,{makeWorld});
