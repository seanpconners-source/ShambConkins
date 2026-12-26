// FAMILY SQUABBLE: every picture of the show. Each piece uses its art slot (src/data/squabbleSprites.js) when it's in, else the drawn
// one here: the 1970s stripes, the storybook house whose shutters flip open on the answers, the desks, the face-off table, Lucky.
// The pictures (Dec 26, the owner's choice): the real 1970s set, a blue answer board with gold-edged tiles, orange desks, a big red X.
const SQ=require('src/data/squabbleSprites.js');
const {lookOf}=require('src/data/castLooks.js');
const PEOPLE=require('src/engines/tpir/people.js');
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k);
const COL=['#5a2a10','#b84a16','#e88a24','#f4c65a','#fbe9bd'],SIDE=[{col:'#d85a1c',dark:'#7a2c08',name:'orange'},{col:'#1f8d88',dark:'#0b4a47',name:'teal'}];
const FAT='"SC Bangers","Cooper Black",Impact,sans-serif',SANS='"SC Nunito",sans-serif';
function txt(g,str,x,y,size,col,{w=900,align='center',max=0,font=SANS,stroke=null,sw=.18}={}){g.save();g.font=`${w} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';
 if(max){const m=g.measureText(str).width;if(m>max){size*=max/m;g.font=`${w} ${size}px ${font}`;}}if(stroke){g.lineWidth=size*sw;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(str,x,y);}g.fillStyle=col;g.fillText(str,x,y);g.restore();return size;}
function bulb(g,x,y,r,on){if(on){const q=g.createRadialGradient(x,y,0,x,y,r*2.6);q.addColorStop(0,'rgba(255,226,140,.75)');q.addColorStop(1,'rgba(255,190,80,0)');g.fillStyle=q;g.fillRect(x-r*2.6,y-r*2.6,r*5.2,r*5.2);}g.fillStyle=on?'#fff6d0':'#a5743a';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
const chase=(t,i)=>(Math.floor(t*5)+i)%3!==0;
// ---- the sets
function stripes(g,W,H,t,dim=0){const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#3a1808');q.addColorStop(.6,'#7a3512');q.addColorStop(1,'#a8541c');g.fillStyle=q;g.fillRect(0,0,W,H);const R=Math.max(W,H);
 for(const [cx,dir] of [[-W*.06,1],[W*1.06,-1]])for(let i=0;i<5;i++){g.strokeStyle=COL[4-i];g.globalAlpha=.9;g.lineWidth=R*.05;g.beginPath();g.arc(cx,H*.98,R*(.24+i*.052),dir>0?-Math.PI/2:-Math.PI,dir>0?0:-Math.PI/2);g.stroke();}
 g.globalAlpha=1;const l=g.createRadialGradient(W/2,H*.4,0,W/2,H*.4,R*.62);l.addColorStop(0,'rgba(255,220,150,.32)');l.addColorStop(1,'rgba(30,8,0,.5)');g.fillStyle=l;g.fillRect(0,0,W,H);if(dim){g.fillStyle=`rgba(24,8,2,${dim})`;g.fillRect(0,0,W,H);}}
function floor(g,W,H,y){const q=g.createLinearGradient(0,y,0,H);q.addColorStop(0,'#8a4416');q.addColorStop(1,'#4a200a');g.fillStyle=q;g.fillRect(0,y,W,H-y);g.fillStyle='rgba(255,214,130,.35)';g.fillRect(0,y,W,Math.max(2,H*.006));}
function backdrop(g,W,H,t,base,{zoom=1,py=.5}={}){const b=SQ.backdrop(base,W,H);if(b.im){const k=Math.max(W/b.im.width,H/b.im.height)*zoom,w=b.im.width*k,h=b.im.height*k,ox=(W-w)/2,oy=(H-h)*py;g.drawImage(b.im,ox,oy,w,h);const f=b.slot?.spots?.floor;return {pic:true,floor:f?oy+f*h:null,stage:b.slot?.spots?.stage?oy+b.slot.spots.stage*h:null};}
 if(SQ.has(base)){g.fillStyle='#1c0a02';g.fillRect(0,0,W,H);return {pic:true,floor:null};}// its picture is on the way
 if(base==='set-board'){const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1c1238');q.addColorStop(.6,'#5a2a4a');q.addColorStop(1,'#c0602a');g.fillStyle=q;g.fillRect(0,0,W,H);const r=Math.max(W,H)*.2;g.fillStyle='rgba(255,214,140,.5)';g.beginPath();g.arc(W*.84,H*.16,r*.5,0,TAU);g.fill();
  for(let i=0;i<46;i++){g.fillStyle=`rgba(255,246,214,${.25+.35*Math.abs(Math.sin(t*.8+i*2.1))})`;g.fillRect((i*97.3%1000)/1000*W,(i*53.9%600)/1000*H,2,2);}g.fillStyle='#1c0f14';g.beginPath();g.moveTo(0,H);for(let i=0;i<=24;i++)g.lineTo(i/24*W,H*(.86+.05*Math.sin(i*2.3)+.03*Math.sin(i*5.1)));g.lineTo(W,H);g.fill();return {};}
 stripes(g,W,H,t,base==='set-host'?.12:base==='title-bg'?.25:0);
 if(base==='set-host'||base==='set-faceoff'){for(let i=0;i<14;i++){const x=(i*137.5%1000)/1000*W,y=(.06+(i*61.8%400)/1000)*H,r=Math.max(W,H)*(.018+.012*(i%3));const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,232,170,.5)');q.addColorStop(.7,'rgba(255,214,130,.3)');q.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}}
 const f={'set-wide':W>H?.8:.72,'set-family':.87,'set-faceoff':.88}[base];if(f){floor(g,W,H,H*f);return {floor:H*f};}return {};}
// GPT's answer tiles (Dec 26: blue with a gold edge, 738x110 inside a 760x200 picture) drawn at any size: the edge and the round number
// plate keep their shape, only the plain blue stretches. plate = the number plate goes in the middle
const TILE=[11,46,738,108],EDGE=13,PLATE=[380,102,49];
function tile(g,im,w,h,plate){const [tx,ty,tw,th]=TILE,b=Math.min(h*.1,w*.03),xs=[tx,tx+EDGE,tx+tw-EDGE,tx+tw],ys=[ty,ty+EDGE,ty+th-EDGE,ty+th],X=[0,b,w-b,w],Y=[0,b,h-b,h];
 const part=(sx,sy,sw,sh,x,y,pw,ph)=>g.drawImage(im,sx,sy,sw,sh,x-.3,y-.3,pw+.6,ph+.6);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){const sy=ys[j],sh=ys[j+1]-sy;if(i===1&&plate){const m=(X[1]+X[2])/2,c=PLATE[2]+3;part(xs[1],sy,PLATE[0]-c-xs[1],sh,X[1],Y[j],m-X[1],Y[j+1]-Y[j]);part(PLATE[0]+c,sy,xs[2]-PLATE[0]-c,sh,m,Y[j],X[2]-m,Y[j+1]-Y[j]);}else part(xs[i],sy,xs[i+1]-xs[i],sh,X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j]);}
 if(plate){const d=h*.4;g.save();g.beginPath();g.arc(w/2,h/2,d,0,TAU);g.clip();const q=PLATE[2];g.drawImage(im,PLATE[0]-q,PLATE[1]-q,q*2,q*2,w/2-d,h/2-d,d*2,d*2);g.restore();}}
// ---- the house: roof with the bank in its attic window, shutters 1..n. o = {q, open:Set, flip:Map(i -> time), bank, mult, dim}
function houseBoard(g,x,y,w,h,t,o){const pic=SQ.picture('board'),S=SQ.SLOTS.board;let ix,iy,iw,ih,ax,ay,ar;
 if(pic){const k=Math.min(w/S.w,h/S.h),bw=S.w*k,bh=S.h*k,bx=x+(w-bw)/2,by=y+(h-bh)/2;g.drawImage(pic,bx,by,bw,bh);[ix,iy,iw,ih]=[bx+S.win[0]*k,by+S.win[1]*k,S.win[2]*k,S.win[3]*k];ax=bx+800*k;ay=by+253*k;ar=82*k;
  if(o.mult>1)for(const d of [-1,1])txt(g,o.mult===2?'DOUBLE':'TRIPLE',ax+d*385*k,by+300*k,78*k,'#c02a10',{font:FAT,w:700,max:330*k});}
 else{const rh=Math.min(h*.25,w*.24),e=w*.035,by=y+rh,bh=h-rh;
  g.fillStyle='#7a2c14';g.fillRect(x+w*.76,y+rh*.12,w*.075,rh*.7);g.fillStyle='#5a1c0a';g.fillRect(x+w*.75,y+rh*.06,w*.095,rh*.1);
  g.fillStyle='#f3e2ba';g.fillRect(x+e,by-2,w-e*2,bh);g.strokeStyle='rgba(120,80,30,.28)';g.lineWidth=1;for(let yy=by+10;yy<by+bh;yy+=Math.max(9,h*.028)){g.beginPath();g.moveTo(x+e,yy);g.lineTo(x+w-e,yy);g.stroke();}
  const rq=g.createLinearGradient(0,y,0,by);rq.addColorStop(0,'#c8571b');rq.addColorStop(1,'#7a2c08');g.fillStyle=rq;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w,by+rh*.08);g.lineTo(x,by+rh*.08);g.closePath();g.fill();
  g.save();g.clip();g.strokeStyle='rgba(60,16,0,.35)';for(let r=0;r<7;r++){const yy=y+rh*(r+1)/7;g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke();for(let c=0;c<26;c++){g.beginPath();g.moveTo(x+(c+(r%2)*.5)*w/26,yy);g.lineTo(x+(c+(r%2)*.5)*w/26,yy-rh/7);g.stroke();}}g.restore();
  const r=clamp(w*.011,2.5,7),n=13;for(let i=0;i<=n;i++){const k=i/n;bulb(g,x+w/2-w/2*k,y+(rh*1.08)*k,r,chase(t,i));bulb(g,x+w/2+w/2*k,y+(rh*1.08)*k,r,chase(t,i));}
  const m=Math.max(3,Math.round(bh/(w*.07)));for(let i=1;i<=m;i++){bulb(g,x+e,by+bh*i/(m+.4),r,chase(t,i+2));bulb(g,x+w-e,by+bh*i/(m+.4),r,chase(t,i+2));}
  ix=x+w*.075;iw=w*.85;iy=by+bh*.06;ih=bh*.88;ax=x+w/2;ay=y+rh*.62;ar=rh*.3;g.fillStyle='#fbe9bd';g.beginPath();g.arc(ax,ay,ar*1.14,0,TAU);g.fill();}
 if(!pic){g.fillStyle='#1c0c04';g.beginPath();g.arc(ax,ay,ar,0,TAU);g.fill();}txt(g,String(o.bank||0),ax,ay+ar*.05,ar*(pic?1.4:1.05),'#ffd76a',{max:ar*(pic?3.6:1.6)});
 if(o.mult>1&&!pic)txt(g,o.mult===2?'DOUBLE':'TRIPLE',ax,ay+ar*1.38,ar*.46,'#fff4d0',{stroke:'#5a1c0a',font:FAT});
 const n=o.q?o.q.a.length:0;if(!n)return;const cols=iw>ih*1.25&&n>4?2:1,rows=Math.ceil(n/cols),pad=pic?iw*.018:0,gap=Math.min(ih*.028,iw*.03),cw=(iw-pad*2-gap*(cols-1))/cols,rh2=Math.min((ih-pad*2-gap*(rows-1))/rows,cw*.3),y0=iy+(ih-(rh2*rows+gap*(rows-1)))/2,sh=SQ.picture('shutter'),win=SQ.picture('window');
 o.q.a.forEach((a,i)=>{const c=Math.floor(i/rows),r=i%rows,X=ix+pad+c*(cw+gap),Y=y0+r*(rh2+gap),at=o.flip?.get(i),k=o.open.has(i)?at==null?1:clamp((t-at)/.5,0,1):0,showWin=k>=.5,sq=Math.abs(Math.cos(k*Math.PI))||.02;
  g.save();g.translate(X+cw/2,Y+rh2/2);g.scale(1,Math.max(.03,sq));g.translate(-cw/2,-rh2/2);
  if(!showWin){if(sh)tile(g,sh,cw,rh2,true);else{g.fillStyle='#c98a24';g.beginPath();g.roundRect(0,0,cw,rh2,rh2*.1);g.fill();for(const s of [0,1]){const px=rh2*.06+s*(cw/2-rh2*.02),pw=cw/2-rh2*.1;const q=g.createLinearGradient(0,0,0,rh2);q.addColorStop(0,'#7a3a16');q.addColorStop(1,'#4c1e08');g.fillStyle=q;g.fillRect(px,rh2*.07,pw,rh2*.86);g.strokeStyle='rgba(20,6,0,.45)';g.lineWidth=Math.max(1,rh2*.03);for(let j=1;j<6;j++){g.beginPath();g.moveTo(px+pw*.06,rh2*(.07+j*.143));g.lineTo(px+pw*.94,rh2*(.07+j*.143));g.stroke();}}
    g.fillStyle='#ffd76a';g.beginPath();g.arc(cw/2,rh2/2,rh2*.34,0,TAU);g.fill();g.strokeStyle='#7a4a08';g.lineWidth=rh2*.04;g.stroke();}txt(g,String(i+1),cw/2,rh2*.53,rh2*.5,sh?'#0c1c78':'#4c1e08',{font:FAT,w:700});}
  else{const ink=win?'#fff6dc':'#3a1604';if(win)tile(g,win,cw,rh2);else{g.fillStyle='#c98a24';g.beginPath();g.roundRect(0,0,cw,rh2,rh2*.1);g.fill();const q=g.createLinearGradient(0,0,0,rh2);q.addColorStop(0,'#fff8d8');q.addColorStop(1,'#ffd98a');g.fillStyle=q;g.fillRect(rh2*.06,rh2*.07,cw-rh2*.12,rh2*.86);g.fillStyle='#5a2410';g.fillRect(cw*.803,rh2*.07,cw*.197-rh2*.06,rh2*.86);}
   {const T=a.say.toUpperCase(),z=rh2*.44;g.font=`900 ${z}px "SC Nunito",sans-serif`;const tw=g.measureText(T).width,ws=T.split(' ');if(tw>cw*.98&&ws.length>1){let b=1,bd=1e9;for(let q=1;q<ws.length;q++){const d=Math.abs(ws.slice(0,q).join(' ').length-ws.slice(q).join(' ').length);if(d<bd){bd=d;b=q;}}txt(g,ws.slice(0,b).join(' '),cw*.405,rh2*.32,rh2*.34,ink,{max:cw*.74});txt(g,ws.slice(b).join(' '),cw*.405,rh2*.72,rh2*.34,ink,{max:cw*.74});}else txt(g,T,cw*.405,rh2*.53,z,ink,{max:cw*.74});}txt(g,String(a.pts),cw*.9,rh2*.53,rh2*.5,'#ffd76a',{max:cw*.15});}
  g.restore();const glow=at!=null?1-clamp((t-at-.35)/.9,0,1):0;if(glow>0&&k>.5){g.save();g.globalAlpha=glow*.7;g.strokeStyle='#fff6c8';g.lineWidth=4;g.strokeRect(X,Y,cw,rh2);g.restore();}});
 return {ix,iy,iw,ih};}
// ---- a strike: the big red X (drawn: a red door slams)
function strike(g,cx,cy,s,k){const z=(k<.2?1.7-.7*k/.2:1)*s;g.save();g.translate(cx,cy);if(k<.45)g.rotate(Math.sin(k*70)*.03*(1-k/.45));const pic=SQ.picture('strike');if(pic)g.drawImage(pic,-z/2,-z/2,z,z);
 else{g.fillStyle='#fbe9bd';g.fillRect(-z*.4,-z*.5,z*.8,z);const q=g.createLinearGradient(0,-z/2,0,z/2);q.addColorStop(0,'#d0281a');q.addColorStop(1,'#8a0e08');g.fillStyle=q;g.fillRect(-z*.35,-z*.45,z*.7,z*.95);g.strokeStyle='rgba(60,0,0,.5)';g.lineWidth=z*.02;for(const [a,b] of [[-.27,-.37],[.04,-.37],[-.27,.06],[.04,.06]])g.strokeRect(a*z,b*z,z*.23,z*.36);
  g.strokeStyle='#fff';g.lineCap='round';g.lineWidth=z*.13;g.beginPath();g.moveTo(-z*.23,-z*.27);g.lineTo(z*.23,z*.27);g.moveTo(z*.23,-z*.27);g.lineTo(-z*.23,z*.27);g.stroke();}g.restore();}
// ---- the people
const OWN=()=>SQ.has('body-1')&&SQ.has('body-2');let DV=null,WF=null;
const mod=k=>k==='dv'?(DV||(DV=require('src/data/dvSprites.js'))):(WF||(WF=require('src/data/wofSprites.js')));
// until this show's own bodies are in: the other shows' contestants (men 1 and 3, women 2 and 4)
const STAND={m:[['dv',1],['wof',3],['dv',3],['wof',1]],f:[['dv',2],['wof',4],['wof',2],['dv',4]]};
function bodyOf(id,used){const b=lookOf(id).build,sex=b==='any'?(used.any=!(used.any))?'m':'f':b,n=used[sex]=(used[sex]||0)+1;return {sex,n:n-1};}
// the fifth man in a mustard suit gets his in another colour
const HUES={1:[185,75],2:[170,60],3:[95,190],4:[190,130],5:[90,205],6:[150,290],7:[150,250],8:[110,220]};
function artOf(body){if(OWN()){const n=(body.sex==='m'?1:2)+(body.n%4)*2;const again=Math.floor(body.n/4)%3;return {img:SQ.picture('body-'+n),mask:SQ.picture('body-'+n+'-mask'),key:'fam'+n,D:SQ.bodyDef(n),hue:again?HUES[n][again-1]:0,jeans:n===5||n===8};}
 const [k,n]=STAND[body.sex][body.n%4],m=mod(k);return {img:m.picture('body-'+n),mask:m.picture('body-'+n+'-mask'),key:k+(k==='dv'?n-1:n),D:m.bodyDef(n)};}
function readyBodies(ms){if(OWN())return SQ.ready([1,2,3,4,5,6,7,8].flatMap(n=>['body-'+n,'body-'+n+'-mask']),ms);const l=[1,2,3,4].flatMap(n=>['body-'+n,'body-'+n+'-mask']);return Promise.all([mod('dv').ready(l,ms),mod('wof').ready(l,ms)]);}
function person(g,s,m,x,fy,h,o={}){PEOPLE.contestant(g,s,m.who,x,fy,h,{pose:o.pose||m.pose||'stand',mood:o.mood||m.mood||'normal',t:o.t||0,dir:o.dir||1,art:artOf(m.body),tag:m.short||m.name});}
function desk(g,x,y,w,h,side,name,score,t,lit){const pic=SQ.picture(side?'desk-right':'desk-left');if(pic){const S=SQ.SLOTS['desk-left'],hh=w*S.h/S.w,kk=w/S.w;g.drawImage(pic,x,y,w,Math.max(hh,h));const v=Math.max(hh,h)/S.h,px=x+(S.win[0]+S.win[2]/2)*kk,py=y+(S.win[1]+S.win[3]*.48)*v,z=S.win[3]*v;g.save();g.translate(px,py);g.rotate((side?1:-1)*.012);txt(g,name,-S.win[2]*kk*.12,z*.03,z*.56,'#fff4d0',{max:S.win[2]*kk*.68,font:FAT,w:700});txt(g,String(score),S.win[2]*kk*.37,z*.03,z*.62,'#ffd76a',{max:S.win[2]*kk*.2});g.restore();return;}
 const c=SIDE[side],q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#8a5224');q.addColorStop(.12,'#6a3a14');q.addColorStop(1,'#3a1a06');g.fillStyle=q;g.beginPath();g.moveTo(x,y+h*.06);g.quadraticCurveTo(x+w/2,y-h*.05,x+w,y+h*.06);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fill();
 g.save();g.clip();g.fillStyle=c.col;g.fillRect(x,y+h*.66,w,h*.1);g.fillStyle='#f4c65a';g.fillRect(x,y+h*.79,w,h*.05);g.restore();for(let i=0;i<5;i++)bulb(g,x+w*(.1+i*.2),y+h*.1,clamp(w*.007,2,5),lit?chase(t,i):i%2===0);
 const pw=Math.min(w*.6,h*4),ph=h*.46;g.fillStyle='#1c0c04';g.beginPath();g.roundRect(x+w/2-pw/2,y+h*.17,pw,ph,ph*.16);g.fill();g.strokeStyle='#f4c65a';g.lineWidth=Math.max(2,h*.02);g.stroke();
 txt(g,name,x+w/2-pw*.13,y+h*.17+ph*.54,ph*.56,'#fff4d0',{max:pw*.66,font:FAT,w:700});txt(g,String(score),x+w/2+pw*.36,y+h*.17+ph*.54,ph*.62,'#ffd76a',{max:pw*.22});}
function table(g,x,fy,h,t,buzz){const pic=SQ.picture('table'),w=h*(pic?700/620:1.1);if(pic)g.drawImage(pic,x-w/2,fy-h*.98,w,h);
 else{const q=g.createLinearGradient(x-w/2,0,x+w/2,0);q.addColorStop(0,'#4a220a');q.addColorStop(.5,'#9a5c28');q.addColorStop(1,'#4a220a');g.fillStyle=q;g.beginPath();g.moveTo(x-w*.2,fy-h*.72);g.lineTo(x+w*.2,fy-h*.72);g.lineTo(x+w*.3,fy);g.lineTo(x-w*.3,fy);g.fill();g.fillStyle='#6a3a14';g.beginPath();g.roundRect(x-w/2,fy-h*.8,w,h*.12,h*.05);g.fill();g.fillStyle='#f4c65a';g.fillRect(x-w/2,fy-h*.71,w,h*.025);}
 for(const s of [0,1]){const bx=x+(s?w*(pic?.241:.29):-w*(pic?.244:.29)),by=fy-h*(pic?.785:.83),on=buzz===s;if(on){const r=w*.5*(1+.1*Math.sin(t*22)),q=g.createRadialGradient(bx,by,0,bx,by,r);q.addColorStop(0,'rgba(255,250,210,.95)');q.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=q;g.fillRect(bx-r,by-r,r*2,r*2);}
  if(!pic){g.fillStyle=on?'#fff6c8':SIDE[s].col;g.beginPath();g.ellipse(bx,by,w*.13,h*(on?.05:.085),0,Math.PI,TAU);g.fill();g.fillStyle='#2a1204';g.fillRect(bx-w*.15,by,w*.3,h*.03);}}}
// ---- the family portrait: a gold frame round the box (x,y,w,h = the opening)
function frame(g,x,y,w,h){const pic=SQ.picture('frame'),S=SQ.SLOTS.frame;if(pic){const kx=w/S.win[2],ky=h/S.win[3];g.drawImage(pic,x-S.win[0]*kx,y-S.win[1]*ky,S.w*kx,S.h*ky);return;}
 const b=Math.min(w,h)*.085,q=g.createLinearGradient(x-b,y-b,x+w+b,y+h+b);q.addColorStop(0,'#fbe08a');q.addColorStop(.3,'#a86a14');q.addColorStop(.55,'#ffe9a4');q.addColorStop(.8,'#8a5208');q.addColorStop(1,'#f4c65a');g.save();g.beginPath();g.rect(x-b,y-b,w+b*2,h+b*2);g.rect(x,y,w,h);g.fillStyle=q;g.fill('evenodd');
 g.strokeStyle='#5a3204';g.lineWidth=Math.max(2,b*.08);g.strokeRect(x-b,y-b,w+b*2,h+b*2);g.strokeRect(x-b*.12,y-b*.12,w+b*.24,h+b*.24);g.fillStyle='#ffe9a4';for(const [cx,cy] of [[x-b/2,y-b/2],[x+w+b/2,y-b/2],[x-b/2,y+h+b/2],[x+w+b/2,y+h+b/2]])for(let i=0;i<6;i++){const a=i/6*TAU;g.beginPath();g.arc(cx+Math.cos(a)*b*.3,cy+Math.sin(a)*b*.3,b*.22,0,TAU);g.fill();}g.restore();}
// ---- the Quick Five board: rows = [{a, pa, b, pb}] (undefined = not up yet), total
function quickBoard(g,x,y,w,h,t,rows,total,goal){const pic=SQ.picture('quick-board'),S=SQ.SLOTS['quick-board'];let ix=x+w*.04,iy=y+h*.17,iw=w*.92,ih=h*.66;
 if(pic){g.drawImage(pic,x,y,w,h);const kx=w/S.w,ky=h/S.h;[ix,iy,iw,ih]=[x+(S.win[0]+14)*kx,y+(S.win[1]+8)*ky,(S.win[2]-28)*kx,S.win[3]*ky*.86];}
 else{g.fillStyle='#5a2a10';g.beginPath();g.roundRect(x,y,w,h,w*.03);g.fill();g.strokeStyle='#f4c65a';g.lineWidth=Math.max(3,w*.012);g.stroke();const r=clamp(w*.01,2.5,6),n=16;for(let i=0;i<n;i++){bulb(g,x+w*(i+.5)/n,y+r*1.6,r,chase(t,i));bulb(g,x+w*(i+.5)/n,y+h-r*1.6,r,chase(t,i+1));}}
 const deep=pic?'#050d3c':'#2a0e02';txt(g,'THE QUICK FIVE',x+w/2,y+h*(pic?.13:.1),Math.min(h*.1,w*.09),'#ffd76a',{font:FAT,w:700,stroke:deep});const rh=ih/5;
 rows.forEach((r,i)=>{for(const s of [0,1]){const X=ix+s*(iw/2+iw*.01),cw=iw/2-iw*.01,Y=iy+i*rh+rh*.07,ch=rh*.86,say=s?r.b:r.a,pts=s?r.pb:r.pa;const tl=pic&&SQ.picture('window');if(tl){g.save();g.translate(X,Y);tile(g,tl,cw,ch);g.restore();}else{g.fillStyle='#1c0c04';g.beginPath();g.roundRect(X,Y,cw,ch,ch*.12);g.fill();g.fillStyle='#3a1a08';g.fillRect(X+cw*.78,Y+2,cw*.22-2,ch-4);}
  if(say!=null)txt(g,String(say||'(nothing)').toUpperCase(),X+cw*.39,Y+ch*.53,ch*.42,say?'#fff4d0':pic?'#a8b4e8':'#b08a6a',{max:cw*.72});if(pts!=null)txt(g,String(pts),X+cw*.89,Y+ch*.53,ch*.5,pts?'#ffd76a':pic?'#ff9a7a':'#c06a4a',{max:cw*.18});}});
 txt(g,`TOTAL ${total}`,x+w/2,y+h*(pic?.842:.905),Math.min(h*(pic?.075:.09),w*.085),total>=goal?'#9dff8a':'#fff4d0',{font:FAT,w:700,stroke:deep});}
function logo(g,cx,cy,w,t){const pic=SQ.picture('logo');if(pic){const h=w*pic.height/pic.width;g.drawImage(pic,cx-w/2,cy-h/2,w,h);return;}
 const h=w*.62;g.save();g.translate(cx,cy);// the picture is still missing: a sign like the set's own arch, bulbs round the edge
 const arch=(k,col)=>{const a=w*.5*k,b=h*.58*k,r=Math.min(a,b)*.9;g.fillStyle=col;g.beginPath();g.roundRect(-a,-b,a*2,b*2,[r,r,r*.35,r*.35]);g.fill();};
 g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=w*.04;g.shadowOffsetY=w*.012;arch(1,'#f3e2ba');g.shadowColor='transparent';arch(.965,'#c8571b');arch(.865,'#f3e2ba');arch(.845,'#f2a516');arch(.76,'#12226e');
 const a=w*.5*.915,b=h*.58*.915,R=Math.min(a,b)*.9,r2=R*.35,pts=[],arc=(ox,oy,rr,t0,n)=>{for(let i=0;i<n;i++)pts.push([ox+Math.cos(t0+i/n*Math.PI/2)*rr,oy+Math.sin(t0+i/n*Math.PI/2)*rr]);},line=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++)pts.push([x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);};
 arc(-a+R,-b+R,R,Math.PI,7);line(-a+R,-b,a-R,-b,6);arc(a-R,-b+R,R,-Math.PI/2,7);line(a,-b+R,a,b-r2,4);arc(a-r2,b-r2,r2,0,2);line(a-r2,b,-a+r2,b,13);arc(-a+r2,b-r2,r2,Math.PI/2,2);line(-a,b-r2,-a,-b+R,4);
 pts.forEach(([x,y],i)=>bulb(g,x,y,w*.0125,chase(t,i)));
 txt(g,'FAMILY',0,-h*.14,h*.33,'#ffd76a',{font:FAT,w:700,max:w*.5,stroke:'#7a1c08'});txt(g,'SQUABBLE',0,h*.19,h*.37,'#fff6dc',{font:FAT,w:700,max:w*.66,stroke:'#7a1c08'});g.restore();}
// ---- Lucky Valentine: the picture, else a drawn one (brown velvet suit, ascot, rose, silver pompadour). (x,fy) = feet, h = height
function host(g,x,fy,h,pose,t,talk=false,dir=1){const pic=SQ.picture('host-'+pose)||SQ.picture('host-talk');if(pic){const k=h/1220;g.save();g.translate(x,fy);g.scale(dir,1);g.drawImage(pic,-320*k,-1250*k,640*k,1280*k);g.restore();return;}
 const u=h/100,walk=pose==='walk1'?1:pose==='walk2'?-1:0,sway=Math.sin(t*1.7)*.5;g.save();g.translate(x,fy);g.scale(dir*u,u);
 g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(0,0,15,2.6,0,0,TAU);g.fill();
 const suit=g.createLinearGradient(-12,0,12,0);suit.addColorStop(0,'#4a2410');suit.addColorStop(.45,'#7a4420');suit.addColorStop(1,'#3a1a0a');
 // legs (flared), shoes
 g.fillStyle=suit;for(const s of [-1,1]){const f=s*4+walk*s*5;g.beginPath();g.moveTo(s*.4,-49);g.lineTo(s*8,-49);g.lineTo(f+s*4.6,-2);g.lineTo(f-s*3,-2);g.closePath();g.fill();g.fillStyle='#1c0c06';g.beginPath();g.ellipse(f+1.6,-1.4,5,1.9,0,0,TAU);g.fill();g.fillStyle=suit;}
 g.translate(sway*.2,0);
 // jacket
 g.beginPath();g.moveTo(-11,-78);g.quadraticCurveTo(-13,-60,-11.5,-41);g.lineTo(11.5,-41);g.quadraticCurveTo(13,-60,11,-78);g.quadraticCurveTo(0,-84,-11,-78);g.fill();
 // vest, shirt, ascot
 g.fillStyle='#8a5a2a';g.beginPath();g.moveTo(-4.6,-79);g.lineTo(4.6,-79);g.lineTo(3.4,-50);g.lineTo(0,-46);g.lineTo(-3.4,-50);g.fill();g.fillStyle='#fbf0d6';g.beginPath();g.moveTo(-4.4,-80);g.lineTo(4.4,-80);g.lineTo(0,-66);g.fill();
 g.fillStyle='#d8962a';g.beginPath();g.moveTo(-3.6,-81);g.quadraticCurveTo(0,-77,3.6,-81);g.quadraticCurveTo(4,-74,0,-69);g.quadraticCurveTo(-4,-74,-3.6,-81);g.fill();g.fillStyle='#8a4a10';for(const [a,b] of [[-1.4,-77],[1.2,-75],[-.4,-72.4]]){g.beginPath();g.arc(a,b,.55,0,TAU);g.fill();}
 for(const b of [-61,-57,-53]){g.fillStyle='#f4c65a';g.beginPath();g.arc(0,b,.6,0,TAU);g.fill();}g.strokeStyle='#f4c65a';g.lineWidth=.45;g.beginPath();g.moveTo(-3,-55);g.quadraticCurveTo(0,-51.6,3,-55);g.stroke();
 // wide lapels, the rose
 g.fillStyle='#93582c';for(const s of [-1,1]){g.beginPath();g.moveTo(s*4.4,-80);g.lineTo(s*9.8,-72);g.lineTo(s*7,-69.5);g.lineTo(s*8.4,-67);g.lineTo(s*2.6,-50);g.closePath();g.fill();g.strokeStyle='rgba(40,14,2,.5)';g.lineWidth=.35;g.stroke();}
 g.fillStyle='#c81426';g.beginPath();g.arc(7.6,-71,1.7,0,TAU);g.fill();g.strokeStyle='#ff8090';g.lineWidth=.35;g.beginPath();g.arc(7.6,-71,.9,0,4.4);g.stroke();g.fillStyle='#2f7a34';g.fillRect(7.3,-69.4,.6,2.2);
 // arms: [elbow, hand] for the near (right) and far (left) arm
 const A={talk:[[14,-64],[13,-74+sway],[-15,-62],[-17,-56+sway]],card:[[14,-62],[7,-66],[-14,-62],[-6,-65]],kiss:[[15,-72],[6,-84.5],[-14,-61],[-13,-50]],point:[[17,-74],[27,-79],[-14,-62],[-6,-62]],laugh:[[14,-64],[5,-68],[-15,-62],[-14,-51]],shock:[[17,-72],[14,-84],[-17,-72],[-14,-84]],cheer:[[17,-86],[17,-102],[-17,-86],[-17,-102]],sorry:[[14,-64],[5,-70],[-15,-62],[-18,-58]],walk1:[[14,-61],[18,-52],[-14,-61],[-10,-50]],walk2:[[14,-61],[10,-50],[-14,-61],[-18,-52]]}[pose]||[[14,-64],[13,-74],[-15,-62],[-17,-56]];
 const arm=(sx,e,hn,front)=>{g.strokeStyle=front?'#6a3a1a':'#4a2410';g.lineCap='round';g.lineJoin='round';g.lineWidth=6;g.beginPath();g.moveTo(sx,-75);g.lineTo(e[0],e[1]);g.lineTo(hn[0],hn[1]);g.stroke();const a=Math.atan2(hn[1]-e[1],hn[0]-e[0]);g.save();g.translate(hn[0],hn[1]);g.rotate(a);g.fillStyle='#fbf0d6';g.fillRect(1.6,-2.4,1.8,4.8);g.fillStyle='#d49a6a';g.beginPath();g.ellipse(5.4,0,2.7,2.1,0,0,TAU);g.fill();if(pose==='point'&&front){g.lineWidth=1.3;g.strokeStyle='#d49a6a';g.beginPath();g.moveTo(6,-.3);g.lineTo(11,-.3);g.stroke();}g.restore();return [hn[0]+Math.cos(a)*5.4,hn[1]+Math.sin(a)*5.4];};
 arm(-9.6,A[2],A[3],false);const nod=talk?Math.sin(t*9)*.5:0,tilt=pose==='laugh'?-.12:pose==='kiss'?.06:pose==='sorry'?.1:Math.sin(t*1.3)*.02;
 // head
 g.save();g.translate(0,-80+nod*.3);g.rotate(tilt);g.fillStyle='#c98a5c';g.fillRect(-2.6,-3.6,5.2,5);
 const sk=g.createRadialGradient(-1.6,-10,1,0,-8,10);sk.addColorStop(0,'#eab98c');sk.addColorStop(1,'#c4824e');g.fillStyle=sk;g.beginPath();g.moveTo(-6,-12);g.quadraticCurveTo(-6.2,-3.6,-2.8,-1.4);g.quadraticCurveTo(0,.4,2.8,-1.4);g.quadraticCurveTo(6.2,-3.6,6,-12);g.quadraticCurveTo(4,-17.6,0,-17.6);g.quadraticCurveTo(-4,-17.6,-6,-12);g.fill();for(const s of [-1,1]){g.beginPath();g.ellipse(s*6.2,-8.6,1,1.7,0,0,TAU);g.fill();}
 const hr=g.createLinearGradient(0,-24,0,-9);hr.addColorStop(0,'#f6f6f2');hr.addColorStop(1,'#a8aab2');g.fillStyle=hr;g.beginPath();g.moveTo(-6.9,-7.4);g.quadraticCurveTo(-8.4,-15,-6.4,-19);g.quadraticCurveTo(-2,-24.6,4.4,-23);g.quadraticCurveTo(9.4,-20.6,7,-13);g.lineTo(6.8,-7.4);g.lineTo(5.6,-8.6);g.quadraticCurveTo(6,-13.4,4,-15);g.quadraticCurveTo(-1,-14,-4.6,-15.6);g.quadraticCurveTo(-5.8,-13,-5.6,-8.6);g.closePath();g.fill();
 g.strokeStyle='rgba(120,122,134,.55)';g.lineWidth=.35;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-5+i,-16-i*.6);g.quadraticCurveTo(0,-21.5-i*.3,6-i*.5,-18+i*.6);g.stroke();}
 const wide=pose==='shock',shut=pose==='laugh'||pose==='kiss'||(t*.31%1)>.965;for(const s of [-1,1]){const ex=s*2.6,ey=-9.6;if(shut){g.strokeStyle='#4a2410';g.lineWidth=.5;g.beginPath();g.arc(ex,ey+.5,1.2,Math.PI*1.1,Math.PI*1.9);g.stroke();}else{g.fillStyle='#fff';g.beginPath();g.ellipse(ex,ey,1.35,wide?1.35:.95,0,0,TAU);g.fill();g.fillStyle='#2a5a8a';g.beginPath();g.arc(ex+.15,ey,.68,0,TAU);g.fill();g.fillStyle='#111';g.beginPath();g.arc(ex+.15,ey,.34,0,TAU);g.fill();}
  g.strokeStyle='#c8c8cc';g.lineWidth=.75;g.beginPath();g.moveTo(ex-1.6,ey-(wide?3:2.1)+(s>0&&pose==='card'?-.8:0));g.quadraticCurveTo(ex,ey-(wide?3.9:2.9),ex+1.6,ey-(wide?3:2.1));g.stroke();}
 g.strokeStyle='#a4683a';g.lineWidth=.5;g.beginPath();g.moveTo(.2,-9);g.quadraticCurveTo(1.5,-6.6,0,-6.2);g.stroke();g.strokeStyle='#d8d8dc';g.lineWidth=.8;g.beginPath();g.moveTo(-2.4,-4.7);g.quadraticCurveTo(0,-6,2.4,-4.7);g.stroke();
 const open=wide?1.7:pose==='laugh'||pose==='cheer'?1.6:talk?.35+Math.abs(Math.sin(t*11))*1.1:0;if(pose==='kiss'){g.fillStyle='#b8404a';g.beginPath();g.ellipse(.2,-3.3,.9,.75,0,0,TAU);g.fill();}else if(open>.3){g.fillStyle='#6a1410';g.beginPath();g.ellipse(0,-3.4,1.9,open,0,0,TAU);g.fill();g.fillStyle='#fff';g.fillRect(-1.5,-3.4-open*.75,3,.6);}else{g.strokeStyle='#8a2a22';g.lineWidth=.55;g.beginPath();g.moveTo(-2,-3.8);g.quadraticCurveTo(0,pose==='sorry'?-3.6:-2.2,2,-3.8);g.stroke();}
 g.restore();const hp=arm(9.6,A[0],A[1],true);
 if(pose==='talk'){g.save();g.translate(hp[0],hp[1]);g.rotate(-1.9);g.fillStyle='#d8dade';g.fillRect(-1,-.45,13,.9);g.fillStyle='#8a8c94';g.beginPath();g.arc(12.4,0,1.2,0,TAU);g.fill();g.restore();}else if(pose==='card'){g.save();g.translate(1,-67);g.rotate(-.08);g.fillStyle='#f4c65a';g.fillRect(-6,-4,12,8);g.strokeStyle='#a8741a';g.lineWidth=.4;g.strokeRect(-5.2,-3.2,10.4,6.4);g.restore();}
 g.restore();}
// little hearts floating from (x0,y0) to (x1,y1); k = seconds since the kiss
function hearts(g,x0,y0,x1,y1,k,size){for(let i=0;i<11;i++){const q=(k-i*.13)/1.7;if(q<=0||q>=1)continue;const x=x0+(x1-x0)*ease(q)+Math.sin(q*7+i*1.9)*size*1.1,y=y0+(y1-y0)*q-Math.sin(q*Math.PI)*size*(2+i%4*.7),s=size*(.5+.5*((i*7)%5)/4)*(q<.15?q/.15:1);g.save();g.globalAlpha=q>.8?(1-q)/.2:1;g.translate(x,y);g.rotate(Math.sin(k*3+i)*.25);g.scale(s/10,s/10);g.fillStyle=i%3?'#e8203a':'#ff7a90';g.beginPath();g.moveTo(0,3);g.bezierCurveTo(-1,-1,-9,-3,-6,-8);g.bezierCurveTo(-4,-11,-1,-9,0,-6);g.bezierCurveTo(1,-9,4,-11,6,-8);g.bezierCurveTo(9,-3,1,-1,0,3);g.fill();g.restore();}}
Object.assign(exports,{COL,SIDE,FAT,SANS,txt,bulb,backdrop,houseBoard,strike,bodyOf,artOf,readyBodies,person,desk,table,frame,quickBoard,logo,host,hearts,clamp,ease});
