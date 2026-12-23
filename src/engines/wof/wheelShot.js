// THE WHEEL SHOTS (owner, Dec 23: "I want the wheel displayed exactly how they do it on the show... I want to see the players spin the
// wheel, like a stir the pot motion"). Two cameras, like the broadcast:
//  'wheel'    = across the big wheel at the three players standing at their podiums. The spinner leans over the desk, takes the rim on our
//               left and sweeps both arms across to our right; the wheel turns with the hands (the same angle) and runs on.
//  'wheeltop' = straight down on the spinning wheel, pushing in on the spinner's own arrow as it slows, the wedge upright under it.
// The players: GPT's contestant sheets (poses spin2 = both hands to our left, spin1 = both in front, spin2 mirrored = to our right); as the
// spinner leans, the body comes over the podium's top edge and the hands land on the rim. st.spin = {t (seconds since the push, < 0 = reaching), reach, from, table, seat, pat}.
const RU=require('src/engines/wof/rules.js');
const WA=require('src/engines/wof/wheelArt.js');
const WS=require('src/data/wofSprites.js');
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const SWEEP=.84;// radians of rim the hands travel with the wheel
const PUSH=.5,REACH=.55,LETGO=.95,TOTOP=1.5;// seconds: speeding up, leaning in, standing up again, the cut to the overhead camera
// the wheel's angle every 1/120 s: the push (0 -> w0 in PUSH seconds), then it coasts with the show's friction (RU.angleAt's numbers)
function spinTable(a0,w0){const out=[];let a=a0;const dt=1/120;for(let t=0;t<PUSH;t+=dt){a+=w0*ease(t/PUSH)*dt;out.push(a);}
 let w=w0;while(w>.02&&out.length<3000){w-=(.55+.06*w)*dt;a+=w*dt;out.push(a);}out.push(a);return out;}
// where the hands are in each spinning picture, per body (ellipses in sheet px: x, y, rx, ry): they lie on top of the wheel's rim
const HANDS={spin1:[[[122,448,29,26],[248,450,29,26]],[[140,414,33,26],[238,415,30,26]],[[134,420,32,26],[258,421,31,26]],[[150,411,26,21],[222,411,26,21]]],
 spin2:[[[74,333,40,24],[104,386,42,27]],[[92,314,22,28],[104,368,37,25]],[[44,337,42,30],[92,364,36,24]],[[46,337,42,34],[94,328,24,28]]]};
function createWheelShot({g,st,C,s,PEOPLE,coverFloor,podiumFloor,podium,score,standIn}){
 let geo=null,zoom=1,zt=0;
 // sway of flipper k: the pegs (three a wedge) lift it and let it fall as they pass
 const sway=k=>{const sp=st.spin;if(!sp||sp.t<0)return 0;const p=RU.spotAt(st.wheel,st.angle,k),v=(p.f*3)%1;return clamp(speed()*.6,.25,1)*(v<.75?v/.75:(1-v)*4);};
 const speed=()=>{const sp=st.spin;if(!sp||sp.t<0)return 0;const i=clamp(Math.floor(sp.t*120),1,sp.table.length-1);return (sp.table[i]-sp.table[i-1])*120;};
 // where everything stands: the wheel's middle, radius and squash, the players' height, the podium spots round the far side
 function layout(W,H,F,bottom){const FW=F.x1-F.x0,avail=bottom-F.y0,tall=W<H*.72,R=Math.min(FW*(tall?.545:.46),avail*1.15),gap=Math.sin(RU.SEAT_OFF[2])*R*1.15;
  // h = a player, hp = the podium (as tall as goes side by side); seen above the ring: the player down to the podium's top + its score window
  const h=Math.min(R*1.24,gap/.6*1.12,Math.max(avail*.52,avail*1.08-2.1*R*.34)/.76),hp=Math.min(h,gap/.655),over=h*.53+hp*.235,sq=clamp((avail*1.05-over)/(2.12*R),.34,.6),used=over+2.12*R*sq;
  const cx=(F.x0+F.x1)/2,cy=F.y0+Math.max(0,avail-used)*.5+over+R*1.15*sq;
  const seats=[0,1,2].map(k=>{const a=-Math.PI/2+RU.SEAT_OFF[k],ring=cy+Math.sin(a)*R*1.15*sq,q=k===1?.97:1,top=ring-hp*q*.235;
   // the podium's top edge is .5 hp above its base; a player's waist (.47 of the height) is just behind that edge
   return {x:cx+Math.cos(a)*R*1.12,pfy:top+hp*q*.485,hp:hp*q,h:h*q,fy:top+h*q*.49,top,rim:cy+Math.sin(a)*R*1.03*sq};});
  return {cx,cy,R,sq,h,rowY:seats[1].pfy,seats};}
 // the spinner's hands: u = -1 (our left) .. 1 (our right), lean = how far over the desk (0..1)
 function stir(seat){const gb=st.grab;if(gb&&gb.seat===seat)return {u:-1+2*clamp((st.angle-gb.from)/SWEEP,0,1),lean:ease(gb.k)};
  const sp=st.spin;if(!sp||sp.seat!==seat)return null;
  if(sp.t<0){const k=ease(1+sp.t/sp.reach);return {u:-k,lean:k};}
  return {u:-1+2*clamp((st.angle-sp.from)/SWEEP,0,1),lean:1-ease((sp.t-LETGO+.35)/.5)};}
 function person(k,q){const c=C[k],art={img:WS.picture('body-'+(1+c.body%4)),mask:WS.picture('body-'+(1+c.body%4)+'-mask'),key:'wof'+(c.body%4),D:WS.bodyDef(1+c.body%4)},tag=c.short.toUpperCase();
  const m=stir(k),T=s.time||0;if(!m||m.lean<=.02||!art.img){let pose=c.pose||'stand';if(/^spin/.test(pose))pose='stand';if(st.spin&&st.spin.t>LETGO&&st.spin.seat!==k)pose='clap';
   PEOPLE.contestant(g,s,c.who,q.x,q.fy,q.h,{body:c.body,pose,mood:c.mood||'normal',t:T,dir:k===0?1:k===2?-1:1,art,tag});return null;}
  const {u,lean}=m,pose=Math.abs(u)<.34?'spin1':'spin2',flip=pose==='spin2'&&u>0,sy=1-.12*lean;
  // how far down the hands go to reach the rim (their height over the feet: .37 of the player in front, .47 out to the side)
  const dip=clamp(q.rim-(q.fy-q.h*sy*(pose==='spin1'?.385:.44)),0,q.h*.17)*lean,px=q.x,py=q.fy-q.h*.45;
  const draw=hands=>{g.save();g.translate(px+u*lean*q.h*.04,py+dip);g.rotate(u*lean*.17);g.translate(-px,-py);
   if(hands){const M=g.getTransform(),k=q.h/art.D.unit;g.translate(q.x,q.fy);g.scale(flip?-k:k,k*sy);g.translate(-art.D.feet[0],-art.D.feet[1]);g.beginPath();for(const [x,y,rx,ry] of HANDS[pose][c.body%4]){g.moveTo(x+rx,y);g.ellipse(x,y,rx,ry,0,0,TAU);}g.setTransform(M);g.clip();}
   PEOPLE.contestant(g,s,c.who,q.x,q.fy,q.h,{body:c.body,pose,flip,sy,mood:c.mood||'normal',t:T,dir:u<0?-1:1,art,tag});g.restore();};
  draw();
  // leaning over the podium's top edge: the body in front of it, further and further down
  return hands=>{if(hands)return draw(true);g.save();g.beginPath();g.rect(q.x-q.h,0,q.h*2,q.top+q.hp*.02+lean*lean*(q.rim+q.h*.1-q.top));g.clip();draw();g.restore();};}
 // Pat gives the final spin (the speed-up): between the red and the yellow podium, his arm out over the rim (his picture mirrored)
 const PAT_ARM=[[215,190],[165,330],[95,555],[62,615],[85,665],[185,650],[205,560],[245,440]];
 function pat(G){const h=G.h*1.08,x=(G.seats[0].x+G.seats[1].x)/2-h*.07,hx=x+h*.19,q=clamp((hx-G.cx)/(G.R*1.03),-1,1),ry=G.cy-Math.sqrt(1-q*q)*G.R*1.0*G.sq,fy=ry+h*.495,im=WS.picture('pat-spin');standIn('pat',x,fy,h,'spin',true);
  return ()=>{if(!im)return;const k=h/1220;g.save();g.translate(x,fy);g.scale(-k,k);g.translate(-320,-1250);g.beginPath();PAT_ARM.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.clip();g.drawImage(im,0,0);g.restore();};}
 function across(W,H,F,bottom){const G=geo=layout(W,H,F,bottom);geo.shot='wheel';
  coverFloor({x0:0,y0:0,x1:W,y1:H},'set-podiums',G.rowY);
  const over=[];const patOver=st.spin&&st.spin.pat||st.patWheel?pat(G):null;
  for(const k of [1,0,2])podiumFloor(G.seats[k].x,G.seats[k].pfy,G.seats[k].hp,k);
  for(const k of [1,0,2])over[k]=person(k,G.seats[k]);
  for(const k of [1,0,2]){podium(G.seats[k].x,G.seats[k].pfy,G.seats[k].hp,k,score(C[k]),k===st.cur);if(over[k])over[k]();}
  WA.drawTilt(g,G.cx,G.cy,G.R,st.angle,st.wheel,st.wo,{squash:G.sq,active:st.cur,sway});
  // the hands stay on top of the rim
  for(const k of [0,1,2]){const m=over[k]&&stir(k);if(m&&m.lean>.4)over[k](true);}if(patOver)patOver();
  return G;}
 function above(W,H,F,bottom,time){const FW=F.x1-F.x0,avail=bottom-F.y0,seat=clamp(st.cur,0,2),dt=clamp(time-zt,0,.1);zt=time;
  const want=st.spin?1-ease((speed()-.35)/2.6):1;zoom+=(want-zoom)*(1-Math.exp(-dt*3.2));if(time-st.t0<.05)zoom=st.spin?0:1;
  const tall=avail>FW*1.02,R0=tall?FW*.405:Math.min(FW*.45,avail*.6),R=R0*(1+zoom*(tall?.95:.8)),turn=-RU.SEAT_OFF[seat]*zoom;
  // at rest in the middle; pushed in = the spinner's arrow near the top, the wedge below it
  const cx=(F.x0+F.x1)/2,y0=tall?(F.y0+bottom)/2:F.y0+R0*1.22,y1=F.y0+Math.min(avail*.1,60)+R*1.2,cy=y0+(y1-y0)*zoom;
  const bd=WS.backdrop('set-wheel',W,H);if(bd.im){const ih=bd.im.height,sy=ih*.44,sh=ih*.56,k=Math.max(W/bd.im.width,H/sh),sw=W/k;g.drawImage(bd.im,(bd.im.width-sw)/2,sy,sw,H/k,0,0,W,H);}else{g.fillStyle='#0b1040';g.fillRect(0,0,W,H);}
  g.fillStyle='rgba(3,4,24,.42)';g.fillRect(0,0,W,H);
  WA.drawTop(g,cx,cy,R,st.angle,st.wheel,st.wo,{active:st.cur,sway,turn});geo={cx,cy,R,sq:1,shot:'wheeltop',zoom};return geo;}
 // the finger's angle round the wheel (radians, clockwise), for dragging it
 const fingerAngle=(x,y)=>geo?Math.atan2((y-geo.cy)/geo.sq,x-geo.cx):0;
 return {across,above,fingerAngle,speed,stir,get geo(){return geo;}};}
Object.assign(exports,{createWheelShot,spinTable,SWEEP,PUSH,REACH,LETGO,TOTOP});
