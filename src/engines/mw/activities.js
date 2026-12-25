"use strict";
// City game: the GTA-style "things to do" layer (owner, Dec 24: "any other quality of life upgrades that can make this way
// closer to a real commercial gta game"). makeActivities(env) = discoveries (every named area, a toast + $ the first time;
// the phone's 100% checklist), first-time help tips, UNIQUE STUNT JUMPS (mw/ramps.js; slow motion in the air, the bonus on a
// clean landing in the zone), checkpoint RACES in each city (gold/silver/bronze par times from the route, best times kept),
// RANDOM EVENTS on the street (a purse snatcher to chase down, a mugging to break up, a hitchhiker who needs a ride).
// env: ST, W, store, save(), player(), say, big, cash, SFX, peds(), spawnPed(x,z,opts), makeHostile, bubble, sidewalkSpot,
// placeName, areas (places.js AREAS), pois(), PL.
const RP=require("src/engines/mw/ramps.js");

// races: the start (x, z, yaw = the way you face at the light) and the checkpoints, street corners in order
const RACES=[
 {id:'qc',name:'Queen City Circuit',city:'Cincinnati',start:[30,0,Math.PI/2],cps:[[144,0],[144,-336],[144,-504],[0,-672],[-144,-756],[-216,-420],[-288,-168],[-288,336],[288,336],[288,84],[24,0]]},
 {id:'bridges',name:'Bridge Run',city:'Covington · Newport · Bellevue',start:[72,760,Math.PI],cps:[[72,620],[72,300],[288,336],[288,0],[72,0],[72,252],[72,620],[400,620],[400,700],[640,700],[900,700]]},
 {id:'circle',name:'Circle City Sprint',city:'Indianapolis',start:[-4142,-2050,Math.PI],cps:[[-4142,-2082],[-3854,-2082],[-3854,-2502],[-4430,-2502],[-4430,-1830],[-3998,-1830],[-3998,-2250],[-4070,-2166]]},
 {id:'loop',name:'Loop Run',city:'Chicago',start:[-7822,-10220,Math.PI],cps:[[-7822,-10250],[-7678,-10442],[-7482,-10770],[-7482,-11170],[-7966,-11550],[-7966,-10930],[-8110,-10570],[-8038,-10122],[-7582,-9994]]}];
RACES.push(...require("src/engines/mw/boats.js").RACES);
for(const r of RACES){let L=Math.hypot(r.cps[0][0]-r.start[0],r.cps[0][1]-r.start[1]);for(let i=1;i<r.cps.length;i++)L+=Math.hypot(r.cps[i][0]-r.cps[i-1][0],r.cps[i][1]-r.cps[i-1][1]);
 r.len=L;const v=r.boat?[19,15,11]:[27,22,17];r.gold=Math.round(L/v[0]);r.silver=Math.round(L/v[1]);r.bronze=Math.round(L/v[2]);}
const MEDAL=[['GOLD','#ffd23a',500],['SILVER','#d8dde6',250],['BRONZE','#d98a4a',100]];

// first-time tips (each shows once; store.hints remembers)
const TIPS={car:'In a car: GAS and BRAKE, DRIFT slides the back out. CAM changes the view. EXIT to get out.',
 wanted:'Wanted! Get out of the red circle on the radar and stay out of sight until the stars go.',
 gun:'Gun out: tap a target to lock on, hold to keep firing. Q / the gun button switches weapons.',
 shop:'Doors with signs open: walk in to shop, eat, sleep or buy a place of your own.',
 ramp:'A stunt jump! Hit the ramp fast and land in the zone for the bonus.',
 race:'Checkered flags are races. Drive in to start, then hit every checkpoint.',
 night:'Night falls: headlights come on, the bars fill up and the cops get bored.',
 rain:'Rain makes the roads slick: brake earlier.',
 boat:'On the water: GAS and BRAKE, steer with the stick. You can\'t drive onto land: pull up to a dock and EXIT to step off.',
 atm:'ATM: cash in your pocket can be lost (WASTED drops some). Money in the bank is safe and earns interest when you sleep.',
 loot:'Loot! Sell it at a pawn shop or a gun shop (the WALLET app on your phone finds the nearest one).',
 ki:'Kings Island: a day pass at the gate covers every ride. Walk up to a station and hop on.',
 phone:'The phone: map, cabs, the mechanic, your stats, the 100% list and a camera.',
 event:'Something is happening nearby: the red blip on the radar.'};

function makeActivities(env){const {ST,W}=env,store=env.store;
 store.seen=store.seen||[];store.stunts=store.stunts||[];store.best=store.best||{};store.hints=store.hints||[];store.medals=store.medals||{};
 const A={race:null,event:null,stunt:null,tipQ:[],tip:null,slow:1,eventCD:45};
 // ---- tips
 A.tip=function(id){if(!TIPS[id]||store.hints.includes(id))return;store.hints.push(id);env.save();A.tipQ.push(TIPS[id]);};
 function stepTips(dt){if(A.tipBox){A.tipBox.t-=dt;if(A.tipBox.t<=0)A.tipBox=null;}if(!A.tipBox&&A.tipQ.length)A.tipBox={text:A.tipQ.shift(),t:6.5};}
 // ---- discoveries: the named areas (places.js AREAS [name, x, z, level]); level 1 = a city, 2 = a district, 3 = a spot
 const AREAS=env.areas.filter(a=>a[0]&&a[0]===a[0].trim());
 function stepDiscover(){const p=env.player();if(!p||W.inside)return;W.discT=(W.discT||0)-1;if(W.discT>0)return;W.discT=20;
  for(const a of AREAS){if(store.seen.includes(a[0]))continue;const R=a[3]===1?300:a[3]===2?150:80;if(Math.hypot(a[1]-p.x,a[2]-p.z)>R)continue;
   store.seen.push(a[0]);env.save();const pay=a[3]===1?100:a[3]===2?40:25;env.cash(pay,'');A.disc={text:a[0],t:3.4,pay};env.SFX.coin&&env.SFX.coin();break;}}
 // ---- unique stunt jumps
 function stepStunt(dt){const c=ST.mode==='car'&&ST.car;if(!c){A.stunt=null;A.slow=1;return;}
  if(c.air&&!A.stunt){const r=RP.RAMPS.find(q=>Math.hypot(c.x-(q.x+q.fx*q.len),c.z-(q.z+q.fz*q.len))<6&&(c.vx*q.fx+c.vz*q.fz)>8);if(r){A.stunt={r,t:0,done:store.stunts.includes(r.id)};A.tip('ramp');}}
  const S=A.stunt;if(!S)return;S.t+=dt;A.slow=c.air&&S.t>.15&&S.t<1.6?.4:1;
  if(!c.air&&S.t>.3){const [lx,lz,lr]=S.r.land,ok=Math.hypot(c.x-lx,c.z-lz)<lr&&c.health>0;
   if(ok&&!S.done){store.stunts.push(S.r.id);env.save();env.cash(400,'');env.big('UNIQUE STUNT BONUS!','#7dff5a',3);env.say(`${S.r.name} · ${store.stunts.length} of ${RP.RAMPS.length} stunt jumps. +$400`,3);env.SFX.pass&&env.SFX.pass();}
   else if(ok)env.say(`${S.r.name}: nice landing!`,2);else env.big('STUNT JUMP FAILED','#ff9a4a',2.2);A.stunt=null;A.slow=1;}
  else if(S.t>8){A.stunt=null;A.slow=1;}}
 // ---- races
 A.races=RACES;
 function startRace(r){const c=ST.car;A.race={r,i:0,t:-3.5,cd:3,c,split:[]};c.vx=c.vz=0;c.x=r.start[0];c.z=r.start[1];c.yaw=r.start[2];env.big('3','#fff',1);env.SFX.pick&&env.SFX.pick();A.tip('race');}
 function endRace(msg,col){A.race=null;env.big(msg,col||'#ff5040',2.6);}
 function stepRace(dt){const R=A.race;if(!R){const p=env.player();if(ST.mode!=='car'||!ST.car||ST.mission||ST.job||ST.wanted>0||!p)return;
   for(const r of RACES){if(Math.hypot(p.x-r.start[0],p.z-r.start[1])<7&&Math.hypot(ST.car.vx,ST.car.vz)<6){startRace(r);return;}}return;}
  if(ST.mode!=='car'||ST.car!==R.c){R.out=(R.out||0)+dt;if(R.out>4)endRace('RACE ABANDONED');return;}R.out=0;
  const before=R.t;R.t+=dt;if(R.t<0){R.c.vx*=.5;R.c.vz*=.5;R.c.vf=0;const n=Math.ceil(-R.t);if(Math.ceil(-before)!==n&&n>0)env.big(String(n),'#fff',.9);if(before<0&&R.t>=0)env.big('GO!','#7dff5a',1);return;}
  if(before<0)env.big('GO!','#7dff5a',1);
  const cp=R.r.cps[R.i],p=env.player();if(Math.hypot(p.x-cp[0],p.z-cp[1])<14){R.split.push(R.t);R.i++;env.SFX.pick&&env.SFX.pick();
   if(R.i>=R.r.cps.length){const t=R.t,r=R.r,best=store.best[r.id],med=t<=r.gold?0:t<=r.silver?1:t<=r.bronze?2:-1;
    if(best==null||t<best)store.best[r.id]=Math.round(t*100)/100;const had=store.medals[r.id]??9;
    if(med>=0){const [nm,col,pay]=MEDAL[med];const got=med<had;if(got)store.medals[r.id]=med;env.save();env.big(nm+(got?' MEDAL!':''),col,3);env.cash(got?pay:Math.round(pay/5),'');}
    else{env.save();env.big('FINISHED','#fff',2.4);}
    env.say(`${r.name}: ${fmtT(t)}${best!=null&&t<best?' · NEW BEST':''} · gold ${fmtT(r.gold)}`,4);A.race=null;}}}
 const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}.${String(Math.floor(s*10%10))}`;A.fmtT=fmtT;
 // ---- random events on the street
 function newEvent(){const p=env.player(),k=Math.random();
  if(ST.mode==='car'){if(k<.6)return hitch();return null;}
  return k<.5?snatch():mugging();}
 function snatch(){const sp=env.sidewalkSpot(25,55);if(!sp)return null;const v=env.spawnPed(sp[0],sp[1],{body:'f'}),t=env.spawnPed(sp[0]+1.2,sp[1]+.8,{body:'m'});if(!v||!t)return null;
  v.ring=null;v.scen='ev';v.scenT=1e9;v.scenAnim='no';t.fear=999;t.fleeFrom=[sp[0],sp[1]];t.hp=40;t.temper=0;env.bubble(v,'HELP! He took my purse!',3);env.say('Purse snatcher! Run him down and get it back.',3);
  return {kind:'snatch',v,t,stage:'chase',T:0};}
 function mugging(){const sp=env.sidewalkSpot(25,55);if(!sp)return null;const v=env.spawnPed(sp[0],sp[1],{}),m=env.spawnPed(sp[0]+1.4,sp[1],{body:'m'});if(!v||!m)return null;
  v.ring=null;v.scen='ev';v.scenT=1e9;v.scenAnim='no';m.ring=null;m.scen='ev';m.scenT=1e9;m.scenAnim='guard';m.scenYaw=Math.atan2(v.x-m.x,v.z-m.z);v.scenYaw=m.scenYaw+Math.PI;
  env.bubble(m,'Wallet. Now.',3);env.bubble(v,'Somebody help me!',3);env.say('A mugging, right over there.',2.6);return {kind:'mug',v,m,stage:'on',T:0};}
 function hitch(){const sp=env.sidewalkSpot(40,90);if(!sp)return null;const h=env.spawnPed(sp[0],sp[1],{});if(!h)return null;h.ring=null;h.scen='ev';h.scenT=1e9;h.scenAnim='yes';
  env.bubble(h,'Hey! Can I get a ride?',3);return {kind:'hitch',h,stage:'wait',T:0};}
 const gone=p=>!p||p.gone||!env.peds().includes(p);
 const down=p=>p.dead||p.ragdoll>0||p.down>0||p.hp<=0;
 function stepEvent(dt){const E=A.event,p=env.player();
  if(!E){if(W.inside||ST.mission||ST.job||A.race||ST.wanted>0||W.ride||!p)return;A.eventCD-=dt;if(A.eventCD>0)return;A.eventCD=60+Math.random()*80;
   if(!/(Cincinnati|Over-the-Rhine|Covington|Newport|Bellevue|Indianapolis|Chicago|Loop|Gary|Dayton|West End|Mass Ave)/i.test(env.placeName(p.x,p.z)||''))return;
   A.event=newEvent();if(A.event)A.tip('event');return;}
  E.T+=dt;const near=(q,r)=>q&&Math.hypot(q.x-p.x,q.z-p.z)<r;
  if(E.kind==='snatch'){if(gone(E.v)){A.event=null;return;}
   if(E.stage==='chase'){if(gone(E.t)||E.T>80||Math.hypot(E.t.x-p.x,E.t.z-p.z)>200){env.say('He got away.',2);E.v.scenT=0;A.event=null;return;}E.t.fear=999;E.t.fleeFrom=[p.x,p.z];
    if(down(E.t)){E.stage='purse';E.purse=[E.t.x,E.t.z];env.say('He dropped the purse. Grab it.',2.2);}}
   else if(E.stage==='purse'){if(ST.mode==='foot'&&Math.hypot(E.purse[0]-p.x,E.purse[1]-p.z)<1.8){E.stage='return';E.T=0;env.say('Take it back to her (or keep it...).',2.6);env.SFX.pick&&env.SFX.pick();}}
   else if(E.stage==='return'){if(near(E.v,2.6)&&ST.mode==='foot'){env.bubble(E.v,'Oh thank you! You\'re a hero.',3);env.cash(120,'reward');store.stats.good=(store.stats.good||0)+1;E.v.scenT=0;E.v.scenAnim=null;A.event=null;}
    else if(E.T>60){env.cash(60,'from the purse');env.say('You kept the purse.',2);E.v.scenT=0;A.event=null;}}}
  else if(E.kind==='mug'){if(gone(E.v)||E.T>90){A.event=null;return;}
   if(E.stage==='on'){if(near(E.m,9)&&!E.m.hostile){env.makeHostile(E.m,'fist');env.bubble(E.m,'Mind your business!',2);}
    if(down(E.m)||gone(E.m)){E.stage='thanks';env.bubble(E.v,'You saved me! Here, take this.',3);env.cash(90,'reward');store.stats.good=(store.stats.good||0)+1;E.v.scenT=2;E.v.scenAnim='yes';A.event=null;}}}
  else if(E.kind==='hitch'){if(gone(E.h)||E.T>120){A.event=null;return;}
   if(E.stage==='wait'){const c=ST.car;if(ST.mode!=='car'||!c){if(E.T>30)A.event=null;return;}
    if(near(E.h,7)&&Math.hypot(c.vx,c.vz)<2.2){const opts=env.pois().filter(q=>{const d=Math.hypot(q.x-c.x,q.z-c.z);return d>250&&d<900;});if(!opts.length){A.event=null;return;}
     const d0=opts[Math.floor(Math.random()*opts.length)];E.dest={x:d0.x,z:d0.z,name:d0.name};E.face=E.h.face;E.nm=E.h.name||'Your rider';E.h.gone=true;E.stage='ride';E.T=0;
     env.say(`${E.nm}: "Thanks! Can you drop me at ${d0.name}?"`,3.2,E.face);env.SFX.door&&env.SFX.door();}}
   else if(E.stage==='ride'){if(ST.mode!=='car'){env.say(`${E.nm} walks off.`,2);A.event=null;return;}if(Math.hypot(E.dest.x-p.x,E.dest.z-p.z)<16&&Math.hypot(ST.car.vx,ST.car.vz)<3){env.cash(60+Math.round(Math.random()*60),'');env.say(`${E.nm}: "You're a lifesaver."`,2.4,E.face);store.stats.good=(store.stats.good||0)+1;A.event=null;}}}}
 // the event's marker (a red blip / column) + GPS target
 A.target=function(){const E=A.event;if(A.race){const cp=A.race.r.cps[A.race.i];return cp?{x:cp[0],z:cp[1],race:true}:null;}if(!E)return null;
  if(E.kind==='snatch')return E.stage==='chase'?{x:E.t.x,z:E.t.z,moving:true,red:true}:E.stage==='purse'?{x:E.purse[0],z:E.purse[1]}:{x:E.v.x,z:E.v.z};
  if(E.kind==='mug')return {x:E.m.x,z:E.m.z,red:true};if(E.kind==='hitch')return E.stage==='wait'?{x:E.h.x,z:E.h.z}:E.dest;return null;};
 A.markers=function(){const out=[];if(A.race){const R=A.race;for(let k=0;k<2;k++){const cp=R.r.cps[R.i+k];if(cp)out.push({x:cp[0],z:cp[1],col:k?[1,.7,.2]:[1,.9,.2],kind:'cp',big:!k,last:R.i+k===R.r.cps.length-1});}return out;}
  if(!ST.mission&&!ST.job)for(const r of RACES)out.push({x:r.start[0],z:r.start[1],col:[1,1,1],kind:'race:'+r.id,flag:true});
  const t=A.target();if(t&&A.event)out.push({x:t.x,z:t.z,col:t.red?[1,.25,.2]:[1,.85,.15],kind:'event'});return out;};
 // ---- the 100% checklist (the phone)
 A.checklist=function(){const m=store.medals||{},rides=new Set(store.rides||[]);
  const rows=[['Places discovered',store.seen.length,AREAS.length],['Unique stunt jumps',store.stunts.length,RP.RAMPS.length],['Race medals (gold)',Object.values(m).filter(v=>v===0).length,RACES.length],
   ['Races finished',Object.keys(store.best).filter(k=>RACES.some(r=>r.id===k)).length,RACES.length],['Missions',(store.done||[]).length,env.missionCount()],['Places you own',(store.props||[]).length,env.propCount()],
   ['Good deeds',Math.min(10,store.stats.good||0),10],['Goetta packages',(store.pk||[]).length,env.pkCount()]];
  const tot=rows.reduce((a,r)=>a+r[2],0),got=rows.reduce((a,r)=>a+Math.min(r[1],r[2]),0);return {rows,pct:Math.floor(got/tot*1000)/10};};
 A.step=function(dt){stepTips(dt);stepDiscover();stepStunt(dt);stepRace(dt);stepEvent(dt);if(A.disc&&!ST.big){A.disc.t-=dt;if(A.disc.t<=0)A.disc=null;}};
 A.cancel=function(){if(A.event){const E=A.event;for(const q of [E.v,E.t,E.m,E.h])if(q&&q.scen==='ev'){q.scenT=0;q.scen=null;}}A.event=null;A.race=null;A.stunt=null;A.slow=1;};
 // ---- the 2D bits: the help box (top left, under the radar), the discovery toast, the race clock
 A.draw=function(g,w,h,top,busy,left=10){if(A.tipBox){const b=A.tipBox,bw=Math.min(300,w*.46,w-left-12),pad=10;g.globalAlpha=Math.min(1,b.t*2)*.92;g.font='13px sans-serif';const lines=wrap(g,b.text,bw-pad*2);const bh=lines.length*17+pad*2,bx=left,by=top;
   g.fillStyle='#0b0f16';rr(g,bx,by,bw,bh,8);g.fill();g.fillStyle='#e8eef6';g.textAlign='left';lines.forEach((l,i)=>g.fillText(l,bx+pad,by+pad+13+i*17));g.globalAlpha=1;}
  if(A.disc&&!busy){const d=A.disc;g.globalAlpha=Math.min(1,d.t*1.5);g.textAlign='center';g.font='bold 13px sans-serif';g.fillStyle='#9fd6ff';g.strokeStyle='#000';g.lineWidth=4;g.strokeText('NEW PLACE DISCOVERED',w/2,h*.2);g.fillText('NEW PLACE DISCOVERED',w/2,h*.2);
   g.font='italic bold 24px Georgia,serif';g.fillStyle='#fff';g.strokeText(d.text,w/2,h*.2+28);g.fillText(d.text,w/2,h*.2+28);g.font='bold 13px sans-serif';g.fillStyle='#7dff5a';g.strokeText('+$'+d.pay,w/2,h*.2+48);g.fillText('+$'+d.pay,w/2,h*.2+48);g.globalAlpha=1;}
  const R=A.race;if(R){g.textAlign='right';g.font='bold 22px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;const t=fmtT(Math.max(0,R.t));g.strokeText(t,w-14,top+150);g.fillText(t,w-14,top+150);
   g.font='bold 13px sans-serif';const s=`CHECKPOINT ${Math.min(R.i+1,R.r.cps.length)}/${R.r.cps.length}`;g.strokeText(s,w-14,top+170);g.fillText(s,w-14,top+170);g.fillStyle='#ffd23a';const gl=`GOLD ${fmtT(R.r.gold)}`;g.strokeText(gl,w-14,top+188);g.fillText(gl,w-14,top+188);}};
 function wrap(g,t,mw){const out=[];let line='';for(const wd of t.split(' ')){const tr=line?line+' '+wd:wd;if(g.measureText(tr).width>mw&&line){out.push(line);line=wd;}else line=tr;}if(line)out.push(line);return out;}
 function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
 return A;}
Object.assign(exports,{makeActivities,RACES,TIPS,MEDAL});
