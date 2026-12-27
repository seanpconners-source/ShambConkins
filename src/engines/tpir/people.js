// People for THE EPISODE's own scenes (tpir/showcase.js, tpir/episode.js): a contestant standing on the show's photo bodies (cr-body-N,
// the Contestants' Row sheets) or a family member (family-N, headless sheets the winner's family runs down in), with a real face on
// the neck: a player's own (drawFace) or a guest's character picture (faceSprite). Who = {p: player index} or {id: character id}.
const SS=require("src/data/showSprites.js");
const {faceSprite,headFacts,drawFace,faceHeight}=require("src/headFacts.js");
const {headScale,bodyFor}=require("src/engines/gameshow/heads.js");
const AUD=require("src/engines/gameshow/audience.js");
const TAU=Math.PI*2;
function face(g,s,who,cx,cy,fw,mood='normal',dir=1){
 if(who&&who.p!=null){drawFace(s,g,who.p,cx,cy,fw/.6,mood,dir,.6);return;}
 const id=who&&who.id,sp=id?faceSprite(id,headFacts(id,mood)?mood:'normal',fw,dir):null;
 if(sp){g.drawImage(sp.cv,cx+sp.x,cy+sp.y);return;}
 g.fillStyle='#f1c7a3';g.beginPath();g.ellipse(cx,cy,fw*.5,fw*.62,0,0,TAU);g.fill();g.fillStyle='#4a2c18';g.beginPath();g.ellipse(cx,cy-fw*.38,fw*.55,fw*.32,0,Math.PI,TAU);g.fill();}
// a contestant (body sheet cr-body-1..4) standing with feet at (fx,fy), h tall; pose = a CR_BODY frame name
// the Big Wheel spin poses (SS.CR_SPIN: reach grab pull1 pull2 follow watch) come from cr-spin-N when it's in, else the nearest body pose
const SPIN_FALLBACK={reach:'cheer',grab:'cheer',pull1:'clap',pull2:'clap',follow:'stand',watch:'clap'};
// a show's own contestant sheets (art = {img, D}: Wheel of Fortune / Mega Money Quiz, Dec 21) draw first; their extra poses fall
// back to the nearest Price Is Right pose while the show's pictures are missing
const POSE_FALLBACK={wave:'cheer',think:'stand',point:'stand',buzz:'clap',spin1:'clap',spin2:'stand',shrug:'sad',nervous:'stand'};
// Price Is Right bodies: neck top 116 px, face centre 85 + FACE_DROP*480 = 100.4 px in a unit-480 sheet: the face centre sits .0325 of the
// standing height above the painted neck top
const NECK_UP=.0325,NECKS=new WeakMap();
function neckTop(img,fi,fw,sp,D){let a=NECKS.get(img);if(!a){a=[];NECKS.set(img,a);}if(a[fi]!==undefined)return a[fi];a[fi]=null;
 try{const ch=img.height,c=document.createElement('canvas');c.width=Math.ceil(fw);c.height=ch;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,fi*fw,0,fw,ch,0,0,fw,ch);
  const bw=Math.max(2,Math.round(fw*.04)),x0=Math.max(0,Math.round(sp[0]-bw)),d=x.getImageData(x0,0,bw*2,ch).data,W=bw*2;
  for(let y=Math.max(0,Math.round(sp[1]));y<Math.min(ch,D.feet[1]);y++){let n=0;for(let i=0;i<W;i++)if(d[(y*W+i)*4+3]>128)n++;if(n>=Math.min(3,W)){a[fi]=y;break;}}}catch(e){}
 return a[fi];}
function contestant(g,s,who,fx,fy,h,{body=0,pose='stand',mood='normal',dir=1,t=0,alpha=1,noFace=false,out=null,art=null,tag='',flip=false,sy=1}={}){let D=SS.CR_BODY,img=SS.picture('cr-body-'+(1+body%4)),spin=false;
 if(art&&art.img){D=art.D;img=art.img;if(!D.frames.includes(pose))pose=POSE_FALLBACK[pose]&&D.frames.includes(POSE_FALLBACK[pose])?POSE_FALLBACK[pose]:'stand';}
 else{if(POSE_FALLBACK[pose])pose=POSE_FALLBACK[pose];
 if(SPIN_FALLBACK[pose]){const sp=SS.picture('cr-spin-'+(1+body%4));if(sp){D=SS.CR_SPIN;img=sp;spin=true;}else pose=SPIN_FALLBACK[pose];}
}
 let jump=pose==='jump'?Math.abs(Math.sin(t*7))*.12*h:0;fy-=jump;
 if(img){const nf=Math.max(1,Math.round(img.width/D.w)),fi=Math.max(0,D.frames.slice(0,nf).indexOf(pose)),fw=img.width/nf,k=h/D.unit,sp=(D.spots&&D.spots[fi])||D.spot;
  const id=who&&(who.id||(who.p!=null&&s.players[who.p]?.character));
  // a show's own sheets with a skin mask (art.mask): hands and neck in the colour of the face (src/engines/gameshow/heads.js)
  const tone=art&&art.mask&&id?bodyFor(art.key+'/'+fi,img,art.mask,[fi*fw,0,fw,img.height],fw*Math.min(1,Math.ceil(k*devicePixelRatio*8)/8),img.height*Math.min(1,Math.ceil(k*devicePixelRatio*8)/8),{id,hue:art.hue||0,jeans:!!art.jeans}).cv:null;
  // flip = mirrored, sy = leaning over (shorter, the head keeps its size)
  if(flip||sy!==1){g.save();g.globalAlpha*=alpha;g.translate(fx,fy);g.scale(flip?-k:k,k*sy);g.translate(-D.feet[0],-D.feet[1]);
   if(tone)g.drawImage(tone,0,0,fw,img.height);else g.drawImage(img,fi*fw,0,fw,img.height,0,0,fw,img.height);g.restore();}
  else if(alpha>0){if(alpha<1){g.save();g.globalAlpha*=alpha;}if(tone)g.drawImage(tone,fx-D.feet[0]*k,fy-D.feet[1]*k,fw*k,img.height*k);else g.drawImage(img,fi*fw,0,fw,img.height,fx-D.feet[0]*k,fy-D.feet[1]*k,fw*k,img.height*k);if(alpha<1)g.restore();}
  // the name tag on the chest (a show sheet's measured tag box per pose: D.tags[i] = [x,y,w,h] in sheet px), the name in marker
  const tb=tag&&D.tags&&D.tags[fi];if(tb&&alpha>0){const tx=fx+(tb[0]+tb[2]/2-D.feet[0])*k*(flip?-1:1),ty=fy+(tb[1]+tb[3]/2-D.feet[1])*k*sy;let fs=tb[3]*k*.62;
   g.save();g.font=`700 ${fs}px "Arial Rounded MT Bold","Helvetica Neue",Arial,sans-serif`;const tw=g.measureText(tag).width,mw=tb[2]*k*.86;if(tw>mw){fs*=mw/tw;g.font=`700 ${fs}px "Arial Rounded MT Bold","Helvetica Neue",Arial,sans-serif`;}
   g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.fillText(tag,tx,ty+fs*.04);g.restore();}
  // the spin poses crouch and lean: the face sits on that frame's own neck (Dec 14, owner: "the heads don't follow") and tilts with the body
  const m=spin&&D.m&&D.m[1+body%4]&&D.m[1+body%4][fi];
  if(m){const nx=fx+(m[0]-D.feet[0])*k,ny=fy+(D.neckY-D.feet[1])*k,a=Math.atan2(m[0]-m[1],265-D.neckY)*.55,up=(sp[1]-D.neckY)*k+h*AUD.FACE_DROP;
   if(out){out.hand=[fx+(m[2]-D.feet[0])*k,fy+(m[3]-D.feet[1])*k];out.neck=[nx,ny];}
   if(!noFace){g.save();g.translate(nx,ny);g.rotate(a);face(g,s,who,0,up,D.faceW*h,mood,dir);g.restore();}return;}
  // a show's own sheets: the face sits on the neck GPT actually painted, the same way as the Price Is Right bodies (face centre NECK_UP
  // above the neck top), measured from the picture, so a new body never leaves the head floating (Dec 21, owner)
  const ny=art&&art.img?neckTop(img,fi,fw,sp,D):null;
  if(!noFace){const w=D.faceW*h,q=art&&art.img&&id?headScale(id):1;let cy=ny!=null?fy+(ny-D.feet[1])*k*sy-NECK_UP*h*(D.faceW/.14):fy+(sp[1]-D.feet[1])*k*sy+h*AUD.FACE_DROP;
   if(q!==1)cy+=faceHeight(id,mood,w)*(1-q)*.5;/* the chin stays where it is */face(g,s,who,fx+(sp[0]-D.feet[0])*k*(flip?-1:1),cy,w*q,mood,dir);}return;}
 AUD.drawnBody(g,['#e63946','#3a86ff','#ffbe0b','#06d6a0'][body%4],fx,fy,h,pose==='stand'?'stand':pose,t);if(!noFace)face(g,s,who,fx,fy-D.face[1]*h,D.faceW*h,mood,dir);}
// a family member: sheet family-1..4 (8 poses: run1-4 jump hug cheer wave), the kid's face sits lower (template: +60 px)
function family(g,s,who,n,fx,fy,h,pose,t,dir=1,mood='win'){const F=SS.FAMILY,img=SS.picture('family-'+n),fi=Math.max(0,F.frames.indexOf(pose)),k=h/F.h;
 if(img){g.save();g.translate(fx,fy);if(dir<0)g.scale(-1,1);g.drawImage(img,fi*F.w,0,F.w,F.h,-F.feet[0]*k,-F.feet[1]*k,F.w*k,F.h*k);g.restore();
  // the face sits on the neck like the contestants' faces (centre .233 face widths above the neck top)
  const fw=F.faceW*F.w*k*1.55,nk=F.necks&&F.necks[n]&&F.necks[n][fi],nx=nk?nk[0]:F.spot[0],ny=nk?nk[1]:F.spot[1]+(n===4?60:0)+.6*fw/k;
  face(g,s,who,fx+(nx-F.feet[0])*k*dir,fy+(ny-F.feet[1])*k-.233*fw,fw,mood,dir);return;}
 const hh=h*(n===4?.7:.9);AUD.drawnBody(g,['#ff4fa0','#ffbe0b','#3a86ff','#06d6a0'][(n-1)%4],fx,fy,hh,pose.startsWith('run')?'run':pose==='hug'||pose==='wave'?'cheer':pose,t);face(g,s,who,fx,fy-SS.CR_BODY.face[1]*hh,SS.CR_BODY.faceW*hh,mood,dir);}
Object.assign(exports,{face,contestant,family});
