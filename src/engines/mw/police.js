"use strict";
// Open-world city game: the police (Dec 24, the GTA round 2). A crime only counts when somebody knows about it: a cop who
// SEES it (foot patrols, patrol cars in traffic, the helicopter; line of sight past buildings), a store alarm, or a
// WITNESS who gets out a phone and calls 911 (stop them before they finish and nobody comes). Traffic laws: a patrol car
// that sees you run a red light, speed, drive the wrong way up a one-way street or along the sidewalk, or hit a car,
// lights you up for a TRAFFIC STOP (pull over and wait: a ticket; drive off: one star for evading). Wanted levels:
// 1 = officers try to cuff you, 2 = they shoot, 3 = more cars + ROADBLOCKS with spike strips ahead of you, 4 = the
// HELICOPTER (searchlight at night), 5 = SWAT trucks. Pursuit cars drive the streets (route over the road graph) and ram
// you up close. When no unit can see you the stars flash: they search where you were last seen; get out of the search
// area and stay out of sight and they give up. Hands up (wanted 1-2, a cop next to you) = arrested for a smaller fine.
// Also the city services: an ambulance comes for a body, a fire truck for a burning car.
// env (from midwest.js): city, traffic, cops, peds(), player(), ST, kits, clips, rand, inside(), carSpeed(),
// say(text,secs), bubble(p,text,secs), cash(n,why), busted(), hurt(n), shoot(fromPerson|{x,y,z}, accuracyMiss), streetAt(x,z),
// SFX, fx, threats
const K=require("src/engines/mw/cars.js");
const P=require("src/engines/mw/people.js");
const RT=require("src/engines/mw/route.js");
const C=require("src/engines/mw/city.js");

const FINES={stop:60,red:75,speed:100,wrongway:120,sidewalk:150,crash:200};
const OFFENCE={stop:'rolling through a stop sign',red:'running a red light',speed:'speeding',wrongway:'driving the wrong way on a one-way street',sidewalk:'driving on the sidewalk',crash:'reckless driving'};
const FOOT_MAX=[0,2,3,4,4,5],CAR_MAX=[0,1,2,3,4,5];
const SEE_FOOT=42,SEE_CAR=60,SEE_HELI=150;

function makePolice(env){const {city,traffic,cops,ST}=env;const rand=Math.random;
 const S={lastSeen:null,unseenT:0,searching:false,stop:null,blocks:[],heli:null,radio:null,offCD:0,patrolT:2,blockT:20,lethal:false,lastEdge:null,medics:[],fires:[],seen:false,why:''};
 const me=()=>env.player();
 // where you are on the street (inside a shop: its door): the police search from here
 const street=()=>env.streetPos?env.streetPos():me();
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 // ---- seeing: straight line not blocked by a tall building
 function los(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/5);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;for(const b of city.index.near(x,z,.5))if(b.top>2.5&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return false;}return true;}
 function copCars(){return traffic.cars.filter(c=>c.cop&&!c.dead&&c.driver);}
 // which unit sees (x,z) now (null = nobody)
 function seenBy(x,z){if(env.inside())return null;
  for(const p of cops){if(p.dead||p.down>0||p.ragdoll>0)continue;const d=Math.hypot(p.x-x,p.z-z);if(d<SEE_FOOT&&(d<6||los(p.x,p.z,x,z)))return p;}
  for(const c of copCars()){const d=Math.hypot(c.x-x,c.z-z);if(d<SEE_CAR&&(d<8||los(c.x,c.z,x,z)))return c;}
  if(S.heli&&!S.heli.leaving&&Math.hypot(S.heli.x-x,S.heli.z-z)<SEE_HELI)return S.heli;return null;}
 function radio(text){S.radio={text:'DISPATCH: '+text,t:4.5};env.SFX&&env.SFX.radio&&env.SFX.radio();}
 function where(){const p=me();const st=env.streetAt(p.x,p.z);return (ST.mode==='car'&&ST.car?'in a '+ST.car.M.name.toLowerCase():'on foot')+(st?' on '+st:'');}
 // ---- a crime somebody may know about
 function crime(stars,x,z,o={}){const p=street();if(!p||!me())return;x=x??p.x;z=z??p.z;if(o.lethal)S.lethal=true;
  if(ST.wanted>0){if(ST.wanted<stars)ST.wanted=Math.min(5,stars);else{ST.heat=(ST.heat||0)+stars*.4;if(ST.heat>2&&ST.wanted<5){ST.wanted++;ST.heat=0;radio(`suspect still at large, ${where()}. Send more units.`);}}
   if(o.direct||seenBy(x,z)){S.lastSeen={x:p.x,z:p.z};S.unseenT=env.inside()?3:0;S.searching=env.inside();}return;}
  const u=o.direct?true:seenBy(x,z);if(u){start(stars,o.why||'a crime in progress',true);return;}
  // witnesses: up to two people close by get out their phones
  const ws=env.peds().filter(q=>!q.dead&&!(q.down>0)&&!(q.ragdoll>0)&&!q.calling&&q.role==='ped'&&!q.hostile&&q!==o.victim&&Math.hypot(q.x-x,q.z-z)<30).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,2);
  for(const w of ws){w.calling={t:3.2+rand()*2.4,stars,x,z,why:o.why||'a crime'};w.fear=0;w.wait=0;env.bubble(w,['I\'m calling the cops!','911? Yeah, I wanna report…','Somebody call the police!','Hello, police?!'][Math.floor(rand()*4)],2.2);}
  // a gunshot carries: any cop within earshot comes to look
  if(!ws.length&&o.loud){for(const q of cops)if(!q.dead&&Math.hypot(q.x-x,q.z-z)<90){start(stars,'shots fired',false,{x,z});return;}}}
 function start(stars,why,seen,at){const p=street();if(env.inside())seen=false;ST.wanted=Math.max(ST.wanted||0,Math.min(5,stars));ST.heat=0;S.why=why;
  S.lastSeen=at?{x:at.x,z:at.z}:{x:p.x,z:p.z};S.unseenT=seen?0:3;S.searching=!seen;
  radio(`${why}. Suspect ${where()}. All units respond.`);if(S.stop)endStop(false);}
 // ---- traffic law (checked every frame you drive): only a cop who sees it cares
 function driving(car,dt){if(!car||ST.wanted>0||S.stop){S.lastEdge=null;return;}S.offCD-=dt;
  const sp=Math.hypot(car.vx,car.vz),ea=traffic.edgeAt(car.x,car.z);let off=null;
  if(ea){const e=ea.e,dot=(car.vx*e.ux+car.vz*e.uz)/(sp||1);
   if(e.seg.oneway&&dot<-.6&&sp>4)off='wrongway';
   // ran a red: crossed the stop line on this lane while it was red
   if(S.lastEdge&&S.lastEdge.e===e&&dot>.6&&S.lastEdge.s<e.stop&&ea.s>=e.stop&&traffic.signal.has(e.to)&&traffic.lightAt(e.to,e.dir)==='r'&&sp>3)off='red';
   // a stop sign: the slowest you went over the last 12 m before the line; over 2.5 m/s when you cross it = you rolled it
   const N=city.nodes[e.to];if(N.stopSegs&&N.stopSegs.has(e.seg.id)&&dot>.6){const d=e.stop-ea.s;if(d>0&&d<12){if(S.stopE!==e){S.stopE=e;S.stopMin=sp;}else S.stopMin=Math.min(S.stopMin,sp);}
    else if(d<=0&&d>-4&&S.stopE===e){if(S.stopMin>2.5)off=off||'stop';S.stopE=null;}}
   /* speeding (owner, Dec 26: pulled over at 55 on the airport road): highways, and any polyline road (I-74, CVG's), are
    70 mph roads; a stop only for well over the limit: 25+ mph over in town (60 in a 35), 100+ on a highway */
   const hwy=e.seg.hwy||C.IND.onPath(car.x,car.z,24),lim=hwy?31:15.6;if(sp>(hwy?lim*1.45:lim+11.2))off=off||'speed';}
  S.lastEdge=ea?{e:ea.e,s:ea.s}:null;
  if(!off&&C.surfaceAt(city,car.x,car.z)==='walk'&&sp>5)off='sidewalk';
  if(off)offence(off);}
 function offence(kind){if(ST.wanted>0||S.stop||S.offCD>0)return;const p=me();
  let best=null,bd=1e9;for(const c of copCars()){if(c.cop.mode&&c.cop.mode!=='patrol')continue;const d=dist(c,p);if(d<48&&d<bd&&los(c.x,c.z,p.x,p.z)){bd=d;best=c;}}
  if(best){beginStop(best,kind);return;}
  if(kind==='sidewalk'||kind==='crash')for(const q of cops)if(!q.dead&&dist(q,p)<35&&los(q.x,q.z,p.x,p.z)){start(1,OFFENCE[kind],true);return;}}
 function beginStop(car,kind){S.stop={car,kind,t:0,still:0,phase:'pull'};car.cop.mode='stop';car.siren=true;car.ai=null;car.keep=true;S.offCD=25;
  env.say(`🚨 POLICE: pull over and stop! (${OFFENCE[kind]})`,4);env.SFX&&env.SFX.whoop&&env.SFX.whoop();}
 function endStop(ticket){const st=S.stop;if(!st)return;S.stop=null;const c=st.car;if(!c||!c.cop)return;
  if(ticket){const fine=FINES[st.kind];env.stat&&env.stat('tickets');env.cash(-Math.min(ST.money,fine),'');env.say(`Officer: "License and registration… Here's a $${fine} ticket for ${OFFENCE[st.kind]}. Drive safe."`,4.5);}
  releaseCar(c);}
 function releaseCar(c){if(!c.cop)return;c.siren=false;c.cop.mode='patrol';c.cop.path=null;c.keep=false;const n=traffic.nearestEdge(c.x,c.z,c.yaw);if(n)c.ai={e:n.e.id,s:n.s,turn:null,ts:0,v:0,want:12,wait:0,yk:0};}
 function stepStop(dt){const st=S.stop;if(!st)return;const c=st.car,p=me();if(!c||c.dead||!c.cop){S.stop=null;return;}st.t+=dt;const d=dist(c,p);
  const sp=ST.mode==='car'&&ST.car?Math.hypot(ST.car.vx,ST.car.vz):Math.hypot(p.vx||0,p.vz||0);
  if(st.phase==='pull'){const [fx,fz]=ST.mode==='car'&&ST.car?K.fwd(ST.car):[Math.sin(p.yaw),Math.cos(p.yaw)];driveTo(c,p.x-fx*9,p.z-fz*9,d>30?24:Math.max(3,d-6),dt,false);
   if(sp<1.2)st.waited=(st.waited||0)+dt;else st.waited=0;
   if(d<45&&sp<1.2){st.still+=dt;if(st.still>2){st.phase='ticket';st.tt=0;env.say('Officer: "Stay in the vehicle…"',2.2);}}else st.still=Math.max(0,st.still-dt);
   // you pulled over but the car never made it to you (stuck, blocked): it waves you on, no star
   if(st.waited>14){endStop(false);env.say('The cruiser gives up and waves you on.',2.4);return;}
   // driving away from it (or ignoring it for a long time while moving) = evading
   if(d>95||(st.t>16&&sp>3)){endStop(false);start(1,'Evading a traffic stop',true);}}
  else{driveTo(c,c.x,c.z,0,dt,false);st.tt+=dt;if(sp>6&&d>25){endStop(false);start(1,'Evading a traffic stop',true);return;}if(st.tt>2.4)endStop(true);}}
 // ---- driving a police car: follow the streets (route over the road graph) to the target; ram it when close
 function driveTo(c,tx,tz,maxV,dt,ram){const cp=c.cop||(c.cop={});const d=Math.hypot(tx-c.x,tz-c.z);let ax=tx,az=tz;
  if(!ram&&d>32){cp.rt=(cp.rt||0)-dt;if(!cp.path||cp.rt<=0){cp.path=RT.route(city,c.x,c.z,tx,tz);cp.rt=1.1;}const Pp=cp.path;
   if(Pp&&Pp.length>1){const {i}=RT.distToPath(Pp,c.x,c.z);let k=i;while(k<Pp.length-1&&Math.hypot(Pp[k][0]-c.x,Pp[k][1]-c.z)<14)k++;ax=Pp[k][0];az=Pp[k][1];
    // slow for a corner coming up
    if(k+1<Pp.length){const a1=Math.atan2(Pp[k][0]-c.x,Pp[k][1]-c.z),a2=Math.atan2(Pp[k+1][0]-Pp[k][0],Pp[k+1][1]-Pp[k][1]);let da=Math.abs(a2-a1);if(da>Math.PI)da=2*Math.PI-da;const dk=Math.hypot(Pp[k][0]-c.x,Pp[k][1]-c.z);if(da>.7&&dk<40)maxV=Math.min(maxV,9+dk*.4);}}}
  let err=Math.atan2(ax-c.x,az-c.z)-c.yaw;while(err>Math.PI)err-=2*Math.PI;while(err<-Math.PI)err+=2*Math.PI;
  const steer=Math.max(-1,Math.min(1,-err*2.2));let thr=maxV<=0?-1:c.vf>maxV?-.4:1;if(Math.abs(err)>1.1&&c.vf>12)thr=-.5;
  // stuck against something: back up and turn
  if(maxV>2&&Math.abs(c.vf)<1&&thr>0){cp.stuck=(cp.stuck||0)+dt;}else cp.stuck=Math.max(0,(cp.stuck||0)-dt*2);
  if(cp.back>0){cp.back-=dt;K.stepCar(c,dt,{thr:-1,steer:-steer,hb:false});}else{if(cp.stuck>1.4){cp.back=1.1;cp.stuck=0;}K.stepCar(c,dt,{thr,steer,hb:Math.abs(err)>1.25&&c.vf>9});}
  K.collideWorld(c,city);}
 // ---- spawning
 function footCop(x,z,o={}){const swat=!!o.swat;const p=P.makePerson(env.kits.m,env.clips,{x,z,role:'cop',outfit:1,hair:1,hp:swat?140:70});p.cop=true;p.gun=true;p.face=null;p.copCol=true;p.swat=swat;p.patrol=!!o.patrol;p.hold=!!o.hold;
  if(o.ring){p.ring=o.ring;p.ringT=o.ringT||0;p.ringDir=rand()<.5?1:-1;}p.off=[(rand()-.5)*40,(rand()-.5)*40];cops.push(p);return p;}
 function spawnFoot(swat){const p=me();for(let k=0;k<12;k++){const a=rand()*Math.PI*2,r=40+rand()*25,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;const s=C.surfaceAt(city,x,z);if(s!=='walk'&&s!=='road')continue;return footCop(x,z,{swat});}return null;}
 function spawnCar(kind){const p=me();const c=traffic.spawnNear(p.x,p.z,kind,{lo:90,hi:170,paint:kind==='swat'?[24,26,30]:[245,245,245]});if(!c)return null;
  c.ai=null;c.cop={crew:kind==='swat'?3:2,mode:'chase',swat:kind==='swat'};c.driver={made:true,cop:true};c.keep=true;c.siren=true;c.emergency=false;return c;}
 function spawnPatrol(){const p=me();const c=traffic.spawnNear(p.x,p.z,'cruiser',{lo:110,hi:210,paint:[245,245,245]});if(!c)return null;c.cop={crew:2,mode:'patrol',patrol:true};c.driver={made:true,cop:true};return c;}
 // ---- roadblock: two cruisers across the street ahead of you + a spike strip in front of them
 function placeBlock(){const car=ST.car;if(!car)return;const sp=Math.hypot(car.vx,car.vz);if(sp<8)return;let ea=traffic.edgeAt(car.x,car.z);if(!ea)return;
  let e=ea.e;if((car.vx*e.ux+car.vz*e.uz)<0){const o=traffic.E.find(f=>f.seg===e.seg&&f.ux*car.vx+f.uz*car.vz>0);if(!o)return;e=o;}
  let rem=130-(e.len-Math.max(0,Math.min(e.len,(car.x-e.x0)*e.ux+(car.z-e.z0)*e.uz)));let guard=0;
  while(rem>0&&guard++<8){const nx=e.out.map(i=>traffic.E[i]).find(f=>Math.abs(f.ux*e.ux+f.uz*e.uz)>.95&&f.ux*e.ux+f.uz*e.uz>0);if(!nx)break;e=nx;rem-=e.len+12;}
  if(rem>0)return;const s=Math.max(10,Math.min(e.len-10,e.len+rem)),A=city.nodes[e.from],B=city.nodes[e.to],ux=e.ux,uz=e.uz,mx=A.x+(B.x-A.x)*(s/(e.len+2*(C.ROAD/2+1.2))),mz=A.z+(B.z-A.z)*(s/(e.len+2*(C.ROAD/2+1.2)));
  if(e.seg.bridge||Math.hypot(mx-car.x,mz-car.z)<80)return;const rx=-uz,rz=ux,half=e.seg.hwy?6:C.ROAD/2-.6,yaw=Math.atan2(rx,rz);const blk={x:mx,z:mz,ux,uz,half,t:0,cars:[],cops:[],sx:mx-ux*7,sz:mz-uz*7};
  for(const sd of [-1,1]){const c=K.makeCar('cruiser',mx+rx*sd*half*.45,mz+rz*sd*half*.45,yaw+sd*.25,[245,245,245]);c.cop={crew:0,mode:'block'};c.driver={made:true,cop:true};c.keep=true;c.siren=true;traffic.cars.push(c);blk.cars.push(c);
   blk.cops.push(footCop(mx+rx*sd*(half+1.5)-ux*2,mz+rz*sd*(half+1.5)-uz*2,{hold:true}));}
  S.blocks.push(blk);radio(`roadblock set up on ${env.streetAt(mx,mz)||'the road ahead'}.`);}
 function stepBlocks(dt){const p=me();for(let i=S.blocks.length-1;i>=0;i--){const b=S.blocks[i];b.t+=dt;
   if(ST.mode==='car'&&ST.car&&!ST.car.popped){const c=ST.car,al=(c.x-b.sx)*b.ux+(c.z-b.sz)*b.uz,lat=Math.abs((c.x-b.sx)*-b.uz+(c.z-b.sz)*b.ux);if(Math.abs(al)<1.6&&lat<b.half+.5){c.popped=true;env.say('SPIKE STRIP! Your tires are shredded.',2.5);env.SFX&&env.SFX.pop&&env.SFX.pop();}}
   if(b.t>75||dist(b,p)>320||!ST.wanted){for(const c of b.cars){c.keep=false;if(dist(c,p)>120){const k=traffic.cars.indexOf(c);if(k>=0)traffic.cars.splice(k,1);}else releaseCar(c);}for(const q of b.cops)q.gone=true;S.blocks.splice(i,1);}}}
 // ---- the helicopter
 function stepHeli(dt){const p=me();const want=ST.wanted>=4;let H=S.heli;
  if(want&&!H){const a=rand()*Math.PI*2;H=S.heli={x:p.x+Math.sin(a)*240,z:p.z+Math.cos(a)*240,y:55,yaw:0,vx:0,vz:0,t:0,cd:3,orb:rand()*6};radio('air unit moving in.');}
  if(!H)return;H.t+=dt;if(!want&&!H.leaving){H.leaving=true;}
  let tx,tz;if(H.leaving){const a=Math.atan2(H.x-p.x,H.z-p.z);tx=H.x+Math.sin(a)*100;tz=H.z+Math.cos(a)*100;if(dist(H,p)>320){S.heli=null;return;}}
  else{const L=S.searching&&S.lastSeen?S.lastSeen:p;H.orb+=dt*.35;tx=L.x+Math.sin(H.orb)*(S.searching?40:18);tz=L.z+Math.cos(H.orb)*(S.searching?40:18);}
  const dx=tx-H.x,dz=tz-H.z,d=Math.hypot(dx,dz)||1,vmax=Math.min(26,d*.8);H.vx+=(dx/d*vmax-H.vx)*Math.min(1,dt*1.2);H.vz+=(dz/d*vmax-H.vz)*Math.min(1,dt*1.2);H.x+=H.vx*dt;H.z+=H.vz*dt;
  H.y+=((38+Math.sin(H.t*.7)*2)-H.y)*Math.min(1,dt*.6);if(Math.hypot(H.vx,H.vz)>1)H.yaw=Math.atan2(H.vx,H.vz);
  // the marksman on board at 5 stars
  H.cd-=dt;if(ST.wanted>=5&&!H.leaving&&H.cd<=0&&!env.inside()&&dist(H,p)<90){H.cd=2.6+rand()*2;env.shoot({x:H.x,y:H.y-1.5,z:H.z},.6);}}
 // ---- the chase
 function stepChase(dt){const p=me(),w=ST.wanted;const sb=seenBy(p.x,p.z);S.seen=!!sb;
  if(sb){S.lastSeen={x:p.x,z:p.z};S.unseenT=0;S.searching=false;}else{S.unseenT+=dt;if(S.unseenT>2.5)S.searching=true;}
  const R=55+25*w,out=S.lastSeen?dist(street(),S.lastSeen)>R:true,need=out?5+w*1.6:20+w*5;
  if(S.searching&&S.unseenT>need){lose();return;}
  ST.lostT=S.searching?S.unseenT:0;S.searchR=R;
  const target=S.searching?S.lastSeen:p;
  // reinforcements
  const foot=cops.filter(q=>!q.dead&&!q.patrol&&!q.hold).length,cars=traffic.cars.filter(c=>c.cop&&!c.dead&&(c.cop.mode==='chase')).length;
  if(foot<FOOT_MAX[w]&&rand()<dt*(foot?.5:1.6)&&!env.inside())spawnFoot(w>=5&&rand()<.6);
  if(cars<CAR_MAX[w]&&rand()<dt*(cars?.35:1.2)){// a patrol car close by joins first, else a new car (SWAT trucks at 5)
   const pat=traffic.cars.find(c=>c.cop&&c.cop.mode==='patrol'&&!c.dead&&dist(c,p)<180);if(pat){pat.cop.mode='chase';pat.ai=null;pat.siren=true;pat.keep=true;}else spawnCar(w>=5&&rand()<.5?'swat':'cruiser');}
  if(w>=3&&ST.mode==='car'){S.blockT-=dt;if(S.blockT<=0){S.blockT=28+rand()*16;if(!S.searching)placeBlock();}}
  // foot officers: run at you (or comb the search area), cuff you up close, shoot when it's gone that far
  for(const q of cops){if(q.dead||q.patrol)continue;if(q.hitT>0){q.hitT-=dt;continue;}if(q.down>0||q.ragdoll>0)continue;
   const tx=target.x+(S.searching?q.off[0]:0),tz=target.z+(S.searching?q.off[1]:0),d=Math.hypot(tx-q.x,tz-q.z),dp=dist(q,p);q.cd-=dt;
   if(S.searching&&rand()<dt*.15)q.off=[(rand()-.5)*S.searchR*1.6,(rand()-.5)*S.searchR*1.6];
   if(q.hold){P.turnTo(q,Math.atan2(p.x-q.x,p.z-q.z),dt*6);q.speed=0;P.play(q,'gunIdle');if(dp<40&&!S.searching&&q.cd<=0&&!env.inside()){q.cd=.9+rand()*.8;env.shoot(q,.45);}continue;}
   P.turnTo(q,Math.atan2(tx-q.x,tz-q.z),dt*6);
   const shoot=!S.searching&&(S.lethal||w>=2||env.armed())&&dp<(q.swat?32:26);
   if(!S.searching&&ST.mode==='foot'&&dp<1.8&&!env.inside()){q.speed=0;P.play(q,'gunIdle');ST.cuff=(ST.cuff||0)+dt*(Math.hypot(p.vx||0,p.vz||0)<1.5?1:.2);}
   else if(shoot&&dp<(ST.mode==='car'?24:16)&&los(q.x,q.z,p.x,p.z)){q.speed=0;P.play(q,'gunAim');if(q.cd<=0){q.cd=q.swat?.45+rand()*.4:.9+rand()*.9;env.shoot(q,q.swat?.35:.45);}}
   else if(d>2.5){q.speed=d>30?6:4.5;P.play(q,'run');P.move(q,dt,env.envFor());}else{q.speed=0;P.play(q,'idle');}
   q.y=.15+C.heightAt(q.x,q.z);}
  if(ST.cuff>1.4&&ST.mode==='foot'){env.busted();}
  // cars: pursue over the streets, ram when close; crews get out when you're on foot; shoot from the window at 3+
  for(const c of traffic.cars){if(!c.cop||c.dead||c.cop.mode!=='chase')continue;c.siren=true;const d=dist(c,p);
   const tx=target.x+(S.searching?(c.cop.ox||(c.cop.ox=(rand()-.5)*60)):0),tz=target.z+(S.searching?(c.cop.oz||(c.cop.oz=(rand()-.5)*60)):0);
   if(ST.mode==='foot'&&d<18&&!S.searching){driveTo(c,c.x,c.z,0,dt,false);if(c.cop.crew>0&&Math.abs(c.vf)<3){c.cop.crew--;const side=K.rgt(c);footCop(c.x+side[0]*2,c.z+side[1]*2,{swat:c.cop.swat});}}
   else driveTo(c,tx,tz,S.searching?14:34,dt,!S.searching&&d<30&&los(c.x,c.z,p.x,p.z));
   c.cop.cd=(c.cop.cd||2)-dt;if(w>=3&&!S.searching&&d<25&&c.cop.cd<=0&&los(c.x,c.z,p.x,p.z)){c.cop.cd=1.6+rand()*1.4;env.shoot({x:c.x,y:(c.y||0)+1.3,z:c.z},.6);}}
  // patrol cars that aren't chasing just keep driving; stragglers far behind are dropped
  for(let i=cops.length-1;i>=0;i--){const q=cops[i];if(q.gone||(q.dead&&q.deadT>20)||(!q.patrol&&!q.hold&&dist(q,p)>200))cops.splice(i,1);}
  for(let i=traffic.cars.length-1;i>=0;i--){const c=traffic.cars[i];if(c.cop&&c.cop.mode==='chase'&&dist(c,p)>300){traffic.cars.splice(i,1);}}}
 function lose(){ST.wanted=0;ST.heat=0;ST.lostT=0;S.searching=false;S.unseenT=0;S.lethal=false;S.blockT=20;env.say('You lost the cops.',2.5);radio('suspect lost. All units resume patrol.');standDown();}
 // everyone goes back to normal: chase cars back into traffic, the extra officers walk off
 function standDown(){for(const c of traffic.cars)if(c.cop&&c.cop.mode!=='patrol'){c.cop.mode='patrol';c.cop.path=null;c.siren=false;c.keep=false;releaseCar(c);}
  for(const q of cops)if(!q.patrol)q.gone=true;ST.cuff=0;}
 // ---- normal times: patrol cars in traffic, the odd foot patrol downtown
 function stepPatrol(dt){const p=me();S.patrolT-=dt;if(S.patrolT>0)return;S.patrolT=3;
  const near=traffic.cars.filter(c=>c.cop&&c.cop.mode==='patrol'&&!c.dead&&dist(c,p)<240).length,town=!traffic.edgeAt(p.x,p.z)||!traffic.edgeAt(p.x,p.z).e.seg.hwy;
  if(near<(town?2:1)&&rand()<.55)spawnPatrol();
  const walking=cops.filter(q=>q.patrol&&!q.dead).length;
  if(town&&walking<1&&rand()<.3){const cells=city.cells.filter(c=>!c.edge&&!c.noSlab&&c.walk&&Math.hypot(c.cx-p.x,c.cz-p.z)<110&&Math.hypot(c.cx-p.x,c.cz-p.z)>45);if(cells.length){const cell=cells[Math.floor(rand()*cells.length)],ring=P.ringOf(cell),t=rand()*P.ringLen(ring),[x,z]=P.ringPos(ring,t);footCop(x,z,{patrol:true,ring,ringT:t});}}}
 function stepFootPatrol(dt){const p=me();for(const q of cops){if(!q.patrol||q.dead)continue;if(q.hitT>0){q.hitT-=dt;continue;}if(q.down>0||q.ragdoll>0)continue;
   if(dist(q,p)>170){q.gone=true;continue;}if(ST.wanted>0){q.patrol=false;continue;}// joins the chase
   if(!q.ring){q.speed=0;P.play(q,'idle');continue;}q.ringT+=q.ringDir*1.2*dt;const [tx,tz]=P.ringPos(q.ring,q.ringT+q.ringDir*.8);P.turnTo(q,Math.atan2(tx-q.x,tz-q.z),dt*5);q.speed=1.2;P.play(q,'walk',{speed:.9});P.move(q,dt,env.envFor());q.y=.15+C.heightAt(q.x,q.z);}}
 // ---- witnesses on the phone
 function stepCalls(dt){for(const q of env.peds()){const cl=q.calling;if(!cl)continue;if(q.dead||q.down>0||q.ragdoll>0||q.hostile){q.calling=null;continue;}
   cl.t-=dt;q.speed=0;P.turnTo(q,Math.atan2(me().x-q.x,me().z-q.z),dt*4);P.play(q,'phone');q.wait=.5;
   if(cl.t<=0){q.calling=null;q.fear=4;q.fleeFrom=[me().x,me().z];if(ST.wanted<cl.stars){start(cl.stars,`911 call: ${cl.why}`,false,{x:cl.x,z:cl.z});}}}}
 // ---- city services: an ambulance for a body, a fire truck for a burning car
 function onDeath(q){if(S.medics.length>=1||q.cop)return;S.medics.push({x:q.x,z:q.z,t:6+rand()*5,body:q,state:'wait'});}
 function onFire(c){if(S.fires.length>=1)return;S.fires.push({x:c.x,z:c.z,t:5+rand()*4,state:'wait'});}
 function stepServices(dt){const p=me();
  for(const list of [S.medics,S.fires])for(let i=list.length-1;i>=0;i--){const m=list[i];m.t-=dt;
   if(m.state==='wait'&&m.t<=0){const kind=list===S.medics?'ambulance':'firetruck';const v=traffic.spawnNear(m.x,m.z,kind,{lo:90,hi:200,city:true});if(!v){list.splice(i,1);continue;}
    v.siren=true;v.emergency=true;v.keep=true;v.ai.want=17;m.v=v;m.state='drive';m.t=70;traffic.sendTo(v,m.x,m.z,()=>{m.state='there';m.t=12;});}
   else if(m.state==='there'){if(m.t<=0){if(m.body)m.body.deadT=99;if(m.v){m.v.siren=false;m.v.keep=false;if(m.v.ai){m.v.ai.goal=null;m.v.ai.arrived=false;m.v.ai.want=11;}}list.splice(i,1);}}
   else if(m.state==='drive'&&(m.t<=0||!m.v||m.v.gone||m.v.dead||!m.v.ai)){if(m.v){m.v.keep=false;m.v.siren=false;}list.splice(i,1);}}}
 // ---- hands up: arrested on the spot for a smaller fine
 function canSurrender(){const p=me();return ST.wanted>0&&ST.wanted<=2&&ST.mode==='foot'&&!env.inside()&&cops.some(q=>!q.dead&&!(q.down>0)&&dist(q,p)<14);}
 function surrender(){if(!canSurrender())return false;ST.surrendered=true;env.busted();return true;}
 function clear(){if(S.stop)endStop(false);ST.wanted=0;ST.heat=0;ST.lostT=0;S.searching=false;S.unseenT=0;S.lethal=false;standDown();for(const b of S.blocks)b.t=999;if(S.heli)S.heli.leaving=true;}
 function reset(){S.stop=null;for(const q of cops)q.gone=true;cops.length=0;for(let i=traffic.cars.length-1;i>=0;i--){const c=traffic.cars[i];if(c.cop&&c.cop.mode!=='patrol'){traffic.cars.splice(i,1);}}
  S.blocks=[];S.heli=null;S.searching=false;S.unseenT=0;S.lethal=false;ST.wanted=0;ST.heat=0;ST.lostT=0;ST.cuff=0;for(const q of env.peds())q.calling=null;}
 // ---- the frame
 function step(dt){if(!me())return;if(S.radio){S.radio.t-=dt;if(S.radio.t<=0)S.radio=null;}
  stepCalls(dt);stepServices(dt);stepStop(dt);stepBlocks(dt);stepHeli(dt);stepFootPatrol(dt);
  if(ST.wanted>0)stepChase(dt);else{S.seen=false;ST.lostT=0;stepPatrol(dt);for(let i=cops.length-1;i>=0;i--){const q=cops[i];if(q.gone||(q.dead&&q.deadT>20))cops.splice(i,1);}}
  if(!ST.wanted)ST.cuff=0;}
 return {S,step,crime,driving,offence,seenBy,canSurrender,surrender,clear,reset,onDeath,onFire,los,placeBlock,beginStop,driveTo,FINES};}
Object.assign(exports,{makePolice,FINES,OFFENCE});
