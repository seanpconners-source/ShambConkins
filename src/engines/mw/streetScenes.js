"use strict";
// City game: everyday life on the street (Dec 25, owner: "random scripted events. Concerts. Protests. Robberies. People
// walking their dog. People at work. People shopping. All kinds of real things that people do"). Small scenes start on a
// sidewalk near you every half a minute or so (on foot or driving slowly through a city) and clear up once you've left:
//  band      a street band (guitar, drum, amp, a mic stand) with a crowd dancing, filming, shouting requests
//  protest   a march round the block with signs and chants about local things (the streetcar, the bridge, chili)
//  dogs      people walking their dogs on a leash (the dog trots behind, stops to sniff, catches up)
//  crew      a road crew at work behind cones and a ROAD WORK sign: hard hats, hi-vis vests, a jackhammer
//  shoppers  people with shopping bags, some window shopping
//  preacher  a street preacher on a crate, a few people listening
//  cart      a hot dog / Coney cart with a line
//  dancer    a breakdancer in a ring of people clapping
// Robberies are activities.js's (a purse snatcher, a mugging), the shops and the bank are yours to rob.
const P=require("src/engines/mw/people.js");
const CHANTS=[['WHAT DO WE WANT?','THE STREETCAR!'],['FIX THE BRENT SPENCE!','FIX IT NOW!'],['THREE-WAY!','NOT FOUR-WAY!'],['MORE PARKING!','AT FINDLAY!'],
 ['WHO DEY?','WHO DEY!'],['NO TOLLS!','ON I-71!'],['LONGER!','HAPPY HOURS!'],['SAVE THE','SKYWALKS!'],['HEY HEY, HO HO,','THE POTHOLES HAVE GOT TO GO!']];
const PREACH=['The end is near! Probably after the Bengals game.','Repent! And tip your bartender.','I have seen the light, and it was a Skyline sign.','The meek shall inherit the parking spots.','Turn back from the four-way! Three-way is the path!'];
const CROWD=['WOOO!','Play Free Bird!','One more song!','These guys are good!','I\'m filming this.','YEAH!'];
const SIGN_COLS=[[.95,.95,.9],[1,.85,.2],[.95,.35,.3],[.35,.7,1],[.5,.95,.5]];
const DOGS=[[.86,.68,.38,1],[.14,.12,.11,1],[.45,.3,.18,1],[.92,.9,.86,1],[.6,.55,.5,1]];
function makeScenes(env){const {W,ST,player,peds,spawnPed,bubble,placeName,SFX,R,unitBox,boxM,heightAt,city,rand,hand}=env;
 const live=[];let cd=12;
 const urban=p=>/(Cincinnati|Over-the-Rhine|Covington|Newport|Bellevue|Indianapolis|Chicago|Loop|Gary|Dayton|West End|Mass Ave|Downtown|Banks|Fountain|Findlay|Washington Park|Fairfield|Monmouth|Vine|Main St|Clark|State St|Michigan|Wabash|Meridian)/i.test(placeName(p.x,p.z)||'');
 // a sidewalk ring near you, 30-70 m away, and a point on it
 function spot(dmin=30,dmax=70){const p=player();const near=city.cells.filter(c=>!c.edge&&!c.noSlab&&!c.lm&&c.walk&&Math.hypot((c.x0+c.x1)/2-p.x,(c.z0+c.z1)/2-p.z)<dmax+60);
  for(let k=0;k<30&&near.length;k++){const c=near[Math.floor(rand()*near.length)],ring=P.ringOf(c),t=rand()*P.ringLen(ring),[x,z]=P.ringPos(ring,t),d=Math.hypot(x-p.x,z-p.z);if(d>dmin&&d<dmax)return {ring,t,x,z,c};}return null;}
 const stand=(q,x,z,anim,yaw,o={})=>{const s=spawnPed(x,z,o);if(!s)return null;s.ring=null;s.scen='ev';s.scenT=1e9;s.scenAnim=anim;s.scenYaw=yaw;s.scenSpeed=o.speed||1;s.temper=.1;s.role='scene';q.peds.push(s);return s;};
 const walker=(q,ring,t,o={})=>{const [x,z]=P.ringPos(ring,t);const s=spawnPed(x,z,o);if(!s)return null;s.ring=ring;s.ringT=t;s.ringDir=o.dir||1;s.noCross=!!o.noCross;s.temper=.1;s.role='scene';q.peds.push(s);return s;};
 // the inward direction of a ring at a point (toward the block's middle) and along it
 const inward=(S)=>Math.atan2((S.c.x0+S.c.x1)/2-S.x,(S.c.z0+S.c.z1)/2-S.z);
 const KINDS={
  band(){const S=spot();if(!S)return null;const q={kind:'band',peds:[],props:[],x:S.x,z:S.z,ttl:110};const yin=inward(S),fx=Math.sin(yin),fz=Math.cos(yin),rx=-fz,rz=fx;
   // the band against the wall (inward side), facing out; the crowd in an arc in front of them
   const bx=S.x+fx*1.2,bz=S.z+fz*1.2,face=yin+Math.PI;
   const g=stand(q,bx-rx*1.4,bz-rz*1.4,'dance',face,{speed:.6});if(g)g.gear='guitar';const m=stand(q,bx,bz,'talk',face);if(m)m.gear='mic';const d=stand(q,bx+rx*1.5,bz+rz*1.5,'interact',face,{speed:1.6});if(d)d.gear='drum';
   q.props.push({k:'amp',x:bx-rx*2.4,z:bz-rz*2.4,yaw:face},{k:'mic',x:bx-fx*.6,z:bz-fz*.6,yaw:face},{k:'drum',x:bx+rx*1.5-fx*.6,z:bz+rz*1.5-fz*.6,yaw:face});
   for(let i=0;i<8;i++){const a=(i/7-.5)*2.2,r=3.6+rand()*1.6,cx=bx-fx*r*Math.cos(a)+rx*r*Math.sin(a),cz=bz-fz*r*Math.cos(a)+rz*r*Math.sin(a);stand(q,cx,cz,['dance','yes','idle','phone','dance','foldArms'][i%6],Math.atan2(bx-cx,bz-cz),{speed:.7+rand()*.6});}
   q.lines=()=>{const c=q.peds[3+Math.floor(rand()*(q.peds.length-3))];if(c)bubble(c,CROWD[Math.floor(rand()*CROWD.length)],2.2);if(rand()<.3&&m)bubble(m,`Thank you, ${(placeName(q.x,q.z)||'everybody').split(' · ').pop()}!`,2.4);if(rand()<.4)SFX.cheer&&SFX.cheer();};return q;},
  protest(){const S=spot(35,80);if(!S)return null;const q={kind:'protest',peds:[],props:[],x:S.x,z:S.z,ttl:120};const n=8+Math.floor(rand()*5),dir=rand()<.5?1:-1;
   for(let i=0;i<n;i++){const s=walker(q,S.ring,S.t-dir*i*1.5+(rand()-.5)*.6,{dir,noCross:true});if(s){s.sign=SIGN_COLS[i%SIGN_COLS.length];}}
   const ch=CHANTS[Math.floor(rand()*CHANTS.length)];let beat=0;q.lines=()=>{const lead=q.peds[0],rest=q.peds.slice(1);if(!lead)return;if(beat++%2===0)bubble(lead,ch[0],2);else for(const s of rest.slice(0,4))bubble(s,ch[1],2);};q.every=2.6;return q;},
  dogs(){const S=spot(20,60);if(!S)return null;const q={kind:'dogs',peds:[],props:[],x:S.x,z:S.z,ttl:90};const k=1+Math.floor(rand()*2);
   for(let i=0;i<k;i++){const s=walker(q,S.ring,S.t+i*14,{dir:rand()<.5?1:-1});if(s){const [x,z]=P.ringPos(S.ring,S.t+i*14);s.dog={x,z,yaw:0,ph:0,col:DOGS[Math.floor(rand()*DOGS.length)],k:.7+rand()*.55,sniff:0};}}
   q.lines=()=>{const s=q.peds[Math.floor(rand()*q.peds.length)];if(s&&rand()<.5){bubble(s,['Good boy!','Leave it!','Who\'s a good dog?','Heel!'][Math.floor(rand()*4)],1.8);if(rand()<.6)SFX.bark&&SFX.bark();}};q.every=7;return q;},
  crew(){const S=spot(25,65);if(!S)return null;const q={kind:'crew',peds:[],props:[],x:S.x,z:S.z,ttl:140};const yin=inward(S),fx=Math.sin(yin),fz=Math.cos(yin),rx=-fz,rz=fx;
   // on the street side of the sidewalk: cones round a hole, the sign, a jackhammer, a supervisor on the phone
   const ox=S.x-fx*1.6,oz=S.z-fz*1.6;for(let i=-2;i<=2;i++)q.props.push({k:'cone',x:ox+rx*i*1.3-fx*1.4,z:oz+rz*i*1.3-fz*1.4},{k:'cone',x:ox+rx*i*1.3+fx*.8,z:oz+rz*i*1.3+fz*.8});
   q.props.push({k:'sign',x:ox+rx*4.2,z:oz+rz*4.2,yaw:yin},{k:'hole',x:ox,z:oz});
   const a=stand(q,ox-rx*.6,oz-rz*.6,'interact',yin,{speed:2.4});const b=stand(q,ox+rx*1.1,oz+rz*1.1,'crouch',yin+Math.PI*.5);const c=stand(q,ox+rx*2.8+fx*1.4,oz+rz*2.8+fz*1.4,'phone',yin+Math.PI);const d=stand(q,ox-rx*2.6,oz-rz*2.6,'foldArms',yin+.8);
   for(const s of [a,b,c,d])if(s){s.tint=[1.35,.82,.35,1];s.hat=1;}if(a)a.gear='hammer';
   q.lines=()=>{if(a&&rand()<.6)bubble(a,'BRRRRRRT',1.2);else if(d&&rand()<.5)bubble(d,['Coffee break in five.','Watch your step.','Who ordered pizza?'][Math.floor(rand()*3)],2);};q.every=4;return q;},
  shoppers(){const S=spot(20,60);if(!S)return null;const q={kind:'shoppers',peds:[],props:[],x:S.x,z:S.z,ttl:90};
   for(let i=0;i<3;i++){const s=walker(q,S.ring,S.t+i*7,{dir:i%2?1:-1});if(s)s.bags=[SIGN_COLS[(i*2)%5],SIGN_COLS[(i*2+1)%5]];}
   const yin=inward(S);for(let i=0;i<2;i++){const s=stand(q,S.x+Math.sin(yin)*1.4+i*.7,S.z+Math.cos(yin)*1.4,'idle',yin);if(s)s.bags=[SIGN_COLS[i+2]];}
   q.lines=()=>{const s=q.peds[Math.floor(rand()*q.peds.length)];if(s)bubble(s,['Ooh, that\'s cute.','We\'re just looking.','It was on sale!','One more store.','Do they have it in blue?'][Math.floor(rand()*5)],2);};q.every=6;return q;},
  preacher(){const S=spot(25,60);if(!S)return null;const q={kind:'preacher',peds:[],props:[],x:S.x,z:S.z,ttl:90};const yin=inward(S),face=yin+Math.PI;
   const p=stand(q,S.x+Math.sin(yin)*.8,S.z+Math.cos(yin)*.8,'talk',face);if(p){p.lift=.45;q.props.push({k:'crate',x:p.x,z:p.z});}
   for(let i=0;i<3;i++){const a=(i-1)*.7,r=3.2,cx=S.x-Math.sin(yin+a)*r,cz=S.z-Math.cos(yin+a)*r;stand(q,cx,cz,i===1?'foldArms':'idle',Math.atan2(S.x-cx,S.z-cz));}
   q.lines=()=>{if(p)bubble(p,PREACH[Math.floor(rand()*PREACH.length)],3);};q.every=5;return q;},
  cart(){const S=spot(25,60);if(!S)return null;const q={kind:'cart',peds:[],props:[],x:S.x,z:S.z,ttl:100};const yin=inward(S),fx=Math.sin(yin),fz=Math.cos(yin),rx=-fz,rz=fx;
   const cx=S.x-fx*1.2,cz=S.z-fz*1.2;q.props.push({k:'cart',x:cx,z:cz,yaw:yin});stand(q,cx+fx*1.2,cz+fz*1.2,'interact',yin+Math.PI);
   for(let i=0;i<4;i++)stand(q,cx-fx*1.4+rx*(1.6+i*1.1),cz-fz*1.4+rz*(1.6+i*1.1),i%2?'phone':'idle',Math.atan2(cx-(cx+rx*(1.6+i*1.1)),cz-(cz+rz*(1.6+i*1.1))));
   const chi=/Chicago|Loop|Gary/i.test(placeName(q.x,q.z)||'');q.lines=()=>{const s=q.peds[1+Math.floor(rand()*4)];if(s)bubble(s,chi?['Chicago dog, no ketchup.','Two Polish!','Extra sport peppers.'][Math.floor(rand()*3)]:['One Coney, extra cheese.','Two cheese Coneys!','Got any goetta?'][Math.floor(rand()*3)],2);};q.every=5;return q;},
  dancer(){const S=spot(25,60);if(!S)return null;const q={kind:'dancer',peds:[],props:[],x:S.x,z:S.z,ttl:80};stand(q,S.x,S.z,'dance',0,{speed:1.7});q.props.push({k:'boombox',x:S.x+1.2,z:S.z+.6});
   for(let i=0;i<7;i++){const a=i/7*Math.PI*2,cx=S.x+Math.sin(a)*3.4,cz=S.z+Math.cos(a)*3.4;stand(q,cx,cz,i%3?'yes':'dance',Math.atan2(S.x-cx,S.z-cz),{speed:.8});}
   q.lines=()=>{const s=q.peds[1+Math.floor(rand()*7)];if(s)bubble(s,['Go! Go! Go!','He\'s good!','Spin!'][Math.floor(rand()*3)],1.8);if(rand()<.3)SFX.cheer&&SFX.cheer();};q.every=4;return q;}};
 const ORDER=['band','protest','dogs','crew','shoppers','dogs','preacher','cart','dancer','shoppers','dogs','crew'];
 const out={live,force:k=>{const q=KINDS[k]&&KINDS[k]();if(q){q.T=0;q.next=.5;live.push(q);}return q?q.peds.length:0;}};
 out.step=function(dt){const p=player();if(!p||W.inside)return;
  cd-=dt;const slow=ST.mode==='foot'||(ST.car&&Math.hypot(ST.car.vx,ST.car.vz)<12);
  if(cd<=0){cd=22+rand()*24;if(slow&&live.length<3&&urban(p)){const k=ORDER[Math.floor(rand()*ORDER.length)];const q=KINDS[k]();if(q){q.T=0;q.next=1+rand()*2;live.push(q);}}}
  for(let i=live.length-1;i>=0;i--){const q=live[i];q.T+=dt;q.next-=dt;if(q.next<=0&&q.lines){q.next=(q.every||3.5)*(.7+rand()*.6);if(Math.hypot(q.x-p.x,q.z-p.z)<60)q.lines();}
   for(const s of q.peds){if(s.dog)stepDog(s,dt);if(s.scen==='ev')s.y=heightAt(s.x,s.z)+.15+(s.lift||0);}
   const far=Math.hypot(q.x-p.x,q.z-p.z)>150;
   if(q.T>q.ttl||far||q.peds.every(s=>s.dead||!peds().includes(s))){for(const s of q.peds){if(far)s.gone=true;else if(!s.dead){s.scen=null;s.role='ped';s.noCross=false;if(!s.ring){const c=city.cells.find(c2=>s.x>c2.x0-12&&s.x<c2.x1+12&&s.z>c2.z0-12&&s.z<c2.z1+12&&c2.walk&&!c2.edge);if(c){s.ring=P.ringOf(c);s.ringT=0;s.ringDir=1;}}}}live.splice(i,1);}}};
 function stepDog(s,dt){const D=s.dog,fx=Math.sin(s.yaw),fz=Math.cos(s.yaw);if(D.sniff>0)D.sniff-=dt;else if(rand()<dt*.08)D.sniff=1+rand()*2;
  const tx=s.x-fx*1.5-fz*.5,tz=s.z-fz*1.5+fx*.5,dx=tx-D.x,dz=tz-D.z,d=Math.hypot(dx,dz);const sp=D.sniff>0&&d<2.6?0:Math.min(5,d*2.2);
  if(d>.05){D.x+=dx/d*sp*dt;D.z+=dz/d*sp*dt;if(sp>.2)D.yaw=Math.atan2(dx,dz);}D.ph+=sp*dt*3.2;D.mv=sp;if(d>6){D.x=tx;D.z=tz;}}
 // drawing: the band's gear, signs, dogs and leashes, hard hats, bags, cones, carts
 const B=(x,y,z,yaw,a,b,c,col,o={})=>R.draw(unitBox,boxM(x,y,z,yaw,a,b,c),{tint:col,...o});
 out.draw=function(eye){for(const q of live){if(Math.abs(q.x-eye[0])>110||Math.abs(q.z-eye[2])>110)continue;
  for(const o of q.props){const y=heightAt(o.x,o.z)+.15,yaw=o.yaw||0;
   if(o.k==='amp')B(o.x,y+.45,o.z,yaw,.35,.45,.25,[.1,.1,.11,1]);
   else if(o.k==='mic'){B(o.x,y+.75,o.z,0,.02,.75,.02,[.2,.2,.22,1]);B(o.x,y+1.52,o.z,0,.04,.05,.04,[.3,.3,.32,1]);}
   else if(o.k==='drum'){B(o.x,y+.32,o.z,yaw,.32,.32,.32,[.8,.15,.15,1]);B(o.x,y+.66,o.z,yaw,.33,.02,.33,[.95,.95,.92,1]);}
   else if(o.k==='cone'){B(o.x,y+.04,o.z,0,.22,.04,.22,[.15,.15,.15,1]);B(o.x,y+.3,o.z,0,.13,.26,.13,[1.2,.45,.1,1]);B(o.x,y+.38,o.z,0,.135,.05,.135,[1.4,1.4,1.4,1]);}
   else if(o.k==='sign'){B(o.x,y+.7,o.z,yaw,.04,.7,.04,[.3,.3,.3,1]);B(o.x,y+1.45,o.z,yaw+Math.PI/4,.42,.42,.02,[1.3,.55,.1,1]);}
   else if(o.k==='hole')B(o.x,y+.02,o.z,0,.9,.02,.6,[.08,.07,.06,1]);
   else if(o.k==='crate')B(o.x,y+.22,o.z,0,.4,.22,.4,[.6,.45,.28,1]);
   else if(o.k==='cart'){B(o.x,y+.6,o.z,yaw,.9,.45,.5,[.85,.85,.88,1]);B(o.x,y+1.2,o.z,yaw,.04,.6,.04,[.3,.3,.3,1]);B(o.x,y+1.85,o.z,yaw,1.1,.05,1.1,[1.1,.85,.2,1]);}
   else if(o.k==='boombox')B(o.x,y+.15,o.z,0,.3,.15,.1,[.12,.12,.14,1]);}
  for(const s of q.peds){if(s.dead||Math.abs(s.x-eye[0])>90||Math.abs(s.z-eye[2])>90)continue;const y=s.y||heightAt(s.x,s.z);
   if(s.hat){B(s.x,y+1.82,s.z,s.yaw,.16,.07,.17,[1.3,1.1,.15,1]);B(s.x,y+1.22,s.z,s.yaw,.2,.25,.13,[1.6,.62,.08,1]);B(s.x,y+1.22,s.z,s.yaw,.205,.025,.135,[1.8,1.8,1.6,1]);}/* hard hat, hi-vis vest + its stripe */
   if(s.sign){B(s.x,y+1.6,s.z,s.yaw,.02,.6,.02,[.55,.4,.25,1]);B(s.x,y+2.3,s.z,s.yaw,.45,.3,.02,[...s.sign,1]);}
   if(s.bags&&hand){const h=hand(s);if(h)s.bags.forEach((c,i)=>B(h[0]+(i?.12:0),h[1]-.22,h[2],s.yaw,.14,.17,.06,[...c,1]));}
   if(s.gear==='guitar'&&hand){const h=hand(s);if(h)B(h[0],h[1],h[2],s.yaw+.4,.36,.13,.05,[.55,.25,.1,1]);}
   if(s.gear==='hammer'){B(s.x+Math.sin(s.yaw)*.45,y+.55,s.z+Math.cos(s.yaw)*.45,0,.06,.55,.06,[.25,.25,.27,1]);}
   if(s.dog){const D=s.dog,k=D.k,dy=heightAt(D.x,D.z)+.15,c=D.col,fx=Math.sin(D.yaw),fz=Math.cos(D.yaw),sw=Math.sin(D.ph)*.12*Math.min(1,D.mv);
    B(D.x,dy+.42*k,D.z,D.yaw,.16*k,.14*k,.36*k,c);B(D.x+fx*.42*k,dy+.6*k,D.z+fz*.42*k,D.yaw,.12*k,.12*k,.15*k,c);B(D.x+fx*.58*k,dy+.55*k,D.z+fz*.58*k,D.yaw,.06*k,.05*k,.06*k,[c[0]*.6,c[1]*.6,c[2]*.6,1]);
    for(const [lx,lz,ph] of [[.1,.26,1],[-.1,.26,-1],[.1,-.26,-1],[-.1,-.26,1]])B(D.x+fx*(lz*k+sw*ph)-fz*lx*k,dy+.15*k,D.z+fz*(lz*k+sw*ph)+fx*lx*k,D.yaw,.04*k,.15*k,.04*k,c);
    B(D.x-fx*.42*k,dy+.55*k+Math.sin(D.ph*2)*.03,D.z-fz*.42*k,D.yaw,.03*k,.03*k,.12*k,c);
    // the leash: beads from the hand to the collar
    const h=hand?hand(s):null;if(h){const cx=D.x+fx*.35*k,cy=dy+.62*k,cz=D.z+fz*.35*k;for(let i=1;i<6;i++){const t=i/6;B(h[0]+(cx-h[0])*t,h[1]+(cy-h[1])*t-Math.sin(Math.PI*t)*.15,h[2]+(cz-h[2])*t,0,.012,.012,.012,[.8,.1,.1,1]);}}}}}};
 return out;}
Object.assign(exports,{makeScenes,CHANTS,PREACH});
