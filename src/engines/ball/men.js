// The ball players: the owner's pixel sheets (src/data/baseballSprites.js) sharpened to twice the size once, repainted in a club's colour when needed, with the
// character's own face and cap on top. Poses the sheets don't have (dive, slide, jump, cheer, a runner without a glove) come from `fielder2`/`runner`
// sheets when they are in, else they are made from the frames there are. man(x,{kind,side,team,pose,k,t,px,py,h,face,id,mood,alpha,rot}).
const SP=require('src/data/baseballSprites.js');
const HF=require('src/headFacts.js');
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cache=new Map();
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2,s=d?d/(1-Math.abs(2*l-1)):0;let h=0;if(d)h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [h*60,s,l];};
const rgb=(h,s,l)=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2,[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return [(r+m)*255,(g+m)*255,(b+m)*255];};
const hexRGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
// repaint the blue uniform (p2 sheets) in `col`; ungloved: brown leather becomes skin (runners)
function dye(d,col){const T=col&&hsl(...hexRGB(col));for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const [h,s,l]=hsl(d[i],d[i+1],d[i+2]);if(T&&h>196&&h<255&&s>.3&&l>.08&&l<.86){const q=rgb(T[0],clamp(T[1]*(.7+s*.4),0,1),clamp(l*(.55+T[2]*1.05),0,.94));d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];}}}
// a base runner carries no glove: take the leather out of every frame and leave a fist
function unglove(g,im,w,h,[fw,fh]){const d=im.data,L=[];for(let fy=0;fy+fh<=h;fy+=fh)for(let fx=0;fx+fw<=w;fx+=fw){let n=0,sx=0,sy=0;const m=new Set();for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const i=((fy+y)*w+fx+x)*4;if(d[i+3]<60)continue;const [H,S,l]=hsl(d[i],d[i+1],d[i+2]);if(H>8&&H<34&&S>.45&&l>.12&&l<.46){m.add(y*fw+x);n++;sx+=x;sy+=y;}}if(n<60)continue;const cx=sx/n,cy=sy/n;let q=0,qx=0,qy=0;for(const k of m){const x=k%fw,y=Math.floor(k/fw);if(Math.hypot(x-cx,y-cy)<17){q++;qx+=x;qy+=y;}}qx/=q;qy/=q;
   for(let y=Math.max(0,Math.floor(qy-18));y<Math.min(fh,qy+18);y++)for(let x=Math.max(0,Math.floor(qx-18));x<Math.min(fw,qx+18);x++){if(Math.hypot(x-qx,y-qy)>18)continue;const i=((fy+y)*w+fx+x)*4,[H,S,l]=hsl(d[i],d[i+1],d[i+2]);let near=m.has(y*fw+x);if(!near&&(l<.26||H>8&&H<50&&S>.2&&l<.66))for(let a=-4;a<=4&&!near;a++)for(let b=-4;b<=4;b++)if(m.has((y+a)*fw+x+b)){near=true;break;}if(near)d[i+3]=0;}L.push([fx+qx+(fw/2-qx)*.28,fy+qy-1]);}
 g.putImageData(im,0,0);for(const [X,Y] of L){g.beginPath();g.arc(X,Y,6.4,0,7);g.fillStyle='#1c0c06';g.fill();g.beginPath();g.arc(X,Y,4.9,0,7);g.fillStyle='#e09c6c';g.fill();g.beginPath();g.arc(X-1.3,Y-1.5,2.2,0,7);g.fillStyle='#f6c49a';g.fill();}return g.getImageData(0,0,w,h);}
// Scale2x with a little colour tolerance: smooth pixel-art edges instead of blur or blocks
function sharp(img,col,ungloved,frame){const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);let im=g.getImageData(0,0,w,h);if(col)dye(im.data,col);if(ungloved)im=unglove(g,im,w,h,frame);const s=im.data;const S=new Uint32Array(s.buffer),o=document.createElement('canvas');o.width=w*2;o.height=h*2;const og=o.getContext('2d'),O=og.createImageData(w*2,h*2),D=new Uint32Array(O.data.buffer);
 const eq=(a,b)=>{if(a===b)return true;const A=a>>>24,B=b>>>24;if(A<40&&B<40)return true;if(Math.abs(A-B)>60)return false;return Math.abs((a&255)-(b&255))+Math.abs((a>>>8&255)-(b>>>8&255))+Math.abs((a>>>16&255)-(b>>>16&255))<54;};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,P=S[i],A=y?S[i-w]:P,B=x<w-1?S[i+1]:P,C=x?S[i-1]:P,E=y<h-1?S[i+w]:P,q=y*2*w*2+x*2;let a=P,b=P,c2=P,d=P;if(!eq(A,E)&&!eq(C,B)){if(eq(C,A))a=A;if(eq(A,B))b=B;if(eq(C,E))c2=C;if(eq(E,B))d=B;}D[q]=a;D[q+1]=b;D[q+w*2]=c2;D[q+w*2+1]=d;}
 og.putImageData(O,0,0);return o;}
// side: {n:0|1 (whose sheet: red or blue), col: null | '#hex' (repaint)}
function sheet(name,side,ungloved=false){const key=name+'|'+side.n+'|'+(side.col||'')+'|'+ungloved;if(cache.has(key))return cache.get(key);const n=side.col?2:side.n+1,sh=SP.sheet(name==='umpire'?'umpire':`${name}-p${n}`);if(!sh)return null;const e={cv:sharp(sh.img,side.col,ungloved,sh.def.frame),def:sh.def};cache.set(key,e);return e;}
function hat(kind,side){const key='h|'+kind+side.n+(side.col||'');if(cache.has(key))return cache.get(key);const p=SP.picture(`${kind}-p${side.col?2:side.n+1}`);if(!p)return null;const c=document.createElement('canvas');c.width=p.width;c.height=p.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(p,0,0);if(side.col){const im=g.getImageData(0,0,c.width,c.height);dye(im.data,side.col);g.putImageData(im,0,0);}cache.set(key,c);return c;}
// face w px wide with its middle at (X,Y), looking `dir`
function face(x,id,mood,X,Y,w,dir){const q=Math.max(10,Math.round(10*Math.pow(1.16,Math.ceil(Math.log(w/10)/Math.log(1.16))))),sp=HF.faceSprite(id,mood,q,dir);if(!sp)return false;const k=w/q;x.drawImage(sp.cv,X+sp.x*k,Y+sp.y*k,sp.cv.width*k,sp.cv.height*k);return true;}
function head(x,id,mood,spot,side,hatKind,dir){if(spot.turn){x.save();x.translate(spot.x,spot.y);x.rotate(spot.turn);head(x,id,mood,{x:0,y:0,size:spot.size},side,hatKind,dir);x.restore();return;}const w=spot.size*.7;if(!face(x,id,mood,spot.x,spot.y+spot.size*.03,w,dir)){x.fillStyle='#e8b48c';x.beginPath();x.ellipse(spot.x,spot.y,w*.5,w*.62,0,0,7);x.fill();}
 const H=hatKind&&hat(hatKind,side);if(H){const cap=hatKind==='cap',hw=w*(cap?1.36:1.55),hh=hw*H.height/H.width;x.save();x.translate(spot.x,spot.y-w*(cap?.3:.36));if(!cap&&dir<0)x.scale(-1,1);x.drawImage(H,-hw/2,-hh*(cap?.84:.78),hw,hh);x.restore();}}
// one frame of a sheet standing on (0,0), `h` px from soles to crown
function frame(x,sh,row,o,h,dirFace){const d=sh.def,f=SP.frameOf(d,row,o),s=h/d.tall;x.save();x.scale(s*(dirFace<0?-1:1),s);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(sh.cv,f.sx*2,f.sy*2,f.w*2,f.h*2,-d.foot[0],-d.foot[1],f.w,f.h);x.restore();const q=d.heads?.[row]||d.head;return q?{x:(q[0]-d.foot[0])*s*(dirFace<0?-1:1),y:(q[1]-d.foot[1])*s,size:d.headSize*s,turn:(q[2]||0)*Math.PI/180*(dirFace<0?-1:1)}:null;}
const shadow=(x,X,Y,w,a=.3)=>{x.fillStyle=`rgba(4,8,2,${a})`;x.beginPath();x.ellipse(X,Y,w,w*.26,0,0,7);x.fill();};
const run0=o=>o.runner?'runner':'fielder2';
function man(x,o){const {kind='fielder',side,pose='stand',k=0,t=0,px,py,h,id,mood='normal',alpha=1,lift=0}=o,dir=o.face<0?-1:1;if(h<4)return;x.save();x.globalAlpha*=alpha;
 if(!o.noShadow)shadow(x,px,py,h*(pose==='dive'||pose==='slide'?.5:.27),.32*(1-Math.min(.7,lift/h)));x.translate(px,py-lift);
 if(kind==='umpire'){const s=sheet('umpire',{n:0});if(s)frame(x,s,pose==='call'?'call':'idle',pose==='call'?{k}:{t,fps:1.6},h,1);x.restore();return;}
 if(kind==='catcher'&&pose!=='run'&&pose!=='throw'){const s=sheet('catcher',side);if(s){frame(x,s,pose==='catch'?'catch':'idle',pose==='catch'?{k}:{t,fps:1.6},h*.71,1);x.restore();return;}}
 if(kind==='pitcher'||pose==='cheer'&&!sheet(run0(o),side)?.def.rows.cheer){const s=sheet('pitcher',side);if(s){const row=pose==='windup'||pose==='throw'?pose:pose==='cheer'?'windup':'idle',up=pose==='cheer'?Math.abs(Math.sin(t*7+(o.px||0)))*h*.12:0;x.translate(0,-up);const sp=frame(x,s,row,pose==='cheer'?{index:2}:row==='idle'?{t,fps:1.4}:{k},h,1);head(x,id,pose==='cheer'?'win':mood,sp,side,'cap',o.look||0);x.restore();return;}}
 const run=o.runner,F2=sheet(run?'runner':'fielder2',side)||null,s=F2&&F2.def.rows[pose]?F2:sheet('fielder',side,!!run);if(!s){x.restore();return;}
 const own=!!(F2&&F2.def.rows[pose]);let row='stand',fo={t,fps:2};
 if(own){row=pose;fo=pose==='run'?{t,fps:13}:pose==='cheer'||pose==='stand'?{t,fps:6}:{k:clamp(k,0,.99)};}else if(pose==='run'){row='run';fo={t,fps:13};}else if(pose==='throw'){row='throw';fo={k};}
 else if(pose==='dive'){row='run';fo={index:3};x.translate(0,-h*.16);x.rotate(dir*1.22);x.translate(0,h*.42);}
 else if(pose==='slide'){row='run';fo={index:3};x.translate(dir*h*.1,-h*.12);x.rotate(-dir*1.12);x.translate(0,h*.36);}
 else if(pose==='jump'){row='throw';fo={index:0};x.translate(0,-h*.34*Math.sin(Math.PI*clamp(k,0,1)));}
 else if(pose==='bobble'){x.rotate(Math.sin(t*22)*.08);}
 const sp=frame(x,s,row,fo,h,dir);if(sp)head(x,id,mood,sp,side,run?'helmet':'cap',dir);x.restore();}
// the batter at the plate, from behind the catcher (left of the plate, facing right). swing 0..1; bunt: squared round
function batter(x,o){const {side,id,mood='normal',swing=0,t=0,px,py,h,alpha=1,bunt=false,load=0,pose=''}=o,B2=(bunt||pose)&&sheet('batter2',side),s=B2||sheet('batter',side);if(!s)return null;const d=s.def,z=h/d.tall;x.save();x.globalAlpha*=alpha;shadow(x,px,py,h*.24);x.translate(px,py);
 const sp={x:(d.head[0]-d.foot[0])*z,y:(d.head[1]-d.foot[1])*z,size:d.headSize*z};head(x,id,mood,sp,side,'helmet',1);
 if(B2)frame(x,s,pose||'bunt',pose?{k:o.k||0}:{t,fps:2},h,1);else frame(x,s,swing>0||bunt?'swing':'stance',bunt?{index:2}:swing>0?{k:swing}:load>0?{index:0}:{t,fps:3},h,1);x.restore();return {x:px+(d.sweet[0]-d.foot[0])*z,y:py+(d.sweet[1]-d.foot[1])*z};}
const ready=()=>['batter','pitcher','fielder','catcher'].every(k=>SP.sheet(k+'-p1')&&SP.sheet(k+'-p2'));
Object.assign(exports,{man,batter,face,head,hat,sheet,ready,shadow,clear:()=>cache.clear(),preload:SP.preloadBaseball,picture:SP.picture});
