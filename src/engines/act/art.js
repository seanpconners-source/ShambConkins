// Drop-in pictures for the newer games, one folder per game: assets/art/<key>/<slot>.webp|png -> USER_PORTRAITS['art:<key>:<slot>']
// (tools/build.mjs). artSet(key,SLOTS) -> {pic(name) = the loaded picture or null, has(name), ready(names,ms), cell(name,pose)
// for sheets, bg(name,W,H) = the -tall / -fold / wide picture that fits the screen}. A missing slot = the game draws its own.
// A slot = {w,h,what} or a sheet {cell:[w,h],poses:[...],what,face:{pose:[x,y,d]}|[x,y,d],foot:[x,y],low:px}; the templates and the brief
// for GPT are made from the same table: node tools/art-templates.mjs <key>.
const {pick}=require('src/bgShape.js');
let USER={};try{USER=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
const imgs=new Map();
function artSet(key,SLOTS){const url=n=>USER[`art:${key}:${n}`];
 const has=n=>!!url(n);
 function pic(n){const u=url(n);if(!u||typeof Image==='undefined')return null;const k=key+':'+n;let e=imgs.get(k);if(!e){e={img:new Image(),ok:false};e.img.decoding='async';e.img.onload=()=>{e.ok=true;};e.img.src=u;imgs.set(k,e);}return e.ok?e.img:null;}
 function ready(names=Object.keys(SLOTS),ms=5000){const w=require('src/bgShape.js').forShape([...names].filter(has));for(const n of w)pic(n);const t0=Date.now();return new Promise(r=>{const go=()=>{if(w.every(n=>pic(n))||Date.now()-t0>ms)return r();setTimeout(go,50);};go();});}
 // where a figure touches the floor; `low` = so many px higher than `foot` says, because it was painted a little above the line: a number or {pose:px, _:all the others}
 const stands=(d,pose)=>{const f=d.foot||[d.cell[0]/2,d.cell[1]-6],l=d.low==null?0:typeof d.low==='number'?d.low:d.low[pose]??d.low._??0;return l?[f[0],f[1]-l]:f;};
 function cell(n,pose){const d=SLOTS[n],im=pic(n);if(!im||!d?.poses)return null;const i=d.poses.indexOf(pose);if(i<0)return null;const cols=d.cols||d.poses.length,k=im.naturalWidth/(d.cell[0]*cols);return {im,sx:(i%cols)*d.cell[0]*k,sy:Math.floor(i/cols)*d.cell[1]*k,sw:d.cell[0]*k,sh:d.cell[1]*k,w:d.cell[0],h:d.cell[1],foot:stands(d,pose),face:Array.isArray(d.face)?d.face:d.face?.[pose]||null};}
 // cover the screen with the backdrop made for its shape; returns false when there's none
 function bg(g,n,W,H,{ox=.5,oy=.5}={}){const im=pick(W,H,{wide:n,tall:n+'-tall',fold:n+'-fold'},pic);if(!im)return false;const k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;g.drawImage(im,(W-w)*ox,(H-h)*oy,w,h);return true;}
 // draw a sheet cell with its feet on (X,Y), k px per sheet px, dir -1 = mirrored; returns the face spot on screen
 function sprite(g,n,pose,X,Y,k,dir=1,{alpha=1,rot=0}={}){const c=cell(n,pose);if(!c)return null;g.save();g.globalAlpha*=alpha;g.translate(X,Y);if(rot)g.rotate(rot);g.scale(dir*k,k);g.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,-c.foot[0],-c.foot[1],c.w,c.h);g.restore();const f=c.face;return {face:f?{x:X+(f[0]-c.foot[0])*k*dir,y:Y+(f[1]-c.foot[1])*k,d:f[2]*k}:null};}
 // a single picture (o.h: its height, else its own shape) or a sheet cell with its MIDDLE on (X,Y), w wide; false = no such picture
 function mid(g,n,X,Y,w,{pose=null,h=0,alpha=1,rot=0}={}){let im,sx=0,sy=0,sw,sh;if(pose){const c=cell(n,pose);if(!c)return false;({im,sx,sy,sw,sh}=c);}else{im=pic(n);if(!im)return false;sw=im.naturalWidth;sh=im.naturalHeight;}h=h||w*sh/sw;g.save();g.globalAlpha*=alpha;g.translate(X,Y);if(rot)g.rotate(rot);g.drawImage(im,sx,sy,sw,sh,-w/2,-h/2,w,h);g.restore();return true;}
 // a frame or button stretched to any size: `cap` px at both ends (and, with box, at top and bottom) keep their shape. SLOTS[n].fit = {win:[x,y,w,h],cap}:
 // win = its inside, which lands exactly on the given rectangle, the edge goes round it; `out` px = the whole picture on the rectangle grown by that much instead
 function frame(g,n,X,Y,w,h,{box=false,out=null}={}){const im=pic(n),d=SLOTS[n];if(!im||!d.fit?.win)return false;const q=im.naturalWidth/d.w,[wx,wy,ww,wh]=d.fit.win,cap=d.fit.cap||wh,k=out!=null?(box?Math.min((w+out*2)/d.w,(h+out*2)/d.h,1/3.1):(h+out*2)/d.h):box?Math.min(w/ww,h/wh)*.75:h/wh;
  const L=out??wx*k,R=out??(d.w-wx-ww)*k,T=out??wy*k,B=out??(d.h-wy-wh)*k,x0=X-L,y0=Y-T,W=w+L+R,H=h+T+B,cw=Math.min(cap*k,W/2),ch=box?Math.min(cap*k,H/2):0,sc=cw/k,sch=box?ch/k:0,xs=[[0,sc,x0,cw],[sc,d.w-2*sc,x0+cw,W-2*cw],[d.w-sc,sc,x0+W-cw,cw]],ys=box?[[0,sch,y0,ch],[sch,d.h-2*sch,y0+ch,H-2*ch],[d.h-sch,sch,y0+H-ch,ch]]:[[0,d.h,y0,H]];
  for(const [sx,sw,dx,dw] of xs)for(const [sy,sh,dy,dh] of ys)if(sw>.5&&sh>.5&&dw>.2&&dh>.2)g.drawImage(im,sx*q,sy*q,sw*q,sh*q,dx-.3,dy-.3,dw+.6,dh+.6);return true;}
 // forget pictures that aren't needed now (a big game's other stages): the browser may free them
 function drop(names){for(const n of names)imgs.delete(key+':'+n);}
 return {key,SLOTS,has,pic,ready,cell,bg,sprite,mid,frame,drop};}
// every backdrop slot in the three screen shapes
const bg3=(name,what)=>({[name]:{w:1920,h:1080,what:what+' (16:9)'},[name+'-tall']:{w:1080,h:1920,what:what+' (phone upright: same scene, composed tall)'},[name+'-fold']:{w:1504,h:1670,what:what+' (nearly square, open Galaxy Fold)'}});
// short makers for the tables in src/data/kits/: tex = seamless texture, obj = one thing on a transparent background, card = a full picture,
// icon = 256 px button picture, sheet = a row (or rows of `cols`) of poses in equal cells
const tex=(name,what,size=1024)=>({[name]:{w:size,h:size,kind:'tex',what}});
const obj=(name,w,h,what,o={})=>({[name]:{w,h,kind:'obj',what,...o}});
const card=(name,what,w=1280,h=720)=>({[name]:{w,h,kind:'card',what}});
const icon=(name,what,size=256)=>({[name]:{w:size,h:size,kind:'icon',what}});
const sheet=(name,cell,poses,what,o={})=>{const cols=o.cols||poses.length;return {[name]:{w:cell[0]*cols,h:cell[1]*Math.ceil(poses.length/cols),kind:'sheet',cell,poses,what,...o}};};
Object.assign(exports,{artSet,bg3,tex,obj,card,icon,sheet});
