"use strict";
// City game boats (Dec 24, owner: "Boats!! Jetskis. Pontoon. All of it."): jet skis, pontoon boats and speedboats on the
// Ohio (Cincinnati, Newport, the East End), the Licking, the Little Miami, the Chicago River, Lake Michigan and Indy's
// White River. They ride only on water: the shore stops them (a bump, a splash), they plane at speed, a jet ski leans into
// a turn and a hull heels, they bob on the swell and leave a wake. Rentals at real marinas: Cincinnati's Public Landing,
// Newport's riverfront by BB Riverboats, Four Seasons Marina on Kellogg Ave, Chicago's DuSable Harbor, the White River.
// The models and the boats' sizes live in cars.js (MODELS jetski/pontoon/speedboat, boatMesh); this file steps them.
const C=require("src/engines/mw/city.js");
const K=require("src/engines/mw/cars.js");
const I=C.IND;
// the water's surface where a boat can float, else null. (Bridges don't stop boats: they go under.)
function waterY(x,z){
 if(z<-7830){const w=I.CHI.waterAt(x,z);return w?w.y:null;}
 if(x<-2900&&z<-1500){const w=I.waterAt(x,z);return w?(w.y??-1.2):null;}
 if(x>=1300){if(I.EE.inWater(x,z))return -3.8;const bn=I.EE.bankN(x);return z>346.2&&z<=bn+.3&&I.EE.inWater(x,bn+1)?-3.8:null;}/* the strip between the walk and the river's own bank line */
 if(z>C.RIVER.z0-6&&z<C.RIVER.z1+6&&x>-1400)return -3.8;
 if(x>C.LICKING.x0&&x<C.LICKING.x1&&z>=C.RIVER.z1+6&&z<1600)return -3.8;
 return null;}
// a hull is afloat when its middle and its bow are both on water
function afloat(c,x,z){const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),h=c.M.L/2;return waterY(x,z)!=null&&waterY(x+fx*h,z+fz*h)!=null&&waterY(x-fx*h*.8,z-fz*h*.8)!=null;}
// the boat physics: thrust, water drag, the hull's grip sideways, turning with speed (a jet ski spins in place), planing
function step(c,dt,inp){const M=c.M,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=-fz,rz=fx;let vf=c.vx*fx+c.vz*fz,vs=c.vx*rx+c.vz*rz;
 const thr=c.dead?0:inp.thr||0;c.brakeLit=false;c.t=(c.t||0)+dt;
 if(thr>0)vf+=M.acc*thr*Math.max(0,1-vf/M.top)*dt;else if(thr<0){vf+=M.acc*.55*thr*dt;if(vf<-M.top*.25)vf=-M.top*.25;}
 vf-=vf*Math.abs(vf)*M.drag*dt+vf*.02*dt;vs*=Math.exp(-M.side*(1+Math.abs(vf)/12)*dt);
 if(inp.hb){vf*=Math.exp(-1.6*dt);vs*=Math.exp(-1*dt);}
 const sp=Math.abs(vf),steer=-(inp.steer||0);c.steer+=(steer*.5-c.steer)*Math.min(1,dt*6);
 const wT=steer*M.turn*Math.min(1,(sp+(M.boat==='jetski'?2.5:.6))/8)*(vf<-.3?-1:1);c.w+=(wT-c.w)*Math.min(1,dt*3.2);c.yaw+=c.w*dt;
 // slide a little when carving hard (the stern skids out)
 vs+=-c.w*sp*.04*dt;
 const nfx=Math.sin(c.yaw),nfz=Math.cos(c.yaw);c.vx=nfx*vf+(-nfz)*vs;c.vz=nfz*vf+nfx*vs;
 const nx=c.x+c.vx*dt,nz=c.z+c.vz*dt;c.bump=0;
 if(afloat(c,nx,nz)){c.x=nx;c.z=nz;}else{const v=Math.hypot(c.vx,c.vz);c.bump=v>4?v:0;c.vx*=-.25;c.vz*=-.25;vf=-vf*.25;if(!afloat(c,c.x,c.z)){const w=nearWater(c.x,c.z);if(w){c.x=w[0];c.z=w[1];}}}
 // ride on the swell; plane at speed (bow up), heel or lean into the turn
 const wy=waterY(c.x,c.z);const plane=Math.min(1,sp/(M.top*.55)),swell=.07*(1-plane*.6);
 c.y=(wy??c.y)+Math.sin(c.t*1.6+c.id)*swell+(M.boat==='pontoon'?.02:.05*plane);
 const pitchT=-plane*(M.boat==='pontoon'?.03:.09)+Math.sin(c.t*1.3+c.id*2)*swell*.5+(thr>0&&sp<6?-.04*thr:0);c.pitch=(c.pitch||0)+(pitchT-(c.pitch||0))*Math.min(1,dt*3);
 const rollT=(M.boat==='jetski'?-Math.atan2(c.w*vf,9.8)*.7:-c.w*sp*.012)+Math.sin(c.t*1.1+c.id)*swell*.6;c.roll+=(rollT-c.roll)*Math.min(1,dt*4);c.roll=Math.max(-.5,Math.min(.5,c.roll));
 c.vf=vf;c.vs=vs;c.skid=0;c.air=false;c.spin+=vf*dt;
 // the wake: a trail of foam marks behind a moving boat
 c.wakeT=(c.wakeT||0)-dt;if(sp>2.5&&c.wakeT<=0){c.wakeT=.09;(c.wake||(c.wake=[])).push({x:c.x-nfx*M.L*.5,z:c.z-nfz*M.L*.5,yaw:c.yaw,t:0,w:M.Wd*(.5+plane*.4)});if(c.wake.length>40)c.wake.shift();}
 if(c.wake)for(const q of c.wake)q.t+=dt;}
function nearWater(x,z){for(let r=1;r<30;r+=1)for(let a=0;a<12;a++){const px=x+Math.cos(a*Math.PI/6)*r,pz=z+Math.sin(a*Math.PI/6)*r;if(waterY(px,pz)!=null)return [px,pz];}return null;}
// the nearest dry ground to a boat (where you step off): within `r` metres, on the side the boat is lying against
function shoreNear(city,x,z,r=6){let best=null,bd=1e9;for(let rr=1;rr<=r;rr+=.5)for(let a=0;a<16;a++){const px=x+Math.cos(a*Math.PI/8)*rr,pz=z+Math.sin(a*Math.PI/8)*rr;if(waterY(px,pz)!=null)continue;const s=C.surfaceAt(city,px,pz);if(s==='water')continue;
  let solid=false;for(const b of city.index.near(px,pz,.6))if(px>b.x0-.4&&px<b.x1+.4&&pz>b.z0-.4&&pz<b.z1+.4&&b.top>-.5){solid=true;break;}if(solid)continue;const d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;best=[px,pz];}}return best;}
// the marinas: where to rent, which boats, the spot each boat waits in (on the water, nose along the bank)
const MARINAS=[
 {id:'landing',name:'Public Landing',city:'Cincinnati',at:[290,343],boats:[['jetski',268,347.3,Math.PI/2],['jetski',276,347.3,Math.PI/2],['speedboat',290,347.9,Math.PI/2],['pontoon',306,348.1,Math.PI/2]]},
 {id:'newport',name:'Newport Riverfront · BB Riverboats',city:'Newport, KY',at:[440,616],boats:[['jetski',426,608.7,-Math.PI/2],['jetski',434,608.7,-Math.PI/2],['pontoon',448,608.1,-Math.PI/2],['speedboat',464,608.3,-Math.PI/2]]},
 {id:'fourseasons',name:'Four Seasons Marina',city:'East End',at:[2300,343],boats:[['pontoon',2268,348.1,Math.PI/2],['pontoon',2280,348.1,Math.PI/2],['jetski',2292,347.3,Math.PI/2],['jetski',2300,347.3,Math.PI/2],['speedboat',2312,347.9,Math.PI/2]]},
 {id:'dusable',name:'DuSable Harbor',city:'Chicago',at:[-7467,-10380],boats:[['speedboat',-7458.6,-10398,Math.PI],['jetski',-7459,-10388,Math.PI],['jetski',-7459,-10382,Math.PI],['pontoon',-7458.5,-10370,Math.PI]]}];
const PRICE={jetski:40,pontoon:60,speedboat:90};
function makeBoats(env){const {R,unitBox,boxM,traffic,ST,say,cash,big,SFX,player}=env;const out={};
 const boats=[];
 for(const m of MARINAS)for(const [kind,x,z,yaw] of m.boats){if(waterY(x,z)==null)continue;const c=K.makeCar(kind,x,z,yaw,K.PAINTS[Math.floor(Math.random()*K.PAINTS.length)]);c.parked=true;c.keep=true;c.rent={price:PRICE[kind],marina:m.name};boats.push(c);traffic.parked.push(c);}
 out.boats=boats;out.marinas=MARINAS;
 // boats out on the water: pontoons and speedboats cruising loops on the Ohio and Lake Michigan (people at the wheel; you
 // can't take theirs: rent your own). Stepped only within 700 m of you.
 const npc=[];for(const [kind,route,start] of NPC_ROUTES){const [x,z]=route[start],[nx,nz]=route[(start+1)%route.length];if(waterY(x,z)==null)continue;
  const c=K.makeCar(kind,x,z,Math.atan2(nx-x,nz-z),K.PAINTS[Math.floor(Math.random()*K.PAINTS.length)]);c.npcBoat={route,i:(start+1)%route.length,thr:kind==='pontoon'?.55:.45};c.keep=true;c.parked=false;c.driver={};npc.push(c);traffic.parked.push(c);}
 out.npc=npc;
 // the hint at a marina, once per visit
 let hinted=null;
 out.step=function(dt){const p=player();if(!p)return;
  for(const c of npc){if(!c.npcBoat)continue;if(Math.abs(c.x-p.x)>700||Math.abs(c.z-p.z)>700)continue;const B=c.npcBoat,[tx,tz]=B.route[B.i];if(Math.hypot(tx-c.x,tz-c.z)<28)B.i=(B.i+1)%B.route.length;
   let da=Math.atan2(tx-c.x,tz-c.z)-c.yaw;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;K.stepCar(c,dt,{thr:B.thr*(Math.abs(da)>1?.5:1),steer:Math.max(-1,Math.min(1,-da*1.6))});}
  if(ST.mode!=='foot')return;let at=null;for(const m of MARINAS)if(Math.hypot(p.x-m.at[0],p.z-m.at[1])<26){at=m;break;}
  if(at&&hinted!==at.id){hinted=at.id;say(`${at.name}: jet ski $${PRICE.jetski} · pontoon $${PRICE.pontoon} · speedboat $${PRICE.speedboat}. Walk up to one at the water's edge.`,4.5);}if(!at)hinted=null;};
 // pay when you take a rental; returns false if you can't afford it
 out.rent=function(c){if(!c.rent||c.paid)return true;if(ST.money<c.rent.price){say(`${c.rent.marina}: that ${c.M.name.toLowerCase()} is $${c.rent.price}.`,2.4);return false;}cash(-c.rent.price,c.rent.marina);c.paid=true;SFX.cash&&SFX.cash();big(c.M.name.toUpperCase(),'#4ad8ff',1.6);return true;};
 // getting off: at the bank or a dock you step ashore; out on the water you swim for it
 out.ashore=function(c,city){const s=shoreNear(city,c.x,c.z,6);if(s)return {x:s[0],z:s[1],swim:false};for(let r=6;r<120;r+=3){const q=shoreNear(city,c.x,c.z,r);if(q)return {x:q[0],z:q[1],swim:true};}return null;};
 // draw: the docks at the marinas (floating planks, posts, a sign post) and every boat's wake
 out.draw=function(eye,t,boatsNear){for(const m of MARINAS){if(Math.abs(m.at[0]-eye[0])>160||Math.abs(m.at[1]-eye[2])>160)continue;
   const xs=m.boats.map(b=>b[1]),zs=m.boats.map(b=>b[2]),x0=Math.min(...xs)-6,x1=Math.max(...xs)+6,z0=Math.min(...zs),z1=Math.max(...zs),alongX=x1-x0>z1-z0+4,wy=waterY((x0+x1)/2,(z0+z1)/2)??-3.8;
   if(alongX){const dz=-(Math.sign(m.at[1]-z0)||-1),zd=(dz>0?z1:z0)+dz*2.4;R.draw(unitBox,boxM((x0+x1)/2,wy+.35,zd,0,(x1-x0)/2,.12,.9),{tint:[.55,.42,.28,1]});for(let x=x0;x<=x1;x+=4)R.draw(unitBox,boxM(x,wy+.2,zd+dz*.9,0,.12,.9,.12),{tint:[.35,.27,.2,1]});}
   else{const dx=-(Math.sign(m.at[0]-x0)||-1),xd=(dx>0?x1:x0)+dx*2.4;R.draw(unitBox,boxM(xd,wy+.35,(z0+z1)/2,0,.9,.12,(z1-z0)/2+6),{tint:[.55,.42,.28,1]});for(let z=z0-6;z<=z1+6;z+=4)R.draw(unitBox,boxM(xd+dx*.9,wy+.2,z,0,.12,.9,.12),{tint:[.35,.27,.2,1]});}
   const y=C.heightAt(m.at[0],m.at[1]);R.draw(unitBox,boxM(m.at[0],y+1.2,m.at[1],0,.06,1.2,.06),{tint:[.3,.3,.32,1]});R.draw(unitBox,boxM(m.at[0],y+2.5,m.at[1],0,.7,.4,.05),{tint:[.15,.45,.75,1]});}
  // the wake: two lines of foam spreading out behind the hull (a V), fading into the river's colour
  for(const c of boatsNear){if(!c.wake)continue;for(const q of c.wake){const a=Math.max(0,1-q.t/3)*.6;if(a<=.04)continue;const wy=(waterY(q.x,q.z)??-3.8)+.03,rx=Math.cos(q.yaw),rz=-Math.sin(q.yaw),spread=q.w*.5+q.t*1.6;
   const col=[.42+.5*a,.48+.47*a,.46+.5*a,1];for(const sd of [-1,1])R.draw(unitBox,boxM(q.x+rx*sd*spread,wy,q.z+rz*sd*spread,q.yaw+sd*.5,.09+q.t*.05,.01,.42),{tint:col});
   if(q.t<.6)R.draw(unitBox,boxM(q.x,wy+.005,q.z,q.yaw,q.w*.32,.01,.3),{tint:[.9,.94,.96,1]});}}};
 return out;}
// the cruising boats' loops: [kind, route (water points in order), starting point]
const OHIO=[[-300,470],[150,455],[700,450],[1150,470],[1280,530],[1150,575],[700,580],[150,575],[-300,560],[-450,515]];
const LAKE=[[-7422,-10430],[-7182,-10530],[-7102,-10830],[-7242,-11230],[-7362,-11430],[-7322,-10930],[-7422,-10630]];
const NPC_ROUTES=[['pontoon',OHIO,0],['speedboat',OHIO,4],['pontoon',OHIO,7],['speedboat',LAKE,0],['pontoon',LAKE,3],['speedboat',LAKE,5]];
// the boat races (activities.js RACES with boat:true)
const RACES=[
 {id:'regatta',boat:true,name:'Riverfront Regatta',city:'Cincinnati · the Ohio River',start:[300,470,Math.PI/2],cps:[[700,470],[1150,470],[1290,520],[1150,560],[700,560],[100,560],[-300,520],[-300,420],[100,420],[300,470]]},
 {id:'lakefront',boat:true,name:'Lakefront Dash',city:'Chicago · Lake Michigan',start:[-7402,-10390,Math.PI],cps:[[-7402,-10630],[-7022,-10710],[-7002,-10830],[-7402,-10910],[-7402,-11290],[-7242,-11290],[-7242,-10330],[-7402,-10390]]}];
K.boatStep=step;K.waterY=waterY;
Object.assign(exports,{waterY,afloat,step,shoreNear,MARINAS,PRICE,makeBoats,RACES});
