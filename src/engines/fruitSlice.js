const {seededRandom,clamp}=require("src/utils.js");
const {circle}=require("src/engines/session.js");
const {sound}=require("src/audio.js");
function sliceDistance(point,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(point.x-a.x-dx*t,point.y-a.y-dy*t);}
// All coordinates/distances are canvas logical pixels, independent of phone CSS scaling.
// A stroke needs >=10px movement at >=120px/s; idle gaps >160ms do not sweep
// across unseen space. Cap each combo at 380ms or 1.25 canvas diagonals.
// A sharp reversal (dot < -0.25) starts a fresh stroke even while held.
const SWIPE_LIMITS=Object.freeze({minMove:10,minSpeed:120,maxGapMs:160,maxStrokeMs:380,maxTravelFactor:1.25,reverseDot:-.25});
function fruitSwipeStep(drag,p,now,W,H){
 const a=drag.p,dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy),limit=Math.hypot(W,H)*SWIPE_LIMITS.maxTravelFactor;
 const old=drag.stroke,expired=!!old&&(now-old.start>SWIPE_LIMITS.maxStrokeMs||now-old.last>SWIPE_LIMITS.maxGapMs);
 if(expired)drag.stroke=null;
 // Do not bridge a pause, lag spike, or long stationary hold with a teleporting cut.
 if(now-drag.at>SWIPE_LIMITS.maxGapMs||!Number.isFinite(d)||d>limit){
  drag.p=p;drag.at=now;drag.stroke=null;return {a:null,b:null,reset:!!old};
 }
 if(d<SWIPE_LIMITS.minMove)return {a:null,b:null,reset:expired};
 const speed=d*1000/Math.max(1,now-drag.at);
 if(speed<SWIPE_LIMITS.minSpeed){
  drag.p=p;drag.at=now;drag.stroke=null;return {a:null,b:null,reset:!!old};
 }
 let stroke=drag.stroke;
 const reversed=stroke?.direction&&((stroke.direction.x*dx+stroke.direction.y*dy)/(stroke.direction.length*d)<SWIPE_LIMITS.reverseDot);
 const restart=!!stroke&&(stroke.travel+d>limit||reversed);
 if(restart)stroke=null;
 if(!stroke)stroke={start:now,last:now,travel:0,direction:null};
 stroke.travel+=d;stroke.last=now;stroke.direction={x:dx,y:dy,length:d};
 drag.stroke=stroke;drag.p=p;drag.at=now;
 return {a,b:p,reset:expired||restart};
}
// Normalized launch positions and ballistic heights keep both turns fair on any screen.
// a bomb: solid black ball with a shine, a metal cap, and a LIT fuse (burning spark + embers) so it reads as a bomb at a glance
// (owner: the 💣 emoji came out see-through on phones: it was drawn with the shadow's 20% fill colour)
function drawBomb(g,cx,cy,r,t){g.save();g.globalAlpha=1;
 const gr=g.createRadialGradient(cx-r*.35,cy-r*.35,r*.1,cx,cy,r);gr.addColorStop(0,'#5a5e68');gr.addColorStop(.45,'#1c1e24');gr.addColorStop(1,'#050506');
 g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();g.lineWidth=Math.max(1.5,r*.06);g.strokeStyle='#000';g.stroke();
 g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(cx-r*.38,cy-r*.42,r*.22,r*.12,-.6,0,Math.PI*2);g.fill();
 // the cap and the fuse
 const ca=-.75,capX=cx+Math.cos(ca)*r*.9,capY=cy+Math.sin(ca)*r*.9;g.save();g.translate(capX,capY);g.rotate(ca+Math.PI/2);
 g.fillStyle='#8c8f98';g.fillRect(-r*.24,-r*.12,r*.48,r*.24);g.fillStyle='#c8ccd4';g.fillRect(-r*.24,-r*.12,r*.48,r*.07);g.restore();
 const fx0=capX+Math.cos(ca)*r*.12,fy0=capY+Math.sin(ca)*r*.12,fx1=fx0+r*.42,fy1=fy0-r*.5;
 g.strokeStyle='#c8a26c';g.lineWidth=Math.max(2,r*.1);g.lineCap='round';g.beginPath();g.moveTo(fx0,fy0);g.quadraticCurveTo(fx0+r*.38,fy0-r*.06,fx1,fy1);g.stroke();
 // the spark: a flickering glow, a hot core, rays and embers flying off
 const fl=.8+.2*Math.sin(t*41)+.12*Math.sin(t*67),gl=g.createRadialGradient(fx1,fy1,0,fx1,fy1,r*.8*fl);
 gl.addColorStop(0,'rgba(255,250,210,1)');gl.addColorStop(.3,'rgba(255,190,60,.9)');gl.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=gl;g.beginPath();g.arc(fx1,fy1,r*.8*fl,0,Math.PI*2);g.fill();
 g.strokeStyle='#ffe9a0';g.lineWidth=Math.max(1,r*.05);for(let i=0;i<6;i++){const a=i/6*Math.PI*2+t*9,l=r*(.3+.2*Math.abs(Math.sin(t*23+i)));g.beginPath();g.moveTo(fx1,fy1);g.lineTo(fx1+Math.cos(a)*l,fy1+Math.sin(a)*l);g.stroke();}
 for(let i=0;i<4;i++){const q=(t*2.6+i/4)%1,a=-1.2+i*.7;g.fillStyle=`rgba(255,${180-q*120|0},40,${1-q})`;g.beginPath();g.arc(fx1+Math.cos(a)*q*r*.7,fy1+Math.sin(a)*q*r*.7-q*r*.2,Math.max(1,r*.06*(1-q)),0,Math.PI*2);g.fill();}
 g.fillStyle='#fff';g.beginPath();g.arc(fx1,fy1,Math.max(1.5,r*.08),0,Math.PI*2);g.fill();
 g.restore();}
function fruitCourse(seed,count=45){const random=seededRandom(seed),gravity=1.9;return Array.from({length:count},(_,i)=>{const peak=[.14,.36,.58][i%3]+random()*.14;return {time:i*.65,x:.14+random()*.72,vx:(random()-.5)*.2,vy:-Math.sqrt(2*gravity*(1.07-peak)),peak,gravity,kind:Math.floor(random()*6),bomb:random()<.14};});}
// The "fruit" is whatever lives in this game's world (src/engines/fruitThemes.js: a Crappy Crush world or a Flappy Disaster
// stage picked from the seed, its items and its characters' heads); a sliced one splits into two squished halves.
function drawHalf(x,draw,cx,cy,size,side,angle,squish){x.save();x.translate(cx,cy);x.rotate(angle);x.scale(1+squish*.18,1-squish*.22);x.beginPath();x.rect(side<0?-size:0,-size,size,size*2);x.clip();draw(x,0,0,size);
 x.strokeStyle='#ffffffcc';x.lineWidth=Math.max(2,size*.05);x.beginPath();x.moveTo(0,-size*.42);x.lineTo(0,size*.42);x.stroke();x.restore();}
async function fruitslice(s){
 const[c,x]=s.canvas(680,380,{fill:true});s.body.classList.add('drag-arena-body');
 const course=fruitCourse(s.seed),scores=[0,0],colors=['#ff5d73','#ffb347','#ff3b3b','#ffe066','#7ee081','#f78fb3'],moods=['happy','silly','thinking','normal','walking','happy'];
 let actor=0,phase='slice',clock=0,fruits=[],pieces=[],trail=[],drag=null,next=0,bombs=0,combo=0,shake=0,popups=[];
 // this game's world (both turns the same): background + the things that fly up
 let TH=null,theme=null,objs=[],HF=null;try{TH=require("src/engines/fruitThemes.js");theme=TH.pickTheme(s.online?s.seed:s.seed+':'+Math.random());/* a new world every game; online from the shared seed so both phones match */objs=TH.objectsOf(theme);HF=require("src/headFacts.js");}catch{}
 const orng=seededRandom(String(s.seed)+':fruit-objs'),objOf=course.map(()=>objs.length?objs[Math.floor(orng()*objs.length)]:null);
 const isChar=o=>o?.type==='char';
 // draw one flying thing centred at (cx,cy) about `size` tall; false when its picture isn't ready
 function drawObj(o,mood,g,cx,cy,size){if(!o||!TH)return false;
  if(o.type==='item'){const im=TH.itemImg(o.id);if(!im)return false;const sc=size*1.05/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;g.drawImage(im,cx-w/2,cy-h/2,w,h);return true;}
  const sp=HF?.faceSprite(o.id,mood,size*.62,1)||HF?.faceSprite(o.id,'normal',size*.62,1);if(!sp)return false;g.drawImage(sp.cv,cx+sp.x,cy+sp.y);return true;}
 const itemMood=['happy','silly','thinking','normal','angry','happy'];
 const radius=()=>clamp(Math.min(s.W,s.H)*.085,22,46),target=()=>1-actor;
 function clear(){if(drag)s.release({pointerId:drag.id});drag=null;combo=0;}
 function swipe(a,b){
  if(s.paused||phase!=='slice')return;trail.push({x:b.x/s.W,y:b.y/s.H,age:0});
  for(const f of fruits){if(f.cut||sliceDistance({x:f.x*s.W,y:f.y*s.H},a,b)>radius()+3)continue;f.cut=true;
   if(f.bomb){bombs++;scores[actor]=Math.max(0,scores[actor]-25);combo=0;shake=.35;s.react?.(actor,'sad');s.react?.(target(),'happy');sound('lose');popups.push({x:f.x,y:f.y,text:'-25',color:'#ff8a5c',age:0});for(let j=0;j<16;j++)pieces.push({x:f.x,y:f.y,vx:Math.cos(j)*.3,vy:Math.sin(j)*.45,age:0,color:j%2?'#efbc64':'#ff5a36',spark:true});}
   else{combo++;const o=f.o||objs[f.kind%Math.max(1,objs.length)],gain=(isChar(o)?15:10)+(combo>=3?5:0);scores[actor]+=gain;sound(combo>=3?'pickup':'tap');s.react?.(target(),'sad');if(combo>=3)s.react?.(actor,'happy');
    const angle=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;popups.push({x:f.x,y:f.y,text:combo>=3?`+${gain} COMBO x${combo}`:`+${gain}`,color:combo>=3?'#ffe066':'#fff',age:0});
    for(const side of [-1,1])pieces.push({x:f.x,y:f.y,vx:f.vx+side*.16,vy:f.vy-.25,age:0,side,head:true,o,angle,spin:side*(2.5+f.kind*.3)});
    for(let j=0;j<10;j++)pieces.push({x:f.x,y:f.y,vx:Math.cos(j*2.4)*(.12+j*.015),vy:Math.sin(j*2.4)*.3-.15,age:0,color:colors[f.kind],spark:true});}
   s.setScores(scores);
  }
 }
 async function end(){if(phase!=='slice')return;phase='handoff';clear();if(actor===1)return s.finish(scores,'Fruit Ninja · identical waves of opponent heads, alternating human turns.');actor=1;clock=0;fruits=[];pieces=[];trail=[];popups=[];next=0;bombs=0;if(await s.pass(1,`${s.players[0].name} scored ${scores[0]}. Now it is your turn${theme?' in '+theme.name:''}: same waves, thirty seconds. Avoid the bombs.`))phase='slice';}
 function inputMove(p){
  const segment=fruitSwipeStep(drag,p,performance.now(),s.W,s.H);
  if(segment.reset)combo=0;
  if(segment.a)swipe(segment.a,segment.b);
 }
 s.on(c,'pointerdown',ev=>{if(s.paused||phase!=='slice'||drag)return;drag={id:ev.pointerId,p:s.pointer(ev),at:performance.now(),stroke:null};combo=0;s.capture(ev);});
 s.on(c,'pointermove',ev=>{if(drag?.id!==ev.pointerId)return;inputMove(s.pointer(ev));});
 s.on(c,'pointerup',ev=>{if(drag?.id!==ev.pointerId)return;inputMove(s.pointer(ev));clear();});
 for(const type of ['pointercancel','lostpointercapture'])s.on(c,type,ev=>{if(drag?.id===ev.pointerId)clear();});
 s.resetOnPause?.(clear);s.cleanup(clear);s.on(window,'blur',clear);s.on(window,'resize',clear);
 // Space is one discrete slice per key press, never an open-ended keyboard combo.
 s.on(document,'keydown',ev=>{if(ev.key===' '&&!ev.repeat&&!s.paused&&phase==='slice'){ev.preventDefault();clear();const f=fruits.find(f=>!f.cut&&!f.bomb);if(f)swipe({x:f.x*s.W-35,y:f.y*s.H},{x:f.x*s.W+35,y:f.y*s.H});combo=0;}});
 s.hint(theme?`Every game is a new world: this one is ${theme.name}. Thirty seconds each on identical waves. Swipe to slice: items +10, characters +15, three in one swipe is a combo (+5 each). Bombs cost 25 and three bombs end your turn. Space slices one.`:'Thirty seconds each on identical waves of your opponent’s flying heads. Swipe to slice them in half (+10); three heads in one swipe is a combo (+15 each). Bombs cost 25 and three bombs end your turn. Space slices one head.');
 s.frame(dt=>{
  if(drag?.stroke){
   const now=performance.now();
   if(now-drag.stroke.start>SWIPE_LIMITS.maxStrokeMs||now-drag.stroke.last>SWIPE_LIMITS.maxGapMs){drag.stroke=null;combo=0;}
  }
  if(phase==='slice'){clock+=dt;while(next<course.length&&course[next].time<=clock){fruits.push({...course[next],o:objOf[next],y:1.07,cut:false});next++;}
   for(const f of fruits){f.x+=f.vx*dt;f.y+=f.vy*dt+.5*f.gravity*dt*dt;f.vy+=f.gravity*dt;if(f.x<.06||f.x>.94){f.x=clamp(f.x,.06,.94);f.vx*=-.7;}}
   fruits=fruits.filter(f=>!f.cut&&f.y<1.15);if(clock>=30||bombs>=3)void end();
  }
  for(const p of pieces){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1.5*dt;p.age+=dt;}pieces=pieces.filter(p=>p.age<(p.head?1.3:.8));trail.forEach(p=>p.age+=dt);trail=trail.filter(p=>p.age<.22);popups.forEach(p=>p.age+=dt);popups=popups.filter(p=>p.age<.8);shake=Math.max(0,shake-dt);
  const W=s.W,H=s.H,r=radius(),head=r*2.35;x.save();if(shake>0)x.translate((Math.random()-.5)*shake*30,(Math.random()-.5)*shake*30);
  const bg=TH&&theme?TH.background(theme,W,H):null;
  if(bg){const sc=Math.max((W+40)/bg.width,(H+40)/bg.height);x.drawImage(bg,(W-bg.width*sc)/2,(H-bg.height*sc)/2,bg.width*sc,bg.height*sc);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(-20,-20,W+40,H+40);}
  else{x.fillStyle=theme?.tint?.[1]||'#523c29';x.fillRect(-20,-20,W+40,H+40);x.strokeStyle=theme?.tint?.[0]||'#806449';x.lineWidth=3;for(let i=0;i<W;i+=W/9){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}}
  x.fillStyle='#fae7b5';x.font=`bold ${clamp(W*.028,12,19)}px Georgia`;x.textAlign='center';x.strokeStyle='#000a';x.lineWidth=4;const ttl=theme?`FRUIT NINJA · ${theme.name.toUpperCase()}`:`TASKMASTER · ${s.players[target()].name.toUpperCase()} HEAD BUFFET`;const ty=W<600?62:25,mw=W<600?W*.92:W-300,tw=x.measureText?.(ttl)?.width||0;if(tw>mw)x.font=`bold ${clamp(W*.028,12,19)*mw/tw}px Georgia`;x.strokeText(ttl,W/2,ty);x.fillText(ttl,W/2,ty);
  for(const p of pieces)if(p.spark){x.globalAlpha=Math.max(0,1-p.age/.8);circle(x,p.x*W,p.y*H,Math.max(2,r*.12),p.color);x.globalAlpha=1;}
  for(const f of fruits){if(f.bomb){circle(x,f.x*W+3,f.y*H+5,r,'#0003');drawBomb(x,f.x*W,f.y*H,r*.92,clock+f.time*3);continue;}
   const o=f.o||objs[f.kind%Math.max(1,objs.length)];circle(x,f.x*W+4,f.y*H+6,r*.9,'#0003');
   if(drawObj(o,itemMood[f.kind],x,f.x*W,f.y*H,head))continue;
   x.strokeStyle=colors[f.kind];x.lineWidth=Math.max(3,r*.12);x.beginPath();x.arc(f.x*W,f.y*H,r*1.02,0,Math.PI*2);x.stroke();
   if(!objs.length)s.sprite(x,target(),f.x*W,f.y*H,head,{exact:true,mood:moods[f.kind]});else circle(x,f.x*W,f.y*H,r*.9,colors[f.kind]);}
  for(const p of pieces)if(p.head){x.globalAlpha=Math.max(0,1-Math.max(0,p.age-.7)/.6);drawHalf(x,(g,cx,cy,sz)=>{if(!drawObj(p.o,'sad',g,cx,cy,sz)){if(objs.length)circle(g,cx,cy,sz*.4,'#e8e0c0');else s.sprite(g,target(),cx,cy,sz,{exact:true,mood:'sad'});}},p.x*W,p.y*H,head,p.side,p.angle+p.spin*p.age,Math.min(1,p.age*4));x.globalAlpha=1;}
  for(const p of popups){x.globalAlpha=1-p.age/.8;x.fillStyle=p.color;x.font=`bold ${clamp(r*.7,14,28)}px system-ui`;x.textAlign='center';x.textBaseline='alphabetic';x.strokeStyle='#0008';x.lineWidth=4;x.strokeText(p.text,p.x*W,p.y*H-r-p.age*40);x.fillText(p.text,p.x*W,p.y*H-r-p.age*40);x.globalAlpha=1;}
  if(trail.length>1){x.strokeStyle=actor===0?'#99e5ff':'#ffb6d8';x.lineCap='round';x.lineWidth=7;x.beginPath();x.moveTo(trail[0].x*W,trail[0].y*H);for(const p of trail.slice(1))x.lineTo(p.x*W,p.y*H);x.stroke();x.strokeStyle='#fff';x.lineWidth=2.5;x.stroke();}
  x.restore();
  s.sprite(x,actor,clamp(W*.08,30,60),56,clamp(Math.min(W,H)*.16,50,80),{exact:true,mood:combo>=3?'win':bombs&&shake>0?'sad':'thinking'});
  s.status(`${s.players[actor].name} · ${Math.ceil(Math.max(0,30-clock))}s · bombs ${bombs}/3 · score ${scores[actor]}${combo>=3?' · COMBO!':''}`);
  s.debug={theme,objs,actor,phase,fruits:fruits.map(f=>({...f,x:f.x*W,y:f.y*H,radius:r})),normalizedFruits:fruits,course,swipe,clock,scores,bombs,end,pieces};
 });
 // load this world's pictures before the first turn (up to 3 s), so nothing flies up as a placeholder
 if(TH&&theme&&s.getReady&&!await s.getReady(TH.filesOf(theme,s.W,s.H),{decode:false}))return;
 if(TH&&theme&&typeof setTimeout!=='undefined'){const t0=Date.now();await new Promise(r=>{const go=()=>{TH.background(theme,s.W,s.H);let ok=0;for(const o of objs)if(o.type==='item'?TH.itemImg(o.id):HF?.faceSprite(o.id,'normal',40,1))ok++;
   if(ok>=objs.length||Date.now()-t0>3000)return r();setTimeout(go,80);};go();});}
 await s.pass(0,theme?`Fruit Ninja in ${theme.name}: slice what flies up (characters are worth more). Thirty seconds each, identical waves, combos, and dangerous bombs.`:`Fruit Ninja, except the fruit is ${s.players[1].name}’s head. Swipe to slice. Thirty seconds each, identical waves, combos, and dangerous bombs.`);
}

Object.assign(exports,{sliceDistance,fruitCourse,fruitSwipeStep,SWIPE_LIMITS,fruitslice});