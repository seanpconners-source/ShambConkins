// THE NEWLYWED GAME ON ITS PAINTED SETS: every camera shot of the show for the three screen shapes. The pictures already hold the chairs, the desks
// and the podium, so a shot is: the set, the people in their chairs, then the desk once more in front of their legs. Spots: data/newlySets.js.
// Heads, hands and necks follow the one rule of all game shows (gameshow/heads.js). Without a set's picture the drawn show (art.js) plays on.
const {clamp,lerp,ease,back}=require('src/engines/act/kit.js');
const {order}=require('src/bgShape.js');
const {bodyFor,headAt,CHIN_DROP}=require('src/engines/gameshow/heads.js');
const {SIT}=require('src/data/kits/newly.js');
const {SETS,PRIZE,NECK,HOST_X}=require('src/data/newlySets.js');
// hands never much darker than people of that skin tone are: some faces come from a very dark film still
const LIFT=[164,138,94],TN={},toneOf=id=>TN[id]??=(()=>{try{return require('src/data/castLooks.js').lookOf(id).tone||0;}catch{return 0;}})();
// a person's hands stay in the range real skin has (a red or blue lamp on the still would paint them pink); grey, white, green and blue faces keep theirs
const GLOVES={'catwoman-returns':[58,52,62]};
const natural=c=>{const [r,g,b]=c;if(r<Math.max(g,b)*1.12)return c;const G2=clamp(g,r*.62,r*.86);return [r,G2,Math.min(clamp(b,r*.42,r*.76),G2*.9)];};
const lift=id=>q=>{if(GLOVES[id])return GLOVES[id];const c=natural(q),m=Math.max(...c),want=LIFT[toneOf(id)]||164;return m>=want?c:c.map(v=>v*want/Math.max(24,m));};
const FACE=76,ROW=378,GOLD='#ffd23f',CREAM='#ffe9b8';
function makePhoto({G,art,S,coupleOf}){const {x}=G,dpr=()=>x.getTransform().a||1;
 // the picture of a set that fits this screen, with its spots; row = the four places cut from the wide picture (130 px of wall left out)
 function setOf(name,W,H){for(const n of order(W,H,{wide:'wide',tall:'tall',fold:'fold'})){const im=art.pic('set-'+name+(n==='wide'?'':'-'+n));if(im)return {im,shape:n,y0:0,...SETS[name][n]};}return null;}
 const row=()=>{const im=art.pic('row');return im?{im,shape:'wide',y0:130,...SETS.stage.wide,h:740,top:20,bottom:40}:null;};
 // the set at scale s with its corner on (ox,oy). A taller screen gets more plain wall and carpet (those rows are stretched), a wider one more wall (mirrored)
 function view(q,T,s,ox,oy,X,Y,W,H){const {im,w,h}=T,y0=T.y0||0,top=oy+y0*s,bot=top+h*s;q.save();q.beginPath();q.rect(X,Y,W,H);q.clip();
  const strip=(sx,sw,dx,dw,flip)=>{q.save();if(flip){q.translate(dx+dw,0);q.scale(-1,1);dx=0;}const a=top>Y?T.top:0,b=bot<Y+H?T.bottom:0;
   if(a)q.drawImage(im,sx,0,sw,a,dx,Y-1,dw,top+a*s-Y+1.5);q.drawImage(im,sx,a,sw,h-a-b,dx,top+a*s,dw,(h-a-b)*s+.5);if(b)q.drawImage(im,sx,h-b,sw,b,dx,bot-b*s,dw,Y+H-bot+b*s+1);q.restore();};
  strip(0,w,ox,w*s);const R=X+W-(ox+w*s),L=ox-X;if(R>0)strip(w-Math.min(w,R/s),Math.min(w,R/s),ox+w*s-.5,R+.5,true);if(L>0)strip(0,Math.min(w,L/s),X,L+.5,true);q.restore();}
 const arc=(q,[x0,x1,mid,k],s,ox,oy)=>{const c=(x0+x1)/2,h=(x1-x0)/2,r=h*k;for(let i=0;i<=24;i++){const X=x0+(x1-x0)*i/24,Y=mid-(r-Math.sqrt(r*r-(X-c)**2));q[i?'lineTo':'moveTo'](ox+X*s,oy+Y*s);}};
 // what stands in front of the people, once more over their legs
 function front(q,T,s,ox,oy,path){q.save();q.beginPath();path();q.closePath();q.clip();q.drawImage(T.im,ox,oy+(T.y0||0)*s,T.w*s,T.h*s);q.restore();}
 const desk=(q,T,i,s,ox,oy)=>front(q,T,s,ox,oy,()=>{const d=T.desks[i];arc(q,d,s,ox,oy);q.lineTo(ox+(d[1]+1)*s,oy+d[4]*s);q.lineTo(ox+(d[0]-1)*s,oy+d[4]*s);});
 const podium=(q,T,s,ox,oy)=>front(q,T,s,ox,oy,()=>T.podium.forEach(([a,b],i)=>q[i?'lineTo':'moveTo'](ox+a*s,oy+b*s)));
 // a seated person: X = middle of the chair, Y = its seat, k = px per sheet px, dir = the way they look (the partner is there)
 function sit(q,id,sex,look,pose,X,Y,k,{mood='normal',dir=1,tilt=0,bob=0,card=null}={}){const n=`body-${sex}${look}`,c=art.cell(n,pose);if(!c)return false;const d=Math.min(dpr(),1/k),flip=pose==='argue'?-dir:dir,W=384*k,H=512*k;
  const e=bodyFor('newly/'+n+'/'+pose,c.im,art.pic(n+'-mask'),[c.sx,c.sy,c.sw,c.sh],W*d,H*d,{id,skin:lift(id),gain:2.8}),[nx,ny]=NECK[sex+look][Math.max(0,SIT.indexOf(pose))];q.save();q.translate(X,Y+bob);q.scale(flip,1);q.drawImage(e.cv,-W/2,-ROW*k,W,H);q.restore();
  const fw=FACE*k,hx=X+flip*(nx-192)*k,hy=Y+bob+(ny-ROW)*k+CHIN_DROP*fw;q.save();q.translate(hx,hy);if(tilt)q.rotate(tilt);if(!headAt(q,id,mood,0,0,fw,dir,{skull:true}))G.face(id,0,-fw*.62,fw*1.05,{mood,dir,g:q});q.restore();
  if(card!=null){const z=S.bigCard?1.36:1,cw=236*k*z,ch=90*k*z,cx=X,cy=Y+bob+(81-ROW)*k-(z-1)*45*k,im=art.pic('answer-card');if(im)q.drawImage(im,cx-cw/2,cy-ch/2,cw,ch);if(cw>90){let z=ch*.34,L;for(;;){L=G.wrap(card,cw*.86,z,G.FONT);if(L.length*z*1.05<ch*.74||z<6)break;z-=.5;}L.forEach((l,i)=>G.text(l,cx,cy+(i-(L.length-1)/2)*z*1.05+1,z,{col:'#3a0a0c',max:cw*.88}));}}return true;}
 const say=t=>String(t).toUpperCase();
 // ---------- one couple: q = the question's plate, z = card or bubble, low = the last word under a card
 function lay(W,H,T){const top=G.top,d=T.desks[0],head=T.seat-(W>H*1.25?346:318)*T.k;if(W>H*1.25){const rx=W*.565,rw=W-rx-14,s=Math.min((H*.985-top*.2)/(d[4]-head),W*.535/(d[1]-d[0]),H/(d[4]-20)*1.35),cx=W*.285,full=H>=(d[4]+20)*s,oy=full?(H-(d[4]+20)*s)*.6:H-d[4]*s-6;
   return {side:true,s,ox:cx-(d[0]+d[1])/2*s,oy,q:{X:rx,Y:top+4,w:rw,h:H*.27},z:{X:rx,Y:top+H*.29+8,w:rw,h:H*.24},low:{X:rx,Y:top+H*.55+8,w:rw,h:H*.24},fs:clamp(H*.043,13,22)};}
  const fs=clamp(Math.min(W*.043,H*.026),14.5,24),qh=Math.max(76,H*.115),zh=H*.135,y0=top+qh+zh+18,s=Math.min(W/(T.shape==='tall'?960:(d[1]-d[0])*1.08),(H-y0-8)/(d[4]-head)),free=Math.max(0,H-y0-(d[4]-head)*s),oy=y0+free*.42-head*s;
  return {side:false,s,ox:W/2-(d[0]+d[1])/2*s,oy,q:{X:10,Y:top+4,w:W-20,h:qh},z:{X:W*.05,Y:top+qh+10,w:W*.9,h:zh},low:{X:W*.04,Y:oy+(T.seat-60*T.k)*s,w:W*.92,h:(T.plates[0][1]-14-T.seat+60*T.k)*s},fs};}
 function couple(q,W,H){const T=setOf('couple',W,H);if(!T)return null;const L=lay(W,H,T),{s,ox,oy}=L;S.bigCard=!L.side&&236*T.k*s>W*.24&&W>560;const c=coupleOf(S.cur),k=T.k*s,beat=Math.sin(G.T*2.4)*1.1*k;view(q,T,s,ox,oy,0,0,W,H);L.heads=[];
  const nod=i=>S.talk===i?Math.sin(G.T*13)*1.7*k:0,order2=S.talk===0||['kiss','argue'].includes(S.pose2[0])?[1,0]:[0,1];
  for(const i of order2){const X=ox+T.chairs[0][i]*s,Y=oy+T.seat*s,p=S.pose2[i]||'sit',dir=i?-1:1;L.heads[i]=[X,Y-(ROW-130)*k];if(S.away===i)continue;
   sit(q,c.ids[i],c.sex[i],c.look[i],p,X+(p==='kiss'?dir*6*k:0),Y,k,{mood:S.mood[i]||'normal',dir,tilt:p==='kiss'?dir*.13:0,bob:beat*dir*.5+nod(i)-(p==='cheer'?Math.abs(Math.sin(G.T*8))*9*k:0),card:p==='cardup'?(S.card?.who===i?S.card.text:''):null});}
  desk(q,T,0,s,ox,oy);const [px,py,pw,ph]=T.plates[0],X=ox+px*s,Y=oy+py*s,w=pw*s,h=ph*s,pop=1+.35*clamp(1-(G.T-S.pop[S.cur])*3,0,1);
  G.text(say(c.name),X+w*.375,Y+h*.53,h*.5,{col:CREAM,max:w*.7});q.fillStyle='#ffb52a';q.fillRect(X+w*.765,Y+h*.14,Math.max(1.5,h*.03),h*.72);G.text(Math.round(S.show[S.cur]),X+w*.885,Y+h*.54,h*.72*pop,{col:GOLD,max:w*.21});
  L.k=k;L.hold=[ox+T.chairs[0][S.card?.who||0]*s,oy+T.seat*s+(81-ROW)*k];L.zc=S.bigCard?null:L.side?L.z:{...L.z,h:clamp(L.hold[1]-54*k-L.z.Y,58,L.z.h)};return L;}
 // ---------- the whole stage. One camera, or two rows of two couples on a phone held upright and on an open Fold
 function places(q,T,s,ox,oy,{names=true,show=null}={}){const k=T.k*s;if(T.host&&S.stageHost!==false)hostAt(q,T,s,ox,oy,S.pose||'stand');
  for(let i=0;i<4;i++){const c=coupleOf(i);if(!c)continue;const m=(T.chairs[i][0]+T.chairs[i][1])/2,Y=oy+T.seat*s,u=S.up?.[i];
   if(S.cur===i&&S.shot==='stage'){const gx=ox+m*s,gy=Y-150*k,r=250*k,g=q.createRadialGradient(gx,gy,8*k,gx,gy,r);g.addColorStop(0,'rgba(255,236,170,.6)');g.addColorStop(1,'rgba(255,210,110,0)');q.save();q.globalCompositeOperation='lighter';q.fillStyle=g;q.fillRect(gx-r,gy-r,r*2,r*2);q.restore();}
   for(const j of [0,1]){if(i===3&&S.away===j)continue;const pose=u?(u.ok?'cheer':'sulk'):S.stagePose?.[i]||'sit';sit(q,c.ids[j],c.sex[j],c.look[j],pose,ox+T.chairs[i][j]*s,Y,k,{mood:u?(u.ok?'win':'angry'):S.stageMood?.[i]||'normal',dir:j?-1:1,bob:Math.sin(G.T*2.2+i*2+j)*.8*k-(pose==='cheer'?Math.abs(Math.sin(G.T*8+i))*9*k:0)});}
   desk(q,T,i,s,ox,oy);if(show&&!show.includes(i))continue;const [px,py,pw,ph]=T.plates[i],pop=1+.4*clamp(1-(G.T-S.pop[i])*3,0,1);if(names){G.text(Math.round(S.show[i]),ox+(px+pw/2)*s,oy+(py+ph*.55)*s,ph*s*1.02*pop,{col:i===3?'#8dff9a':GOLD});G.small(say(c.name),ox+(px+pw/2)*s,oy+(py+ph+(T.desks[i][4]-py-ph)*.66)*s,Math.max(10.5,26*s),{max:(T.desks[i][1]-T.desks[i][0])*s*.99,edge:'#3a0408',col:i===3?'#c8ffd0':'#fff'});}
   if(u){const e=back(clamp((G.T-u.t)*4,0,1)),cw=330*s*e,ch=cw*.375,cx=ox+(px+pw/2)*s,cy=oy+(py+ph/2)*s,im=art.pic('answer-card');if(im&&e>.05){q.drawImage(im,cx-cw/2,cy-ch/2,cw,ch);G.text(u.ok?`+${u.pts} \u2764\uFE0F`:'NO MATCH',cx,cy+1,ch*.5,{col:u.ok?'#0a7a2a':'#c81a10',max:cw*.82});}}}}
 function hostAt(q,T,s,ox,oy,pose){const [hx,hy,hk]=T.host,k=hk*s;art.sprite(q,'host',pose,ox+hx*s+(224-206)*k,oy+hy*s,k);podium(q,T,s,ox,oy);return {x:ox+hx*s+(HOST_X[pose]-206)*k,y:oy+hy*s-(752-105)*k,k};}
 // the title on the show's own bulb sign
 function sign(q,t,cx,cy,w){const im=art.pic('board'),h=w*.375;if(im)q.drawImage(im,cx-w/2,cy-h/2,w,h);G.text(t,cx,cy+h*.01,h*.42,{col:GOLD,max:w*.82});}
 function stage(q,W,H){const wide=setOf('stage',W,H);if(!wide)return null;const rows=wide.shape!=='wide'?row():null;
  if(!rows){const s=W/wide.w,oy=Math.min(H*.265-240*s,H-12-815*s);view(q,wide,s,0,oy,0,0,W,H);places(q,wide,s,0,oy);if(S.title)sign(q,S.title,W*.42,Math.max(H*.125,30),Math.min(W*.3,H*.56));return {free:false,zone:{X:8,Y:6,w:W-190,h:H*.22},hx:wide.host[0]*s,hy:oy+430*s};}
  const top=G.top+clamp(H*.115,70,116),gap=Math.max(4,H*.007),rh=(H-top-gap)/2,s=Math.min(W/806,rh/(820-412));view(q,rows,s,W/2-642*s,top-(820-rh/s)*s,0,0,W,top+rh);
  for(const r of [0,1]){const Y=top+r*(rh+gap),ox=W/2-(r?1455:642)*s,oy=Y+rh-822*s;view(q,rows,s,ox,oy,0,Y,W,rh);q.save();q.beginPath();q.rect(0,Y,W,rh);q.clip();S.stageHost=false;places(q,rows,s,ox,oy,{show:r?[2,3]:[0,1]});S.stageHost=true;q.restore();}
  for(const Y of [top-gap,top+rh]){const g=q.createLinearGradient(0,Y,0,Y+gap);g.addColorStop(0,'#fff0a8');g.addColorStop(.5,'#ffb52a');g.addColorStop(1,'#8a4a08');q.fillStyle=g;q.fillRect(0,Y,W,gap);}
  q.fillStyle='#6a0a0e';q.fillRect(0,0,W,top-gap);const v=q.createLinearGradient(0,0,0,top);v.addColorStop(0,'rgba(20,0,2,.75)');v.addColorStop(1,'rgba(160,20,20,.35)');q.fillStyle=v;q.fillRect(0,0,W,top-gap);
  if(S.title)sign(q,S.title,W/2,G.top+(top-gap-G.top)/2-2,Math.min(W*.7,(top-gap-G.top-6)/.375));return {free:true,zone:{X:12,Y:G.top+2,w:W-24,h:top-gap-G.top-8}};}
 // ---------- the opening: close on the four couples, then the camera pulls back and the show's sign comes up on the wall
 function open(q,W,H){const T=setOf('stage',W,H);if(!T)return null;const e=ease(clamp((G.T-(S.openT??=G.T))/3.4,0,1)),wide=T.shape==='wide',s0=wide?W/T.w:Math.max(W/T.w,H*.8/T.h),s=s0*(1+.28*(1-e)),mid=T.desks[0][2]-60,f0=wide?H*.39+(mid-240)*s0:H*(T.shape==='fold'?.7:.64),fy=lerp(H*.6,f0,e),ox=W/2-T.w/2*s,oy=fy-mid*s;view(q,T,s,ox,oy,0,0,W,H);places(q,T,s,ox,oy,{names:false});
  if(S.logoT!=null){const k=back(clamp((G.T-S.logoT-1.5)*1.5,0,1)),top=f0+((T.arch||0)-mid)*s0,room=top-G.top,lw=(wide?Math.min(W*.42,H*.8):Math.min(W*.94,room*1.86))*k,ly=wide?H*.21:G.top+room*.5;if(k>.02){glow(q,W/2,ly,lw);q.drawImage(art.pic('logo')||S.logoArt(),W/2-lw/2,ly-lw/4,lw,lw/2);}}
  return {};}
 function glow(q,X,Y,w){if(w<4)return;const g=q.createRadialGradient(X,Y,w*.1,X,Y,w*.62);g.addColorStop(0,'rgba(40,0,4,.6)');g.addColorStop(1,'rgba(40,0,4,0)');q.fillStyle=g;q.fillRect(X-w*.62,Y-w*.62,w*1.24,w*1.24);}
 // ---------- the host at his podium: beside him the logo and his words, on an upright phone above him -> {box, hx, hy} for the bubble
 function hostShot(q,W,H){const T=setOf('host',W,H);if(!T)return null;const side=W>H*1.25,half=!side&&W>H*.8,[hx,hy,hk]=T.host,lg=S.logoT!=null,tallH=side?H*1.12:half?H*.8:Math.min(H*.6,W*1.15),s=Math.max(tallH/(752*hk),side||half?W*.6/T.w:W/T.w),X=side?W*.27:half?W*.25:W*.4,Y=side?H*.055+705*hk*s:H*.965,ox=side||half?X-hx*s:clamp(X-hx*s,W-T.w*s,0),oy=Y-hy*s;
  view(q,T,s,ox,oy,0,0,W,H);const h=hostAt(q,T,s,ox,oy,S.pose),above=h.y-78*h.k;
  if(lg){const k=back(clamp((G.T-S.logoT)*2,0,1)),w0=side?Math.min(W*.46,H*1.1):half?W*.58:Math.min(W*.92,(above-G.top-70)*1.7),lw=w0*k,lx=side?W*.73:half?W*.68:W/2,ly=side?H*.37:half?H*.27:G.top+w0*.25;glow(q,lx,ly,lw);q.drawImage(art.pic('logo')||S.logoArt(),lx-lw/2,ly-lw/4,lw,lw/2);const y=ly+w0*.25+6;
   return side?{box:{X:W*.48,Y:H*.62,w:W*.49,h:H*.3},hx:h.x+60*h.k,hy:h.y}:half?{box:{X:W*.42,Y:y,w:W*.56,h:H*.2},hx:h.x+60*h.k,hy:h.y}:{box:{X:12,Y:y,w:W-24,h:Math.max(50,above-y-10)},hx:h.x,hy:h.y};}
  return side?{box:{X:W*.48,Y:H*.24,w:W*.49,h:H*.3},hx:h.x+60*h.k,hy:h.y}:half?{box:{X:W*.42,Y:H*.17,w:W*.56,h:H*.24},hx:h.x+60*h.k,hy:h.y}:{box:{X:12,Y:Math.max(G.top+8,above-H*.2),w:W-24,h:Math.min(H*.2,above-G.top)-14},hx:h.x,hy:h.y};}
 // ---------- the prize on its platform
 function prize(q,W,H,i){const T=setOf('prize',W,H);if(!T)return null;const s=Math.max(W/T.w,H/T.h),ox=(W-T.w*s)/2,oy=(H-T.h*s)*(T.shape==='wide'?.62:.5),e=clamp((G.T-S.T0-.35)*1.6,0,1),full=art.pic('prize-'+(i+1)),cut=art.pic(`prize-${i+1}-cut`);view(q,T,s,ox,oy,0,0,W,H);
  if(T.shape==='wide'){if(full){q.save();q.globalAlpha=ease(e);q.drawImage(full,ox,oy,T.w*s,T.h*s);q.restore();}}
  else if(cut||full){const [a,b,y]=T.stand,z=back(clamp((G.T-S.T0-.25)*1.5,0,1));if(cut){const k=(b-a)/(PRIZE[1]-PRIZE[0])*s*z,cx=ox+(a+b)/2*s,cy=oy+(y+96*(b-a)/1219)*s;q.drawImage(cut,cx-(PRIZE[0]+PRIZE[1])/2*k,cy-(PRIZE[2]+96)*k,1280*k,720*k);}
   else{const w=Math.min(W*.92,T.w*s*.86)*z,h=w*.5625,cx=W/2,cy=oy+y*s-h*.38;q.fillStyle='#7a4408';q.fillRect(cx-w/2-9,cy-h/2-9,w+18,h+18);q.fillStyle='#ffc63a';q.fillRect(cx-w/2-7,cy-h/2-7,w+14,h+14);q.fillStyle='#8a4a08';q.fillRect(cx-w/2-2,cy-h/2-2,w+4,h+4);q.drawImage(full,cx-w/2,cy-h/2,w,h);}}
  if(e>0&&e<1){q.save();q.globalCompositeOperation='lighter';q.globalAlpha=(1-e)*.7;q.fillStyle='#fff2c0';q.fillRect(0,0,W,H);q.restore();}return {};}
 // ---------- a little monitor: this person of the couple in their chair, close; the face is fw wide
 function monitor(q,X,Y,w,h,i,fw,mood){const T=setOf('couple',innerWidth,innerHeight);if(!T||!coupleOf(3))return false;const c=coupleOf(3),s=fw/(FACE*T.k),k=T.k*s,ox=X+w/2-T.chairs[0][i]*s,oy=Y+h*.5-(T.seat-(ROW-148)*T.k)*s;view(q,T,s,ox,oy,X,Y,w,h);q.save();q.beginPath();q.rect(X,Y,w,h);q.clip();
  const ok=sit(q,c.ids[i],c.sex[i],c.look[i],'sit',ox+T.chairs[0][i]*s,oy+T.seat*s,k,{mood,dir:i?-1:1,bob:Math.sin(G.T*2)*1.2});if(ok)desk(q,T,0,s,ox,oy);q.restore();return ok;}
 const shaped=(...n)=>{const k=order(innerWidth,innerHeight,{wide:'wide',tall:'tall',fold:'fold'})[0];return n.map(q=>'set-'+q+(k==='wide'?'':'-'+k));};
 return {shaped,has:(n,W,H)=>!!setOf(n,W,H),couple,stage,open,host:hostShot,prize,monitor,sit};}
Object.assign(exports,{makePhoto});
