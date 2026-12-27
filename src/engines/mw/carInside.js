"use strict";
// City game: CAR INTERIORS + THE DRIVER'S DOOR (Dec 26, owner: "car interiors. We need textures generated for everything...
// the doors need to open and you enter. All with real animations that look like real life. opening doors. Trunks...").
// The CC0 car models are closed shells (no seats, no doors of their own), so the inside is built per car from its cabin
// (cars.js cabinOf: beltline, roof, windshield, the glass's width) and the driver's seat (midwest seatOf):
//  front seats (cushion, backrest, headrest), a rear bench (long cars), rows of bus seats, the dashboard with a gauge hood,
//  the steering wheel (a ring tilted to the driver), the centre console, carpet, the headliner.
//  door: the driver's door (the car's LEFT, +x) swings out on its front hinge: outer panel in the paint colour, the window
//  frame + glass above the beltline, the dark door opening behind it. c2.doorA 0 (shut) .. 1 (open ~70 deg), eased to c2.doorT.
//  trunk: the lid lifts on its hinge at the back window (c2.trunkA, eased to c2.trunkT).
// Pictures (src/data/cityTextures.js batch 9, assets/city/car-*): car-seat (fabric), car-seat-leather, car-dash, car-carpet,
// car-headliner, car-doorcard; a slot that isn't in keeps the tint.
const COLS=[[.16,.16,.17],[.42,.36,.29],[.12,.1,.09],[.5,.47,.42],[.32,.08,.07],[.2,.24,.3]];
// the cabin in metres in the car's own frame (x = left, y = up from the ground, z = forward)
function cabin(c2,fit,seat){if(c2._cab&&c2._cabK===c2.kind)return c2._cab;const M=c2.M;let o;
 if(fit&&fit.mm.meta.cab){const cab=fit.mm.meta.cab,{sx,sy,sz}=fit,belt=cab.y0*sy,roof=cab.y1*sy,zt=cab.zt*sz,zw=(cab.zw<cab.zt?cab.zt+.3:cab.zw)*sz,hw=Math.max(.45,(cab.x1-cab.x0)*sx/2-.06),cx=(cab.x0+cab.x1)/2*sx;
  o={belt,roof,zt,zw,hw,cx,body:M.Wd/2,zh:(cab.zh??cab.z0)*sz};}
 else o={belt:M.H*.55,roof:M.H*.95,zt:M.L*.1,zw:M.L*.28,hw:M.Wd/2-.12,cx:0,body:M.Wd/2,zh:-M.L*.3};
 const pelY=seat[1]+.56,pelZ=seat[2]-.32;Object.assign(o,{pelY,pelZ,seatX:seat[0],L:M.L,bus:M.L>8,long:M.L>4.1&&!M.two,truck:['semi','firetruck'].includes(c2.kind)});
 o.dashZ=Math.min(o.zw-.18,pelZ+.95);o.doorZ0=pelZ+.62;o.doorZ1=pelZ-.42;c2._cab=o;c2._cabK=c2.kind;return o;}
function makeInside(env){const {R,unitBox,mulM,boxM,art}=env;const texs={};
 const tex=k=>{if(k in texs)return texs[k];const im=art&&art(k);texs[k]=im?R.texture(im,{mips:true}):null;return texs[k];};
 const B=(base,x,y,z,hx,hy,hz,col,o={})=>R.draw(unitBox,mulM(base,boxM(x,y,z,o.yaw||0,hx,hy,hz)),{tint:[col[0],col[1],col[2],col[3]??1],tex:o.tex||undefined,alpha:o.alpha,noDepthWrite:o.alpha?true:undefined,gloss:o.gloss});
 // a box turned about the car's x axis (a seat back leaning back, the wheel tilted to the driver): rows of matrices by hand
 const tilt=(base,x,y,z,hx,hy,hz,a,col,o={})=>{const c=Math.cos(a),s=Math.sin(a),m=new Float32Array(16);m[0]=hx;m[5]=c*hy;m[6]=s*hy;m[9]=-s*hz;m[10]=c*hz;m[12]=x;m[13]=y;m[14]=z;m[15]=1;
  R.draw(unitBox,mulM(base,m),{tint:[col[0],col[1],col[2],1],tex:o.tex||undefined});};
 function seat(base,x,C,col,t){const y=C.pelY,z=C.pelZ;B(base,x,y-.08,z+.06,.24,.07,.27,col,{tex:t});tilt(base,x,y+.3,z-.2,.23,.33,.06,-.2,col,{tex:t});tilt(base,x,y+.72,z-.27,.13,.08,.05,-.2,col,{tex:t});
  B(base,x,y-.26,z+.06,.18,.1,.2,[.08,.08,.08]);}
 // the inside of one car (only drawn for cars near the camera: the glass is see-through)
 function draw(c2,base,fit,seatPos,eye){const C=cabin(c2,fit,seatPos),h=(c2.id*2654435761>>>0)%COLS.length,col=COLS[h],leather=h===2||h===4,ts=tex(leather?'car-seat-leather':'car-seat')||tex('car-seat');
  const dash=[.07,.07,.08],tD=tex('car-dash'),tC=tex('car-carpet'),tH=tex('car-headliner');
  if(C.bus){const rows=Math.floor((C.pelZ-.9-(-C.L/2+1.2))/.95);for(let i=0;i<rows;i++){const z=C.pelZ-1.3-i*.95;for(const sx of [1,-1]){const x=sx*(C.hw-.38);B(base,x,C.pelY-.1,z,.36,.07,.22,[.18,.22,.42],{tex:ts});tilt(base,x,C.pelY+.25,z-.2,.36,.3,.05,-.15,[.18,.22,.42],{tex:ts});}}
   seat(base,C.seatX,C,[.12,.12,.13],ts);}
  else{seat(base,C.seatX,C,col,ts);if(!c2.M.two)seat(base,2*C.cx-C.seatX,C,col,ts);
   if(C.long&&!C.truck){const z=C.pelZ-.92;if(z>-C.L/2+.7){B(base,C.cx,C.pelY-.06,z,C.hw-.1,.08,.26,col,{tex:ts});tilt(base,C.cx,C.pelY+.3,z-.24,C.hw-.12,.32,.06,-.22,col,{tex:ts});}}
   B(base,C.cx,C.pelY-.02,C.pelZ+.15,.09,.11,.38,dash);}
  // dashboard + gauge hood, the wheel (8 segments of a ring, tilted ~25 deg toward the driver), the floor, the roof lining
  const dy=C.belt-.1;B(base,C.cx,dy,C.dashZ,C.hw,.11,.2,dash,{tex:tD});B(base,C.seatX,dy+.12,C.dashZ-.12,.17,.05,.08,dash);
  const wy=dy+.02,wz=C.dashZ-.38,a0=.45;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,px=Math.cos(a)*.17,py=Math.sin(a)*.17;tilt(base,C.seatX+px,wy+py*Math.cos(a0),wz+py*Math.sin(a0),.07,.025,.025,a0,[.05,.05,.05]);}
  tilt(base,C.seatX,wy-.06,wz+.1,.03,.03,.14,a0,[.08,.08,.08]);
  // floor and roof lining only as long as the cabin (between the rear window's top and the windshield's top)
  {const f1=C.dashZ,f0=Math.max(C.zh-.35,f1-3.4),r1=C.zt-.06,r0=Math.min(r1-.3,Math.max(C.zh+.06,r1-3.2));
   B(base,C.cx,C.pelY-.3,(f0+f1)/2,C.hw-.02,.02,(f1-f0)/2,[.09,.09,.1],{tex:tC});B(base,C.cx,C.roof-.05,(r0+r1)/2,C.hw-.04,.015,(r1-r0)/2,[.55,.53,.5],{tex:tH});}}
 // the driver's door (the car's left, +x) swung open by a 0..1 (70 deg at 1): the dark doorway, then the door
 function door(c2,base,fit,seatPos,a,paint){if(a<.01)return;const C=cabin(c2,fit,seatPos),x=C.body+.01,z0=C.doorZ0,z1=C.doorZ1,len=z0-z1,y0=.32,y1=C.belt,y2=Math.min(C.roof-.05,C.belt+(C.roof-C.belt)*.95);
  B(base,x+.005,(y0+y1)/2,(z0+z1)/2,.012,(y1-y0)/2,len/2,[.03,.03,.035]);
  const ang=a*1.22,dx=Math.sin(ang),dz=-Math.cos(ang),hx=x,hz=z0,cx=hx+dx*len/2,cz=hz+dz*len/2,yaw=Math.atan2(dx,dz);
  // panel + inner door card, window frame (top bar + rear post), glass
  B(base,cx+Math.cos(ang)*.03,(y0+y1)/2,cz+Math.sin(ang)*.03,len/2,(y1-y0)/2,.045,paint,{yaw:yaw-Math.PI/2,gloss:.7});
  B(base,cx-Math.cos(ang)*.02,(y0+y1)/2+.04,cz-Math.sin(ang)*.02,len/2-.04,(y1-y0)/2-.06,.012,[.15,.15,.16],{yaw:yaw-Math.PI/2,tex:tex('car-doorcard')});
  B(base,cx,y2,cz,len/2,.02,.02,[.08,.08,.09],{yaw:yaw-Math.PI/2});B(base,hx+dx*(len-.03),(y1+y2)/2,hz+dz*(len-.03),.02,(y2-y1)/2,.02,[.08,.08,.09],{yaw:yaw-Math.PI/2});
  B(base,cx,(y1+y2)/2,cz,len/2-.03,(y2-y1)/2-.02,.008,[.45,.55,.64],{yaw:yaw-Math.PI/2,alpha:.4});}
 // the trunk lid lifted by a 0..1 (hinge at the back window's foot, ~75 deg open)
 function trunk(c2,base,fit,seatPos,a,paint){if(a<.01)return;const C=cabin(c2,fit,seatPos),zb=-C.L/2+.05,zh=Math.max(zb+.5,C.pelZ-1.45),y=C.belt+.02,len=zh-zb,ang=a*1.3;
  B(base,C.cx,y-.02,(zb+zh)/2,C.hw,.02,len/2,[.05,.05,.05]);
  const m=new Float32Array(16),c=Math.cos(ang),s=Math.sin(ang);m[0]=C.hw+.04;m[5]=c*.035;m[6]=s*.035;m[9]=-s*len/2;m[10]=c*len/2;m[12]=C.cx;m[13]=y+.02+s*len/2;m[14]=zh-c*len/2;m[15]=1;R.draw(unitBox,mulM(base,m),{tint:[paint[0],paint[1],paint[2],1],gloss:.7});}
 // where to stand to open the trunk (behind the car) and the driver's door (beside it), in the car's frame
 const trunkSpot=(c2,fit,seatPos)=>{const C=cabin(c2,fit,seatPos);return [C.cx,-C.L/2-.85];};
 function step(c2,dt){for(const [a,t,k] of [['doorA','doorT',5],['trunkA','trunkT',3.2]]){const tg=c2[t]||0,v=c2[a]||0;if(v===tg)continue;const nv=v+Math.sign(tg-v)*Math.min(Math.abs(tg-v),dt*k*(tg>v?1:1.4));c2[a]=Math.abs(nv-tg)<.002?tg:nv;}}
 return {cabin,draw,door,trunk,trunkSpot,step,tex};}
Object.assign(exports,{makeInside,cabin});
