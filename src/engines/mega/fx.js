// Mega Mylo: painted pieces in another light. Owner, after playing v0.110.3 on his Fold (Dec 30): shots "smaller and darker than the ones that were drawn", landing waves "too small and subtle",
// water jets "really thin... a swirling water effect around them so it's more clear that they lift you", "color palettes on the suits for the different weapons". Nothing is painted here: every
// function takes a finished picture and makes it bigger, brighter, another colour or a rim of light. makeFx(G,A,SK) ->
//   piece(slot,pose,{hue:[h,s,v],gain,rim,rimCol}) = a small trimmed canvas {cv,w,h,ox,oy} (w h ox oy in sheet pixels; ox oy = from the cell's middle to the piece's middle)
//   suit(slot,weapon) = the whole sheet with the blue armour in the weapon's colour (fur, eyes, red stone and flashes stay) · shot(b,pose,slot,rot,flip) = true when drawn · LIFT = how much per shot
//   shock(b,t) = the wave that runs along the floor · swirl(ox,by,hh,t,front,k) = water that winds up round a jet
const clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const hsv=(r,g,b)=>{const m=Math.max(r,g,b),n=Math.min(r,g,b),d=m-n;return [d?(m===r?((g-b)/d+6)%6:m===g?(b-r)/d+2:(r-g)/d+4)*60:0,m?d/m:0,m/255];};
const rgb=(h,s,v)=>{h/=60;const f=n=>{const k=(n+h)%6;return 255*v*(1-s*clamp(Math.min(k,4-k),0,1));};return [f(5),f(3),f(1)];};
// weapon -> the armour's hue, how much of the colour's strength stays, how much lighter. White is left out on purpose: white is what he becomes at the very end
const SUITS={auto:[215,.3,1.3],molten:[18,1,1.12],pod:[268,.72,1.25],blades:[352,1,1],draw:[43,.95,1.25],eye:[325,.72,1.25],rig:[118,.85,1],ring:[178,.9,1.2]};
// shot -> [size, brightness, rim of light, for things made of thin dark lines: what their dark turns into (then they get one dark line round the outside instead)]: measured against the drawn ones they replaced
const LIFT={net:[1.38,1.9,'#fff3d0','#a8875c'],cage:[1.25,1.35,'#e8f0ff','#66718f'],bomb:[1.4,1.5,'#ffd0a0'],toy:[1.3,1.15,'#fff0c0'],pellet:[1.35,1.15,'#ffb060'],bullet:[1.35,1.25,'#ffd87a'],bolt:[1.2,1.15,'#ff9a8a'],rocket:[1.25,1.2,'#ffd0a0'],molten:[1.4,1.1,'#ffb050'],puddle:[1.25,1.1,null],pod:[1.1,1.1,'#d8e8ff'],junk:[1.35,1.35,'#ffc890','#7a6a66'],
 saw:[1.2,1.15,'#ffd0d0'],zig:[1.15,1.1,'#ffb0e0'],claw:[1.35,1.3,'#ffe0a0'],tyre:[1.15,1.6,'#ffd0a0'],disc:[1.2,1.05,'#ffd0a0'],data:[1.2,1.25,'#ff9a8a'],letter:[1.35,1.05,'#ffd0d0'],spark:[1.45,1.15,'#bfe8ff'],egg:[1.3,1.05,'#ffd8b0'],parcel:[1.2,1.2,'#ffe0b0'],nozzle:[1.15,1.12,null],fist:[1.12,1.1,'#ffb0a0'],bubble:[1,1.05,null],plasma:[1.45,1.05,'#a8e0ff'],line:[1.1,1.1,'#ff9a8a']};
// every sheet that shows Mylo in his armour (the white one is none of them)
const SUITED=/^(hero-p1|dog-p1|hero-pull|hero-rise|hero-climb)(-a\d)?$/;
function makeFx(G,A,SK){const {x}=G,cache=new Map(),canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c;};
 function piece(n,pose,{hue=null,gain=1,rim=null,soft=null,name=''}={}){const key=n+pose+name+(hue||'')+gain+rim+soft;let q=cache.get(key);if(q!==undefined)return q;const c=A.cell(n,pose);if(!c)return null;q=null;
  try{const sw=Math.round(c.sw),sh=Math.round(c.sh),k=c.sw/c.w,t=canvas(sw,sh),g=t.getContext('2d',{willReadFrequently:true});g.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,0,0,sw,sh);const d=g.getImageData(0,0,sw,sh),a=d.data;let x0=sw,y0=sh,x1=0,y1=0;
   for(let i=0;i<a.length;i+=4){if(a[i+3]<12)continue;const p=i/4,X=p%sw,Y=(p/sw)|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;if(hue){const [,s,v]=hsv(a[i],a[i+1],a[i+2]),z=rgb(hue[0],clamp(s*hue[1],0,1),clamp(v*hue[2],0,1));a[i]=z[0];a[i+1]=z[1];a[i+2]=z[2];}if(soft){const m=Math.max(a[i],a[i+1],a[i+2]);if(m<90){const u=.8*(1-m/90)+.15;for(let j=0;j<3;j++)a[i+j]=a[i+j]*(1-u)+parseInt(soft.slice(1+j*2,3+j*2),16)*u;}}if(gain!==1){/* the outline stays dark, everything else comes up */const m=Math.max(a[i],a[i+1],a[i+2]);if(m>46){const f=1+(gain-1)*Math.min(1,(m-46)/60);for(let j=0;j<3;j++)a[i+j]=Math.min(255,a[i+j]*f+(gain-1)*14);}}}
   if(x1>=x0){g.putImageData(d,0,0);const pad=rim?Math.ceil(5*k):0,w=x1-x0+1,h=y1-y0+1,cv=canvas(w+2*pad,h+2*pad),o=cv.getContext('2d');if(rim){const l=canvas(w,h),lg=l.getContext('2d');lg.drawImage(t,-x0,-y0);lg.globalCompositeOperation='source-in';lg.fillStyle=rim;lg.fillRect(0,0,w,h);for(const [r,al] of soft?[[4.8,.3],[3.6,.4],[2.4,1]]:[[4.4,.16],[2.4,.5]]){if(soft&&r<3){lg.fillStyle='#181020';lg.fillRect(0,0,w,h);}o.globalAlpha=al;for(let j=0;j<8;j++)o.drawImage(l,pad+Math.cos(j/8*TAU)*r*k,pad+Math.sin(j/8*TAU)*r*k);}o.globalAlpha=1;}
    o.drawImage(t,x0,y0,w,h,pad,pad,w,h);q={cv,w:cv.width/k,h:cv.height/k,ox:(x0+w/2)/k-c.w/2,oy:(y0+h/2)/k-c.h/2,bw:w/k,bh:h/k};}}catch{q=null;}
  cache.set(key,q);return q;}
 // the blue of the armour and nothing else
 const suits=new Map();function suit(n,k){const C=SUITS[k],im=C&&SUITED.test(n)&&A.pic(n);if(!im)return null;const key=n+k;let q=suits.get(key);if(q!==undefined)return q;q=null;try{const c=canvas(im.naturalWidth,im.naturalHeight),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){if(a[i+3]<8||a[i+2]<=a[i])continue;const [h,s,v]=hsv(a[i],a[i+1],a[i+2]);if(h<203||h>268||s<.42)continue;const z=rgb(C[0],clamp(s*C[1],0,1),clamp(v*C[2],0,1));a[i]=z[0];a[i+1]=z[1];a[i+2]=z[2];}g.putImageData(d,0,0);q=canvas(c.width,c.height);q.getContext('2d').drawImage(c,0,0);}catch{q=null;}
  if(suits.size>3)suits.delete(suits.keys().next().value);suits.set(key,q);return q;}
 const put=(q,X,Y,w,h,al=1)=>{x.globalAlpha=al;x.drawImage(q.cv,X-w/2,Y-h/2,w,h);};
 // a shot of theirs: middle of its cell on (0,0) of the current transform
 function shot(slot,pose,kind,k=1){const L=LIFT[kind]||[1.15,1.1,null],q=piece(slot,pose,{gain:L[1],rim:L[2],soft:L[3]||null});if(!q)return false;const z=SK*L[0]*k;x.imageSmoothingEnabled=false;x.drawImage(q.cv,(q.ox-q.w/2)*z,(q.oy-q.h/2)*z,q.w*z,q.h*z);return true;}
 // the wave of a landing: as high as his belt, gold and white, with what it tears up; its hit box is the old small one
 const GOLD={hue:[40,.62,1.25],gain:1.15,rim:'#ffe9a8',name:'gold'};
 function shock(b,t){const d=Math.sign(b.vx)||1,F=b.y+6,al=clamp((b.life-b.t)/16,0,1),up=clamp(.45+b.t/9,0,1),f=Math.floor(t*18),W=36,H=25;x.save();x.imageSmoothingEnabled=false;const gl=x.createRadialGradient(b.x,F-6,2,b.x,F-6,34);gl.addColorStop(0,`rgba(255,226,140,${.5*al})`);gl.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=gl;x.fillRect(b.x-34,F-34,68,36);
  const c=A.cell('shock','s'+(1+f%3));if(c){for(let j=2;j>=0;j--){const z=SK*(1-j*.17)*up;x.globalAlpha=al*(j?.34/j:1);x.save();x.translate(b.x-d*j*11,F+.5);x.scale(d*z,z);x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,-c.foot[0],-c.foot[1],c.w,c.h);x.restore();}x.restore();return true;}
  const a=piece('foe-shots','wave',GOLD),s=piece('foe-shots','spark',GOLD);if(!a||!s){x.restore();return false;}
  for(let j=3;j>=0;j--){const z=(1-j*.2)*up,X=b.x-d*j*10,v=al*(j?.42-j*.09:1);x.save();x.translate(X,F);x.scale((f+j)%2?-1:1,1);put(s,0,-H*z*.5+1,W*.86*z,H*z,v);put(a,0,-5*z+1,W*z,11*z,v);x.restore();}
  for(let j=0;j<6;j++){const u=(t*2.6+j/6)%1,im=A.tinted?.('bits',j%2?'shard1':'shard2',j%3?'#ffe9a8':'#c8a070');if(im){x.globalAlpha=al*(1-u);const z=5+j%3*2;x.drawImage(im,b.x-d*(u*30+4)+Math.sin(j*7)*5-z/2,F-u*(16+j*3)-3-z/2,z,z);}}
  x.globalAlpha=1;x.restore();return true;}
 // where he comes down: the floor lights up from his feet to both sides
 function thump(X,F,u,k=1){const c=A.cell('thump','t'+(1+Math.min(3,Math.floor(u*4))));if(c){const z=SK*k;x.save();x.imageSmoothingEnabled=false;x.globalAlpha=clamp((1-u)*3,0,1);x.translate(X,F+1);x.scale(z,z);x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,-c.foot[0],-c.foot[1],c.w,c.h);x.restore();return;}const a=piece('foe-shots','wave',GOLD);if(!a)return;x.save();x.imageSmoothingEnabled=false;put(a,X,F-6*k*(1-u*.6),(30+130*Math.sqrt(u))*k,(18*(1-u)+4)*k,1-u);x.restore();}
 // two bands of the painted water winding upward round the jet. The half behind it first (front=false), then the half before it. k .3 = only bubbling, 1 = full
 function swirl(ox,by,hh,t,front,k=1){const c=A.cell('jet-swirl','w'+(1+Math.floor(t*12)%3));x.save();x.imageSmoothingEnabled=false;
  if(c){/* the painted one: back half and front half are the left and the right cell row */const q=front?c:A.cell('jet-swirl','b'+(1+Math.floor(t*12)%3)),wd=44*(.6+.4*k),ch=wd*q.h/q.w;x.globalAlpha=k<1?.7:1;x.beginPath();x.rect(ox-40,by-hh,80,hh);x.clip();for(let Y=by+((-t*150)%ch);Y>by-hh-ch;Y-=ch)x.drawImage(q.im,q.sx,q.sy,q.sw,q.sh,ox-wd/2,Y-ch,wd,ch+.4);x.restore();return true;}
  const w=A.cell('jet','col1');if(!w){x.restore();return false;}const step=2.2,n=Math.floor(hh/step),col=[w.sx+w.sw*.36,w.sw*.28];
  for(let j=0;j<n;j++){const y=j*step,R=(8+6*Math.min(1,y/40)+Math.sin(t*6+y*.11)*1.6)*(.55+.45*k);for(let b=0;b<2;b++){const a=y*.17+Math.sin(y*.05+t*2)*.5-t*11+b*Math.PI,s=Math.sin(a);if(s>0!==front)continue;const X=ox+Math.cos(a)*R,wd=(3.4+5.4*Math.abs(s))*(.7+.3*k),end=clamp((hh-y)/16,0,1)*clamp(y/8,.3,1);x.globalAlpha=(front?.95:.5)*end*(k<1?.75:1);const v=((y*3.1+b*77-t*190)%200+200)%200/200*w.sh*.95;x.drawImage(w.im,col[0],w.sy+v,col[1],w.sh*.02+1,X-wd/2,by-y-step+Math.cos(a)*1.2,wd,step+.9);}}
  // drops that fly up with it
  for(let j=0;j<Math.round(9*k);j++){const v=(t*(1.1+j%3*.25)+j*.137)%1,a=v*11+j*2.3,s=Math.sin(a);if(s>0!==front)continue;const im=A.tinted?.('bits','orb',j%3?'#bfeaff':'#ffffff'),z=2.6+j%3*1.1;if(im){x.globalAlpha=(front?1:.55)*(1-v*.4);x.drawImage(im,ox+Math.cos(a)*(15+j%3*3)*(.6+.4*k)-z/2,by-v*hh-z/2,z,z);}}
  x.globalAlpha=1;x.restore();return true;}
 // holding the fire button: energy flies into him (false = not painted yet)
 // light, not a sticker (owner, Dec 30: "maybe a light transparency to it so it looks more powery"): see-through sparks with their own glow added on top, and every round they come in from other sides
 function charge(X,Y,full,t){const n=Math.floor(t*14),c=A.cell('charge',(full?'f':'c')+(1+n%4));if(!c)return false;const k=(t*14)%1,z=SK*(full?1.2:1.02)*(1.07-.12*k),r=Math.floor(n/4)%4;x.save();x.globalCompositeOperation='lighter';
  const R=full?26:18,g=x.createRadialGradient(X,Y,2,X,Y,R);g.addColorStop(0,full?`rgba(255,214,120,${.3+.1*Math.sin(t*40)})`:'rgba(90,180,255,.2)');g.addColorStop(1,'rgba(40,60,160,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2);
  x.imageSmoothingEnabled=false;x.translate(X,Y);x.scale(z*(r%2?-1:1),z*(r>1?-1:1));const put=()=>x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,-c.w/2,-c.h/2,c.w,c.h);x.globalAlpha=.5;put();x.globalCompositeOperation='source-over';x.globalAlpha=.42;put();x.restore();return true;}
 return {piece,suit,shot,shock,thump,swirl,charge,SUITS,LIFT};}
Object.assign(exports,{makeFx,SUITS,LIFT});
