// HEADS ON HEADLESS BODIES, ONE RULE FOR EVERY GAME SHOW (owner, Dec 23: "Can we just do this like we do price is right. Note that
// somewhere because we keep having to fix the heads"). Any show that puts a character's face on a painted body goes through here.
//  SIZE   the face (cheek to cheek) is as wide as that body asks for, the same for everybody in a shot (Price Is Right: .14 of the
//         standing height = .44 of the shoulders). headScale() only evens out what the eye sees: a cartoon with a tiny face under a huge
//         head of hair comes down a little, a face that IS the whole head (Meowth, Mr. Potato Head) goes up a little.
//  PLACE  the chin sits over the neck, CHIN_DROP face widths BELOW the top of the painted neck, so no neck shows between head and body.
//         A body whose neck is only a hole in a collar gets a neck in the face's own colour first (drawNeck in headFacts.js).
//  SKIN   hands and neck are recoloured to the face with a mask (<slot>-mask pictures, tools/gameshow/body-masks.py: red = skin,
//         green = the hand that goes in front of the head again). Never guess "is this skin?" while drawing: it speckles the clothes.
// tools/gameshow/show-shots.mjs takes a picture of every camera shot of a show: look at them after touching any of this.
const {faceGeom,faceHeight,drawFaceById,faceSprite,headFacts,flipFor,skinOf,skinReady}=require('src/headFacts.js');
const CHIN_DROP=.39;
const SC=new Map();
function headScale(id){if(SC.has(id))return SC.get(id);let s=1;try{const o=faceGeom(id,'normal',100,0,0,false);if(o){const seen=Math.sqrt(o.head.w*o.head.h)/100;s=Math.max(.86,Math.min(1.2,Math.sqrt(1.4/seen)));s=Math.max(.5,Math.min(s,260/o.head.h));}}catch{}SC.set(id,s);return s;}
// a head turned to one side: its face is off the middle of the skull, and the neck is under the skull. How far (face widths, screen
// direction) to slide the head so it doesn't hang off one shoulder; long hair on one side is no skull, so only trusted on a close outline
function skullShift(id,mood,dir){const f=headFacts(id,mood);if(!f||f.head.w>f.face.w*1.3)return 0;const o=(f.head.x+f.head.w/2-f.face.x-f.face.w/2)/f.face.w;return Math.max(-.07,Math.min(.07,o*.5))*(flipFor(id,mood,dir)?1:-1);}
// the face with its bottom at (x,chinY), w = the width this body asks for. even = how much of headScale's evening out to use (1 = all)
function headAt(g,id,mood,x,chinY,w,dir,{even=1,skull=false}={}){let q=headScale(id);if(q>.85)q=1+(q-1)*even;const fw=w*q;return drawFaceById(g,id,mood,x+(skull?skullShift(id,mood,dir)*fw:0),chinY-faceHeight(id,mood,fw)*.5,fw,dir);}
// the same through the sprite cache (crowds: dozens a frame)
function headSprite(g,id,mood,x,chinY,w,dir){const fw=w*headScale(id);for(const m of [mood,'normal'])if(headFacts(id,m)){const sp=faceSprite(id,m,fw,dir);if(sp){g.drawImage(sp.cv,x+sp.x,chinY-faceHeight(id,m,fw)*.5+sp.y);return true;}}return false;}
// ---- bodies recoloured with their mask, at the size they show at. cut = [sx,sy,sw,sh] of the picture; w,h = the size drawn
const cache=new Map(),means=new Map(),SMAX=300,BYTES=110e6;let bytes=0;// at most that many, and never more than ~110 MB of them (iPhones)
const read=(im,[sx,sy,sw,sh],w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,sw,sh,0,0,w,h);return [c,g,g.getImageData(0,0,w,h)];};
// the painted skin's own colour under the mask (once per picture)
function skinMean(key,d,m){let c=means.get(key);if(c)return c;const s=[0,0,0];let n=0;for(let i=0;i<d.length;i+=4)if(m[i]>200&&d[i+3]>200){s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];n++;}if(n<12)return null;c=s.map(v=>v/n);means.set(key,c);return c;}
function clean(g,W,H){const im=g.getImageData(0,0,W,H),d=im.data,on=new Uint8Array(W*H),st=[];// a neighbour's raised arm that hangs into this cell goes
 for(let x=W>>2;x<W*3/4;x++){const i=(H-3)*W+x|0;if(d[i*4+3]>50&&!on[i]){on[i]=1;st.push(i);}}
 while(st.length){const i=st.pop(),x=i%W;for(const j of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(j>=0&&j<W*H&&!on[j]&&d[j*4+3]>50){on[j]=1;st.push(j);}}
 for(let i=0;i<W*H;i++)if(!on[i])d[i*4+3]=0;return im;}
// skin = a last word on the face's colour (hands under a face from a very dark film still); gain = how far dark painted hands may be lightened
// -> {cv, front} (front = the hand that covers the face, or null)
function bodyFor(key,img,mask,cut,w,h,{id=null,dye=null,suit=0,fade=0,one=false,hue=0,jeans=false,skin=null,gain=1.3}={}){
 const W=Math.max(6,Math.round(w)),H=Math.max(8,Math.round(h)),sk=id&&mask&&skinReady(id)?skin?skin(skinOf(id)):skinOf(id):null,k=[key,W,H,dye||'',sk||'',mask?1:0,fade,hue].join('|');let e=cache.get(k);if(e)return e;
 if(cache.size>SMAX||bytes>BYTES){let n=Math.ceil(cache.size/3);for(const [q,o] of cache){bytes-=o.cv.width*o.cv.height*4;cache.delete(q);if(!--n)break;}}bytes+=W*H*4;
 let [cv,g,im]=read(img,cut,W,H);if(one)im=clean(g,W,H);const d=im.data;let front=null;
 if(mask){const q=mask.width/img.width,[,,mi]=read(mask,cut.map(v=>v*q),W,H),m=mi.data,mean=sk&&skinMean(key,d,m),r=mean?sk.map((c,i)=>Math.max(.2,Math.min(gain,c*.96/mean[i]))):null;
  // hue = the same clothes in another colour (degrees round the wheel, a little duller and darker, like real cloth); jeans = what's blue stays blue
  const c=Math.cos(hue*Math.PI/180),z3=Math.sin(hue*Math.PI/180),HM=hue?[.213+c*.787-z3*.213,.715-c*.715-z3*.715,.072-c*.072+z3*.928,.213-c*.213+z3*.143,.715+c*.285+z3*.14,.072-c*.072-z3*.283,.213-c*.213-z3*.787,.715-c*.715+z3*.715,.072+c*.928+z3*.072]:null;
  let sum=0,n=0;if(dye)for(let i=0;i<d.length;i+=4)if(d[i+3]>120&&m[i]<60){sum+=.3*d[i]+.59*d[i+1]+.11*d[i+2];n++;}const lum=Math.max(14,sum/Math.max(1,n)),mix=suit?.6:.86;let any=0;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const a=m[i]/255;let R=d[i],G=d[i+1],B=d[i+2];
   if(dye&&a<1){const l=.3*R+.59*G+.11*B;if(!(l>lum*3.2&&l>110)){const f=Math.min(1.45,.42+.5*l/lum)*.82,z=mix*(1-a);R+=(dye[0]*f-R)*z;G+=(dye[1]*f-G)*z;B+=(dye[2]*f-B)*z;}}
   if(HM&&a<1&&!(jeans&&B>R*.95)){const q=1-a,l=(.213*R+.715*G+.072*B)*.36,x=l+.58*(HM[0]*R+HM[1]*G+HM[2]*B),y=l+.58*(HM[3]*R+HM[4]*G+HM[5]*B),w2=l+.58*(HM[6]*R+HM[7]*G+HM[8]*B);R+=(x-R)*q;G+=(y-G)*q;B+=(w2-B)*q;}
   if(r&&a>0){R*=1+(r[0]-1)*a;G*=1+(r[1]-1)*a;B*=1+(r[2]-1)*a;if(gain>1.3){const t=Math.max(R,G,B);if(t>206){const q=(206+(t-206)*.32)/t;R*=q;G*=q;B*=q;}}}
   d[i]=R;d[i+1]=G;d[i+2]=B;if(m[i+1]>8)any++;}
  g.putImageData(im,0,0);
  if(any>20){front=document.createElement('canvas');front.width=W;front.height=H;const fi=g.getImageData(0,0,W,H);for(let i=0;i<d.length;i+=4)fi.data[i+3]=fi.data[i+3]*m[i+1]/255;front.getContext('2d').putImageData(fi,0,0);}}
 else g.putImageData(im,0,0);
 if(fade){g.globalCompositeOperation='destination-out';const gr=g.createLinearGradient(0,H*(1-fade),0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,H*(1-fade),W,H*fade);}
 e={cv,front};cache.set(k,e);return e;}
Object.assign(exports,{CHIN_DROP,headScale,headAt,headSprite,bodyFor});
