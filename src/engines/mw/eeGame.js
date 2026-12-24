"use strict";
// City game: things to do in the East End (mw/eastEnd.js has the places). BELTERRA PARK: a horse race every 150 s; at the
// betting window in front of the grandstand you put $20 tickets on any horse in the card (odds from the horses' form),
// watch them go round, the winners pay odds + stake. CONEY ISLAND: the Giant Wheel (a whole turn up over the river, with
// Kentucky across the water), the carousel, a pedal boat on Lake Como; the midway booths (toss games, a prize if you
// win). RIVERBEND: a show on the stage on summer evenings (the radio's songs played live, the crowd on the lawn).
// THE CHILDHOOD HOME: the front door under the portico (owned from the start: sleep + save there).
const EE=require("src/engines/mw/eastEnd.js");
function makeEEGame(env){const {R,unitBox,boxM,ST,W,store,save,say,big,cash,SFX,cam,loop,radio,rand}=env;
 const G={T:0,tickets:[],settled:new Set(),card:null,cardN:-1,concert:false,boatS:0};
 const near=(x,z,r)=>{const p=env.player();return p&&Math.hypot(p.x-x,p.z-z)<r;};
 const BET={x:4500,z:446};
 function cardFor(n){if(G.cardN!==n){G.card=EE.raceCard(n);G.cardN=n;}return G.card;}
 // ---- the betting window
 function betMenu(rs){const card=cardFor(rs.n);if(rs.phase!=='post')return null;const left=Math.ceil(EE.RACE.post-rs.t);
  return {title:`RACE ${rs.n%100+1} · POST IN ${left}s · $20 A TICKET`,items:card.field.map(h=>['h'+h.i,`#${h.i+1} ${h.name.toUpperCase()} ${h.odds}-1`,20]),
   buy(k,price){const i=+k.slice(1),h=card.field[i];cash(-price,'');SFX.cash();G.tickets.push({n:rs.n,i,amt:price});const mine=G.tickets.filter(t=>t.n===rs.n&&t.i===i).reduce((a,t)=>a+t.amt,0);
    say(`$${mine} on #${i+1} ${h.name} at ${h.odds}-1. Good luck.`,2.6);}};}
 function settle(n){if(G.settled.has(n))return;G.settled.add(n);const card=cardFor(n),win=card.order[0],h=card.field[win];
  const mine=G.tickets.filter(t=>t.n===n);G.tickets=G.tickets.filter(t=>t.n!==n);const p=env.player();const close=p&&Math.hypot(p.x-EE.TRACK.cx,p.z-EE.TRACK.cz)<420;
  if(!mine.length){if(close){big(`#${win+1} ${h.name.toUpperCase()} WINS`,'#f2c21d',2.6);SFX.cheer&&SFX.cheer();}return;}
  const pay=mine.filter(t=>t.i===win).reduce((a,t)=>a+t.amt*(h.odds+1),0);
  if(pay>0){big(`WINNER! #${win+1} ${h.name.toUpperCase()}`,'#2fbf5a',3);cash(Math.round(pay),'WINNING TICKET');SFX.cheer&&SFX.cheer();store.stats.betWins=(store.stats.betWins||0)+1;save();}
  else{big(`#${win+1} ${h.name.toUpperCase()} WINS`,'#f2c21d',2.6);say(`Your horse ran ${['second','third','fourth','fifth','sixth','seventh','last'][Math.max(0,card.order.indexOf(mine[0].i)-1)]||'off the board'}. Tear up the ticket.`,3);}}
 // ---- the rides
 function rideNear(){if(ST.mode!=='foot'||W.inside)return null;const p=env.player();if(!p)return null;let best=null,bd=3.4;for(const r of EE.RIDES){const d=Math.hypot(r.at[0]-p.x,r.at[1]-p.z);if(d<bd){bd=d;best=r;}}return best;}
 function startRide(r){if(ST.money<r.cost){say(`${r.name}: $${r.cost} a ride.`,2);return false;}cash(-r.cost,'');const p=env.player();W.rideFrom={x:p.x,z:p.z,yaw:p.yaw};ST.lock=null;ST.mode='ride';SFX.door();
  if(r.kind==='wheel'){const w=EE.WHEEL,a=(W.drawT||0)*.08;let best=0,bd=9;for(let k=0;k<w.cars;k++){const ang=((a+k*Math.PI*2/w.cars)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),d=Math.abs(ang-Math.PI*1.5);if(d<bd){bd=d;best=k;}}
   W.ride={kind:'wheel',r,ee:true,k:best,t:0,turns:0};say('The Giant Wheel: all the way round, Kentucky across the water.',3);}
  else if(r.kind==='carousel')W.ride={kind:'carousel',r,ee:true,t:0,a:0},say('The carousel: pick a horse. Round and round for a minute.',2.6);
  else W.ride={kind:'boats',r,ee:true,t:0,s:0},say('A pedal boat on Lake Como. EXIT to come back to the dock.',2.6);
  store.stats.rides=(store.stats.rides||0);return true;}
 const PATH=[[3585,600],[3675,600],[3680,650],[3585,652]],PL=(()=>{let L=0;for(let i=0;i<4;i++){const a=PATH[i],b=PATH[(i+1)%4];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);}return L;})();
 function onPath(s){s=((s%PL)+PL)%PL;for(let i=0;i<4;i++){const a=PATH[i],b=PATH[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L){const k=s/L;return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}s-=L;}return {x:PATH[0][0],z:PATH[0][1],yaw:0};}
 function wheelPos(k){const w=EE.WHEEL,ang=(W.drawT||0)*.08+k*Math.PI*2/w.cars;return {x:w.x+Math.cos(ang)*w.r,y:w.y+Math.sin(ang)*w.r-1.6,z:w.z,ang};}
 // returns true when it handled the ride this frame (midwest.js stepRide)
 function stepRide(dt){const Rd=W.ride;if(!Rd||!Rd.ee)return false;const p=env.player();Rd.t+=dt;
  if(Rd.kind==='wheel'){const q=wheelPos(Rd.k);p.x=q.x;p.z=q.z+.4;p.y=q.y;env.sit();if(Rd.t>2*Math.PI/.08||Rd.done)env.endRide();if(q.y>EE.WHEEL.y+EE.WHEEL.r-3&&!Rd.top){Rd.top=true;env.fxText('THE TOP!');}return true;}
  if(Rd.kind==='carousel'){Rd.a+=dt*.55;const cx=3760,cz=560,r=7.5;p.x=cx+Math.cos(Rd.a)*r;p.z=cz+Math.sin(Rd.a)*r;p.y=.6+.3*Math.sin(Rd.t*2.2);p.yaw=Math.atan2(-Math.sin(Rd.a),Math.cos(Rd.a));env.sit();if(Rd.t>60||Rd.done)env.endRide();return true;}
  if(Rd.kind==='boats'){Rd.s+=1.6*dt;const q=onPath(Rd.s+40);p.x=q.x;p.z=q.z;p.y=-.1+Math.sin(Rd.t*1.3)*.05;p.yaw=q.yaw;env.sit();if(Rd.done){Rd.exit={x:3630,z:582,yaw:Math.PI};env.endRide();}return true;}
  return false;}
 function rideCam(dt){const Rd=W.ride;if(!Rd||!Rd.ee)return false;const p=env.player();
  if(Rd.kind==='wheel'){cam.x=p.x;cam.y=p.y+1.5;cam.z=p.z+1.4;cam.tx=p.x+Math.sin(Rd.t*.07)*18;cam.ty=p.y-3-p.y*.15;cam.tz=p.z+40;return true;}
  if(Rd.kind==='carousel'){cam.x=p.x+Math.cos(Rd.a)*1.2;cam.y=p.y+1.6;cam.z=p.z+Math.sin(Rd.a)*1.2;cam.tx=p.x-Math.sin(Rd.a)*10;cam.ty=p.y+1.2;cam.tz=p.z+Math.cos(Rd.a)*10;return true;}
  if(Rd.kind==='boats'){cam.x=p.x-Math.sin(p.yaw)*6;cam.y=p.y+3;cam.z=p.z-Math.cos(p.yaw)*6;cam.tx=p.x+Math.sin(p.yaw)*6;cam.ty=p.y+.5;cam.tz=p.z+Math.cos(p.yaw)*6;return true;}
  return false;}
 // ---- every frame
 function step(dt){G.T+=dt;const p=env.player();if(!p)return;const rs=EE.raceState(G.T);
  // the race just finished: pay out (the card was drawn from the race number, so the result was always fixed)
  if(rs.phase==='done'&&!G.settled.has(rs.n))settle(rs.n);
  // betting window: a menu when you stand at it
  ST.eeMenu=null;if(ST.mode==='foot'&&!W.inside&&near(BET.x,BET.z,4.5)){const m=betMenu(rs);if(m)ST.eeMenu=m;else if(!G.toldClosed){G.toldClosed=true;say(`Betting's closed: they're running. Next race in ${Math.ceil(EE.RACE.period-rs.t)}s.`,2.4);}}else G.toldClosed=false;
  // the horses' hooves when you're near the track during a race; the crowd at the finish
  const dTrack=Math.hypot(p.x-EE.TRACK.cx,p.z-EE.TRACK.cz);loop&&loop('horse',rs.phase==='race'&&!W.inside?Math.max(0,.5-dTrack/500):0);
  // Riverbend: a show on summer evenings (7:30 to 11:30 game time) when you're on the lawn or under the pavilion
  const RB=EE.RIVERBEND,h=W.hour%24,show=h>19.5&&h<23.5,inRB=p.x>RB.x0&&p.x<RB.x1&&p.z>RB.lawn.z0&&p.z<RB.stage.z0;
  if(show&&inRB&&!G.concert){G.concert=true;radio&&radio.live&&radio.live();big('LIVE AT RIVERBEND','#f2c21d',2.4);}
  else if(G.concert&&(!show||!inRB)){G.concert=false;radio&&radio.endLive&&radio.endLive();}
  W.concert=G.concert;}
 // ---- drawing: the race (horses + jockeys), the carousel's turning floor + horses, the Scrambler, the stage lights
 function draw(day,t,eye){eye=eye||[cam.x,cam.y,cam.z];if(Math.hypot(eye[0]-4100,eye[2]-500)>1100)return;const rs=EE.raceState(G.T),card=cardFor(rs.n);
  for(const h of card.field){let s,lane,sp=0;if(rs.phase==='post'){s=12+(EE.TRACK_L-30)*0;lane=(h.i-3.5)*1.6;s=Math.min(8,rs.t*.4)+EE.TRACK_L-14;}else{const tr=rs.t-EE.RACE.post,q=EE.horseAt(card,h.i,tr);s=q.s+(q.done?Math.min(60,(tr-card.fin[h.i])*6):0);lane=q.lane;sp=q.done?3:q.sp;}
   const [x,z]=EE.trackAt(s,lane);const [x2,z2]=EE.trackAt(s+.5,lane),yaw=Math.atan2(x2-x,z2-z),gal=sp>4?t*sp*.9+h.i:t*2+h.i,bob=sp>4?Math.abs(Math.sin(gal))*.12:0,y=.15+bob;
   const c=[.32+.08*(h.i%3),.2+.04*(h.i%2),.12,1],fx=Math.sin(yaw),fz=Math.cos(yaw);
   R.draw(unitBox,boxM(x,y+1.25,z,yaw,.32,.34,.95),{tint:c});R.draw(unitBox,boxM(x+fx*1.05,y+1.7,z+fz*1.05,yaw,.16,.42,.22),{tint:c});R.draw(unitBox,boxM(x+fx*1.28,y+2.02,z+fz*1.28,yaw,.14,.14,.32),{tint:c});
   for(const [lx,lz] of [[.18,.7],[-.18,.7],[.18,-.7],[-.18,-.7]]){const sw=sp>4?Math.sin(gal+(lz>0?0:Math.PI)+(lx>0?.6:0))*.35:0,ox=lx*Math.cos(yaw)+(lz+sw)*fx,oz=-lx*Math.sin(yaw)+(lz+sw)*fz;R.draw(unitBox,boxM(x+ox,y+.5,z+oz,yaw,.07,.5,.07),{tint:[.18,.12,.08,1]});}
   const sk=h.silk.map(v=>v/255);R.draw(unitBox,boxM(x+fx*.1,y+1.95,z+fz*.1,yaw,.17,.25,.15),{tint:[...sk,1]});R.draw(unitBox,boxM(x+fx*.2,y+2.32,z+fz*.2,yaw,.11,.11,.11),{tint:[...sk,1]});}
  // the carousel: the floor turns, the horses go up and down; the Scrambler's arms spin
  {const cx=3760,cz=560,a0=t*.55;R.draw(unitBox,boxM(cx,.45,cz,a0,9.8,.12,9.8),{tint:[.85,.75,.55,1]});for(let k=0;k<12;k++){const a=a0+k*Math.PI/6,r=7.5,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=1.4+.35*Math.sin(t*2.2+k);
   R.draw(unitBox,boxM(x,y,z,-a,.18,.3,.6),{tint:[[.95,.95,.92,1],[.6,.4,.25,1],[.2,.2,.22,1]][k%3]});R.draw(unitBox,boxM(x,3.2,z,0,.04,2.5,.04),{tint:[.9,.8,.3,1]});}}
  {const sx=3810,sz=612,A=t*.9;for(let k=0;k<3;k++){const a=A+k*Math.PI*2/3,ax=sx+Math.cos(a)*4.5,az=sz+Math.sin(a)*4.5;R.draw(unitBox,boxM((sx+ax)/2,1.6,(sz+az)/2,-a,2.3,.1,.1),{tint:[.2,.3,.8,1]});
   for(let j=0;j<4;j++){const b=-A*1.8+j*Math.PI/2,x=ax+Math.cos(b)*2,z=az+Math.sin(b)*2;R.draw(unitBox,boxM(x,.9,z,-b,.55,.45,.55),{tint:[[.95,.8,.2,1],[.9,.25,.2,1]][j%2]});}}}
  // Riverbend's stage lights during a show (or a sound check in the evening)
  if(day&&day.night>.4){const S=EE.RIVERBEND.stage,on=W.concert||(W.hour%24>19&&W.hour%24<23.5);if(on)for(let k=0;k<8;k++){const x=S.x0+5+k*((S.x1-S.x0-10)/7),c=[[1,.2,.2],[.2,.5,1],[1,.9,.2],[.8,.2,1]][(k+Math.floor(t*2))%4];R.draw(unitBox,boxM(x,11.5,S.z1-2.5,0,.35,.35,.35),{tint:[...c,1],lit:false});}}}
 const api={step,draw,rideNear,startRide,stepRide,rideCam,cardFor,raceState:()=>EE.raceState(G.T),get G(){return G;},betWindow:BET};
 return api;}
Object.assign(exports,{makeEEGame});
