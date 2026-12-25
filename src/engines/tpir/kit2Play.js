// What the kit-2 pricing games share (Hi-Lo, Hole in One, Three Strikes, ...; ROADMAP R68): the screen layout (the game's board picture,
// logo, the prize card, the button, name tags), drawing the board picture in its own pixels (src/data/tpirKit2.js geometry), groceries
// and prizes standing in picture rects, lit price windows. Pictures come from assets/gameshow (show:<slot>); until GPT's are in,
// src/engines/tpir/kit2Art.js draws a stand-in for every slot.
const SP=require("src/data/showPrizes.js");
const KA=require("src/engines/tpir/kit2Art.js");
const {txt}=require("src/engines/gameshow/pricingKit.js");
const ST=()=>require("src/engines/gameshow/stage.js");
// a prize name: one line if it fits at 3/4 size or more, else two lines (the long model names, owner Dec 12)
function name2(g,str,x,y,size,col,max,align='center'){g.save();g.font=`900 ${size}px "SC Nunito",sans-serif`;const m=g.measureText(str).width;g.restore();
 if(m<=max/.75){txt(g,str,x,y,size,col,{max,align});return;}const ws=str.split(' ');let best=1,bd=1e9;for(let i=1;i<ws.length;i++){const d=Math.abs(ws.slice(0,i).join(' ').length-ws.slice(i).join(' ').length);if(d<bd){bd=d;best=i;}}
 txt(g,ws.slice(0,best).join(' '),x,y-size*.55,size*.9,col,{max,align});txt(g,ws.slice(best).join(' '),x,y+size*.55,size*.9,col,{max,align});}
const cents=n=>'$'+(Math.round(n*100)/100).toFixed(2);
// the screen: board (bw x bh picture px) on the left when wide (side = its share of the width), else on top under the logo
function layout(K,bw,bh,{side=.6,extra=0,prizeH=0}={}){K.base();const {W,H,top,fs,wide}=K,tagH=fs*3,L={tags:{x:8,y:H-tagH-6,w:W-16,h:tagH}};
 if(wide){const col=W*Math.min(side,.5),availH=H-top-tagH-fs*1.4-extra,k=Math.min((col-fs*1.2)/bw,availH/bh),w=bw*k,h=bh*k,rx=col,rw=W-col-fs*.6;
  L.board={x:fs*.6+(col-fs*1.2-w)/2,y:top+fs*.4+(availH-h)/2,k,w,h};
  // the prize card and the button take the left part of the right column; the rest of the floor is for the host, the contestant and
  // the model (owner, Dec 12: on wide screens they were behind the props or gone)
  const cw=Math.max(rw*.5,Math.min(rw,rw-ST().personH(W,H)*.9));
  L.logo={x:rx+rw/2,y:top+fs*1.7,w:Math.min(rw,fs*14)};const py=L.logo.y+L.logo.w*.2+fs*.4,ph=prizeH==='fill'?Math.max(fs*4.4,H-tagH-6-fs*.4-py-fs*4.7):prizeH||Math.max(fs*4.4,(H-top-tagH)*.36);
  L.prize={x:rx,y:py,w:cw,h:ph};L.btn={x:rx+cw*.04,y:L.prize.y+ph+fs*.5,w:cw*.92,h:fs*2.6};
  L.info={x:rx+cw/2,y:L.btn.y+L.btn.h+fs*1.1,w:cw};L.bub={x:W*.3,y:top+fs*2,w:Math.min(W*.4,fs*15)};}
 // the open Fold: the board on the left, the prize card and the button beside it (stacked under each other the board was tiny there, Dec 25)
 else if(K.fold&&bh/bw>.45){const lw=Math.min(W*.46,fs*13),ly=top+lw*.13,y0=ly+lw*.2,castTop=H-tagH-10-ST().personH(W,H)*.72,none=prizeH&&prizeH!=='fill'&&prizeH<fs,rw=none?0:W*.3,bw0=W-rw-fs*(none?2:2.4),btnH=fs*2.6,k=Math.min(bw0/bw,(castTop-y0-extra-(none?btnH+fs*1.8:fs*.5))/bh),w=bw*k,h=bh*k,x0=none?(W-w)/2:fs*.8+Math.max(0,(bw0-w)/2);
  L.logo={x:W/2,y:ly,w:lw};L.board={x:x0,y:y0,k,w,h};if(none){L.prize={x:W*.04,y:y0+h,w:W*.92,h:0};L.btn={x:W*.2,y:y0+h+fs*.5,w:W*.6,h:btnH};}else{const rx=W-rw-fs*.8,ph=Math.max(fs*7,Math.min(h-btnH-fs*.7,fs*14));L.prize={x:rx,y:y0,w:rw,h:ph};L.btn={x:rx,y:y0+ph+fs*.6,w:rw,h:btnH};}L.info=null;L.bub={x:W/2,y:y0+h*.3,w:Math.min(W*.6,fs*16)};}
 else{const lw=Math.min(W*.58,fs*13),ly=top+lw*.17,y0=ly+lw*.21,prH=prizeH==='fill'?fs*8:prizeH||fs*3.4,btnH=fs*2.5,castTop=H-tagH-10-ST().personH(W,H)*(K.fold?.7:.8),availH=Math.min(H-y0-tagH-prH-btnH-fs*3.2,castTop-y0-prH-btnH-fs*1.6)-extra,k=Math.min(W*(K.fold?.8:.96)/bw,availH/bh,H*.4/bh),w=bw*k,h=bh*k;
  // the prize card takes the room left above the cast (owner, Dec 12: prizes small, off to the side: make it clear what they are)
  const prH2=prizeH&&prizeH!=='fill'?prH:Math.max(prH,Math.min(fs*7.5,castTop-(y0+h+fs*.4+extra)-btnH-fs*1.6));
  L.logo={x:W/2,y:ly,w:lw};L.board={x:(W-w)/2,y:y0,k,w,h};L.prize={x:W*.04,y:y0+h+fs*.4+extra,w:W*.92,h:prH2};
  L.btn={x:W*.18,y:L.prize.y+prH2+fs*.5,w:W*.64,h:btnH};L.info=null;L.bub={x:W/2,y:y0+h*.3,w:Math.min(W*.86,fs*16)};}
 L.foot=L.board.y+L.board.h;K.prop({x:L.board.x,y:L.board.y,w:L.board.w,h:L.board.h});K.propC(L.logo.x,L.logo.y,L.logo.w,L.logo.w*.36,true);K.prop(L.prize);K.prop(L.btn);return L;}
// draw inside the board picture's own pixels
function onBoard(g,B,fn){g.save();g.translate(B.x,B.y);g.scale(B.k,B.k);fn(g);g.restore();}
// a picture rect [x,y,w,h] on screen
const scr=(B,[x,y,w,h])=>({x:B.x+x*B.k,y:B.y+y*B.k,w:w*B.k,h:h*B.k});
const inRect=(pt,r)=>pt.x>=r.x&&pt.x<=r.x+r.w&&pt.y>=r.y&&pt.y<=r.y+r.h;
// a grocery / prize standing in a picture rect (its photo, else its emoji)
function item(g,it,[x,y,w,h],o={}){if(!it)return;g.save();if(o.alpha!=null)g.globalAlpha=o.alpha;if(o.lift)g.translate(0,-o.lift);
 ST().drawPrizeOn(g,SP.prizePhoto(it.id),x+w/2,y+h*.97,w*.9,h*.9,{emoji:it.em});g.restore();}
// the grocery's short name in its price window until the price shows
function label(g,it,[x,y,w,h]){if(!it)return;const n=it.name.replace(/,.*$/,'').replace(/^(a|an) /i,'');g.save();g.font=`800 ${h*.36}px "SC Nunito",sans-serif`;g.textAlign='center';g.textBaseline='middle';
 const m=g.measureText(n).width;if(m>w*.92)g.font=`800 ${h*.36*w*.92/m}px "SC Nunito",sans-serif`;g.fillStyle='#e8ecf4';g.fillText(n,x+w/2,y+h/2);g.restore();}
// a lit window with digits/price (LED red, green when right)
function lit(g,str,[x,y,w,h],col='#ff3a2a'){if(str==null||str==='')return;g.save();g.font=`900 ${h*.72}px "SC Bangers",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';
 const m=g.measureText(str).width;if(m>w*.9)g.font=`900 ${h*.72*w*.9/m}px "SC Bangers",Impact,sans-serif`;g.fillStyle=col;g.shadowColor=col;g.shadowBlur=h*.18;g.fillText(str,x+w/2,y+h/2+h*.04);g.restore();}
// the prize card: picture + name (+ price once it's played for)
function prizeCard(g,K,P,pz,{price=false,won=null}={}){if(!pz)return;const fs=K.fs,ph=SP.prizePhoto(pz.id),side=P.w>P.h*2.2;
 g.save();g.fillStyle='rgba(20,6,46,.62)';g.beginPath();g.roundRect(P.x,P.y,P.w,P.h,fs*.6);g.fill();g.strokeStyle=won===true?'#7dff5a':won===false?'#ff6a5a':'#ffd75a';g.lineWidth=Math.max(2,fs*.14);g.stroke();g.restore();
 if(side){const pw=P.h*1.1;ST().drawPrizeOn(g,ph,P.x+pw/2+fs*.3,P.y+P.h*.92,pw*.9,P.h*.82,{emoji:pz.em});const tx=P.x+pw+fs*.6,tw=P.w-pw-fs;
  if(P.h>=fs*4.4)name2(g,pz.name.toUpperCase(),tx,P.y+P.h*.36,fs*.82,'#ffe23a',tw,'left');else txt(g,pz.name.toUpperCase(),tx,P.y+P.h*.36,fs*.82,'#ffe23a',{max:tw,align:'left'});txt(g,price?K.money(pz.price):'PLAYING FOR THIS!',tx,P.y+P.h*.7,fs*.78,price?'#7dff5a':'#bfe7ff',{max:tw,align:'left'});}
 else{const ih=P.h-fs*2.6;ST().drawPrizeOn(g,ph,P.x+P.w/2,P.y+fs*.3+ih,P.w*.8,ih*.9,{emoji:pz.em});
  name2(g,pz.name.toUpperCase(),P.x+P.w/2,P.y+P.h-fs*1.75,fs*.8,'#ffe23a',P.w*.92);txt(g,price?K.money(pz.price):'PLAYING FOR THIS!',P.x+P.w/2,P.y+P.h-fs*.6,fs*.72,price?'#7dff5a':'#bfe7ff',{max:P.w*.92});}}
// the game's logo (picture <game>-logo, else lit letters)
function logo(g,K,L,slot,text,cols){ST().drawLogo(g,slot,text,L.logo.x,L.logo.y,L.logo.w,K.t,{cols});}
// n distinct groceries with distinct prices (seeded)
function groceries(R,n,{gap=0}={}){const pool=SP.GROCERY.slice(),out=[];while(out.length<n&&pool.length){const g=pool.splice(Math.floor(R()*pool.length),1)[0];
 if(out.some(o=>Math.abs(o.price-g[2])<Math.max(.01,gap)))continue;out.push({id:g[0],name:g[1],price:g[2],em:g[3]});}return out;}
const asPrize=p=>p&&{id:p[0],name:p[1],price:p[2],em:p[3]};
// a CPU's idea of a price: the real one off by up to err (skill 1 = close)
const guess=(R,price,sk)=>price*(1+(R()*2-1)*(.5-.38*sk));
// two prizes side by side on one card (Switch?): each one big with its full name under it, in the same order as on the board
function prizePair(g,K,P,pzs){const fs=K.fs;if(P.h<fs*3)return;g.save();g.fillStyle='rgba(20,6,46,.62)';g.beginPath();g.roundRect(P.x,P.y,P.w,P.h,fs*.6);g.fill();g.strokeStyle='#ffd75a';g.lineWidth=Math.max(2,fs*.14);g.stroke();g.restore();
 pzs.forEach((pz,j)=>{if(!pz)return;const cw=P.w/2,cx=P.x+cw*(j+.5),ih=P.h-fs*2.6;ST().drawPrizeOn(g,SP.prizePhoto(pz.id),cx,P.y+fs*.3+ih,cw*.8,ih*.9,{emoji:pz.em});
  name2(g,pz.name.replace(/^an? /i,'').toUpperCase(),cx,P.y+P.h-fs*1.2,fs*.72,'#ffe23a',cw*.92);});}
Object.assign(exports,{prizePair,label,layout,onBoard,scr,inRect,item,lit,prizeCard,logo,groceries,asPrize,guess,cents,KA});
