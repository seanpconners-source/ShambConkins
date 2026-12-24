// The overlay the three pub games share (drawn on the act kit's canvas over the 3D picture): player plates, big banners, speech bubbles,
// a CRT-free modern look: dark glass, thin gold line, SC Bangers for shouting.
const {quoteOf}=require('src/data/characterQuotes.js');
const COLS=['#ff5a4a','#4aa0ff'];
function createHud(G){const s=G.s,F=G.FONT;let ban=null;const talk=[null,null],pts=[0,0],lastQ=[-9,-9];
 const H={COLS,
  // two plates at the top (or one). info(i) -> {big, sub, pips:[n,total,col], on, fire}
  plates(info,{y=null,x0=0,w0=s.W}={}){const x=G.x,W=w0,n=s.players.length<2||G.oneplate?1:2,Y=y??G.top+4,h=Math.min(56,Math.max(44,s.H*.075)),w=Math.min(270,(W-24)/n-(n>1?4:0));H.bottom=Y+h;
   for(let i=0;i<n;i++){const q=info(i),X=x0+(n===1?10:i?W-10-w:10),on=q.on,c=COLS[i];x.save();if(on){x.shadowColor=c;x.shadowBlur=14;}G.box(X,Y,w,h,{r:h*.32,fill:on?'rgba(26,18,20,.9)':'rgba(12,9,11,.68)',line:on?c:'rgba(255,255,255,.18)',lw:on?2.5:1});x.restore();
    const r=!!i,fx=r?X+w-h*.58:X+h*.58;G.face(G.chars[i],fx,Y+h*.54,h*.52,{mood:q.mood||'normal',dir:r?-1:1});pts[i]+=(0-pts[i])*Math.min(1,(G.real||.016)*5);
    const tx=r?X+w-h*1.12:X+h*1.12,al=r?'right':'left',bx=r?X+12:X+w-12;G.text(q.big,bx,Y+h*.52,h*(.62+.25*pts[i]),{al:r?'left':'right',col:pts[i]>.1?'#ffd23f':'#fff',max:w*.34});
    G.small(G.names[i],tx,Y+h*(q.pips||q.sub?.32:.5),Math.max(11,h*.25),{al,max:w-h*1.2-(q.wide||58),col:on?'#fff':'#cfc8c2'});
    if(q.pips){const [a,b,col]=q.pips,pr=Math.min(h*.1,(w-h*1.2-60)/b/2.4);for(let j=0;j<b;j++){const px=tx+(r?-1:1)*(pr+j*pr*2.35);x.beginPath();x.moveTo(px-pr*.85,Y+h*.58);x.lineTo(px+pr*.85,Y+h*.58);x.lineTo(px+pr*.58,Y+h*.58+pr*2.3);x.lineTo(px-pr*.58,Y+h*.58+pr*2.3);x.closePath();x.fillStyle=j<a?col||c:'rgba(255,255,255,.14)';x.fill();}}
    else if(q.sub)G.small(q.sub,tx,Y+h*.7,Math.max(10,h*.21),{al,max:w-h*1.2-(q.wide||58),col:q.subCol||'rgba(255,255,255,.7)',w:700});
    if(q.fire){G.text('🔥',r?X-2:X+w+2,Y+h*.1,h*.42);}}},
  bottom:100,bump(i){pts[i]=1;},
  // a big shout across the middle
  say(text,{col='#ffd23f',sub='',secs=1.3,size=1}={}){ban={text,col,sub,t:0,secs,size};},get saying(){return ban;},
  // somebody talks: a bubble at (X,Y) = by their mouth, given each frame by where(i)
  talk(i,text,secs=2.6){talk[i]={text,t:0,secs};},
  quote(i,chance=.35){if(G.T-lastQ[i]<9||Math.random()>chance)return;const q=quoteOf(G.chars[i]);if(q&&q.length<84){lastQ[i]=G.T;H.talk(i,q,Math.min(4.2,1.6+q.length*.045));}},
  draw(where){const x=G.x,W=s.W,h=s.H,dt=G.real||.016;
   for(const i of [0,1]){const b=talk[i];if(!b)continue;b.t+=dt;if(b.t>b.secs){talk[i]=null;continue;}const at=where?.(i);if(!at)continue;const fs=Math.max(12,Math.min(16,W*.032)),mw=Math.min(W*.56,250),L=G.wrap(b.text,mw-22,fs),bw=Math.min(mw,Math.max(...L.map(l=>x.measureText(l).width))+24),bh=L.length*fs*1.24+16,k=G.back(Math.min(1,b.t*6));let X=at[0]+(at[2]||26),Y=at[1]-bh*.5;if(X+bw>W-8)X=at[0]-(at[2]||26)-bw;X=Math.max(8,Math.min(W-8-bw,X));Y=Math.max(H.bottom+6,Y);
     x.save();x.globalAlpha=Math.min(1,b.t*8,(b.secs-b.t)*5);x.translate(at[0],at[1]);x.scale(k,k);x.translate(-at[0],-at[1]);x.beginPath();const q=X>at[0]?X:X+bw,d=X>at[0]?1:-1;x.moveTo(q+d*2,Y+bh*.32);x.lineTo(at[0]+d*(at[2]||26)*.62,at[1]+4);x.lineTo(q+d*2,Y+bh*.7);x.closePath();x.fillStyle='#fff';x.fill();G.box(X,Y,bw,bh,{r:12,fill:'#fff',line:null});L.forEach((l,j)=>G.small(l,X+bw/2,Y+8+fs*.62+j*fs*1.24,fs,{col:'#1a1216',w:800}));x.restore();}
   if(ban){ban.t+=dt;if(ban.t>ban.secs){ban=null;}else{const k=Math.min(1,ban.t*6),o=Math.max(0,1-(ban.secs-ban.t)*5),sz=Math.min(W*.155,h*.15,92)*ban.size;x.save();x.globalAlpha=Math.min(1,ban.t*9)*(1-o);const Y=h*.4;x.translate(W/2,Y);x.rotate(-.035);x.scale(1.7-.7*G.back(k)+o*.3,1.7-.7*G.back(k)+o*.3);G.text(ban.text,0,0,sz,{col:ban.col,edge:'#120a0c',lw:.2,max:W*.94});if(ban.sub)G.small(ban.sub,0,sz*.74,Math.max(13,sz*.25),{col:'#fff',edge:'rgba(0,0,0,.85)',max:W*.92});x.restore();}}},
  // round-cornered chip buttons at the bottom; list [{id,label,on,col,side}]
  chips(list,{y=null}={}){const x=G.x,W=s.W,h=38,Y=y??s.H-h-12;let l=10,r=W-10;for(const c of list){if(!c)continue;x.font=`400 17px ${F}`;const w=x.measureText(c.label).width+26,X=c.side==='r'?(r-=w):l;if(c.side==='r')r-=8;else l+=w+8;G.box(X,Y,w,h,{r:19,fill:c.on?c.col||'#ffd23f':'rgba(14,10,12,.82)',line:c.on?'#fff':'rgba(255,255,255,.4)'});G.text(c.label,X+w/2,Y+h/2+1,17,{col:c.on?'#161012':'#fff'});G.hit(c.id,X,Y,w,h);}},
  // an animated finger showing a flick upwards
  finger(X,Y,t,len=90){const x=G.x,k=(t*.8)%1,e=k<.25?0:G.ease((k-.25)/.45),a=k>.8?1-(k-.8)*5:1;x.save();x.globalAlpha=.85*a;for(let i=0;i<7;i++){x.globalAlpha=.14*a*(i/7);x.beginPath();x.arc(X,Y-len*e*i/7,9,0,7);x.fillStyle='#fff';x.fill();}x.globalAlpha=.9*a;x.font='34px sans-serif';x.textAlign='center';x.textBaseline='top';x.fillText('👆',X,Y-len*e-6);x.restore();}};
 return H;}
Object.assign(exports,{createHud,COLS});
